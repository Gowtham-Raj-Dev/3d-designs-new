// Copied by tools/sync-shorts.mjs from the video project: change it there.
/**
 * ex3d kit: the twelve zodiac signs with a REAL look (not toys), all sculpted from code.
 * sculpt() melts blobs into one skin (like critters.js, but finer and faster, with wrinkles); coat() grows
 * separate hairs on it; horn() sweeps ridged horns; eye() is a wet eye with iris and pupil.
 * Animals face +z, feet at y = 0, shoulder about 1 unit high. Motion is set from outside.
 */
import { THREE, V3, clamp01, lerp, hash } from "/core.js";

const C = (c) => new THREE.Color(c), sm = (a, b, x) => { const u = clamp01((x - a) / (b - a)); return u * u * (3 - 2 * u); };
export const rnd = (seed) => { let s = (seed * 2654435761) >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; };
/** Smooth 3D noise, −1 … 1. */
const h3 = (x, y, z) => { let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483629); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 2147483648 - 1; };
export function noise(x, y, z) {
  const i = Math.floor(x), j = Math.floor(y), l = Math.floor(z), f = (u) => u * u * (3 - 2 * u), u = f(x - i), v = f(y - j), w = f(z - l), L = (a, b, t) => a + (b - a) * t;
  return L(L(L(h3(i, j, l), h3(i + 1, j, l), u), L(h3(i, j + 1, l), h3(i + 1, j + 1, l), u), v), L(L(h3(i, j, l + 1), h3(i + 1, j, l + 1), u), L(h3(i, j + 1, l + 1), h3(i + 1, j + 1, l + 1), u), v), w);
}
function dist(q, x, y, z) {
  const [ax, ay, az] = q.a;
  if (q.s) {
    const rx = q.r * q.s[0], ry = q.r * q.s[1], rz = q.r * q.s[2], px = x - ax, py = y - ay, pz = z - az;
    const k0 = Math.sqrt((px / rx) ** 2 + (py / ry) ** 2 + (pz / rz) ** 2), k1 = Math.sqrt((px / (rx * rx)) ** 2 + (py / (ry * ry)) ** 2 + (pz / (rz * rz)) ** 2);
    return k1 < 1e-6 ? -Math.min(rx, ry, rz) : (k0 * (k0 - 1)) / k1;
  }
  if (!q.b) return Math.sqrt((x - ax) ** 2 + (y - ay) ** 2 + (z - az) ** 2) - q.r;
  const bx = q.b[0] - ax, by = q.b[1] - ay, bz = q.b[2] - az, h = clamp01(((x - ax) * bx + (y - ay) * by + (z - az) * bz) / (bx * bx + by * by + bz * bz));
  return Math.sqrt((x - ax - bx * h) ** 2 + (y - ay - by * h) ** 2 + (z - az - bz * h) ** 2) - lerp(q.r, q.r2 ?? q.r, h);
}
const mirror = (l) => l.flatMap((q) => (q.m ? [q, { ...q, a: [-q.a[0], q.a[1], q.a[2]], b: q.b && [-q.b[0], q.b[1], q.b[2]] }] : [q]));
/**
 * Blobs → painted geometry. {a, b?, r, r2?, s?, c, m (mirror), k (blend), cut (carves), hair (0–1)};
 * paint: true only colours. rough: (x, y, z) => extra depth (wrinkles, bumps).
 */
