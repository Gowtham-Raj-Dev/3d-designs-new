/**
 * ex3d kit: furry animals and fruit characters, all made from code (nothing downloaded).
 * A body is a list of soft blobs (capsules, ellipsoids) melted into one skin (signed distances → surface
 * nets), painted by more blobs; fur is 14 thin shells over the skin. Every animal faces +z, feet at y = 0,
 * about 1 unit tall. All motion is set from outside (rotate the returned parts), so frames stay pure.
 *
 *   const p = penguin(); scene.add(p.group); p.walk(t);
 */
import { THREE, V3, clamp01, lerp } from "/core.js";

const col = (c) => new THREE.Color(c);
const sm = (e0, e1, x) => { const u = clamp01((x - e0) / (e1 - e0)); return u * u * (3 - 2 * u); };

/** Distance to one blob: capsule a→b (radius r→r2), or an ellipsoid at a with radii r·s. */
function dist(q, x, y, z) {
  const [ax, ay, az] = q.a;
  if (q.s) {
    const rx = q.r * q.s[0], ry = q.r * q.s[1], rz = q.r * q.s[2];
    const px = x - ax, py = y - ay, pz = z - az;
    const k0 = Math.hypot(px / rx, py / ry, pz / rz), k1 = Math.hypot(px / (rx * rx), py / (ry * ry), pz / (rz * rz));
    return k1 < 1e-6 ? -Math.min(rx, ry, rz) : (k0 * (k0 - 1)) / k1;
  }
  if (!q.b) return Math.hypot(x - ax, y - ay, z - az) - q.r;
  const bx = q.b[0] - ax, by = q.b[1] - ay, bz = q.b[2] - az;
  const h = clamp01(((x - ax) * bx + (y - ay) * by + (z - az) * bz) / (bx * bx + by * by + bz * bz));
  return Math.hypot(x - ax - bx * h, y - ay - by * h, z - az - bz * h) - lerp(q.r, q.r2 ?? q.r, h);
}
/** Mirrors blobs that have `m: true` to the other side (−x). */
const mirror = (list) => list.flatMap((q) => (q.m ? [q, { ...q, a: [-q.a[0], q.a[1], q.a[2]], b: q.b && [-q.b[0], q.b[1], q.b[2]] }] : [q]));

const CACHE = new Map();
/** Blobs → one smooth painted geometry. step = grid size, blend = how softly blobs melt together. */
export function skin(key, blobs, { step = 0.02, blend = 0.05, sharp = 45 } = {}) {
  if (CACHE.has(key)) return CACHE.get(key);
  const all = mirror(blobs), solid = all.filter((q) => !q.paint), paint = all.filter((q) => q.paint);
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
  for (const q of solid) for (const p of [q.a, q.b ?? q.a]) for (let i = 0; i < 3; i++) {
    const r = Math.max(q.r, q.r2 ?? 0) * (q.s ? q.s[i] : 1) + blend + step * 2;
    lo[i] = Math.min(lo[i], p[i] - r); hi[i] = Math.max(hi[i], p[i] + r);
  }
  const field = (x, y, z) => {
    let d = 1e9;
    for (const q of solid) {
      const e = dist(q, x, y, z), kk = q.k ?? blend, h = Math.max(kk - Math.abs(d - e), 0) / kk;
      d = Math.min(d, e) - h * h * kk * 0.25;
    }
    return d;
  };
  const N = [0, 1, 2].map((i) => Math.ceil((hi[i] - lo[i]) / step) + 1), [nx, ny, nz] = N, id = (i, j, l) => i + nx * (j + ny * l);
  const F = new Float32Array(nx * ny * nz);
  for (let l = 0; l < nz; l++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) F[id(i, j, l)] = field(lo[0] + i * step, lo[1] + j * step, lo[2] + l * step);
  const V = new Int32Array(F.length).fill(-1), pos = [], idx = [];
  const E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  for (let l = 0; l < nz - 1; l++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let mask = 0;
    const f = [];
    for (let n = 0; n < 8; n++) { const v = F[id(i + (n & 1), j + ((n >> 1) & 1), l + (n >> 2))]; f.push(v); if (v < 0) mask |= 1 << n; }
    if (!mask || mask === 255) continue;
    let x = 0, y = 0, z = 0, c = 0;
    for (const [p, q] of E) if ((f[p] < 0) !== (f[q] < 0)) {
      const u = f[p] / (f[p] - f[q]);
      x += lerp(p & 1, q & 1, u); y += lerp((p >> 1) & 1, (q >> 1) & 1, u); z += lerp(p >> 2, q >> 2, u); c++;
    }
    V[id(i, j, l)] = pos.length / 3;
    pos.push(lo[0] + (i + x / c) * step, lo[1] + (j + y / c) * step, lo[2] + (l + z / c) * step);
  }
  const quad = (a, b, c, d, flip) => flip ? idx.push(a, c, b, a, d, c) : idx.push(a, b, c, a, c, d);
  for (let l = 1; l < nz - 1; l++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const s = F[id(i, j, l)] < 0;
    if (s !== F[id(i + 1, j, l)] < 0) quad(V[id(i, j - 1, l - 1)], V[id(i, j, l - 1)], V[id(i, j, l)], V[id(i, j - 1, l)], !s);
    if (s !== F[id(i, j + 1, l)] < 0) quad(V[id(i - 1, j, l - 1)], V[id(i - 1, j, l)], V[id(i, j, l)], V[id(i, j, l - 1)], !s);
    if (s !== F[id(i, j, l + 1)] < 0) quad(V[id(i - 1, j - 1, l)], V[id(i, j - 1, l)], V[id(i, j, l)], V[id(i - 1, j, l)], !s);
  }
  const n = pos.length / 3, nor = new Float32Array(n * 3), clr = new Float32Array(n * 3), fur = new Float32Array(n);
  const sc = solid.map((q) => col(q.c ?? 0xffffff)), pc = paint.map((q) => (q.c == null ? null : col(q.c)));
  for (let v = 0; v < n; v++) {
    const x = pos[v * 3], y = pos[v * 3 + 1], z = pos[v * 3 + 2], e = step * 0.8;
    const g = [field(x + e, y, z) - field(x - e, y, z), field(x, y + e, z) - field(x, y - e, z), field(x, y, z + e) - field(x, y, z - e)], m = Math.hypot(...g) || 1;
    nor.set([g[0] / m, g[1] / m, g[2] / m], v * 3);
    let r = 0, gg = 0, b = 0, w = 0, fl = 0;
    solid.forEach((q, i) => { const a = Math.exp(-dist(q, x, y, z) * sharp); w += a; r += sc[i].r * a; gg += sc[i].g * a; b += sc[i].b * a; fl += (q.fur ?? 1) * a; });
    r /= w; gg /= w; b /= w; fl /= w;
    paint.forEach((q, i) => {
      const so = q.soft ?? 0.015, a = 1 - sm(-so, so, dist(q, x, y, z));
      if (pc[i]) { r = lerp(r, pc[i].r, a); gg = lerp(gg, pc[i].g, a); b = lerp(b, pc[i].b, a); }
      if (q.fur !== undefined) fl = lerp(fl, q.fur, a);
    });
    clr.set([r, gg, b], v * 3); fur[v] = fl;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
  geo.setAttribute("color", new THREE.BufferAttribute(clr, 3));
  geo.setAttribute("aFur", new THREE.BufferAttribute(fur, 1));
  geo.setIndex(idx);
  CACHE.set(key, geo);
  return geo;
}

const SHELLS = 14;
/** A skin with fur. len = hair length, dens = hairs per unit, droop = how much it hangs, mess = clumps. */
export function furry(geo, { len = 0.03, dens = 130, droop = 0.5, mess = 0.35, rough = 0.95 } = {}) {
  const g = new THREE.Group();
  const base = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: rough, color: 0xd0d0d0 }));
  base.castShadow = base.receiveShadow = true;
  g.add(base);
  if (len <= 0) { base.material.color.set(0xffffff); return g; }
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: rough });
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uFur: { value: new THREE.Vector4(len, dens, droop, mess) } });
    s.vertexShader = `attribute float aFur; uniform vec4 uFur; varying float vSh; varying float vFu; varying vec3 vOb;\n${s.vertexShader}`.replace("#include <begin_vertex>", `#include <begin_vertex>
      vSh = (float(gl_InstanceID) + 1.0) / ${SHELLS}.0; vFu = aFur; vOb = position;
      vec3 cl = vec3(sin(position.y * 41.0 + position.z * 23.0), sin(position.x * 37.0 + position.z * 29.0), sin(position.x * 31.0 + position.y * 27.0));
      transformed += uFur.x * aFur * (normal * vSh + (vec3(0.0, -uFur.z, 0.0) + cl * uFur.w) * vSh * vSh);`);
    s.fragmentShader = `uniform vec4 uFur; varying float vSh; varying float vFu; varying vec3 vOb;
      float h31(vec3 p) { p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }\n${s.fragmentShader}`.replace("#include <color_fragment>", `#include <color_fragment>
      vec3 q = vOb * uFur.y; vec3 ci = floor(q); float hh = h31(ci + 57.0); float dd = length(fract(q) - 0.5);
      if (vFu < 0.12 || hh < vSh * 0.92 || dd > 0.82 * (1.0 - vSh * 0.75)) discard;
      diffuseColor.rgb *= mix(0.62, 1.12, vSh) * (0.86 + 0.28 * hh);`);
  };
  mat.customProgramCacheKey = () => "critter-fur";
  const inst = new THREE.InstancedMesh(geo, mat, SHELLS);
  for (let i = 0; i < SHELLS; i++) inst.setMatrixAt(i, new THREE.Matrix4());
  inst.receiveShadow = true;
  inst.frustumCulled = false;
  g.add(inst);
  return g;
}

// ───────────── small parts ─────────────
const MATS = {};
const m = (key, make) => (MATS[key] ??= make());
const gloss = (c, o = {}) => m(`g${c}${JSON.stringify(o)}`, () => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.08, ...o }));
const matte = (c, r = 0.8) => m(`m${c}${r}`, () => new THREE.MeshStandardMaterial({ color: c, roughness: r }));
export const gold = () => m("gold", () => new THREE.MeshStandardMaterial({ color: 0xffc14a, metalness: 1, roughness: 0.22 }));
export function ball(r, mat, p = [0, 0, 0], s = [1, 1, 1], parent = null) {
  const o = new THREE.Mesh(m("ball", () => new THREE.SphereGeometry(1, 32, 24)), mat);
  o.position.set(...p); o.scale.set(r * s[0], r * s[1], r * s[2]); o.castShadow = true;
  parent?.add(o);
  return o;
}
export function tube(pts, r, mat, parent = null, closed = false) {
  const o = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new V3(...p)), closed), Math.max(24, pts.length * 8), r, 12, closed), mat);
  o.castShadow = o.receiveShadow = true;
  parent?.add(o);
  if (!closed) for (const p of [pts[0], pts.at(-1)]) ball(r, mat, p, [1, 1, 1], o);
  return o;
}
/** A pair of shiny dark eyes with a small light spot. */
function eyes(g, x, y, z, r, c = 0x120a06) {
  for (const s of [-1, 1]) {
    ball(r, gloss(c), [s * x, y, z], [1, 1.08, 0.7], g);
    ball(r * 0.3, m("spark", () => new THREE.MeshBasicMaterial({ color: 0xffffff })), [s * x + r * 0.32, y + r * 0.42, z + r * 0.62], [1, 1, 0.5], g);
  }
}
const group = (...o) => { const g = new THREE.Group(); g.add(...o); return g; };