export function sculpt(blobs, { step = 0.014, blend = 0.05, sharp = 45, rough = null, fine = false } = {}) {
  if (!fine) step *= 1.3; // web copy
  const all = mirror(blobs), solid = all.filter((q) => !q.paint), paint = all.filter((q) => q.paint), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9], ex = (q, i) => Math.max(q.r, q.r2 ?? 0) * (q.s ? q.s[i] : 1);
  for (const q of solid) if (!q.cut) for (const p of [q.a, q.b ?? q.a]) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i] - ex(q, i) - blend - step * 3); hi[i] = Math.max(hi[i], p[i] + ex(q, i) + blend + step * 3); }
  const N = [0, 1, 2].map((i) => Math.ceil((hi[i] - lo[i]) / step) + 1), [nx, ny, nz] = N, id = (i, j, l) => i + nx * (j + ny * l), F = new Float32Array(nx * ny * nz).fill(1);
  for (const q of solid) {
    const kk = q.k ?? blend, m = kk + step * 4, R = [0, 1, 2].map((i) => { const a = Math.min(q.a[i], (q.b ?? q.a)[i]) - ex(q, i) - m, b = Math.max(q.a[i], (q.b ?? q.a)[i]) + ex(q, i) + m; return [Math.max(0, Math.floor((a - lo[i]) / step)), Math.min(N[i] - 1, Math.ceil((b - lo[i]) / step))]; });
    for (let l = R[2][0]; l <= R[2][1]; l++) for (let j = R[1][0]; j <= R[1][1]; j++) for (let i = R[0][0]; i <= R[0][1]; i++) {
      const n = id(i, j, l), d = F[n]; let e = dist(q, lo[0] + i * step, lo[1] + j * step, lo[2] + l * step);
      if (q.cut) { e = -e; const h = Math.max(kk - Math.abs(d - e), 0) / kk; F[n] = Math.max(d, e) + h * h * kk * 0.25; } else { const h = Math.max(kk - Math.abs(d - e), 0) / kk; F[n] = Math.min(d, e) - h * h * kk * 0.25; }
    }
  }
  if (rough) for (let l = 0; l < nz; l++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const n = id(i, j, l); if (Math.abs(F[n]) < step * 5) F[n] -= rough(lo[0] + i * step, lo[1] + j * step, lo[2] + l * step); }
  const V = new Int32Array(F.length).fill(-1), pos = [], idx = [], E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]], f = new Float32Array(8);
  for (let l = 0; l < nz - 1; l++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let mask = 0; for (let n = 0; n < 8; n++) { f[n] = F[id(i + (n & 1), j + ((n >> 1) & 1), l + (n >> 2))]; if (f[n] < 0) mask |= 1 << n; }
    if (!mask || mask === 255) continue;
    let x = 0, y = 0, z = 0, c = 0; for (const [p, q] of E) if (f[p] < 0 !== f[q] < 0) { const u = f[p] / (f[p] - f[q]); x += lerp(p & 1, q & 1, u); y += lerp((p >> 1) & 1, (q >> 1) & 1, u); z += lerp(p >> 2, q >> 2, u); c++; }
    V[id(i, j, l)] = pos.length / 3; pos.push(lo[0] + (i + x / c) * step, lo[1] + (j + y / c) * step, lo[2] + (l + z / c) * step);
  }
  const quad = (a, b, c, d, flip) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; flip ? idx.push(a, c, b, a, d, c) : idx.push(a, b, c, a, c, d); };
  for (let l = 1; l < nz - 1; l++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const s = F[id(i, j, l)] < 0;
    if (s !== F[id(i + 1, j, l)] < 0) quad(V[id(i, j - 1, l - 1)], V[id(i, j, l - 1)], V[id(i, j, l)], V[id(i, j - 1, l)], !s);
    if (s !== F[id(i, j + 1, l)] < 0) quad(V[id(i - 1, j, l - 1)], V[id(i - 1, j, l)], V[id(i, j, l)], V[id(i, j, l - 1)], !s);
    if (s !== F[id(i, j, l + 1)] < 0) quad(V[id(i - 1, j - 1, l)], V[id(i, j - 1, l)], V[id(i, j, l)], V[id(i - 1, j, l)], !s);
  }
  const n = pos.length / 3, clr = new Float32Array(n * 3), hr = new Float32Array(n), body = solid.filter((q) => !q.cut), sc = body.map((q) => C(q.c ?? 0xffffff)), pc = paint.map((q) => (q.c == null ? null : C(q.c)));
  for (let v = 0; v < n; v++) {
    const x = pos[v * 3], y = pos[v * 3 + 1], z = pos[v * 3 + 2]; let r = 0, g = 0, b = 0, w = 1e-9, fl = 0;
    for (let i = 0; i < body.length; i++) { const q = body[i], a = Math.exp(-dist(q, x, y, z) * sharp); w += a; r += sc[i].r * a; g += sc[i].g * a; b += sc[i].b * a; fl += (q.hair ?? 1) * a; }
    r /= w; g /= w; b /= w; fl /= w;
    paint.forEach((q, i) => { const so = q.soft ?? 0.02, a = (1 - sm(-so, so, dist(q, x, y, z))) * (q.o ?? 1); if (pc[i]) { r = lerp(r, pc[i].r, a); g = lerp(g, pc[i].g, a); b = lerp(b, pc[i].b, a); } if (q.hair !== undefined) fl = lerp(fl, q.hair, a); });
    clr.set([r, g, b], v * 3); hr[v] = fl;
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute("color", new THREE.BufferAttribute(clr, 3)); geo.setAttribute("hair", new THREE.BufferAttribute(hr, 1)); geo.setIndex(idx); geo.computeVertexNormals();
  return geo;
}
/** Fine bumps for any material, from noise in the object's own space: skin pores, shell, cast bronze. */
export function grain(mat, { scale = 60, amp = 0.35, spots = 0 } = {}) {
  mat.onBeforeCompile = (s) => {
    s.vertexShader = `varying vec3 vOb;\n${s.vertexShader}`.replace("#include <begin_vertex>", "#include <begin_vertex>\n vOb = position;");
    s.fragmentShader = `varying vec3 vOb;
      float gh(vec3 p) { p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
      float gn(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(gh(i), gh(i + vec3(1,0,0)), f.x), mix(gh(i + vec3(0,1,0)), gh(i + vec3(1,1,0)), f.x), f.y), mix(mix(gh(i + vec3(0,0,1)), gh(i + vec3(1,0,1)), f.x), mix(gh(i + vec3(0,1,1)), gh(i + vec3(1,1,1)), f.x), f.y), f.z); }
      float gf(vec3 p) { return gn(p) * 0.6 + gn(p * 2.7) * 0.4; }\n${s.fragmentShader}`
      .replace("#include <color_fragment>", `#include <color_fragment>\n float gs = gf(vOb * ${(scale * 0.18).toFixed(2)}); diffuseColor.rgb *= mix(1.0, 0.45 + 1.1 * gs, ${spots.toFixed(2)});`)
      .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>\n { vec3 gp = vOb * ${scale.toFixed(1)}; float g0 = gf(gp); vec3 gd = vec3(gf(gp + vec3(0.25,0,0)) - g0, gf(gp + vec3(0,0.25,0)) - g0, gf(gp + vec3(0,0,0.25)) - g0); normal = normalize(normal - ${amp.toFixed(2)} * 3.0 * (normalMatrix2 * gd)); }`)
      .replace("void main() {", "uniform mat3 normalMatrix2;\nvoid main() {");
    s.uniforms.normalMatrix2 = { value: new THREE.Matrix3() }; mat.userData.nm = s.uniforms.normalMatrix2;
  };
  mat.customProgramCacheKey = () => `grain${scale}/${amp}/${spots}`;
  return mat;
}
/** A mesh whose grain() bumps turn with it. */
export function solidMesh(geo, mat, parent = null) {
  const o = new THREE.Mesh(geo, mat); o.castShadow = o.receiveShadow = true; o.onBeforeRender = (r, s, cam) => { if (mat.userData.nm) mat.userData.nm.value.getNormalMatrix(o.modelViewMatrix.multiplyMatrices(cam.matrixWorldInverse, o.matrixWorld)); mat.uniformsNeedUpdate = true; }; parent?.add(o); return o;
}
/**
 * Hair: n separate curved hairs growing out of the skin where `hair` > 0. flow(x, y, z) = the way they are combed;
 * lift = how much they stand up, len may be a function (x, y, z) => length.
 */
export function coat(geo, { n = 40000, len = 0.04, width = 0.0035, lift = 0.35, droop = 0.25, curl = 0, seed = 1, flow = () => [0, -0.6, -1], tint = 0.3, segs = 3, rough = 0.75, shade = 0.55 } = {}) {
  n = Math.round(n * 0.11); width *= 2.8; segs = Math.min(segs, 3); // web copy
  const P = geo.attributes.position.array, Nn = geo.attributes.normal.array, K = geo.attributes.color.array, HR = geo.attributes.hair.array, I = geo.index.array, T = I.length / 3, cum = new Float32Array(T), R = rnd(seed); let sum = 0;
  for (let t = 0; t < T; t++) { const a = I[t * 3] * 3, b = I[t * 3 + 1] * 3, c = I[t * 3 + 2] * 3, ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2]; sum += Math.sqrt((uy * vz - uz * vy) ** 2 + (uz * vx - ux * vz) ** 2 + (ux * vy - uy * vx) ** 2) * (HR[I[t * 3]] > 0.08 ? 1 : 0); cum[t] = sum; }
  const vn = segs * 2 + 1, pos = new Float32Array(n * vn * 3), nor = new Float32Array(n * vn * 3), col = new Float32Array(n * vn * 3), idx = new Uint32Array(n * (segs * 2 - 1) * 3); let ii = 0;
  for (let h = 0; h < n; h++) {
    const x = R() * sum; let lo = 0, hi = T - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (cum[m] < x) lo = m + 1; else hi = m; }
    let u = R(), v = R(); if (u + v > 1) { u = 1 - u; v = 1 - v; } const w = 1 - u - v, a = I[lo * 3], b = I[lo * 3 + 1], c = I[lo * 3 + 2], mix = (A, i) => A[a * 3 + i] * w + A[b * 3 + i] * u + A[c * 3 + i] * v;
    const p = [mix(P, 0), mix(P, 1), mix(P, 2)], q = [mix(Nn, 0), mix(Nn, 1), mix(Nn, 2)], ql = Math.hypot(...q) || 1; q[0] /= ql; q[1] /= ql; q[2] /= ql;
    const ha = HR[a] * w + HR[b] * u + HR[c] * v, L = (typeof len === "function" ? len(p[0], p[1], p[2]) : len) * ha * (0.65 + R() * 0.6), fl = flow(p[0], p[1], p[2]), cl = 0.28, nx = noise(p[0] * 14 + seed, p[1] * 14, p[2] * 14) * cl;
    let d = [fl[0] + (R() - 0.5) * 0.3 + nx, fl[1] + (R() - 0.5) * 0.3 - nx, fl[2] + (R() - 0.5) * 0.3 + noise(p[2] * 14, p[0] * 14 + seed, p[1] * 14) * cl]; const dn = d[0] * q[0] + d[1] * q[1] + d[2] * q[2]; d = d.map((e, i) => e - q[i] * dn); const dl = Math.hypot(...d) || 1; d = d.map((e, i) => (e / dl) * (1 - lift) + q[i] * lift);
    // The hair's width lies across its direction, half turned to the skin.
    let s = [d[1] * q[2] - d[2] * q[1], d[2] * q[0] - d[0] * q[2], d[0] * q[1] - d[1] * q[0]]; const sl = Math.hypot(...s) || 1; const tw = (R() - 0.5) * 0.9; s = s.map((e, i) => (e / sl) * Math.cos(tw) + q[i] * Math.sin(tw));
    const k = 1 - tint + R() * tint * 1.7, cr = mix(K, 0) * k, cg = mix(K, 1) * k, cb = mix(K, 2) * k, W = width * (0.7 + R() * 0.6), ph = R() * 6.28, base = h * vn;
    for (let g = 0; g <= segs; g++) {
      const f = g / segs, dr = droop * f * f * L, cu = curl ? Math.sin(f * 7 + ph) * curl * L * f : 0, x0 = p[0] + d[0] * L * f + s[0] * cu, y0 = p[1] + d[1] * L * f - dr + s[1] * cu, z0 = p[2] + d[2] * L * f + s[2] * cu, sh = lerp(shade, 1.12, f), hw = (W * (1 - f * 0.75)) / 2;
      for (const e of g === segs ? [0] : [-1, 1]) { const i = (base + g * 2 + (e > 0 ? 1 : 0)) * 3; pos[i] = x0 + s[0] * hw * e; pos[i + 1] = y0 + s[1] * hw * e; pos[i + 2] = z0 + s[2] * hw * e; nor[i] = q[0] + d[0] * 0.25; nor[i + 1] = q[1] + d[1] * 0.25 + 0.05; nor[i + 2] = q[2] + d[2] * 0.25; col[i] = cr * sh; col[i + 1] = cg * sh; col[i + 2] = cb * sh; }
      if (g < segs - 1) { const o = base + g * 2; idx[ii++] = o; idx[ii++] = o + 1; idx[ii++] = o + 2; idx[ii++] = o + 1; idx[ii++] = o + 3; idx[ii++] = o + 2; } else if (g === segs - 1) { const o = base + g * 2; idx[ii++] = o; idx[ii++] = o + 1; idx[ii++] = o + 2; }
    }
  }
  const G = new THREE.BufferGeometry(); G.setAttribute("position", new THREE.BufferAttribute(pos, 3)); G.setAttribute("normal", new THREE.BufferAttribute(nor, 3)); G.setAttribute("color", new THREE.BufferAttribute(col, 3)); G.setIndex(new THREE.BufferAttribute(idx, 1));
  // Both sides shine like the outside: a hair has no dark back.
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: rough, side: THREE.DoubleSide }); mat.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace("#include <normal_fragment_begin>", "vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;"); }; mat.customProgramCacheKey = () => "hair";
  const o = new THREE.Mesh(G, mat); o.castShadow = false; o.receiveShadow = true; o.frustumCulled = false; return o;
}
/** Skin + hair in one group. */
export function pelt(geo, hair = {}, skin = {}) {
  const g = new THREE.Group(); solidMesh(geo, grain(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, color: 0xb8b0a8, ...skin }), { scale: 90, amp: 0.25 }), g);
  for (const h of Array.isArray(hair) ? hair : [hair]) g.add(coat(geo, h)); return g;
}
/** A horn: rings along a curve. path(u) → [x, y, z], rad(u), ridge(u) → extra thickness, c1 → c2 colours. */
export function horn(path, rad, { ridge = () => 0, c1 = 0x4a3a2a, c2 = 0x1c1612, n = 220, flat = 1, rough = 0.5 } = {}) {
  const cv = new THREE.CatmullRomCurve3(Array.from({ length: 40 }, (_, i) => new V3(...path(i / 39)))), M = 26, fr = cv.computeFrenetFrames(n, false), pos = [], col = [], idx = [], a = C(c1), b = C(c2), t = new THREE.Color();
  for (let i = 0; i <= n; i++) { const u = i / n, p = cv.getPointAt(u), rg = ridge(u), r = rad(u) * (1 + rg); for (let j = 0; j < M; j++) { const w = (j / M) * Math.PI * 2, e = 1 + 0.05 * noise(u * 40, Math.cos(w) * 3, Math.sin(w) * 3), x = Math.cos(w) * r * e, y = Math.sin(w) * r * flat * e; pos.push(p.x + fr.normals[i].x * x + fr.binormals[i].x * y, p.y + fr.normals[i].y * x + fr.binormals[i].y * y, p.z + fr.normals[i].z * x + fr.binormals[i].z * y); t.copy(a).lerp(b, u).multiplyScalar(0.72 + rg * 3.2 + 0.25 * noise(u * 90, w * 2, 3)); col.push(t.r, t.g, t.b); } }
  for (let i = 0; i < n; i++) for (let j = 0; j < M; j++) { const q = i * M + j, w = i * M + ((j + 1) % M); idx.push(q, w, q + M, w, w + M, q + M); }
  const G = new THREE.BufferGeometry(); G.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); G.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); G.setIndex(idx); G.computeVertexNormals();
  return solidMesh(G, grain(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: rough, side: THREE.DoubleSide }), { scale: 70, amp: 0.4 }));
}
const flip = (o) => { const g = new THREE.Group(); g.add(o); g.scale.x = -1; return g; };
/** A wet eye looking along +z. pupil: "round" | "slit" (lying, goats) | "wide" (nearly all dark, cattle). */
export function eye(r, iris = 0xc8882a, pupil = "round", white = 0x2a1a12) {
  const S = 256, cv = document.createElement("canvas"); cv.width = cv.height = S; const g = cv.getContext("2d"), hx = (c) => `#${C(c).getHexString()}`;
  g.fillStyle = hx(white); g.fillRect(0, 0, S, S); const R = S * (pupil === "wide" ? 0.45 : 0.37), q = g.createRadialGradient(128, 128, R * 0.15, 128, 128, R); q.addColorStop(0, hx(C(iris).multiplyScalar(1.25))); q.addColorStop(0.65, hx(iris)); q.addColorStop(1, hx(C(iris).multiplyScalar(0.25))); g.fillStyle = q; g.beginPath(); g.arc(128, 128, R, 0, 7); g.fill();
  for (let i = 0; i < 90; i++) { const a = i * 0.0698 + hash(i, 1) * 0.05; g.strokeStyle = i % 2 ? "rgba(0,0,0,.28)" : "rgba(255,230,170,.2)"; g.lineWidth = 1.6; g.beginPath(); g.moveTo(128 + Math.cos(a) * R * 0.35, 128 + Math.sin(a) * R * 0.35); g.lineTo(128 + Math.cos(a) * R * 0.95, 128 + Math.sin(a) * R * 0.95); g.stroke(); }
  g.fillStyle = "#050303"; g.beginPath(); if (pupil === "slit") g.roundRect(128 - R * 0.68, 128 - R * 0.2, R * 1.36, R * 0.4, R * 0.16); else g.arc(128, 128, R * (pupil === "wide" ? 0.72 : 0.36), 0, 7); g.fill();
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; const geo = new THREE.SphereGeometry(r, 48, 32), p = geo.attributes.position, uv = geo.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getZ(i) > 0 ? 0.5 + (p.getX(i) / r) * 0.5 : 0.02, p.getZ(i) > 0 ? 0.5 + (p.getY(i) / r) * 0.5 : 0.02);
  return new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ map: tx, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.02, envMapIntensity: 1.6 }));
}
/** Puts both eyes in a head: at ±x, y, z, looking out along dir. */
function eyes(head, [x, y, z], dir, ...a) { for (const s of [-1, 1]) { const e = eye(...a); e.position.set(s * x, y, z); e.lookAt(new V3(s * (x + dir[0]), y + dir[1], z + dir[2])); head.add(e); } }