// ───────────── animals ─────────────
export function penguin() {
  const K = 0x16181d, W0 = 0xf4f4f0;
  const body = furry(skin("penguin", [
    { a: [0, 0.38, 0], r: 0.24, s: [1, 1.4, 0.95], c: K }, { a: [0, 0.6, 0], b: [0, 0.86, 0.02], r: 0.17, r2: 0.125, c: K },
    { a: [0, 0.09, -0.2], b: [0, 0.05, -0.32], r: 0.05, r2: 0.02, c: K },
    { paint: true, a: [0, 0.36, 0.15], r: 0.2, s: [1, 1.75, 1], c: W0, soft: 0.012 },
  ], { step: 0.016 }), { len: 0.014, dens: 190, droop: 0.9, mess: 0.2, rough: 0.7 });
  const g = group(body), fl = [];
  for (const s of [-1, 1]) {
    ball(0.034, matte(0xf6f6f2, 0.5), [s * 0.088, 0.9, 0.088], [0.8, 1, 0.7], g);
    ball(0.021, gloss(0x0a0a0a), [s * 0.097, 0.9, 0.103], [0.8, 1, 0.8], g);
    const f = furry(skin("penguinFlip", [{ a: [0, 0, 0], r: 0.05, s: [0.45, 1, 1], c: K }, { a: [0, -0.18, -0.01], r: 0.19, s: [0.11, 1, 0.36], c: K }], { step: 0.011 }), { len: 0.008, dens: 220 });
    f.position.set(s * 0.225, 0.62, 0); g.add(f); fl.push([f, s]);
  }
  const bk = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.13, 20), matte(0x7a3a24, 0.45));
  bk.rotation.x = Math.PI / 2 + 0.12; bk.scale.set(0.8, 1, 1.1); bk.position.set(0, 0.86, 0.18); g.add(bk);
  const feet = [-1, 1].map((s) => { const f = ball(0.085, matte(0xe79a86, 0.6), [s * 0.095, 0.022, 0.07], [0.75, 0.26, 1.25], g); return [f, s]; });
  return {
    group: g,
    /** A waddle: ph = steps (radians), a = strength 0–1. */
    walk(ph, a = 1) {
      g.children[0].rotation.z = 0;
      g.rotation.z = Math.sin(ph) * 0.12 * a;
      for (const [f, s] of fl) f.rotation.z = s * (0.22 + 0.16 * a * Math.sin(ph * 2 + s));
      for (const [f, s] of feet) { f.position.z = 0.07 + Math.sin(ph + (s > 0 ? 0 : Math.PI)) * 0.06 * a; f.position.y = 0.022 + Math.max(0, Math.cos(ph + (s > 0 ? 0 : Math.PI))) * 0.03 * a; }
    },
  };
}

/** The baby monkey sitting, arms round a plush orangutan. */
export function monkey() {
  const F = 0x9a7a55, P = 0xe3a78f;
  const g = new THREE.Group(), body = furry(skin("monkeyBody", [
    { a: [0, 0.2, -0.02], b: [0, 0.46, -0.04], r: 0.19, r2: 0.14, c: F },
    { m: true, a: [0.13, 0.13, 0], b: [0.24, 0.24, 0.2], r: 0.085, r2: 0.06, c: F }, { m: true, a: [0.24, 0.24, 0.2], b: [0.19, 0.05, 0.3], r: 0.055, r2: 0.04, c: F },
    { m: true, a: [0.19, 0.035, 0.31], b: [0.18, 0.03, 0.4], r: 0.038, r2: 0.03, c: P, fur: 0 },
    { m: true, a: [0.13, 0.5, -0.02], b: [0.25, 0.38, 0.13], r: 0.065, r2: 0.05, c: F }, { m: true, a: [0.25, 0.38, 0.13], b: [0.1, 0.36, 0.33], r: 0.048, r2: 0.036, c: F },
    { m: true, a: [0.08, 0.36, 0.345], b: [0.03, 0.35, 0.355], r: 0.034, r2: 0.022, c: P, fur: 0 },
  ], { step: 0.013, blend: 0.045 }), { len: 0.034, dens: 150 });
  const head = furry(skin("monkeyHead", [
    { a: [0, 0, 0], r: 0.2, s: [1, 0.98, 0.95], c: F }, { a: [0, -0.07, 0.13], r: 0.1, s: [1.05, 0.8, 0.8], c: P, fur: 0 },
    { m: true, a: [0.205, 0.0, -0.01], r: 0.07, s: [0.55, 1, 0.8], c: P, fur: 0, k: 0.02 },
    { paint: true, m: true, a: [0.065, 0.025, 0.17], r: 0.085, c: P, fur: 0, soft: 0.02 }, { paint: true, a: [0, -0.07, 0.17], r: 0.12, c: P, fur: 0, soft: 0.02 },
  ], { step: 0.012, blend: 0.05 }), { len: 0.036, dens: 150, droop: 0.2 });
  eyes(head, 0.07, 0.022, 0.183, 0.036, 0x2a1408);
  for (const s of [-1, 1]) ball(0.009, matte(0x5a2d20), [s * 0.02, -0.045, 0.222], [1, 0.7, 0.6], head);
  tube([[-0.045, -0.105, 0.205], [0, -0.116, 0.217], [0.045, -0.105, 0.205]], 0.005, matte(0x8a4a3a), head);
  head.position.set(0, 0.68, 0.02);
  const O = 0xc4581c, T = 0xe9b98c;
  const toy = furry(skin("plush", [
    { a: [0, 0.1, 0], r: 0.115, s: [1, 1.15, 0.85], c: O }, { a: [0, 0.29, 0.01], r: 0.1, c: O }, { a: [0, 0.275, 0.085], r: 0.055, s: [1.15, 0.85, 0.7], c: T, fur: 0.25 },
    { m: true, a: [0.09, 0.17, 0], b: [0.2, 0.02, 0.05], r: 0.038, c: O }, { m: true, a: [0.06, 0.0, 0.02], b: [0.13, -0.1, 0.1], r: 0.04, c: O },
    { m: true, a: [0.21, 0.0, 0.055], r: 0.036, c: T, fur: 0.25 }, { m: true, a: [0.14, -0.12, 0.115], r: 0.04, c: T, fur: 0.25 },
    { paint: true, m: true, a: [0.035, 0.315, 0.09], r: 0.036, c: T, fur: 0.25 },
  ], { step: 0.011, blend: 0.03 }), { len: 0.042, dens: 120, mess: 0.7 });
  eyes(toy, 0.034, 0.318, 0.108, 0.013);
  tube([[-0.022, 0.262, 0.128], [0, 0.254, 0.133], [0.022, 0.262, 0.128]], 0.004, matte(0x5a2d10), toy);
  toy.position.set(0, 0.24, 0.215);
  g.add(body, head, toy);
  return { group: g, head, toy, body };
}