/** Body and legs of a hoofed animal. w = width, D = depth of chest. */
function hoofed({ c, belly = c, leg = c, hoof = 0x1a1512, w = 1, thick = 1, neck, hump = 0, tail = true }) {
  const T = thick, L = [
    { a: [0, 0.79, 0.3], r: 0.255 * T, s: [0.82 * w, 1.08, 1.05], c }, { a: [0, 0.77, 0.2], b: [0, 0.76, -0.28], r: 0.25 * T, r2: 0.235 * T, c }, { a: [0, 0.68, -0.02], r: 0.235 * T, s: [0.92 * w, 0.85, 1.5], c: belly },
    { a: [0, 0.82, -0.42], r: 0.225 * T, s: [0.9 * w, 1, 1.02], c }, { a: [0, 0.62, 0.47], r: 0.12 * T, c, s: [0.95, 1.2, 0.8] }, ...neck,
    { m: true, a: [0.13 * w, 0.8, 0.33], b: [0.155 * w, 0.52, 0.36], r: 0.115 * T, r2: 0.072 * T, c }, { m: true, a: [0.155 * w, 0.52, 0.36], b: [0.15 * w, 0.32, 0.33], r: 0.066 * T, r2: 0.046 * T, c: leg, k: 0.03 }, { m: true, a: [0.15 * w, 0.31, 0.335], r: 0.05 * T, s: [0.95, 1.15, 1], c: leg, k: 0.03 }, { m: true, a: [0.15 * w, 0.29, 0.33], b: [0.15 * w, 0.11, 0.335], r: 0.037 * T, r2: 0.034 * T, c: leg, k: 0.025 }, { m: true, a: [0.15 * w, 0.1, 0.345], r: 0.046 * T, c: leg, k: 0.02 },
    { m: true, a: [0.13 * w, 0.76, -0.42], b: [0.17 * w, 0.53, -0.32], r: 0.17 * T, r2: 0.095 * T, c }, { m: true, a: [0.17 * w, 0.53, -0.32], b: [0.155 * w, 0.35, -0.5], r: 0.078 * T, r2: 0.045 * T, c: leg, k: 0.03 }, { m: true, a: [0.155 * w, 0.35, -0.505], r: 0.047 * T, s: [0.85, 1.2, 1.05], c: leg, k: 0.02 }, { m: true, a: [0.155 * w, 0.33, -0.5], b: [0.15 * w, 0.11, -0.45], r: 0.04 * T, r2: 0.035 * T, c: leg, k: 0.025 }, { m: true, a: [0.15 * w, 0.1, -0.44], r: 0.047 * T, c: leg, k: 0.02 },
    ...[0.37, -0.415].map((z) => ({ m: true, a: [0.15 * w - 0.021, 0.035, z], r: 0.045 * T, s: [0.55, 0.95, 1.2], c: hoof, hair: 0, k: 0.006 })), ...[0.37, -0.415].map((z) => ({ m: true, a: [0.15 * w + 0.021, 0.035, z], r: 0.045 * T, s: [0.55, 0.95, 1.2], c: hoof, hair: 0, k: 0.006 })),
    { m: true, a: [0.15 * w, 0.52, -0.42], b: [0.2 * w, 0.68, -0.22], r: 0.03, c, k: 0.09 },
  ];
  if (hump) L.push({ a: [0, 1.02, 0.24], r: hump, s: [0.75, 0.8, 1.15], c, k: 0.12 }); if (tail) L.push({ a: [0, 0.95, -0.62], b: [0, 0.68, -0.69], r: 0.036, r2: 0.022, c });
  return L;
}
const back = (x, y, z) => [x * 0.4, -0.75, -0.9], faceFlow = (x, y, z) => [x * 5, 0.35 - y * 1.5, -1];

/** Mesham: a ram with ridged, rolled horns and a curly fleece. */
export function ram() {
  const W = 0xb9a68a, F = 0x4a3a2c, g = new THREE.Group(), head = new THREE.Group();
  const neck = [{ a: [0, 0.88, 0.4], b: [0, 1.12, 0.6], r: 0.2, r2: 0.15, c: W }], curlF = (x, y, z) => [noise(x * 9, y * 9, z * 9) * 2, noise(y * 9, z * 9, x * 9) * 2 - 0.5, noise(z * 9, x * 9, y * 9) * 2];
  const body = sculpt([...hoofed({ c: W, leg: F, neck, w: 1.08 }), { paint: true, a: [0, 0.18, 0], r: 0.25, s: [3, 1.0, 4], c: F, hair: 0.3, soft: 0.05 }], { step: 0.016, rough: (x, y, z) => (y > 0.42 ? 0.018 * noise(x * 13, y * 13, z * 13) + 0.008 * noise(x * 30, y * 30, z * 30) : 0) });
  g.add(pelt(body, [{ n: 60000, len: (x, y) => (y > 0.42 ? 0.075 : 0.03), width: 0.0045, lift: 0.55, curl: 0.32, droop: 0.15, flow: curlF, segs: 5, tint: 0.35, shade: 0.4 }]));
  const hg = sculpt([
    { a: [0, 0.02, 0], r: 0.125, s: [0.92, 1, 1.05], c: F }, { a: [0, 0.0, 0.06], b: [0, -0.115, 0.27], r: 0.1, r2: 0.066, c: F }, { a: [0, -0.02, 0.13], b: [0, -0.085, 0.27], r: 0.07, r2: 0.05, c: F }, { a: [0, -0.135, 0.29], r: 0.068, s: [0.98, 0.82, 0.95], c: 0x30241c, hair: 0.5 }, { a: [0, -0.08, 0.05], b: [0, -0.175, 0.24], r: 0.07, r2: 0.036, c: F },
    { m: true, a: [0.066, 0.045, 0.105], r: 0.04, s: [0.9, 0.7, 1.1], c: F, k: 0.03 }, { m: true, a: [0.078, -0.022, 0.115], r: 0.03, s: [0.8, 0.6, 1.2], c: F, k: 0.02 }, { cut: true, m: true, a: [0.1, 0.012, 0.128], r: 0.022, k: 0.012 },
    { m: true, a: [0.11, -0.01, -0.02], b: [0.25, -0.075, -0.0], r: 0.036, r2: 0.012, c: F, k: 0.03 }, { m: true, a: [0.17, -0.03, 0.0], r: 0.05, s: [1.3, 0.55, 0.4], c: F, k: 0.02 },
    { cut: true, m: true, a: [0.028, -0.115, 0.352], b: [0.045, -0.1, 0.33], r: 0.009, k: 0.008 }, { cut: true, m: true, a: [0, -0.158, 0.36], b: [0.055, -0.15, 0.27], r: 0.005, k: 0.006 },
    { paint: true, m: true, a: [0.034, -0.11, 0.35], r: 0.02, c: 0x120c0a, hair: 0 }, { paint: true, m: true, a: [0.095, 0.012, 0.125], r: 0.032, c: 0x140d0a, hair: 0, soft: 0.01 }, { paint: true, a: [0, 0.12, 0.02], r: 0.09, c: W, soft: 0.05 },
  ], { step: 0.0075, blend: 0.04, sharp: 90 });
  head.add(pelt(hg, [{ n: 26000, len: 0.02, width: 0.0026, lift: 0.18, flow: faceFlow, seed: 3 }]));
  eyes(head, [0.079, 0.012, 0.112], [0.9, 0.05, 0.62], 0.0225, 0xc98a2c, "slit");
  const path = (u) => { const a = u * Math.PI * 2 * 1.18, R = 0.185 * (1 - 0.42 * u); return [0.055 + 0.035 * Math.sin(Math.min(1, u * 3) * 1.57) + 0.2 * u * u + 0.05 * u, -0.055 + Math.cos(a - 0.12) * R, -0.035 - Math.sin(a - 0.12) * R * 1.02]; };
  const mk = () => horn(path, (u) => 0.066 * (1 - u) ** 0.62 + 0.006, { ridge: (u) => 0.11 * Math.abs(Math.sin(u * 74)) ** 0.7 * (1 - u * 0.7), c1: 0xa08058, c2: 0x5a4630, flat: 0.82, n: 420 }); head.add(mk(), flip(mk()));
  head.position.set(0, 1.2, 0.68); head.rotation.x = 0.12; g.add(head);
  return { group: g, head };
}
/** Rishabam: a heavy bull, dewlap, hump, sweeping horns. */
export function bull() {
  const B = 0x33241b, g = new THREE.Group(), head = new THREE.Group();
  const neck = [{ a: [0, 0.92, 0.36], b: [0, 1.06, 0.62], r: 0.25, r2: 0.175, c: B }, { a: [0, 0.72, 0.52], b: [0, 0.94, 0.74], r: 0.07, r2: 0.05, c: B, k: 0.1 }];
  const body = sculpt([...hoofed({ c: B, belly: 0x46342a, leg: 0x1c1410, neck, w: 1.15, thick: 1.17, hump: 0.2 }), { paint: true, a: [0, 0.2, 0], r: 0.2, s: [4, 1.4, 5], c: 0x17110e, soft: 0.08 }], { step: 0.016, blend: 0.06, rough: (x, y, z) => 0.006 * noise(x * 8, y * 8, z * 8) + (z > 0.35 && y < 1.1 ? 0.012 * Math.sin(z * 55 + y * 40 + noise(x * 6, y * 6, z * 6) * 3) * sm(1.1, 0.85, y) : 0) });
  g.add(pelt(body, [{ n: 70000, len: 0.03, width: 0.0034, lift: 0.12, flow: back, tint: 0.3 }], { roughness: 0.5 }));
  const hg = sculpt([
    { a: [0, 0.05, 0], r: 0.155, s: [1, 0.95, 0.95], c: B }, { a: [0, 0.0, 0.08], b: [0, -0.14, 0.33], r: 0.13, r2: 0.095, c: B }, { a: [0, -0.175, 0.36], r: 0.1, s: [1.12, 0.85, 0.85], c: 0x191210, hair: 0 }, { a: [0, -0.1, 0.05], b: [0, -0.235, 0.28], r: 0.085, r2: 0.05, c: B },
    { m: true, a: [0.1, 0.05, 0.11], r: 0.048, s: [0.8, 0.7, 1.2], c: B, k: 0.04 }, { m: true, a: [0.112, -0.03, 0.125], r: 0.034, s: [0.7, 0.6, 1.2], c: B, k: 0.025 }, { cut: true, m: true, a: [0.137, 0.008, 0.138], r: 0.025, k: 0.014 },
    { m: true, a: [0.14, 0.04, -0.05], b: [0.31, -0.02, -0.03], r: 0.045, r2: 0.016, c: B, k: 0.03 }, { m: true, a: [0.22, 0.01, -0.035], r: 0.06, s: [1.35, 0.65, 0.4], c: B, k: 0.02 },
    { cut: true, m: true, a: [0.052, -0.155, 0.44], b: [0.082, -0.14, 0.405], r: 0.017, k: 0.012 }, { cut: true, m: true, a: [0, -0.215, 0.44], b: [0.085, -0.205, 0.33], r: 0.006, k: 0.008 },
    { paint: true, m: true, a: [0.065, -0.15, 0.425], r: 0.026, c: 0x050303, hair: 0 }, { paint: true, m: true, a: [0.13, 0.008, 0.135], r: 0.036, c: 0x0c0706, hair: 0, soft: 0.01 }, { paint: true, a: [0, 0.13, 0.08], r: 0.1, c: 0x2a1b12, soft: 0.05 },
  ], { step: 0.0085, blend: 0.05, sharp: 80, rough: (x, y, z) => (z > 0.33 ? 0.0025 * noise(x * 60, y * 60, z * 60) : 0) });
  head.add(pelt(hg, [{ n: 30000, len: (x, y, z) => (y > 0.1 && z < 0.16 ? 0.05 : 0.02), width: 0.003, lift: 0.2, curl: 0.12, flow: faceFlow, seed: 5, segs: 4 }], { roughness: 0.42 }));
  eyes(head, [0.113, 0.008, 0.123], [0.95, 0.02, 0.6], 0.0255, 0x3a1c0c, "wide", 0x6a5548);
  const path = (u) => [0.08 + 0.33 * Math.sin(u * 1.75), 0.14 - 0.03 * Math.sin(u * 3.1) + 0.3 * u ** 2.1, -0.03 + 0.24 * u ** 1.6]; const mk = () => horn(path, (u) => 0.052 * (1 - u) ** 0.55 + 0.004, { ridge: (u) => (u < 0.3 ? 0.03 * Math.sin(u * 160) * (1 - u / 0.3) : 0), c1: 0xd8c8a4, c2: 0x17120e, rough: 0.3 }); head.add(mk(), flip(mk()));
  head.position.set(0, 1.12, 0.78); head.rotation.x = 0.16; g.add(head);
  return { group: g, head };
}
/** Magaram: a mountain goat with long sabre horns and a beard. */
export function ibex() {
  const B = 0xcfc4b2, D = 0x5a4634, g = new THREE.Group(), head = new THREE.Group();
  const neck = [{ a: [0, 0.9, 0.38], b: [0, 1.2, 0.58], r: 0.165, r2: 0.115, c: B }];
  const body = sculpt([...hoofed({ c: B, belly: 0xe2dacb, leg: D, neck, w: 0.95, thick: 0.95 }), { paint: true, a: [0, 1.06, 0.3], b: [0, 1.0, -0.6], r: 0.05, c: D, soft: 0.04 }, { paint: true, a: [0, 0.2, 0], r: 0.2, s: [3, 1.3, 5], c: 0x4a3828, soft: 0.07 }], { step: 0.016 });
  g.add(pelt(body, [{ n: 75000, len: (x, y) => (y < 0.72 && y > 0.45 ? 0.11 : y > 0.45 ? 0.065 : 0.025), width: 0.0036, lift: 0.2, droop: 0.5, flow: back, segs: 4 }]));
  const hg = sculpt([
    { a: [0, 0.03, 0], r: 0.112, s: [0.9, 1, 1.05], c: B }, { a: [0, 0.0, 0.06], b: [0, -0.115, 0.25], r: 0.088, r2: 0.054, c: B }, { a: [0, -0.128, 0.268], r: 0.058, s: [0.95, 0.85, 0.95], c: 0xa89478, hair: 0.5 }, { a: [0, -0.07, 0.05], b: [0, -0.165, 0.22], r: 0.062, r2: 0.032, c: B },
    { m: true, a: [0.06, 0.05, 0.1], r: 0.036, s: [0.9, 0.7, 1.1], c: B, k: 0.03 }, { m: true, a: [0.07, -0.016, 0.108], r: 0.026, s: [0.8, 0.6, 1.2], c: B, k: 0.02 }, { cut: true, m: true, a: [0.09, 0.018, 0.12], r: 0.02, k: 0.012 },
    { m: true, a: [0.1, 0.02, -0.03], b: [0.25, 0.0, -0.02], r: 0.032, r2: 0.01, c: B, k: 0.03 }, { m: true, a: [0.17, 0.012, -0.02], r: 0.046, s: [1.4, 0.55, 0.35], c: B, k: 0.02 },
    { cut: true, m: true, a: [0.022, -0.112, 0.325], b: [0.038, -0.098, 0.305], r: 0.0075, k: 0.007 }, { cut: true, m: true, a: [0, -0.15, 0.33], b: [0.046, -0.142, 0.25], r: 0.0045, k: 0.005 },
    { paint: true, m: true, a: [0.028, -0.107, 0.322], r: 0.017, c: 0x1a100c, hair: 0 }, { paint: true, m: true, a: [0.086, 0.018, 0.117], r: 0.028, c: 0x1a120d, hair: 0, soft: 0.009 }, { paint: true, m: true, a: [0.07, 0.03, 0.12], b: [0.035, -0.09, 0.27], r: 0.012, c: D, soft: 0.02 },
  ], { step: 0.007, blend: 0.04, sharp: 90 });
  head.add(pelt(hg, [{ n: 26000, len: 0.022, width: 0.0025, lift: 0.18, flow: faceFlow, seed: 8 }]));
  const chin = sculpt([{ a: [0, -0.165, 0.17], b: [0, -0.185, 0.235], r: 0.026, c: 0x8a765c }], { step: 0.008 }); head.add(coat(chin, { n: 2600, len: 0.22, width: 0.004, lift: 0.03, droop: 0.25, flow: (x) => [-x * 6, -1.6, -0.35], segs: 6, seed: 9 }));
  eyes(head, [0.073, 0.018, 0.105], [0.9, 0.05, 0.62], 0.0205, 0xd9a83a, "slit");
  const path = (u) => { const a = u * 1.9; return [0.036 + 0.13 * u ** 1.4, 0.1 + Math.sin(a) * 0.42, -0.02 - (1 - Math.cos(a)) * 0.4]; }; const mk = () => horn(path, (u) => 0.044 * (1 - u) ** 0.6 + 0.005, { ridge: (u) => 0.2 * Math.max(0, Math.sin(u * 95)) ** 2 * (1 - u), c1: 0x6a553c, c2: 0x2a2018, flat: 0.75, n: 380 }); head.add(mk(), flip(mk()));
  head.position.set(0, 1.29, 0.64); head.rotation.x = 0.05; g.add(head);
  return { group: g, head };
}
/** Simmam: a lion with a deep, dark-tipped mane. cub = the kitten he becomes before mother. */
export function lion() {
  const T = 0xb98848, P = 0xe6d2ac, M = 0x6b3a18, g = new THREE.Group(), head = new THREE.Group();
  const paw = (x, z) => [{ m: true, a: [x, 0.05, z], r: 0.07, s: [0.95, 0.72, 1.2], c: T, k: 0.03 }, ...[-0.036, -0.012, 0.012, 0.036].map((d) => ({ m: true, a: [x + d, 0.035, z + 0.075], r: 0.022, s: [0.85, 1, 1.2], c: 0xc99a5c, k: 0.012 }))];
  const body = sculpt([
    { a: [0, 0.76, 0.3], r: 0.25, s: [0.85, 1.05, 1.05], c: T }, { a: [0, 0.75, 0.2], b: [0, 0.75, -0.34], r: 0.225, r2: 0.2, c: T }, { a: [0, 0.64, -0.05], r: 0.18, s: [0.95, 0.8, 1.8], c: P }, { a: [0, 0.77, -0.46], r: 0.205, s: [0.9, 1, 1], c: T }, { a: [0, 0.86, 0.36], b: [0, 1.04, 0.55], r: 0.2, r2: 0.17, c: M },
    { m: true, a: [0.14, 0.78, 0.33], b: [0.16, 0.45, 0.35], r: 0.12, r2: 0.078, c: T }, { m: true, a: [0.16, 0.45, 0.35], b: [0.155, 0.1, 0.36], r: 0.07, r2: 0.056, c: T, k: 0.03 }, ...paw(0.155, 0.39),
    { m: true, a: [0.13, 0.72, -0.45], b: [0.17, 0.5, -0.34], r: 0.17, r2: 0.1, c: T }, { m: true, a: [0.17, 0.5, -0.34], b: [0.16, 0.28, -0.53], r: 0.08, r2: 0.05, c: T, k: 0.03 }, { m: true, a: [0.16, 0.28, -0.53], b: [0.155, 0.08, -0.47], r: 0.048, r2: 0.048, c: T, k: 0.03 }, ...paw(0.155, -0.43),
    { a: [0, 0.86, -0.64], b: [0.08, 0.5, -0.86], r: 0.03, r2: 0.022, c: T }, { a: [0.08, 0.5, -0.86], b: [0.2, 0.34, -0.9], r: 0.022, r2: 0.05, c: 0x2a1710 },
  ], { step: 0.016, blend: 0.055, rough: (x, y, z) => 0.005 * noise(x * 9, y * 9, z * 9) });
  g.add(pelt(body, [{ n: 65000, len: 0.034, width: 0.0034, lift: 0.14, flow: back }]));
  const hg = sculpt([
    { a: [0, 0.04, 0], r: 0.165, s: [1, 0.95, 0.95], c: T }, { a: [0, 0.06, 0.1], b: [0, -0.05, 0.3], r: 0.074, r2: 0.06, c: T, k: 0.045 }, { m: true, a: [0.048, -0.116, 0.27], r: 0.069, s: [1, 0.86, 1], c: P, hair: 0.7, k: 0.03 }, { a: [0, -0.19, 0.225], r: 0.056, s: [1.1, 0.8, 0.95], c: 0xe6d6ba, k: 0.035 }, { m: true, a: [0.092, -0.06, 0.08], r: 0.08, c: T },
    { m: true, a: [0.045, 0.072, 0.158], b: [0.115, 0.09, 0.115], r: 0.031, r2: 0.033, c: T, k: 0.025 }, { cut: true, m: true, a: [0.074, 0.042, 0.168], r: 0.021, s: [1.35, 0.72, 1], k: 0.012 }, { m: true, a: [0.021, -0.05, 0.342], r: 0.031, s: [1.1, 0.72, 0.62], c: 0x3a1c17, hair: 0, k: 0.016 }, { a: [0, -0.066, 0.342], r: 0.025, s: [1, 0.9, 0.7], c: 0x3a1c17, hair: 0, k: 0.014 }, { a: [0, -0.08, 0.344], b: [0, -0.106, 0.336], r: 0.012, c: 0x24110e, hair: 0, k: 0.01 },
    { m: true, a: [0.15, 0.185, 0.0], r: 0.066, s: [1, 1, 0.45], c: 0x8a5a2c, k: 0.03 }, { cut: true, m: true, a: [0.152, 0.185, 0.042], r: 0.038, k: 0.02 },
    { cut: true, m: true, a: [0.026, -0.055, 0.364], r: 0.011, k: 0.008 }, { cut: true, a: [0, -0.1, 0.348], b: [0, -0.152, 0.335], r: 0.006, k: 0.008 }, { cut: true, m: true, a: [0, -0.158, 0.332], b: [0.092, -0.182, 0.235], r: 0.01, k: 0.01 },
    { paint: true, m: true, a: [0.072, 0.045, 0.16], r: 0.04, s: [1.3, 0.85, 1], c: 0x1a0e08, hair: 0, soft: 0.009 }, { paint: true, m: true, a: [0.045, 0.03, 0.19], b: [0.04, -0.045, 0.255], r: 0.009, c: 0x3a2010, soft: 0.012 }, { paint: true, a: [0, -0.053, 0.357], r: 0.042, s: [1.25, 0.72, 0.8], c: 0x3a1c17, hair: 0, soft: 0.006 }, { paint: true, m: true, a: [0, -0.158, 0.326], b: [0.09, -0.182, 0.235], r: 0.015, c: 0x1c0f0a, hair: 0, soft: 0.007 }, { paint: true, m: true, a: [0.075, 0.012, 0.165], r: 0.022, s: [1.3, 0.5, 1], c: P, soft: 0.012 },
  ], { step: 0.0075, blend: 0.045, sharp: 80 });
  head.add(pelt(hg, [{ n: 34000, len: (x, y, z) => (z > 0.17 ? 0.012 : 0.026), width: 0.0026, lift: 0.14, flow: faceFlow, seed: 11 }], { roughness: 0.5 }));
  eyes(head, [0.075, 0.042, 0.139], [0.16, -0.05, 1], 0.0255, 0x9a5a0c, "round", 0x1a0f0a);
  // Whiskers
  const wh = new THREE.MeshStandardMaterial({ color: 0xf5efe2, roughness: 0.4 }); for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const y = -0.108 - (i % 3) * 0.016, a = 0.25 - (i % 3) * 0.16, l = 0.15 + hash(i, 4) * 0.07; const o = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new V3(s * (0.07 + Math.floor(i / 3) * 0.012), y, 0.265 - Math.floor(i / 3) * 0.02), new V3(s * (0.07 + l * 0.6), y + a * 0.05, 0.27), new V3(s * (0.07 + l), y + a * 0.05 - 0.03, 0.24)]), 10, 0.0011, 4), wh); head.add(o); }
  // The mane: three layers of long hair, light at the face, dark behind and below.
  const mane = (blobs, o) => coat(sculpt(blobs, { step: 0.022, blend: 0.08 }), { width: 0.0062, segs: 7, tint: 0.4, shade: 0.35, ...o }), out = (cx, cy, dy = -0.35, dz = -0.5) => (x, y, z) => { const l = Math.hypot(x - cx, y - cy) || 1; return [(x - cx) / l, (y - cy) / l + dy, dz]; };
  head.add(mane([{ a: [0, 0.03, -0.045], r: 0.17, s: [1.12, 1.15, 0.6], c: 0xa8692c }, { paint: true, a: [0, -0.04, 0.17], r: 0.118, s: [1, 1.15, 1], hair: 0, soft: 0.02 }], { n: 17000, len: 0.2, lift: 0.35, droop: 0.3, flow: out(0, 0.02), seed: 21 }));
  head.add(mane([{ a: [0, 0.0, -0.13], r: 0.2, s: [1.1, 1.15, 0.8], c: 0x7a431b }, { a: [0, -0.17, -0.06], r: 0.17, s: [1.05, 1, 0.8], c: 0x5a3016 }, { paint: true, a: [0, 0.0, 0.17], r: 0.14, hair: 0, soft: 0.02 }], { n: 20000, len: 0.3, lift: 0.3, droop: 0.45, flow: out(0, 0.05), seed: 22 }));
  g.add(mane([{ a: [0, 0.95, 0.42], r: 0.25, s: [1.05, 1.15, 0.9], c: 0x4a2612 }, { a: [0, 0.7, 0.5], r: 0.17, s: [1, 1.2, 0.8], c: 0x3a1d0e }], { n: 22000, len: 0.3, lift: 0.22, droop: 0.4, flow: (x, y, z) => [x * 2, -1, -0.35], seed: 23 }));
  head.position.set(0, 1.14, 0.62); g.add(head);
  return { group: g, head };
}