const DOGS = {
  shepherd: { c: 0x8a5a30, top: 0x1d1815, belly: 0xb98955, muz: 0x201a17, ear: "up" }, golden: { c: 0xc98a45, belly: 0xe2b87c, muz: 0xdcae70, ear: "flop" },
  corgi: { c: 0xd07f35, belly: 0xf6f0e6, muz: 0xf6f0e6, ear: "up", legs: 0.55 }, white: { c: 0xf1ebe0, belly: 0xf7f3ea, muz: 0xf1ebe0, ear: "flop" },
  black: { c: 0x1f1c1b, belly: 0x2b2725, muz: 0x3a3029, ear: "flop" }, husky: { c: 0x5d646e, belly: 0xf2f2f0, muz: 0xf2f2f0, ear: "up" }, brown: { c: 0x5c3822, belly: 0x8a603e, muz: 0x6d472d, ear: "flop" },
};
const dogHead = (d, y, z) => [
  { a: [0, y, z], r: 0.145, c: d.c }, { a: [0, y - 0.045, z + 0.09], b: [0, y - 0.06, z + 0.24], r: 0.078, r2: 0.056, c: d.muz },
  ...(d.ear === "up" ? [{ m: true, a: [0.085, y + 0.09, z - 0.02], b: [0.115, y + 0.23, z - 0.02], r: 0.052, r2: 0.014, c: d.top ?? d.c, k: 0.03 }]
    : [{ m: true, a: [0.12, y + 0.08, z - 0.02], b: [0.175, y - 0.1, z + 0.0], r: 0.042, r2: 0.05, c: d.top ?? d.c, k: 0.02 }]),
];
function dogFace(g, y, z) {
  eyes(g, 0.066, y + 0.035, z + 0.128, 0.023);
  ball(0.029, gloss(0x0c0a0a, { roughness: 0.4 }), [0, y - 0.03, z + 0.298], [1.15, 0.8, 0.8], g);
}
/** A dog that walks. kind = a DOGS key. */
export function dog(kind) {
  const d = DOGS[kind], L = d.legs ?? 1, base = 0.5 * L + 0.05, y = base + 0.38;
  const g = new THREE.Group(), up = new THREE.Group();
  const b = furry(skin(`dog-${kind}`, [
    { a: [0, base + 0.04, -0.3], b: [0, base + 0.05, 0.25], r: 0.155, r2: 0.18, c: d.c }, { a: [0, base + 0.12, 0.28], b: [0, y - 0.03, 0.42], r: 0.13, r2: 0.105, c: d.c },
    ...dogHead(d, y, 0.48), { a: [0, base + 0.12, -0.42], b: [0, base + 0.36, -0.58], r: 0.04, r2: 0.05, c: d.c },
    ...(d.top ? [{ paint: true, a: [0, base + 0.22, -0.35], b: [0, base + 0.24, 0.2], r: 0.15, c: d.top, soft: 0.05 }] : []),
    { paint: true, a: [0, base - 0.13, -0.2], b: [0, base - 0.02, 0.42], r: 0.12, c: d.belly, soft: 0.05 },
  ], { step: 0.018, blend: 0.07 }), { len: 0.036, dens: 130, droop: 0.7 });
  dogFace(b, y, 0.48);
  up.add(b);
  const legs = [[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([s, f]) => {
    const l = furry(skin(`leg-${kind}-${f}`, [{ a: [0, 0, 0], b: [0, -0.24 * L, f > 0 ? 0 : -0.05], r: f > 0 ? 0.072 : 0.095, r2: 0.045, c: d.c }, { a: [0, -0.24 * L, f > 0 ? 0 : -0.05], b: [0, -0.5 * L, 0], r: 0.042, r2: 0.038, c: d.belly }, { a: [0, -0.505 * L, 0.03], r: 0.05, s: [0.95, 0.6, 1.3], c: d.belly }], { step: 0.014, blend: 0.03 }), { len: 0.02, dens: 150 });
    l.position.set(s * 0.1, base, f > 0 ? 0.24 : -0.32); up.add(l);
    return [l, (s > 0 ? 0 : Math.PI) + (f > 0 ? 0 : Math.PI)];
  });
  g.add(up);
  return { group: g, walk(ph, a = 1) { for (const [l, o] of legs) l.rotation.x = Math.sin(ph + o) * 0.5 * a; up.position.y = Math.abs(Math.sin(ph)) * 0.025 * a; up.rotation.z = Math.sin(ph) * 0.02 * a; } };
}
/** The white dog that just sits. */
export function sitDog() {
  const d = DOGS.white, g = furry(skin("sitdog", [
    { a: [0, 0.24, -0.16], b: [0, 0.62, 0.02], r: 0.2, r2: 0.145, c: d.c }, { a: [0, 0.62, 0.02], b: [0, 0.8, 0.07], r: 0.13, r2: 0.11, c: d.c }, ...dogHead(d, 0.9, 0.1),
    { m: true, a: [0.15, 0.17, -0.12], r: 0.155, s: [0.7, 1, 1.15], c: d.c }, { m: true, a: [0.17, 0.045, -0.02], b: [0.17, 0.04, 0.12], r: 0.05, c: d.c },
    { m: true, a: [0.095, 0.5, 0.08], b: [0.09, 0.05, 0.14], r: 0.07, r2: 0.045, c: d.c }, { m: true, a: [0.09, 0.035, 0.17], r: 0.05, s: [1, 0.7, 1.3], c: d.c },
    { a: [0.02, 0.06, -0.32], b: [0.26, 0.05, -0.3], r: 0.045, c: d.c },
  ], { step: 0.016, blend: 0.06 }), { len: 0.04, dens: 125, droop: 0.8 });
  dogFace(g, 0.9, 0.1);
  tube([[-0.05, 0.80, 0.345], [0, 0.787, 0.375], [0.05, 0.80, 0.345]], 0.005, matte(0x2a1d1a), g);
  return { group: g };
}
/** Jimothy: a raccoon that is mostly a ball. */
export function raccoon() {
  const G = 0x77726c, D = 0x1c1a1a, L = 0xe4dfd4, g = new THREE.Group(), up = new THREE.Group();
  const body = furry(skin("raccoon", [
    { a: [0, 0.47, -0.05], r: 0.36, s: [1.04, 0.95, 1.05], c: G }, { a: [0, 0.6, 0.25], r: 0.19, s: [1.12, 0.92, 0.95], c: G }, { a: [0, 0.545, 0.4], b: [0, 0.53, 0.5], r: 0.062, r2: 0.036, c: L, fur: 0.4 },
    { m: true, a: [0.13, 0.74, 0.22], b: [0.165, 0.83, 0.21], r: 0.05, r2: 0.028, c: G, k: 0.03 },
    { paint: true, m: true, a: [0.15, 0.68, 0.38], b: [0.05, 0.7, 0.44], r: 0.04, c: L, soft: 0.02 }, { paint: true, m: true, a: [0.17, 0.52, 0.36], r: 0.07, c: L, soft: 0.03 },
    { paint: true, m: true, a: [0.07, 0.615, 0.43], b: [0.17, 0.585, 0.37], r: 0.052, r2: 0.05, c: D, soft: 0.012, fur: 0.45 }, { paint: true, a: [0, 0.6, 0.46], b: [0, 0.75, 0.38], r: 0.022, c: D, soft: 0.012 },
    { paint: true, m: true, a: [0.165, 0.83, 0.235], r: 0.03, c: L, soft: 0.02 },
  ], { step: 0.016, blend: 0.06 }), { len: 0.062, dens: 115, droop: 0.55, mess: 0.45 });
  eyes(body, 0.082, 0.618, 0.427, 0.026);
  ball(0.026, gloss(0x0b0909, { roughness: 0.4 }), [0, 0.545, 0.545], [1.1, 0.8, 0.8], body);
  const tail = furry(skin("rtail", [{ a: [0, 0, 0], b: [0, 0.14, -0.26], r: 0.075, r2: 0.09, c: G }, { a: [0, 0.14, -0.26], b: [0, 0.3, -0.4], r: 0.09, r2: 0.05, c: G }, ...[[0, 0.05, -0.1], [0, 0.13, -0.24], [0, 0.22, -0.33], [0, 0.32, -0.42]].map((a) => ({ paint: true, a, r: 0.095, s: [1.3, 0.35, 0.42], c: D, soft: 0.02 }))], { step: 0.016 }), { len: 0.05, dens: 115 });
  tail.position.set(0, 0.36, -0.38);
  up.add(body, tail);
  const legs = [[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([s, f]) => {
    const l = furry(skin("rleg", [{ a: [0, 0, 0], b: [0, -0.14, 0], r: 0.075, r2: 0.05, c: D }, { a: [0, -0.15, 0.04], r: 0.05, s: [1, 0.6, 1.4], c: D }], { step: 0.012 }), { len: 0.02, dens: 150 });
    l.position.set(s * 0.17, 0.18, f > 0 ? 0.14 : -0.22); up.add(l);
    return [l, (s > 0 ? 0 : Math.PI) + (f > 0 ? 0 : Math.PI)];
  });
  g.add(up);
  return { group: g, walk(ph, a = 1) { for (const [l, o] of legs) l.rotation.x = Math.sin(ph + o) * 0.6 * a; up.position.y = Math.abs(Math.sin(ph)) * 0.03 * a; up.rotation.z = Math.sin(ph) * 0.09 * a; tail.rotation.y = Math.sin(ph * 0.5) * 0.35; } };
}

/** The lion boss: white suit, dark glasses, gold chains. About 1.75 tall. arm(0–1) raises the right hand. */
export function lionBoss() {
  const W0 = 0xefe8dc, S = 0xf7f5f0, g = new THREE.Group();
  const suit = furry(skin("suit", [
    { a: [0, 0.85, 0], b: [0, 1.2, -0.01], r: 0.19, r2: 0.23, c: S }, { m: true, a: [0.12, 1.3, -0.01], b: [0.26, 1.27, 0], r: 0.1, c: S },
    { m: true, a: [0.1, 0.82, 0], b: [0.13, 0.12, 0.01], r: 0.125, r2: 0.085, c: S, k: 0.03 }, { a: [0, 1.3, 0], b: [0, 1.42, 0.01], r: 0.11, c: 0x17171b },
    { paint: true, a: [0, 1.36, 0.2], b: [0, 1.02, 0.25], r: 0.105, r2: 0.012, c: 0x17171b, soft: 0.006 },
  ], { step: 0.016, blend: 0.05 }), { len: 0, rough: 0.7 });
  for (const s of [-1, 1]) {
    tube([[s * 0.1, 1.4, 0.13], [s * 0.125, 1.26, 0.225], [s * 0.07, 1.12, 0.228], [s * 0.012, 1.0, 0.212]], 0.014, gold(), g);
    ball(0.1, gloss(0x1b1512), [s * 0.14, 0.05, 0.07], [0.75, 0.55, 1.5], g);
  }
  for (const y of [0.95, 0.86]) ball(0.016, gold(), [0.01, y, 0.2], [1, 1, 0.5], g);
  const chain = (w, low, r) => tube(Array.from({ length: 15 }, (_, i) => { const u = (i / 14) * 2 - 1; return [u * w, 1.41 - (1 - u * u) * low, 0.12 + (1 - u * u) * 0.14]; }), r, gold(), g);
  chain(0.13, 0.17, 0.013); chain(0.15, 0.3, 0.017);
  ball(0.045, gold(), [0, 1.085, 0.268], [1, 1, 0.35], g);
  const hand = (parent) => { const h = furry(skin("lpaw", [{ a: [0, 0, 0], r: 0.075, s: [1, 1.1, 0.8], c: W0 }, ...[-0.045, -0.015, 0.015, 0.045].map((x) => ({ a: [x, -0.07, 0.02], r: 0.026, c: W0 }))], { step: 0.01, blend: 0.02 }), { len: 0.018, dens: 160 }); parent.add(h); return h; };
  const arm = (s) => {
    const sh = new THREE.Group(), el = new THREE.Group();
    sh.position.set(s * 0.3, 1.27, 0); el.position.y = -0.3; sh.add(el);
    sh.add(furry(skin("sleeve1", [{ a: [0, 0, 0], b: [0, -0.3, 0], r: 0.098, r2: 0.078, c: S }], { step: 0.014 }), { len: 0, rough: 0.7 }));
    el.add(furry(skin("sleeve2", [{ a: [0, 0, 0], b: [0, -0.23, 0], r: 0.078, r2: 0.07, c: S }], { step: 0.014 }), { len: 0, rough: 0.7 }));
    const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.013, 12, 32), gold()); cuff.rotation.x = Math.PI / 2; cuff.position.y = -0.27; el.add(cuff);
    const h = hand(el); h.position.y = -0.35;
    g.add(sh);
    return { sh, el, h };
  };
  const L = arm(1), R = arm(-1), head = new THREE.Group();
  head.position.set(0, 1.6, 0.03);
  head.add(
    furry(skin("mane", [{ a: [0, 0.02, -0.07], r: 0.275, s: [1.1, 1.14, 0.7], c: 0xcfcbc6 }, { a: [0, -0.16, -0.02], r: 0.19, s: [1.15, 1.05, 0.8], c: 0xbfbab4 }, { paint: true, a: [0, 0, 0.16], r: 0.2, s: [1, 1, 0.9], fur: 0.05, soft: 0.05 }], { step: 0.018 }), { len: 0.15, dens: 95, droop: 0.5, mess: 0.25 }),
    furry(skin("lhead", [
      { a: [0, 0, 0.05], r: 0.185, s: [1, 1.02, 0.95], c: W0 }, { m: true, a: [0.048, -0.075, 0.215], r: 0.066, c: 0xf6efe0 }, { a: [0, 0.02, 0.17], b: [0, -0.035, 0.265], r: 0.05, r2: 0.045, c: W0 },
      { a: [0, -0.15, 0.17], r: 0.058, c: 0xf6efe0 }, { m: true, a: [0.185, 0.215, 0.05], r: 0.075, s: [1, 1, 0.55], c: W0, k: 0.02 }, { paint: true, a: [0, 0.12, 0.2], b: [0, 0.2, 0.14], r: 0.03, c: 0xd8d2c8, soft: 0.04 },
    ], { step: 0.013, blend: 0.045 }), { len: 0.011, dens: 210, droop: 0.4, mess: 0.15 }),
  );
  ball(0.036, gloss(0x3a2320, { roughness: 0.45 }), [0, -0.022, 0.312], [1.2, 0.75, 0.7], head);
  tube([[-0.06, -0.125, 0.262], [-0.025, -0.118, 0.285], [0, -0.1, 0.285], [0.025, -0.118, 0.285], [0.06, -0.125, 0.262]], 0.005, matte(0x2a1a16), head);
  for (const s of [-1, 1]) {
    const lens = ball(0.075, gloss(0x08090c, { roughness: 0.06, envMapIntensity: 1.6 }), [s * 0.086, 0.052, 0.226], [1.08, 0.8, 0.3], head);
    lens.rotation.y = s * 0.2;
    tube(Array.from({ length: 14 }, (_, i) => { const a = (i / 14) * Math.PI * 2; return [s * 0.086 + Math.cos(a) * 0.083, 0.052 + Math.sin(a) * 0.062, 0.232 - Math.cos(a) * s * 0.016]; }), 0.007, gold(), head, true);
    tube([[s * 0.168, 0.065, 0.21], [s * 0.21, 0.07, 0.06]], 0.007, gold(), head);
  }
  tube([[-0.02, 0.07, 0.25], [0, 0.077, 0.256], [0.02, 0.07, 0.25]], 0.008, gold(), head);
  g.add(suit, head);
  return { group: g, head, L, R, arm(a) { R.sh.rotation.set(-a * 2.5, 0, -0.16 - a * 0.25); R.el.rotation.x = -0.25 - a * 0.35; L.sh.rotation.set(0, 0, 0.16); L.el.rotation.x = -0.25; } };
}

/** A boy in the channel's style. swing(l, r): forearms, palms up, 0–1 each. */
export function kid(shirt = 0xf5c542, hair = 0x1d130d) {
  const K = 0xe0a27c, g = new THREE.Group(), smooth = { len: 0, rough: 0.62 };
  g.add(furry(skin(`kid${shirt}`, [{ a: [0, 0.5, 0], b: [0, 0.68, 0], r: 0.135, r2: 0.115, c: shirt }, { m: true, a: [0.075, 0.42, 0], b: [0.085, 0.24, 0], r: 0.08, c: 0x2f4c86, k: 0.03 }, { m: true, a: [0.085, 0.24, 0], b: [0.085, 0.08, 0], r: 0.046, c: K, k: 0.01 }, { a: [0, 0.74, 0], b: [0, 0.82, 0], r: 0.05, c: K }, { m: true, a: [0.088, 0.045, 0.03], r: 0.062, s: [0.9, 0.7, 1.4], c: 0xf3f3f3, k: 0.01 }, { paint: true, a: [0, 0.32, 0], r: 0.2, s: [1.3, 0.6, 1.2], c: 0x2f4c86, soft: 0.006 }], { step: 0.011, blend: 0.035, sharp: 120 }), smooth));
  const head = new THREE.Group();
  head.position.y = 1.0;
  head.add(furry(skin("kidface", [{ a: [0, 0, 0], r: 0.215, s: [1, 0.98, 0.95], c: K }, { m: true, a: [0.215, -0.02, 0], r: 0.048, s: [0.6, 1, 0.8], c: K, k: 0.01 }, { m: true, a: [0.09, -0.075, 0.13], r: 0.075, c: 0xea9c80 }, { a: [0, -0.03, 0.21], r: 0.022, c: 0xe39a78 }], { step: 0.013 }), smooth),
    furry(skin(`kidhair${hair}`, [{ a: [0, 0.075, -0.035], r: 0.218, s: [1.03, 0.92, 0.98], c: hair }, { a: [-0.09, 0.2, 0.12], b: [0.13, 0.15, 0.15], r: 0.06, r2: 0.035, c: hair }], { step: 0.014 }), { len: 0.03, dens: 110, droop: 0.2, mess: 0.8, rough: 0.55 }));
  for (const s of [-1, 1]) {
    ball(0.046, gloss(0xffffff), [s * 0.078, 0.005, 0.176], [0.9, 1.12, 0.55], head);
    ball(0.031, gloss(0x24120a), [s * 0.074, 0.004, 0.193], [0.95, 1.1, 0.5], head);
    ball(0.01, m("spark", () => new THREE.MeshBasicMaterial({ color: 0xffffff })), [s * 0.074 + 0.012, 0.02, 0.207], [1, 1, 0.5], head);
    tube([[s * 0.045, 0.078, 0.193], [s * 0.08, 0.09, 0.186], [s * 0.115, 0.076, 0.168]], 0.008, matte(hair), head);
  }
  ball(0.042, matte(0x7a1f1c, 0.5), [0, -0.095, 0.19], [1.15, 0.75, 0.35], head);
  g.add(head);
  const arms = [-1, 1].map((s) => {
    const a = new THREE.Group(); a.position.set(s * 0.15, 0.7, 0.02);
    a.add(furry(skin(`kidarm${shirt}`, [{ a: [0, 0, 0], b: [0.05, -0.13, 0.03], r: 0.05, r2: 0.045, c: shirt }], { step: 0.011 }), smooth));
    const f = new THREE.Group(); f.position.set(0.05, -0.14, 0.03);
    f.add(furry(skin("kidfore", [{ a: [0, 0, 0], b: [0, 0, 0.17], r: 0.036, r2: 0.03, c: K }, { a: [0, 0.0, 0.21], r: 0.045, s: [1.1, 0.42, 1], c: K }, ...[-0.03, 0, 0.03].map((x) => ({ a: [x, 0.0, 0.24], b: [x * 1.2, 0.008, 0.29], r: 0.014, c: K })), { a: [0.04, 0.0, 0.2], b: [0.075, 0.015, 0.22], r: 0.014, c: K }], { step: 0.008, blend: 0.015 }), smooth));
    a.scale.x = s; a.add(f); g.add(a);
    return f;
  });
  return { group: g, head, swing(l, r) { arms[0].rotation.x = 0.25 - l * 1.0; arms[1].rotation.x = 0.25 - r * 1.0; } };
}