// ───────────── shell and scale animals ─────────────
const shell = (o = {}, g = {}) => grain(new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.34, clearcoat: 0.7, clearcoatRoughness: 0.18, ...o }), { scale: 45, amp: 0.4, spots: 0.35, ...g });
/** Kadagam: a wet rock crab. snap(v), sway(t). */
export function rockCrab() {
  const T = 0xb5371a, L = 0xe0662c, B = 0xe8c49a, K = 0x1c1210, g = new THREE.Group(), leg = [];
  for (let i = 0; i < 4; i++) { const a = 0.5 - i * 0.42, z = 0.13 - i * 0.1, c = Math.cos(a), s = Math.sin(a), q = i === 0 ? 0.92 : i === 3 ? 0.88 : 1; const p = [[0.27, 0.27, z], [0.27 + c * 0.24 * q, 0.42, z + s * 0.24], [0.27 + c * 0.4 * q, 0.27, z + s * 0.42], [0.27 + c * 0.5 * q, 0.02, z + s * 0.54]]; leg.push({ m: true, a: p[0], b: p[1], r: 0.05, r2: 0.036, c: T, k: 0.02 }, { m: true, a: p[1], b: p[2], r: 0.037, r2: 0.028, c: L, k: 0.01 }, { m: true, a: p[2], b: p[3], r: 0.027, r2: 0.005, c: K, k: 0.008 }); }
  const teeth = Array.from({ length: 6 }, (_, i) => { const a = 0.28 + i * 0.2; return { m: true, a: [Math.sin(a) * 0.37, 0.31, Math.cos(a) * 0.235 - 0.0], b: [Math.sin(a) * 0.43, 0.32, Math.cos(a) * 0.29], r: 0.022, r2: 0.004, c: L, k: 0.012 }; });
  solidMesh(sculpt([{ a: [0, 0.31, -0.01], r: 0.36, s: [1.08, 0.34, 0.72], c: T }, { a: [0, 0.35, -0.06], r: 0.26, s: [1.05, 0.4, 0.75], c: 0x8e2412 }, { a: [0, 0.23, 0], r: 0.29, s: [1.05, 0.34, 0.72], c: B }, { m: true, a: [0.12, 0.385, 0.03], r: 0.07, s: [1.2, 0.6, 1], c: T }, { a: [0, 0.27, 0.215], r: 0.075, s: [1.25, 0.75, 0.6], c: B, k: 0.02 }, { m: true, a: [0.03, 0.26, 0.24], b: [0.03, 0.2, 0.25], r: 0.022, r2: 0.014, c: L, k: 0.008 }, ...teeth, ...leg, { cut: true, m: true, a: [0.095, 0.335, 0.25], r: 0.035, k: 0.02 }], { step: 0.011, blend: 0.04, sharp: 70, rough: (x, y, z) => 0.006 * noise(x * 26, y * 26, z * 26) + (y > 0.33 ? 0.004 * Math.max(0, noise(x * 60, y * 60, z * 60)) : 0) }), shell(), g);
  const stalk = new THREE.MeshPhysicalMaterial({ color: 0x9a3a1c, roughness: 0.4 }), blk = new THREE.MeshPhysicalMaterial({ color: 0x070505, roughness: 0.08, clearcoat: 1 });
  for (const s of [-1, 1]) { const o = new THREE.Mesh(new THREE.CapsuleGeometry(0.018, 0.07, 6, 16), stalk); o.position.set(s * 0.1, 0.37, 0.245); o.rotation.z = -s * 0.25; o.castShadow = true; const e = new THREE.Mesh(new THREE.SphereGeometry(0.03, 32, 24), blk); e.scale.set(0.9, 1.25, 0.9); e.position.set(s * 0.112, 0.42, 0.25); g.add(o, e); }
  const claws = [1, -1].map((s) => {
    const c = new THREE.Group(), j = new THREE.Group(), w = new THREE.Group(); c.add(w); w.position.set(0.27, 0.27, 0.16);
    solidMesh(sculpt([{ a: [0, 0, 0], b: [0.17, 0.05, 0.11], r: 0.055, r2: 0.07, c: T }, { a: [0.2, 0.07, 0.16], r: 0.075, c: T }, { a: [0.2, 0.13, 0.24], r: 0.115, s: [0.85, 1.25, 0.8], c: L, k: 0.025 }, { a: [0.18, 0.22, 0.27], b: [0.09, 0.37, 0.31], r: 0.058, r2: 0.013, c: L }, { a: [0.1, 0.36, 0.31], r: 0.022, c: K, k: 0.02 }, ...[0, 1, 2, 3].map((i) => ({ a: [0.175 - i * 0.022, 0.255 + i * 0.032, 0.285], b: [0.2 - i * 0.022, 0.268 + i * 0.032, 0.287], r: 0.014, r2: 0.006, c: 0xf0dcc0, k: 0.006 }))], { step: 0.0095, blend: 0.03, sharp: 90, rough: (x, y, z) => 0.005 * noise(x * 30, y * 30, z * 30) }), shell(), w);
    j.position.set(0.25, 0.2, 0.27); w.add(j); solidMesh(sculpt([{ a: [0, 0, 0], b: [0.03, 0.1, 0.02], r: 0.042, r2: 0.034, c: L }, { a: [0.03, 0.1, 0.02], b: [-0.045, 0.2, 0.035], r: 0.033, r2: 0.01, c: L }, { a: [-0.04, 0.195, 0.035], r: 0.018, c: K, k: 0.02 }], { step: 0.0085, blend: 0.025 }), shell(), j);
    if (s < 0) c.scale.x = -1; g.add(c); return { w, j };
  });
  return { group: g, claws, snap: (v) => claws.forEach(({ j }) => { j.rotation.z = -0.55 * v; }), sway: (t) => claws.forEach(({ w }, i) => { w.rotation.set(Math.sin(t * 2.2 + i * 2) * 0.1, Math.sin(t * 1.7 + i) * 0.1, 0); }) };
}
/** Viruchigam: a black emperor scorpion. sting(0 … 1) strikes forward. */
export function emperor() {
  const K = 0x1b1715, D = 0x3a2a20, g = new THREE.Group(), mat = shell({ color: 0xffffff, roughness: 0.28, clearcoat: 1, sheen: 0 }, { spots: 0.3, amp: 0.45, scale: 55 }), bl = [];
  bl.push({ a: [0, 0.15, 0.27], r: 0.16, s: [0.95, 0.5, 0.95], c: K }, { m: true, a: [0.045, 0.14, 0.41], b: [0.04, 0.12, 0.47], r: 0.034, r2: 0.016, c: D, k: 0.012 });
  for (let i = 0; i < 7; i++) { const w = [0.9, 1.05, 1.14, 1.16, 1.08, 0.92, 0.7][i]; bl.push({ a: [0, 0.155, 0.12 - i * 0.082], r: 0.15, s: [w, 0.52, 0.36], c: K, k: 0.007 }); } bl.push({ a: [0, 0.11, -0.1], r: 0.13, s: [0.95, 0.45, 2.2], c: D });
  for (let i = 0; i < 4; i++) { const a = 0.45 - i * 0.45, z = 0.3 - i * 0.085, c = Math.cos(a), s = Math.sin(a), l = 0.9 + i * 0.09, p = [[0.1, 0.13, z], [0.1 + c * 0.17 * l, 0.27, z + s * 0.2], [0.1 + c * 0.32 * l, 0.17, z + s * 0.4], [0.1 + c * 0.42 * l, 0.015, z + s * 0.55]]; bl.push({ m: true, a: p[0], b: p[1], r: 0.033, r2: 0.027, c: K, k: 0.012 }, { m: true, a: p[1], b: p[2], r: 0.025, r2: 0.018, c: K, k: 0.008 }, { m: true, a: p[2], b: p[3], r: 0.016, r2: 0.006, c: D, k: 0.006 }); }
  solidMesh(sculpt(bl, { step: 0.0095, blend: 0.03, sharp: 80, rough: (x, y, z) => 0.0035 * noise(x * 45, y * 45, z * 45) }), mat, g);
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.013, 20, 16), new THREE.MeshPhysicalMaterial({ color: 0x020202, roughness: 0.05, clearcoat: 1 })); e.position.set(s * 0.02, 0.232, 0.29); g.add(e); }
  const claws = [1, -1].map((s) => { const c = new THREE.Group(), w = new THREE.Group(), j = new THREE.Group(); c.add(w); w.position.set(0.1, 0.13, 0.36); solidMesh(sculpt([{ a: [0, 0, 0], b: [0.17, 0.05, 0.05], r: 0.036, r2: 0.045, c: K, k: 0.015 }, { a: [0.17, 0.05, 0.05], b: [0.2, 0.03, 0.2], r: 0.048, r2: 0.055, c: K, k: 0.015 }, { a: [0.2, 0.03, 0.31], r: 0.1, s: [0.95, 0.68, 1.15], c: K, k: 0.02 }, { a: [0.235, 0.03, 0.4], b: [0.2, 0.03, 0.6], r: 0.043, r2: 0.012, c: K }, ...[0, 1, 2].map((i) => ({ a: [0.215 - i * 0.004, 0.03, 0.44 + i * 0.045], r: 0.02, c: D, k: 0.01 }))], { step: 0.0085, blend: 0.025, rough: (x, y, z) => 0.006 * Math.max(0, noise(x * 48, y * 48, z * 48)) }), mat, w); j.position.set(0.155, 0.03, 0.38); w.add(j); solidMesh(sculpt([{ a: [0, 0, 0], b: [-0.02, 0, 0.1], r: 0.036, r2: 0.028, c: K }, { a: [-0.02, 0, 0.1], b: [0.03, 0, 0.21], r: 0.027, r2: 0.01, c: K }], { step: 0.008, blend: 0.02 }), mat, j); if (s < 0) c.scale.x = -1; g.add(c); return { w, j }; });
  const tail = []; let at = g, pos = [0, 0.16, -0.43]; for (let i = 0; i < 6; i++) { const q = new THREE.Group(); q.position.set(...pos); at.add(q); const l = i === 5 ? 0.11 : 0.13 + i * 0.008; if (i < 5) solidMesh(sculpt([{ a: [0, 0.01, 0], b: [0, l, 0], r: 0.05 - i * 0.003, r2: 0.056 - i * 0.003, c: K }, { m: true, a: [0.035, 0.02, -0.035], b: [0.04, l, -0.04], r: 0.013, c: D, k: 0.012 }], { step: 0.0085, blend: 0.02, rough: (x, y, z) => 0.003 * noise(x * 50, y * 50, z * 50) }), mat, q); else solidMesh(sculpt([{ a: [0, 0.055, 0], r: 0.062, s: [0.9, 1.2, 0.95], c: 0x4a2a1a }, { a: [0, 0.11, 0.01], b: [0, 0.165, 0.05], r: 0.026, r2: 0.014, c: K }, { a: [0, 0.165, 0.05], b: [0, 0.185, 0.12], r: 0.013, r2: 0.003, c: K, k: 0.01 }], { step: 0.007, blend: 0.02 }), mat, q); tail.push(q); at = q; pos = [0, l + 0.012, 0]; }
  const sting = (v) => tail.forEach((q, i) => { q.rotation.x = i ? 0.44 + v * 0.1 : -0.85 + v * 0.45; }); sting(0);
  return { group: g, claws, tail, sting, snap: (v) => claws.forEach(({ j }) => { j.rotation.y = -0.4 * v; }) };
}
/** Meenam: a koi. swim(t) bends it. pat = which pattern. */
export function koi(pat = 1) {
  const W = C(0xf3ead9), O = C(0xe0480e), K = C(0x17130f), g = new THREE.Group(), geo = sculpt([{ a: [0, 0, 0.3], b: [0, 0.01, 0.08], r: 0.085, r2: 0.135 }, { a: [0, 0.01, 0.08], b: [0, 0, -0.38], r: 0.135, r2: 0.045 }, { a: [0, -0.02, 0.1], r: 0.13, s: [0.92, 1.05, 1.7] }, { m: true, a: [0.05, 0.0, 0.27], r: 0.065, s: [0.9, 1, 1.2] }, { a: [0, -0.02, 0.37], r: 0.04, s: [1.2, 0.7, 0.8], k: 0.03 }, { cut: true, a: [0, -0.022, 0.415], r: 0.018, s: [1.6, 0.5, 1], k: 0.01 }, { m: true, a: [0.03, -0.045, 0.375], b: [0.055, -0.085, 0.385], r: 0.008, r2: 0.003, k: 0.01 }], { step: 0.0095, blend: 0.05 });
  const p = geo.attributes.position, col = geo.attributes.color, c = new THREE.Color(); for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = noise(x * 5 + pat * 9, y * 4, z * 6.5 + pat * 3) + y * 1.6, n2 = noise(x * 8 + pat * 21, y * 7, z * 9); c.copy(W); c.lerp(O, sm(0.0, 0.07, n)); if (pat % 2 === 0) c.lerp(K, sm(0.38, 0.44, n2 + y)); if (y < -0.07) c.lerp(W, sm(-0.05, -0.09, y)); const row = z * 34, sc = Math.abs(Math.sin(row + Math.atan2(y, x) * 0) * Math.sin(Math.atan2(y, x) * 11 + Math.floor(row / Math.PI) * 1.57)); if (z < 0.2) c.multiplyScalar(0.72 + 0.32 * sc); col.setXYZ(i, c.r, c.g, c.b); }
  const body = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.12 })); body.castShadow = true; g.add(body);
  const cv = document.createElement("canvas"); cv.width = cv.height = 256; const x = cv.getContext("2d"), q = x.createLinearGradient(0, 0, 0, 256); q.addColorStop(0, "rgba(240,120,50,.95)"); q.addColorStop(0.45, "rgba(255,225,200,.75)"); q.addColorStop(1, "rgba(255,250,240,.25)"); x.fillStyle = q; x.fillRect(0, 0, 256, 256); x.strokeStyle = "rgba(150,70,30,.4)"; x.lineWidth = 2; for (let i = 0; i <= 26; i++) { x.beginPath(); x.moveTo(128 + (i - 13) * 3, 0); x.lineTo(i * 10, 256); x.stroke(); } const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
  const fm = new THREE.MeshPhysicalMaterial({ map: tx, transparent: true, side: THREE.DoubleSide, roughness: 0.35, depthWrite: false }), fin = (pts, ry) => { const s = new THREE.Shape(); pts.forEach(([a, b], i) => (i ? s.lineTo(a, b) : s.moveTo(a, b))); const G = new THREE.ShapeGeometry(s, 8), P = G.attributes.position, U = G.attributes.uv; let b = 0; for (let i = 0; i < P.count; i++) b = Math.max(b, Math.hypot(P.getX(i), P.getY(i))); for (let i = 0; i < P.count; i++) U.setXY(i, 0.5 + (P.getX(i) / b) * 0.5, 1 - Math.hypot(P.getX(i), P.getY(i)) / b); const o = new THREE.Mesh(G, fm); void ry; return o; };
  const curve = (pts) => new THREE.SplineCurve(pts.map(([a, b]) => new THREE.Vector2(a, b))).getPoints(30).map((v) => [v.x, v.y]);
  const tail = new THREE.Group(); tail.position.set(0, 0, -0.4); g.add(tail); const tf = fin(curve([[0, 0.03], [-0.16, 0.17], [-0.36, 0.22], [-0.24, 0.06], [-0.2, 0], [-0.24, -0.07], [-0.34, -0.2], [-0.14, -0.15], [0, -0.03]])); tf.rotation.y = -Math.PI / 2; tail.add(tf);
  const dorsal = fin(curve([[0.16, 0], [0.1, 0.13], [-0.03, 0.1], [-0.16, 0.05], [-0.2, 0]])); dorsal.rotation.y = -Math.PI / 2; dorsal.position.set(0, 0.125, 0.0); g.add(dorsal);
  const pec = [-1, 1].map((s) => { const h = new THREE.Group(); h.position.set(s * 0.095, -0.06, 0.2); const o = fin(curve([[0, 0.02], [0.13, 0.06], [0.23, 0], [0.18, -0.1], [0.06, -0.08], [0, -0.02]])); o.rotation.x = -Math.PI / 2 - 0.2; o.scale.x = s; h.add(o); g.add(h); return h; });
  for (const s of [-1, 1]) { const e = eye(0.019, 0xc9a24a, "round", 0x20140c); e.position.set(s * 0.093, 0.025, 0.312); e.lookAt(new V3(s * 1, 0.06, 0.55)); g.add(e); }
  const base = p.array.slice(); return { group: g, tail, pec, swim(t) { const bend = (z) => (z < 0.25 ? Math.sin(t * 5 + z * 5) * 0.11 * ((0.25 - z) / 0.65) ** 1.6 : 0); for (let i = 0; i < p.count; i++) p.setX(i, base[i * 3] + bend(base[i * 3 + 2])); p.needsUpdate = true; tail.position.x = bend(-0.4); tail.rotation.y = Math.cos(t * 5 - 2) * 0.55; pec.forEach((h, i) => { h.rotation.z = (i ? 1 : -1) * (0.15 + 0.3 * Math.sin(t * 3 + i)); }); dorsal.position.x = bend(0) * 0.6; } };
}
// ───────────── Chola bronzes ─────────────
export const bronze = (o = {}, g = {}) => grain(new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.92, roughness: 0.34, ...o }), { scale: 34, amp: 0.13, spots: 0.35, ...g });
/** The blobs of a standing person (1.72 tall). arm = [elbow, hand] for right (+x) and left; legs likewise [knee, ankle]. */
function person({ armR, armL, legR = [[0.1, 0.5, 0.03], [0.1, 0.09, 0]], legL = [[-0.1, 0.5, 0.03], [-0.1, 0.09, 0]], hipX = 0, lady = false, skirt = false, legs = true, head = true }) {
  const M = 0xa8752e, G = 0xd9a648, D = 0x4a3014, h = hipX, B = [
    { a: [h * 0.3, 1.3, 0], r: 0.165, s: [lady ? 0.95 : 1.12, 0.95, 0.68], c: M }, { a: [h * 0.5, 1.17, 0], b: [h * 0.8, 1.04, 0.005], r: 0.112, r2: lady ? 0.092 : 0.108, c: M }, { a: [h, 0.93, -0.005], r: 0.16, s: [lady ? 1.12 : 1, 0.85, 0.82], c: M }, { a: [h * 0.25, 1.4, -0.005], b: [0, 1.49, 0.005], r: 0.055, r2: 0.05, c: M }, { a: [-0.11, 1.385, -0.005], b: [0.11, 1.385, -0.005], r: 0.055, c: M }];
  if (lady) B.push({ a: [0, 1.275, 0.07], r: 0.085, s: [1.35, 0.8, 0.75], c: M, k: 0.07 });
  for (const [s, A] of [[1, armR], [-1, armL]]) { const S = [s * (lady ? 0.17 : 0.2), 1.37, 0]; B.push({ a: S, r: 0.058, c: M }, { a: S, b: A[0], r: 0.05, r2: 0.037, c: M, k: 0.03 }, { a: A[0], b: A[1], r: 0.037, r2: 0.025, c: M, k: 0.02 }); const d = A[1].map((v, i) => v - A[0][i]), l = Math.hypot(...d), u = d.map((v) => v / l), e = (q) => A[1].map((v, i) => v + u[i] * q); B.push({ a: e(0.015), b: e(0.06), r: 0.028, r2: 0.027, c: M, k: 0.02 }); if (!A[2]) for (let i = 0; i < 4; i++) { const o = (i - 1.5) * 0.015, f = e(0.065), t = e(0.13 - Math.abs(i - 1.3) * 0.008); B.push({ a: [f[0], f[1], f[2] + o], b: [t[0], t[1], t[2] + o * 1.5], r: 0.0095, r2: 0.0065, c: M, k: 0.01 }); } else B.push({ a: e(0.07), r: 0.034, c: M, k: 0.01 });
    for (const q of [0.0, -0.028]) B.push({ a: e(q - 0.012), b: e(q - 0.004), r: 0.034, c: G, k: 0.005 }); const m = S.map((v, i) => lerp(v, A[0][i], 0.45)), n = S.map((v, i) => lerp(v, A[0][i], 0.52)); B.push({ a: m, b: n, r: 0.053, c: G, k: 0.005 }); }
  if (legs) for (const [s, L] of [[1, legR], [-1, legL]]) { const A = [h + s * 0.08, 0.9, 0]; B.push({ a: A, b: L[0], r: 0.092, r2: 0.06, c: M }, { a: L[0], b: L[1], r: 0.057, r2: 0.034, c: M, k: 0.025 }, { a: L[0], r: 0.058, s: [1, 1.1, 1], c: M, k: 0.02 }, { a: [L[1][0], L[1][1] - 0.05, L[1][2] - 0.02], b: [L[1][0] + s * 0.018, L[1][1] - 0.062, L[1][2] + 0.13], r: 0.034, r2: 0.022, c: M, k: 0.03 }, { a: [L[1][0], L[1][1] + 0.01, L[1][2]], r: 0.043, s: [1, 0.35, 1], c: G, k: 0.005 }); }
  if (skirt) { for (const s of [-1, 1]) B.push({ a: [h + s * 0.075, 0.85, 0], b: [h * 0.5 + s * 0.095, 0.2, 0.01], r: 0.115, r2: 0.105, c: M }); }
  // Belt with a hanging tassel, necklaces.
  B.push({ a: [h, 0.995, 0.0], r: 0.14, s: [lady ? 0.98 : 0.95, 0.13, 0.86], c: G, k: 0.006 }, { a: [h, 0.97, 0.12], b: [h, 0.66, 0.135], r: 0.022, r2: 0.012, c: G, k: 0.008 }, { m: true, a: [h + 0.0, 0.97, 0.13], b: [h + 0.09, 0.87, 0.125], r: 0.011, c: G, k: 0.006 });
  for (let i = 0; i <= 12; i++) { const a = -1.25 + (i / 12) * 2.5; B.push({ a: [Math.sin(a) * 0.085, 1.425 - Math.cos(a) * 0.055, 0.045 + Math.cos(a) * 0.062], r: 0.0125, c: G, k: 0.005 }, { a: [Math.sin(a) * 0.105, 1.41 - Math.cos(a) * 0.115, 0.035 + Math.cos(a) * 0.092], r: 0.011, c: G, k: 0.005 }); }
  if (head) B.push({ a: [0, 1.6, -0.005], r: 0.102, s: [0.83, 1.08, 0.94], c: M }, { a: [0, 1.535, 0.035], r: 0.062, s: [0.95, 0.85, 0.95], c: M }, { a: [0, 1.505, 0.062], r: 0.024, s: [1.1, 0.9, 1], c: M, k: 0.03 }, { a: [0, 1.607, 0.09], b: [0, 1.572, 0.109], r: 0.0105, r2: 0.0135, c: M, k: 0.014 }, { m: true, a: [0.011, 1.569, 0.1], r: 0.0095, c: M, k: 0.008 }, { a: [0, 1.543, 0.0945], r: 0.0135, s: [1.7, 0.55, 0.8], c: M, k: 0.007 }, { a: [0, 1.532, 0.092], r: 0.0135, s: [1.45, 0.6, 0.8], c: M, k: 0.007 }, { m: true, a: [0.012, 1.632, 0.092], b: [0.055, 1.632, 0.072], r: 0.0075, c: M, k: 0.012 }, { cut: true, m: true, a: [0.034, 1.607, 0.103], r: 0.02, s: [1.2, 0.75, 1], k: 0.016 }, { m: true, a: [0.034, 1.606, 0.076], r: 0.0165, s: [1.35, 0.72, 1], c: M, k: 0.006 }, { cut: true, m: true, a: [0.017, 1.605, 0.094], b: [0.052, 1.606, 0.085], r: 0.0022, k: 0.003 }, { m: true, a: [0.086, 1.59, -0.005], r: 0.026, s: [0.4, 1.15, 0.7], c: M, k: 0.01 }, { m: true, a: [0.09, 1.55, 0.0], r: 0.019, c: G, k: 0.005 }, { a: [0, 1.655, 0.092], r: 0.009, c: G, k: 0.004 },
    // The tall crown (kiritam)
    { a: [0, 1.66, -0.01], r: 0.098, s: [0.92, 0.22, 1], c: G, k: 0.006 }, { a: [0, 1.69, -0.01], b: [0, 1.83, -0.015], r: 0.076, r2: 0.03, c: G, k: 0.01 }, ...[0, 1, 2, 3].map((i) => ({ a: [0, 1.7 + i * 0.038, -0.01], r: 0.082 - i * 0.012, s: [1, 0.16, 1], c: G, k: 0.005 })), { a: [0, 1.875, -0.015], r: 0.024, s: [1, 1.2, 1], c: G, k: 0.008 }, { a: [0, 1.7, 0.075], r: 0.024, s: [0.9, 1.3, 0.5], c: G, k: 0.005 });
  void D; return B;
}
const folds = (skirt) => (x, y, z) => (y < 0.96 && (skirt ? y > 0.12 : y > 0.52) ? 0.0035 * Math.sin((y * 0.9 + Math.abs(x) * 1.3 + (z > 0 ? 0 : 0.1)) * 125) : 0);
/** A lotus pedestal, r wide. */
export function lotusBase(r = 0.3, parent = null) {
  const B = [{ a: [0, 0.03, 0], r, s: [1, 0.12, 1], c: 0xa8752e }, { a: [0, 0.135, 0], r: r * 0.86, s: [1, 0.1, 1], c: 0xa8752e }]; for (let i = 0; i < 18; i++) { const a = (i / 18) * Math.PI * 2; B.push({ a: [Math.sin(a) * r * 0.84, 0.085, Math.cos(a) * r * 0.84], b: [Math.sin(a) * r * 1.02, 0.035, Math.cos(a) * r * 1.02], r: r * 0.14, r2: r * 0.08, c: 0xc08c3c, k: 0.01 }, { a: [Math.sin(a + 0.17) * r * 0.8, 0.105, Math.cos(a + 0.17) * r * 0.8], b: [Math.sin(a + 0.17) * r * 0.9, 0.15, Math.cos(a + 0.17) * r * 0.9], r: r * 0.11, r2: r * 0.05, c: 0xc08c3c, k: 0.01 }); }
  return solidMesh(sculpt(B, { step: r * 0.034, blend: 0.03, sharp: 90 }), bronze(), parent);
}
const statue = (blobs, skirt, step = 0.0085) => solidMesh(sculpt(blobs, { step, blend: 0.04, sharp: 110, rough: folds(skirt) }), bronze());
const plain = (blobs, step) => solidMesh(sculpt(blobs, { step, blend: 0.045, sharp: 110 }), bronze());
/** Mithunam: bronze twins, hand in hand. */
export function twins() {
  const g = new THREE.Group(), one = statue(person({ armR: [[0.33, 1.17, 0.02], [0.4, 1.38, 0.13]], armL: [[-0.29, 1.12, 0.01], [-0.3, 0.9, 0.05], 1], hipX: 0.03 }), false), T = [];
  for (const s of [-1, 1]) { const q = new THREE.Group(), o = s < 0 ? solidMesh(one.geometry, bronze()) : one; q.add(o); q.position.set(s * 0.3, 0.15, 0); q.scale.x = s; lotusBase(0.23).position.y = 0; const b = lotusBase(0.23, q); b.position.y = -0.15; g.add(q); T.push(q); }
  return { group: g, both: T };
}
/** Kanni: a bronze maiden holding a lit lamp. flame(t). */
export function maiden() {
  const g = new THREE.Group(), B = person({ armR: [[0.2, 1.13, 0.1], [0.05, 1.12, 0.27]], armL: [[-0.2, 1.13, 0.1], [-0.05, 1.12, 0.27]], hipX: 0.045, lady: true, skirt: true, legs: true });
  B.push({ a: [0, 1.6, -0.095], r: 0.058, c: 0x8a5e24 }, { a: [0, 1.53, -0.09], b: [0.02, 1.05, -0.13], r: 0.04, r2: 0.022, c: 0x8a5e24 }, { a: [-0.15, 1.41, 0.0], b: [0.09, 1.08, 0.125], r: 0.03, c: 0xa8752e, k: 0.03 }, { a: [0, 1.185, 0.33], r: 0.09, s: [1, 0.3, 1], c: 0xd9a648, k: 0.006 }, { a: [0, 1.2, 0.41], r: 0.028, s: [0.8, 0.6, 1.4], c: 0xd9a648, k: 0.01 });
  const o = statue(B, true); o.position.y = 0.15; g.add(o); lotusBase(0.27, g); const fl = flame(0.075); fl.group.position.set(0, 1.375, 0.42); g.add(fl.group); return { group: g, flame: fl.at };
}
/** A flame that flickers: at(t). */
export function flame(h = 0.1) {
  const g = new THREE.Group(), mk = (c, s, o) => { const m = new THREE.Mesh(new THREE.LatheGeometry([[0, -0.1], [0.2, 0.02], [0.27, 0.2], [0.2, 0.48], [0.07, 0.82], [0, 1]].map(([a, b]) => new THREE.Vector2(a * s, b * s)), 24), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); g.add(m); return m; };
  const a = mk(0xff6a10, 1, 0.75), b = mk(0xffd070, 0.66, 0.95), gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: puff(), color: 0xff8a30, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); gl.scale.setScalar(4.5); gl.position.y = 0.4; g.add(gl); g.scale.setScalar(h); return { group: g, at: (t) => { const q = Math.sin(t * 13) * 0.08 + Math.sin(t * 29) * 0.05; a.scale.set(1 - q, 1 + q * 1.6, 1 - q); b.scale.set(1, 1 + q, 1); g.rotation.z = Math.sin(t * 5) * 0.06; gl.material.opacity = 0.5 + q; } };
}
let PUFF = null; const puff = () => (PUFF ??= (() => { const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d"), q = x.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, "rgba(255,255,255,1)"); q.addColorStop(0.4, "rgba(255,255,255,.4)"); q.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = q; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })());
/** Smoke, steam or mist: n soft puffs rising in a box. at(t). */
export function smoke(n = 14, { w = 0.5, h = 1.2, size = 0.6, color = 0xffffff, o = 0.12, speed = 0.3, add = false } = {}) {
  const g = new THREE.Group(), P = Array.from({ length: n }, (_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puff(), color, transparent: true, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending })); g.add(s); return [s, i]; });
  return { group: g, at: (t, a = 1) => P.forEach(([s, i]) => { const u = (((t * speed + hash(i, 1)) % 1) + 1) % 1; s.position.set((hash(i, 2) - 0.5) * w * (1 + u) + Math.sin(t * 0.9 + i) * 0.06, u * h, (hash(i, 3) - 0.5) * w * 0.6); s.scale.setScalar(size * (0.5 + u)); s.material.opacity = o * a * Math.sin(u * Math.PI); s.material.rotation = i + t * 0.15; }) };
}
/** Dhanusu: a bronze archer, half man half horse, the bow drawn. */
export function centaur() {
  const g = new THREE.Group(), M = 0xa8752e, G = 0xd9a648, H = hoofed({ c: M, hoof: 0x6a4a1c, leg: M, neck: [{ a: [0, 0.88, 0.36], b: [0, 1.04, 0.42], r: 0.2, r2: 0.15, c: M }], w: 0.95, tail: false }).filter((q) => !(q.m && q.b && q.a[2] === 0.33 && q.a[1] === 0.8 && 0)), up = (q) => { const o = (p) => p && [p[0], p[1] + 0.12, p[2] + 0.43]; return { ...q, a: o(q.a), b: o(q.b) }; };
  const T = person({ armR: [[0.36, 1.42, -0.12], [0.13, 1.42, 0.14], 1], armL: [[-0.32, 1.38, 0.24], [-0.3, 1.41, 0.52], 1], legs: false }).map(up); g.add(plain([...H, ...T, { a: [0, 0.94, -0.62], b: [0, 0.9, -0.78], r: 0.05, r2: 0.06, c: G }, { a: [0, 0.9, -0.78], b: [0.03, 0.42, -0.86], r: 0.065, r2: 0.02, c: G }], 0.0125));
  const b = new THREE.Group(), gm = new THREE.MeshStandardMaterial({ color: 0xd9a648, metalness: 1, roughness: 0.3 }), tb = (pts, r) => { const o = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new V3(...p))), 60, r, 10), gm); o.castShadow = true; b.add(o); return o; }; const tip = [0, 0.56, -0.2];
  tb([[0, -0.6, -0.12], [0, -0.52, -0.2], [0, -0.3, -0.02], [0, 0, 0.04], [0, 0.3, -0.02], [0, 0.52, -0.2], [0, 0.6, -0.12]], 0.016); const hand = [0.42, 0.01, -0.4]; tb([[0, -0.54, -0.19], [hand[0] * 0.5, -0.27, (hand[2] - 0.19) / 2], hand], 0.0035); tb([hand, [hand[0] * 0.5, 0.28, (hand[2] - 0.19) / 2], tip], 0.0035); b.position.set(-0.3, 1.54, 1.03);
  const ar = new THREE.Group(), d = new V3(-hand[0], 0, -hand[2] + 0.12); { const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.78, 10), gm), tp = new THREE.Mesh(new THREE.ConeGeometry(0.024, 0.09, 4), gm); sh.position.y = 0.39; tp.position.y = 0.82; ar.add(sh, tp); } ar.position.set(...hand); ar.quaternion.setFromUnitVectors(new V3(0, 1, 0), d.clone().normalize()); b.add(ar); g.add(b); return { group: g, bow: b, arrow: ar };
}
/** Thulam: a tall brass balance. tilt(a): + lowers the right pan. */
export function brassBalance() {
  const g = new THREE.Group(), m = grain(new THREE.MeshStandardMaterial({ color: 0xc9963c, metalness: 1, roughness: 0.27, side: THREE.DoubleSide }), { scale: 30, amp: 0.12, spots: 0.35 }), la = (pts, p) => { const o = solidMesh(new THREE.LatheGeometry(new THREE.SplineCurve(pts.map(([a, b]) => new THREE.Vector2(a, b))).getPoints(160), 72), m, p); return o; };
  la([[0.001, 0], [0.33, 0], [0.34, 0.03], [0.3, 0.06], [0.24, 0.07], [0.2, 0.11], [0.08, 0.16], [0.05, 0.22], [0.075, 0.27], [0.045, 0.32], [0.032, 0.5], [0.03, 0.75], [0.06, 0.79], [0.065, 0.83], [0.032, 0.88], [0.026, 1.2], [0.05, 1.24], [0.055, 1.28], [0.025, 1.33], [0.02, 1.44], [0.001, 1.45]], g);
  const beam = new THREE.Group(); beam.position.y = 1.45; g.add(beam); const tb = (pts, r, p) => { const o = solidMesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((q) => new V3(...q))), 80, r, 12), m, p); return o; }; tb([[-0.72, 0.03, 0], [-0.6, -0.01, 0], [-0.35, 0.05, 0], [0, 0.0, 0], [0.35, 0.05, 0], [0.6, -0.01, 0], [0.72, 0.03, 0]], 0.021, beam); for (const s of [-1, 1]) tb([[0, 0.02, 0], [s * 0.12, 0.13, 0], [s * 0.25, 0.1, 0], [s * 0.22, 0.05, 0]], 0.009, beam); const kn = solidMesh(new THREE.SphereGeometry(0.052, 32, 24), m, beam); kn.scale.z = 0.7; const top = la([[0.001, 0], [0.02, 0.02], [0.028, 0.08], [0.012, 0.13], [0.02, 0.17], [0.001, 0.23]], beam); void top;
  const link = new THREE.TorusGeometry(0.0125, 0.0036, 8, 16), pans = [-1, 1].map((s) => { const q = new THREE.Group(); q.position.set(s * 0.7, 0.0, 0); beam.add(q); const N = 26, ch = new THREE.InstancedMesh(link, m, N * 3), o = new THREE.Object3D(), D = 0.66; for (let c = 0; c < 3; c++) { const a = (c / 3) * Math.PI * 2 + 0.4; for (let i = 0; i < N; i++) { const u = i / (N - 1); o.position.set(Math.cos(a) * 0.23 * u, -0.03 - u * (D - 0.03), Math.sin(a) * 0.23 * u); o.rotation.set(0, -a + (i % 2 ? Math.PI / 2 : 0), i % 2 ? 0 : 0.35); o.scale.set(0.8, 1.35, 1); o.updateMatrix(); ch.setMatrixAt(c * N + i, o.matrix); } } ch.castShadow = true; q.add(ch); const p = la([[0.001, -0.075], [0.12, -0.065], [0.21, -0.025], [0.245, 0.012], [0.255, 0.012], [0.22, -0.035], [0.12, -0.078], [0.001, -0.088]], q); p.position.y = -D; const load = new THREE.Group(); load.position.y = -D - 0.07; q.add(load); return { q, load }; });
  return { group: g, pans, tilt: (a) => { beam.rotation.z = -a; pans.forEach(({ q }) => { q.rotation.z = a; }); } };
}
/** Kumbam: a hammered copper water pot with mango leaves and a coconut. */
export function kalasam() {
  const g = new THREE.Group(), m = grain(new THREE.MeshStandardMaterial({ color: 0xb8672f, metalness: 1, roughness: 0.3, side: THREE.DoubleSide }), { scale: 15, amp: 0.32, spots: 0.4 }); solidMesh(new THREE.LatheGeometry(new THREE.SplineCurve([[0.001, 0], [0.17, 0], [0.18, 0.02], [0.16, 0.04], [0.3, 0.14], [0.385, 0.32], [0.36, 0.48], [0.24, 0.6], [0.165, 0.65], [0.155, 0.7], [0.23, 0.765], [0.245, 0.78], [0.235, 0.79], [0.15, 0.72]].map(([a, b]) => new THREE.Vector2(a, b))).getPoints(180), 96), m, g); for (const [r, y] of [[0.383, 0.35], [0.375, 0.25], [0.17, 0.675]]) { const t = solidMesh(new THREE.TorusGeometry(r, 0.009, 10, 90), m, g); t.rotation.x = Math.PI / 2; t.position.y = y; }
  const top = new THREE.Group(); g.add(top); const leaf = (() => { const G = new THREE.PlaneGeometry(0.125, 0.4, 8, 20), p = G.attributes.position; for (let i = 0; i < p.count; i++) { const v = Math.min(0.96, Math.max(0, (p.getY(i) + 0.2) / 0.4)), w = Math.sin(Math.min(1, v * 1.04) * Math.PI) ** 0.7, x = p.getX(i); p.setXYZ(i, x * w, v * 0.4 * Math.cos(v * 0.8), -Math.sin(v * 1.35) * 0.17 + Math.abs(x) * 0.5 * w + Math.sin(v * 22) * 0.004); } G.computeVertexNormals(); return G; })(), lm = grain(new THREE.MeshPhysicalMaterial({ color: 0x2c5a1c, roughness: 0.38, clearcoat: 0.4, side: THREE.DoubleSide }), { scale: 50, amp: 0.2, spots: 0.4 }); for (let i = 0; i < 9; i++) { const o = solidMesh(leaf, lm, top), h = new THREE.Group(); h.rotation.y = (i / 9) * Math.PI * 2 + hash(i, 1) * 0.3; h.position.y = 0.74; o.rotation.set(-0.0, Math.PI, 0); o.position.z = 0.12; o.rotation.x = 0.85 + hash(i, 2) * 0.4; h.add(o); top.add(h); }
  const nut = sculpt([{ a: [0, 0.93, 0], r: 0.165, s: [1, 1.08, 1], c: 0x5a3a20 }, { a: [0, 1.09, 0], b: [0, 1.2, 0], r: 0.05, r2: 0.012, c: 0x7a5630 }], { step: 0.012, blend: 0.05, rough: (x, y, z) => 0.006 * noise(Math.atan2(x, z) * 14, y * 5, 3) }); top.add(pelt(nut, [{ n: 5000, len: 0.045, width: 0.003, lift: 0.1, flow: () => [0, 1, 0], tint: 0.5 }]));
  return { group: g, top };
}