// ───────────── fruit actors ─────────────
/** kind: tomato (the star) | strawberry | banana | mango | coconut. face: { brow, mouth: "smile"|"sad"|"shout" }. */
export function fruit(kind, { mouth = "smile", brow = 0, lash = kind === "tomato" || kind === "strawberry" } = {}) {
  const g = new THREE.Group(), body = new THREE.Group(), green = matte(0x3f8a2f, 0.6);
  let fy = 0.62, fz = 0.3, limb = 0x9c1c12, w = 0.33;
  if (kind === "tomato") {
    const geo = new THREE.SphereGeometry(0.36, 72, 48), p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), r = Math.hypot(x, z) / 0.36, f = 1 + 0.035 * Math.cos(a * 6) * r; p.setXYZ(i, x * f, y * 0.86 - (y > 0 ? 0.11 * Math.exp(-r * r * 9) : 0), z * f); }
    geo.computeVertexNormals();
    const o = new THREE.Mesh(geo, gloss(0xd8200f, { roughness: 0.3 })); o.position.y = 0.62; o.castShadow = true; body.add(o);
    for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; tube([[0, 0.87, 0], [Math.cos(a) * 0.1, 0.92, Math.sin(a) * 0.1], [Math.cos(a) * 0.22, 0.885, Math.sin(a) * 0.22]], 0.017, green, body); }
    tube([[0, 0.86, 0], [0.01, 0.95, 0], [0.04, 1.0, 0]], 0.02, green, body); fz = 0.335;
  } else if (kind === "strawberry") {
    limb = 0xb01530; fz = 0.262; w = 0.27; fy = 0.66;
    body.add(furry(skin("straw", [{ a: [0, 0.72, 0], b: [0, 0.4, 0], r: 0.27, r2: 0.1, c: 0xd3122b }], { step: 0.018 }), { len: 0, rough: 0.35 }));
    for (let i = 0; i < 90; i++) { const v = i / 90, a = i * 2.4, y = lerp(0.36, 0.88, v), r = y > 0.72 ? Math.sqrt(Math.max(0, 0.27 ** 2 - (y - 0.72) ** 2)) : lerp(0.1, 0.27, clamp01((y - 0.36) / 0.38)); if (Math.sin(a) > 0.55 && y > 0.5) continue; ball(0.012, matte(0xf2cf63), [Math.cos(a) * r, y, Math.sin(a) * r], [0.8, 1.2, 0.8], body); }
    for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2; tube([[0, 0.98, 0], [Math.cos(a) * 0.12, 1.02, Math.sin(a) * 0.12], [Math.cos(a) * 0.25, 0.93, Math.sin(a) * 0.25]], 0.025, green, body); }
  } else if (kind === "banana") {
    limb = 0x9a7412; fz = 0.142; fy = 0.8; w = 0.15;
    body.add(furry(skin("banana", [{ a: [0.1, 0.36, -0.05], b: [0, 0.62, 0], r: 0.09, r2: 0.145, c: 0xf5c722 }, { a: [0, 0.62, 0], b: [0.01, 0.95, 0], r: 0.145, r2: 0.13, c: 0xf5c722 }, { a: [0.01, 0.95, 0], b: [0.09, 1.2, -0.02], r: 0.13, r2: 0.045, c: 0xf5c722 }, { a: [0.09, 1.2, -0.02], b: [0.12, 1.3, -0.02], r: 0.035, c: 0x6f5a18 }, { a: [0.13, 0.27, -0.06], r: 0.04, c: 0x3a2a10 }], { step: 0.016, blend: 0.05 }), { len: 0, rough: 0.45 }));
  } else {
    limb = 0xb86a12; fz = 0.262;
    body.add(furry(skin("mango", [{ a: [0, 0.6, 0], r: 0.28, s: [1, 1.12, 0.95], c: 0xf0a01e }, { a: [0.06, 0.78, 0], r: 0.2, c: 0xd9512a }, { paint: true, a: [-0.2, 0.42, 0], r: 0.2, c: 0x9db33a, soft: 0.12 }], { step: 0.018, sharp: 14 }), { len: 0, rough: 0.35 }));
    tube([[0.05, 0.96, 0], [0.07, 1.04, 0]], 0.018, matte(0x5a3b1c), body);
    ball(0.12, green, [0.17, 1.04, 0], [1.2, 0.18, 0.5], body);
  }
  const e = kind === "banana" ? 0.8 : 1, face = new THREE.Group();
  face.position.set(kind === "banana" ? 0.005 : 0, fy, fz); body.add(face);
  for (const s of [-1, 1]) {
    const x = s * 0.092 * e;
    ball(0.074 * e, gloss(0xffffff), [x, 0.05, 0], [1, 1.12, 0.62], face);
    ball(0.042 * e, gloss(0x2b1409), [x * 0.94, 0.048, 0.034], [1, 1.1, 0.5], face);
    ball(0.013 * e, m("spark", () => new THREE.MeshBasicMaterial({ color: 0xffffff })), [x * 0.94 + 0.015, 0.068, 0.054], [1, 1, 0.5], face);
    tube([[x - 0.055 * e, 0.158 - s * brow * 0.045, 0.018], [x, 0.176, 0.028], [x + 0.055 * e, 0.158 + s * brow * 0.045, 0.018]], 0.011, matte(0x24130c), face);
    if (lash) for (let i = 0; i < 4; i++) { const a = 0.75 + i * 0.32, cx = s > 0 ? Math.cos(a) : -Math.cos(a); tube([[x + cx * 0.066, 0.05 + Math.sin(a) * 0.076, 0.032], [x + cx * 0.105, 0.05 + Math.sin(a) * 0.118, 0.05]], 0.005, matte(0x120a08), face); }
  }
  const lip = lash ? gloss(kind === "tomato" ? 0xff5c7a : 0xff8fa8) : matte(0x6b1d12);
  if (mouth === "shout") { ball(0.055, matte(0x4a0c0a), [0, -0.105, 0.0], [1, 1.05, 0.45], face); ball(0.032, matte(0xe0596a), [0, -0.135, 0.016], [1, 0.5, 0.4], face); }
  else { const u = mouth === "sad" ? -1 : 1; tube([[-0.06, -0.085, 0.004], [0, -0.085 - u * 0.034, 0.018], [0.06, -0.085, 0.004]], lash ? 0.015 : 0.011, lip, face); }
  if (kind === "tomato") {
    ball(0.016, gloss(0x7a0510), [0, 0.15, 0.02], [1, 1, 0.5], face);
    for (const s of [-1, 1]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.01, 12, 28), gold()); r.position.set(s * 0.355, 0.5, 0.09); body.add(r); }
    tube(Array.from({ length: 11 }, (_, i) => { const u = (i / 10) * 2 - 1; return [u * 0.27, 0.445 - (1 - u * u) * 0.055, 0.2 + (1 - u * u) * 0.1]; }), 0.013, gold(), body);
    ball(0.024, gold(), [0, 0.365, 0.302], [1, 1.2, 0.6], body);
  }
  if (kind === "banana") for (const s of [-1, 1]) tube([[0, -0.045, 0.035], [s * 0.05, -0.036, 0.03], [s * 0.095, -0.012, 0.005]], 0.014, matte(0x1a100b), face);
  g.add(body);
  const lm = matte(limb, 0.5), arms = [], legs = [];
  for (const s of [-1, 1]) {
    const a = new THREE.Group(); a.position.set(s * w, 0.56, 0.02);
    tube([[0, 0, 0], [s * 0.09, -0.08, 0.02], [s * 0.12, -0.2, 0.05]], 0.021, lm, a); ball(0.04, lm, [s * 0.12, -0.22, 0.055], [1, 1, 1], a);
    g.add(a); arms.push(a);
    const l = new THREE.Group(); l.position.set(s * 0.09, 0.34, 0);
    tube([[0, 0, 0], [0, -0.28, 0]], 0.023, lm, l); ball(0.055, gloss(lash ? 0xf2c53d : 0x2b2b30), [0, -0.3, 0.03], [0.85, 0.6, 1.5], l);
    g.add(l); legs.push(l);
  }
  return { group: g, body, arms, legs };
}

/** Fire: n licking tongues on crossed cards; call update(t). */
export function flames(w = 1, h = 1, n = 5) {
  const g = new THREE.Group(), u = { uT: { value: 0 } };
  for (let i = 0; i < n; i++) {
    const mat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uT: u.uT, uS: { value: i * 7.3 } },
      vertexShader: "varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `varying vec2 vU; uniform float uT, uS;
        float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5); }
        float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
        void main(){ vec2 p = vU; float y = p.y; float a = n(vec2(p.x*3.0+uS, y*2.4-uT*2.1))*0.6 + n(vec2(p.x*7.0-uS, y*5.0-uT*3.6))*0.4;
          float x = abs(p.x-0.5 + (a-0.5)*0.38*y)*2.0; float f = smoothstep(0.0, 0.5, (1.0-y)*1.25*(1.0-x*x) - a*0.75*y - x*0.25) * smoothstep(0.0, 0.05, y);
          vec3 c = mix(vec3(1.0,0.16,0.01), vec3(1.0,0.62,0.1), smoothstep(0.2,0.8,f)); c = mix(c, vec3(1.0,0.93,0.6), smoothstep(0.75,1.0,f)*(1.0-y));
          gl_FragColor = vec4(c*f*0.42, f); }`,
    });
    const o = new THREE.Mesh(new THREE.PlaneGeometry(w * (0.6 + 0.25 * (i % 2)), h * (0.75 + 0.25 * ((i * 7) % 3) / 2)), mat);
    o.position.set((n > 1 ? i / (n - 1) - 0.5 : 0) * w * 0.55, o.geometry.parameters.height / 2, (i % 2) * 0.04);
    g.add(o);
  }
  return { group: g, update(t) { u.uT.value = t; } };
}

/** Foil balloon digits: "2026", "6", "7"… each ~1 high. */
const DIGIT = {
  0: [[0, 0.95], [0.26, 0.8], [0.3, 0.5], [0.26, 0.2], [0, 0.05], [-0.26, 0.2], [-0.3, 0.5], [-0.26, 0.8]],
  2: [[-0.27, 0.74], [-0.14, 0.93], [0.12, 0.93], [0.27, 0.72], [0.14, 0.46], [-0.1, 0.24], [-0.27, 0.06], [-0.05, 0.05], [0.28, 0.05]],
  6: [[0.2, 0.93], [-0.05, 0.82], [-0.24, 0.52], [-0.26, 0.24], [-0.06, 0.05], [0.2, 0.1], [0.27, 0.32], [0.1, 0.5], [-0.12, 0.45], [-0.24, 0.3]],
  7: [[-0.28, 0.93], [0, 0.93], [0.27, 0.92], [0.16, 0.62], [0.03, 0.34], [-0.05, 0.05]],
};
export function digits(text, mat = gold(), r = 0.105) {
  const g = new THREE.Group();
  [...text].forEach((d, i) => { const o = tube(DIGIT[d].map(([x, y]) => [x, y, 0]), r, mat, g, d === "0"); o.position.x = (i - (text.length - 1) / 2) * 0.82; });
  return g;
}
