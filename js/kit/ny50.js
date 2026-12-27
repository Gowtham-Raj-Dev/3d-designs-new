// Copied by tools/sync-shorts.mjs from the video project: change it there.
/**
 * ex3d kit for Ulagam Ippo 50, item "Batman on a buffalo": an Indian water buffalo that gallops, a caped rider who
 * really sits astride it, and a running thief with a gunny sack. All sculpted from code, in metres, facing +z.
 * One skin per animal, bent by bones (skinned); hooves and feet follow the ground (inverse kinematics), so nothing slides.
 */
import { THREE, V3, clamp01, lerp, hash } from "/core.js";
import { pbr } from "/kit/real.js";
import { sculpt, grain, solidMesh, coat, horn, eye, noise } from "/kit/zodiac.js";

const fr = (x) => x - Math.floor(x), std = (o, g = null) => { const m = new THREE.MeshPhysicalMaterial({ roughness: 0.7, ...o }); return g ? grain(m, g) : m; };
const mir = (o) => { const g = new THREE.Group(); g.add(o); g.scale.x = -1; return g; };

// ───────────── distance to blobs (to lay the rider's legs and the cloth exactly on the hide) ─────────────
function sd(q, x, y, z) {
  const [ax, ay, az] = q.a;
  if (q.s) { const X = q.r * q.s[0], Y = q.r * q.s[1], Z = q.r * q.s[2], a = Math.hypot((x - ax) / X, (y - ay) / Y, (z - az) / Z), b = Math.hypot((x - ax) / (X * X), (y - ay) / (Y * Y), (z - az) / (Z * Z)); return b < 1e-6 ? -0.1 : (a * (a - 1)) / b; }
  if (!q.b) return Math.hypot(x - ax, y - ay, z - az) - q.r;
  const u = q.b[0] - ax, v = q.b[1] - ay, w = q.b[2] - az, h = clamp01(((x - ax) * u + (y - ay) * v + (z - az) * w) / (u * u + v * v + w * w));
  return Math.hypot(x - ax - u * h, y - ay - v * h, z - az - w * h) - lerp(q.r, q.r2 ?? q.r, h);
}
const field = (blobs, blend) => { const L = blobs.flatMap((q) => (q.m ? [q, { ...q, a: [-q.a[0], q.a[1], q.a[2]], b: q.b && [-q.b[0], q.b[1], q.b[2]] }] : [q])); return (x, y, z) => { let d = 1; for (const q of L) { const e = sd(q, x, y, z), kk = q.k ?? blend, h = Math.max(kk - Math.abs(d - e), 0) / kk; d = Math.min(d, e) - h * h * kk * 0.25; } return d; }; };

// ───────────── bones ─────────────
/** bones: { name: { up: parent, p: joint, caps: [[a, b, r], …] } } (rest pose, root space). */
function skeleton(spec) {
  const root = new THREE.Group(), B = {}, list = [];
  for (const [n, q] of Object.entries(spec)) { const b = new THREE.Bone(), P = q.up ? spec[q.up].p : [0, 0, 0]; b.position.set(q.p[0] - P[0], q.p[1] - P[1], q.p[2] - P[2]); (q.up ? B[q.up] : root).add(b); B[n] = b; list.push([b, q.caps.map(([a, c, r, r2]) => ({ a, b: c, r, r2 }))]); }
  root.updateMatrixWorld(true); const sk = new THREE.Skeleton(list.map((l) => l[0]));
  /** Turns a mesh into a skin on these bones. */
  const wear = (o, sharp = 34) => {
    const p = o.geometry.attributes.position, si = new Uint16Array(p.count * 4), sw = new Float32Array(p.count * 4);
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), w = list.map(([, c], j) => [Math.exp(-sharp * Math.min(...c.map((q) => sd(q, x, y, z)))), j]).sort((a, b) => b[0] - a[0]).slice(0, 4), s = w.reduce((a, b) => a + b[0], 0); w.forEach(([v, j], n) => { si[i * 4 + n] = j; sw[i * 4 + n] = v / s; }); }
    o.geometry.setAttribute("skinIndex", new THREE.BufferAttribute(si, 4)); o.geometry.setAttribute("skinWeight", new THREE.BufferAttribute(sw, 4));
    const m = new THREE.SkinnedMesh(o.geometry, o.material); m.castShadow = o.castShadow; m.receiveShadow = true; m.frustumCulled = false; if (o.material.userData.nm !== undefined || o.material.onBeforeCompile) m.onBeforeRender = o.onBeforeRender; root.add(m); m.bind(sk, new THREE.Matrix4()); return m;
  };
  return { root, B, wear };
}
const ang = (y, z) => Math.atan2(-z, -y);
/** Two bones to a target (y, z) in the space of their parent; dir −1 = the middle joint points forward, +1 = back. */
function reach(b1, b2, J, y, z, dir) {
  const [h, m, e] = J, L1 = Math.hypot(m[1] - h[1], m[2] - h[2]), L2 = Math.hypot(e[1] - m[1], e[2] - m[2]); let dy = y - h[1], dz = z - h[2], D = Math.hypot(dy, dz); const mx = (L1 + L2) * 0.9985; if (D > mx) { dy *= mx / D; dz *= mx / D; D = mx; }
  const t1 = ang(dy, dz) + dir * Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + D * D - L2 * L2) / (2 * L1 * D)))), ky = -Math.cos(t1) * L1, kz = -Math.sin(t1) * L1, r1 = t1 - ang(m[1] - h[1], m[2] - h[2]), r2 = ang(dy - ky, dz - kz) - ang(e[1] - m[1], e[2] - m[2]);
  b1.rotation.x = r1; b2.rotation.x = r2 - r1; return r2;
}
/** A twisted three-strand rope through points; set(points) moves it. */
function rope(mat, parent, r = 0.0085, n = 60) {
  const S = [0, 1, 2].map(() => { const o = new THREE.Mesh(new THREE.BufferGeometry(), mat); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; parent.add(o); return o; });
  return { set(pts) {
    const cv = new THREE.CatmullRomCurve3(pts.map((p) => (p.isVector3 ? p : new V3(...p)))), len = cv.getLength(), up = new V3(0, 1, 0.01), P = Array.from({ length: n + 1 }, (_, i) => { const p = cv.getPointAt(i / n), t = cv.getTangentAt(i / n), a = new V3().crossVectors(t, up).normalize(); return [p, a, new V3().crossVectors(t, a)]; });
    S.forEach((o, j) => { o.geometry.dispose(); o.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P.map(([p, a, b], i) => { const w = (i / n) * len * 95 + j * 2.0944; return p.clone().addScaledVector(a, Math.cos(w) * r * 0.6).addScaledVector(b, Math.sin(w) * r * 0.6); })), n * 2, r * 0.68, 6); });
  } };
}
/** Bent sheet: f(u, v) → [x, y, z], u −1 … 1, v 0 … 1. */
function sheet(f, nu, nv, mat, parent) {
  const g = new THREE.PlaneGeometry(1, 1, nu, nv), p = g.attributes.position, o = new THREE.Mesh(g, mat); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; parent?.add(o);
  const set = (f2 = f) => { for (let j = 0, i = 0; j <= nv; j++) for (let l = 0; l <= nu; l++, i++) p.setXYZ(i, ...f2((l / nu) * 2 - 1, j / nv)); p.needsUpdate = true; g.computeVertexNormals(); }; set(); return { mesh: o, set };
}

// ───────────── the water buffalo ─────────────
const HIDE = 0x2f2d32, DUST = 0x5e5148, TORSO = [
  { a: [0, 0.99, 0.46], r: 0.355, s: [0.92, 1.12, 1.0], c: HIDE }, { a: [0, 0.98, 0.3], b: [0, 0.97, -0.45], r: 0.355, r2: 0.36, c: HIDE }, { a: [0, 0.87, -0.12], r: 0.36, s: [1.02, 0.92, 1.5], c: HIDE },
  { a: [0, 1.04, -0.72], r: 0.33, s: [0.96, 0.96, 1], c: HIDE }, { a: [0, 1.02, -0.93], r: 0.2, s: [1.1, 1.1, 0.8], c: HIDE, k: 0.12 }, { m: true, a: [0.19, 1.235, -0.63], r: 0.065, c: HIDE, k: 0.12 },
  { a: [0, 1.3, 0.42], r: 0.13, s: [0.75, 0.75, 1.7], c: HIDE, k: 0.16 }, { a: [0, 1.315, 0.25], b: [0, 1.34, -0.7], r: 0.035, c: HIDE, k: 0.12 },
];
const FL = [[0.2, 0.98, 0.5], [0.22, 0.41, 0.505], [0.22, 0.13, 0.5]], HL = [[0.19, 1.0, -0.74], [0.22, 0.47, -0.85], [0.22, 0.13, -0.76]];
/**
 * An Indian water buffalo, 1.4 m at the shoulder. gallop(t) runs on the spot (the ground moves back at buffalo.SPEED);
 * `back` = group in rest space that rides on its spine; `head`.
 */
export function buffalo() {
  const neck = [{ a: [0, 1.1, 0.68], b: [0, 1.2, 1.16], r: 0.27, r2: 0.185, c: HIDE }, { a: [0, 0.86, 0.7], b: [0, 1.02, 1.12], r: 0.15, r2: 0.1, c: HIDE, k: 0.14 }], hoof = 0x161413;
  const legs = [
    { m: true, a: [0.19, 1.02, 0.5], b: [0.235, 0.68, 0.5], r: 0.17, r2: 0.105, c: HIDE, k: 0.08 }, { m: true, a: [0.235, 0.68, 0.5], b: [0.22, 0.42, 0.5], r: 0.095, r2: 0.062, c: HIDE, k: 0.04 }, { m: true, a: [0.22, 0.41, 0.507], r: 0.069, s: [0.95, 1.2, 1], c: DUST, k: 0.03 }, { m: true, a: [0.22, 0.38, 0.5], b: [0.22, 0.15, 0.497], r: 0.05, r2: 0.045, c: DUST, k: 0.03 }, { m: true, a: [0.22, 0.13, 0.505], r: 0.06, c: DUST, k: 0.025 },
    { m: true, a: [0.17, 1.02, -0.72], b: [0.235, 0.71, -0.6], r: 0.23, r2: 0.135, c: HIDE, k: 0.08 }, { m: true, a: [0.235, 0.71, -0.61], b: [0.22, 0.49, -0.83], r: 0.11, r2: 0.062, c: HIDE, k: 0.05 }, { m: true, a: [0.22, 0.48, -0.85], r: 0.064, s: [0.85, 1.25, 1.1], c: HIDE, k: 0.03 }, { m: true, a: [0.22, 0.45, -0.845], b: [0.22, 0.15, -0.765], r: 0.053, r2: 0.047, c: DUST, k: 0.03 }, { m: true, a: [0.22, 0.13, -0.755], r: 0.061, c: DUST, k: 0.025 },
    ...[0.535, -0.725].flatMap((z) => [-0.03, 0.03].map((x) => ({ m: true, a: [0.22 + x, 0.045, z], r: 0.062, s: [0.55, 0.92, 1.25], c: hoof, hair: 0, k: 0.008 }))), ...[0.45, -0.81].flatMap((z) => [-0.028, 0.028].map((x) => ({ m: true, a: [0.22 + x, 0.115, z], r: 0.018, c: hoof, hair: 0, k: 0.01 }))),
  ];
  const ribs = (x, y, z) => (z < 0.2 && z > -0.5 && y > 0.7 && y < 1.2 ? 0.0035 * Math.sin(z * 62 + y * 6) * Math.sin(((y - 0.7) / 0.5) * Math.PI) : 0), fold = (x, y, z) => (z > 0.62 && y > 0.75 && z < 1.12 ? 0.008 * Math.sin(z * 62 - Math.abs(x) * 9 + y * 10 + noise(x * 7, y * 7, z * 7) * 2.4) : 0);
  const geo = sculpt([...TORSO, ...neck, ...legs, { paint: true, a: [0, 0.6, -0.1], r: 0.12, s: [3, 1, 7], c: 0x4b4340, soft: 0.1, o: 0.6 }], { step: 0.0185, blend: 0.07, rough: (x, y, z) => 0.005 * noise(x * 9, y * 9, z * 9) + ribs(x, y, z) + fold(x, y, z) });
  const caps = (s, a, b, r, r2) => [[a[0] * s, a[1], a[2]], [b[0] * s, b[1], b[2]], r, r2], spec = { body: { p: [0, 1, 0], caps: [[[0, 1.0, 0.45], [0, 1.0, -0.7], 0.34], [[0, 1.2, 0.5], [0, 1.2, -0.8], 0.14]] }, neck: { up: "body", p: [0, 1.12, 0.72], caps: [[[0, 1.14, 0.95], [0, 1.22, 1.4], 0.2]] } };
  for (const [n, s] of [["L", 1], ["R", -1]]) for (const [f, J, r] of [["f", FL, 0.12], ["h", HL, 0.15]]) { const [a, b, c] = J.map((q) => [q[0] * s, q[1], q[2]]), one = (p, q, R, R2) => caps(1, p, q, R, R2), mid = [lerp(a[0], b[0], 0.45), lerp(a[1], b[1], 0.45), lerp(a[2], b[2], 0.45) + (f === "h" ? 0.08 : 0)]; spec[f + n + 1] = { up: "body", p: a, caps: [one(mid, b, r, 0.06)] }; spec[f + n + 2] = { up: f + n + 1, p: b, caps: [one([b[0], b[1] - 0.05, b[2]], c, 0.05, 0.05)] }; spec[f + n + 3] = { up: f + n + 2, p: c, caps: [one([c[0], 0.08, c[2] + 0.02], [c[0], 0.03, c[2] + 0.05], 0.06)] }; }
  const S = skeleton(spec), B = S.B;
  S.wear(solidMesh(geo, std({ vertexColors: true, roughness: 0.56 }, { scale: 95, amp: 0.3, spots: 0.22 })));
  S.wear(coat(geo, { n: 42000, len: (x, y, z) => (y > 1.28 ? 0.034 : 0.02), width: 0.0028, lift: 0.1, flow: (x, y) => [x * 0.4, -0.7, -0.9], tint: 0.35, rough: 0.72, shade: 0.7 }));

  // Head: long flat face, broad wet muzzle, big ears held out, crescent horns swept back.
  const H = new THREE.Group(), z = 1.32, up = (l) => l.map((q) => ({ ...q, a: q.a.map((v) => v * z), b: q.b?.map((v) => v * z), r: q.r * z, r2: q.r2 && q.r2 * z, k: q.k && q.k * z })), D = 0x2c2a2f;
  const hg = sculpt(up([
    { a: [0, 0.05, 0], r: 0.148, s: [1, 0.95, 0.98], c: D }, { a: [0, 0.075, 0.08], r: 0.095, s: [1.05, 0.8, 1], c: D }, { a: [0, 0.0, 0.08], b: [0, -0.165, 0.36], r: 0.116, r2: 0.082, c: D }, { a: [0, -0.195, 0.39], r: 0.092, s: [1.18, 0.86, 0.88], c: 0x141214, hair: 0 }, { a: [0, -0.1, 0.05], b: [0, -0.25, 0.31], r: 0.08, r2: 0.05, c: D },
    { m: true, a: [0.093, 0.05, 0.11], r: 0.044, s: [0.8, 0.7, 1.2], c: D, k: 0.04 }, { m: true, a: [0.104, -0.03, 0.125], r: 0.03, s: [0.7, 0.6, 1.2], c: D, k: 0.025 }, { cut: true, m: true, a: [0.129, 0.008, 0.138], r: 0.024, k: 0.014 },
    { m: true, a: [0.13, 0.015, -0.05], b: [0.33, -0.05, -0.05], r: 0.045, r2: 0.018, c: D, k: 0.03 }, { m: true, a: [0.24, -0.02, -0.05], r: 0.072, s: [1.45, 0.72, 0.36], c: D, k: 0.02 }, { cut: true, m: true, a: [0.25, -0.02, -0.015], r: 0.045, s: [1.5, 0.6, 0.35], k: 0.02 },
    { cut: true, m: true, a: [0.05, -0.175, 0.47], b: [0.084, -0.16, 0.435], r: 0.018, k: 0.012 }, { cut: true, m: true, a: [0, -0.237, 0.47], b: [0.085, -0.228, 0.35], r: 0.006, k: 0.008 },
    { paint: true, m: true, a: [0.064, -0.17, 0.455], r: 0.026, c: 0x050304, hair: 0 }, { paint: true, m: true, a: [0.12, 0.008, 0.135], r: 0.036, c: 0x0c0a0b, hair: 0, soft: 0.01 }, { paint: true, a: [0, -0.25, 0.38], r: 0.045, s: [1.4, 0.6, 1], c: 0x6b5c56, hair: 0.4, soft: 0.03 }, { paint: true, m: true, a: [0.25, -0.02, 0.0], r: 0.05, s: [1.5, 0.6, 0.6], c: 0x5a4a46, soft: 0.02 },
  ]), { step: 0.0112, blend: 0.06, sharp: 70, rough: (x, y, w) => (w > 0.46 ? 0.003 * noise(x * 48, y * 48, w * 48) : 0.003 * noise(x * 16, y * 16, w * 16)) });
  solidMesh(hg, std({ vertexColors: true, roughness: 0.46 }, { scale: 90, amp: 0.3, spots: 0.15 }), H);
  H.add(coat(hg, { n: 24000, len: (x, y, w) => (y > 0.14 && w < 0.2 ? 0.055 : 0.018), width: 0.003, lift: 0.18, curl: 0.1, flow: (x, y) => [x * 5, 0.35 - y * 1.5, -1], seed: 5, segs: 4, tint: 0.35, shade: 0.7, rough: 0.95 }));
  for (const s of [-1, 1]) { const e = eye(0.033, 0x3a2010, "wide", 0x5c4a42); e.position.set(s * 0.139, 0.011, 0.162); e.lookAt(new V3(s * 1.09, 0.03, 0.76)); H.add(e); }
  const path = (u) => [0.11 + 0.36 * Math.sin(u * 2.45), 0.165 - 0.075 * Math.sin(u * 3.1) + 0.3 * u ** 2, -0.03 - 0.3 * Math.sin(u * 1.9)], mk = () => horn(path, (u) => 0.066 * (1 - u) ** 0.6 + 0.005, { ridge: (u) => (u < 0.65 ? 0.09 * Math.abs(Math.sin(u * 62)) ** 0.8 * (1 - u / 0.65) : 0), c1: 0x7a746c, c2: 0x1b1918, flat: 0.72, rough: 0.38, n: 300 }); H.add(mk(), mir(mk()));
  H.position.set(0, 0.17, 0.62); H.rotation.x = 0.1; B.neck.add(H);
  // Nose rope: through the nostrils, up both cheeks, tied behind the horns. A brass bell on the neck.
  const jute = std({ color: 0xc9a56a, roughness: 0.95 }), tie = rope(jute, H, 0.0095, 90); tie.set([[0, 0.14, -0.13], [0.15, 0.09, -0.12], [0.185, -0.03, -0.0], [0.165, -0.12, 0.2], [0.13, -0.19, 0.46], [0.09, -0.2, 0.6], [0.0, -0.215, 0.665], [-0.09, -0.2, 0.6], [-0.13, -0.19, 0.46], [-0.165, -0.12, 0.2], [-0.185, -0.03, 0.0], [-0.15, 0.09, -0.12], [0, 0.14, -0.13]]);
  const col = rope(jute, B.neck, 0.012, 80); col.set(Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * 6.2832; return [Math.sin(a) * 0.225, 0.03 + Math.cos(a) * (Math.cos(a) > 0 ? 0.24 : 0.29), 0.32 + Math.cos(a) * 0.07]; }));
  const bell = new THREE.Group(), bm = std({ color: 0xc08a35, metalness: 1, roughness: 0.32, side: THREE.DoubleSide }, { scale: 40, amp: 0.2, spots: 0.4 }); solidMesh(new THREE.LatheGeometry([[0.001, 0], [0.022, -0.004], [0.034, -0.025], [0.04, -0.07], [0.055, -0.095], [0.05, -0.098]].map(([a, b]) => new THREE.Vector2(a, b)), 40), bm, bell); solidMesh(new THREE.SphereGeometry(0.014, 16, 12), bm, bell).position.y = -0.1; bell.position.set(0, -0.265, 0.27); B.neck.add(bell);
  // Tail with a tuft
  const tail = new THREE.Group(); tail.position.set(0, 0.2, -1.07); B.body.add(tail); const tg = sculpt([{ a: [0, 0, 0.03], b: [0, -0.3, -0.05], r: 0.036, r2: 0.022, c: HIDE }, { a: [0, -0.3, -0.05], b: [0, -0.52, -0.06], r: 0.022, r2: 0.016, c: HIDE }, { a: [0, -0.52, -0.06], b: [0, -0.62, -0.06], r: 0.02, r2: 0.012, c: 0x141214 }], { step: 0.011, blend: 0.03 }); solidMesh(tg, std({ vertexColors: true, roughness: 0.6 }), tail); tail.add(coat(tg, { n: 5000, len: (x, y) => (y < -0.45 ? 0.17 : 0.02), width: 0.004, lift: 0.08, flow: () => [0, -1, -0.1], segs: 4 }));
  const back = new THREE.Group(); back.position.set(0, -1, 0); B.body.add(back);

  const T = 0.54, DUTY = 0.36, ST = 0.84, legsOf = [["hL", HL, 0, 1], ["hR", HL, 0.13, 1], ["fL", FL, 0.46, -1], ["fR", FL, 0.6, -1]];
  return { group: S.root, head: H, back, neck: B.neck, jute, period: T, SPEED: ST / (DUTY * T), gallop(t) {
    const f = t / T, w = f * Math.PI * 2, pitch = Math.sin(w - 0.6) * 0.07, bob = -0.055 + 0.05 * Math.sin(w * 1 + 2.4); B.body.position.y = 1 + bob; B.body.rotation.x = pitch; B.neck.rotation.x = 0.06 - Math.sin(w - 0.9) * 0.12; H.rotation.x = 0.02 + Math.sin(w - 1.4) * 0.1; bell.rotation.x = Math.sin(w - 2) * 0.5; tail.rotation.set(0.75 + Math.sin(w) * 0.2, 0, Math.sin(w * 0.5) * 0.3);
    for (const [n, J, ph, dir] of legsOf) {
      const u = fr(f - ph), hind = dir > 0, z0 = J[2][2] + (hind ? 0.1 : -0.02); let zz, y, toe = 0;
      if (u < DUTY) { zz = z0 + ST * (0.5 - u / DUTY); y = 0.13; toe = 0.5 * Math.max(0, u / DUTY - 0.75) * 4 * 0.6; y += toe * 0.05; } else { const v = (u - DUTY) / (1 - DUTY), e = v * v * (3 - 2 * v); zz = z0 + ST * (e - 0.5) + Math.sin(v * Math.PI) * 0.04; y = 0.13 + 0.015 * (1 - v) + Math.sin(Math.min(1, v * 1.08) * Math.PI) * (hind ? 0.27 : 0.33); toe = 0.3 * (1 - v) + Math.sin(v * Math.PI) * 1.0; }
      // World → the pitched, bobbing body.
      const Y = y - 1 - bob, c = Math.cos(pitch), s = Math.sin(pitch), r = reach(B[n + 1], B[n + 2], J, 1 + Y * c + zz * s, -Y * s + zz * c, dir); B[n + 3].rotation.x = toe - r - pitch;
    }
  } };
}

// ───────────── the caped rider ─────────────
const CLOTH = 0x444852, ARM = 0x23252b, BLACK = 0x15161a, SKIN = 0xa06a45;
/** A fist around a rope that runs along z. s = side. */
const fist = (x, y, z, s, c) => [{ a: [x, y, z], r: 0.044, s: [0.72, 0.95, 1.05], c }, ...[0, 1, 2, 3].flatMap((i) => { const w = z + (i - 1.5) * 0.0215, l = i === 3 ? 0.8 : 1; return [{ a: [x + s * 0.026, y + 0.03 * l, w], b: [x + s * 0.034, y - 0.014, w], r: 0.0128, c, k: 0.006 }, { a: [x + s * 0.034, y - 0.014, w], b: [x - s * 0.004, y - 0.034 * l, w], r: 0.012, c, k: 0.006 }]; }), { a: [x - s * 0.015, y + 0.028, z - 0.03], b: [x + s * 0.018, y + 0.043, z + 0.03], r: 0.0135, r2: 0.0115, c, k: 0.008 }];
/** The rider sitting on `buf` (buffalo()): legs laid on the hide, cloth under him, reins in both hands. ride(t). */
export function capedRider(buf) {
  const g = buf.back, F0 = field(TORSO, 0.07), clothD = 0.013, F = (x, y, z) => F0(x, y, z) - clothD;
  /** Moves a point so that a limb of radius r just presses on the hide. */
  const lay = ([x, y, z], r, press = 0.012) => { for (let i = 0; i < 25; i++) { const e = 0.004, d = F(x, y, z) - (r - press), gx = F(x + e, y, z) - F(x - e, y, z), gy = F(x, y + e, z) - F(x, y - e, z), l = Math.hypot(gx, gy) || 1; x -= (gx / l) * d * 0.8; y -= (gy / l) * d * 0.8; } return [x, y, z]; };
  // Folded handloom cloth under him.
  const cv = document.createElement("canvas"); cv.width = 512; cv.height = 512; { const x = cv.getContext("2d"); x.fillStyle = "#8c2f22"; x.fillRect(0, 0, 512, 512); const bar = (p, w, c, a) => { x.globalAlpha = a; x.fillStyle = c; x.fillRect(p, 0, w, 512); x.fillRect(0, p, 512, w); }; for (let i = 0; i < 4; i++) { bar(i * 128 + 10, 34, "#3b1a2a", 0.6); bar(i * 128 + 70, 8, "#e0b050", 0.8); bar(i * 128 + 92, 4, "#efe0c0", 0.7); } x.globalAlpha = 0.16; for (let i = 0; i < 512; i += 4) { x.fillStyle = i % 8 ? "#000" : "#fff"; x.fillRect(i, 0, 2, 512); x.fillRect(0, i, 512, 2); } }
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(3, 1.6); tx.anisotropy = 8;
  sheet((u, v) => { const a = u * (1.78 + 0.05 * Math.sin(v * 9)), z = lerp(0.3, -0.46, v) + 0.012 * Math.sin(u * 8), sx = Math.sin(a), sy = Math.cos(a); let r = 0.8; for (let i = 0; i < 40; i++) r -= (F0(sx * r, 0.97 + sy * r, z) - clothD * (0.75 + 0.25 * noise(u * 6, v * 6, 2)) - 0.004 * Math.max(0, Math.abs(u) - 0.75) * 4) * 0.85; return [sx * r, 0.97 + sy * r, z]; }, 90, 44, std({ map: tx, roughness: 0.95, side: THREE.DoubleSide, sheen: 0.4, sheenRoughness: 0.8 }), g);

  const fab = (o = {}) => std({ vertexColors: true, roughness: 0.86, sheen: 0.12, sheenRoughness: 0.6, sheenColor: new THREE.Color(0x8890a0), side: THREE.FrontSide, ...o }, { scale: 170, amp: 0.3, spots: 0.12 }), plate = () => std({ vertexColors: true, roughness: 0.5, clearcoat: 0.15, clearcoatRoughness: 0.5 }, { scale: 120, amp: 0.15, spots: 0.15 });
  // Hips and legs: each centre line is laid on the animal, so there is no gap and no cut.
  const hipY = 1.475, hz = -0.13, soft = [{ a: [0, hipY, hz], r: 0.165, s: [1.08, 0.82, 0.92], c: CLOTH }, { m: true, a: [0.075, hipY - 0.02, hz - 0.06], r: 0.105, c: CLOTH }], hard = [], boot = [];
  const T = [[0.1, 1.47, -0.1, 0.1], [0.24, 1.43, 0.0, 0.098], [0.35, 1.33, 0.09, 0.088], [0.41, 1.2, 0.165, 0.073]].map(([x, y, z, r]) => [lay([x, y, z], r, 0.016), r]), knee = T[3][0], S = [[knee[0], knee[1], knee[2], 0.066], [0.42, 1.05, 0.12, 0.066], [0.4, 0.92, 0.065, 0.056], [0.38, 0.79, 0.02, 0.047]].map(([x, y, z, r], i) => [i ? lay([x, y, z], r + 0.01, 0.008) : [x, y, z], r]);
  T.slice(1).forEach(([p, r], i) => soft.push({ m: true, a: T[i][0], b: p, r: T[i][1], r2: r, c: CLOTH, k: 0.05 })); S.slice(1).forEach(([p, r], i) => soft.push({ m: true, a: S[i][0], b: p, r: S[i][1], r2: r, c: CLOTH, k: 0.03 }));
  const mid = (a, b, u) => a.map((v, i) => lerp(v, b[i], u)), off = (p, d) => [p[0] + d * 0.85, p[1] + d * 0.35, p[2] + d * 0.4];
  hard.push({ m: true, a: off(mid(T[1][0], T[2][0], 0.1), 0.034), b: off(mid(T[2][0], T[3][0], 0.45), 0.034), r: 0.094, r2: 0.08, c: ARM, k: 0.01 }, { m: true, a: off(knee, 0.03), r: 0.073, s: [0.98, 1.05, 0.98], c: BLACK, k: 0.006 });
  const ank = S[3][0]; for (const [a, b, r, r2] of [[mid(S[1][0], S[2][0], 0.1), S[2][0], 0.076, 0.066], [S[2][0], ank, 0.066, 0.056]]) boot.push({ m: true, a, b, r, r2, c: BLACK, k: 0.02 }); boot.push({ m: true, a: mid(S[1][0], S[2][0], 0.02), b: mid(S[1][0], S[2][0], 0.14), r: 0.082, c: ARM, k: 0.006 }, { m: true, a: off(mid(S[1][0], S[2][0], 0.3), 0.03), b: off(mid(S[2][0], ank, 0.5), 0.03), r: 0.05, r2: 0.038, c: ARM, k: 0.006 });
  // Foot: heel, instep, ball, toe cap; toes a little out and up, sole and heel block.
  const ft = (x, y, z) => [ank[0] + 0.012 + x + z * 0.2, ank[1] + y + z * 0.1, ank[2] + z * 1.18], sole = 0x3a3634; boot.push({ m: true, a: ft(0, -0.04, -0.03), r: 0.05, s: [0.9, 1, 1], c: BLACK, k: 0.03 }, { m: true, a: ft(0, -0.015, 0.02), b: ft(0, -0.055, 0.13), r: 0.052, r2: 0.04, c: BLACK, k: 0.03 }, { m: true, a: ft(0, -0.062, 0.14), r: 0.047, s: [1.02, 0.72, 1.35], c: BLACK, k: 0.03 }, { m: true, a: ft(0, -0.065, 0.185), r: 0.043, s: [1, 0.68, 0.95], c: ARM, k: 0.006 }, { m: true, a: ft(0, -0.093, -0.045), b: ft(0, -0.098, 0.195), r: 0.018, c: sole, k: 0.004 }, { m: true, a: ft(0.026, -0.092, -0.035), b: ft(0.03, -0.098, 0.17), r: 0.018, c: sole, k: 0.004 }, { m: true, a: ft(-0.022, -0.092, -0.035), b: ft(-0.026, -0.098, 0.17), r: 0.018, c: sole, k: 0.004 }, { m: true, a: ft(0, -0.11, -0.04), r: 0.034, s: [1, 0.6, 0.9], c: sole, k: 0.004 });
  const wr = (x, y, z) => 0.0028 * Math.sin((y * 1.2 + Math.abs(x) * 0.9 - z * 0.7) * 95 + noise(x * 9, y * 9, z * 9) * 4) * (0.5 + 0.5 * noise(x * 6 + 5, y * 6, z * 6));
  solidMesh(sculpt(soft, { step: 0.0125, blend: 0.05, rough: wr }), fab(), g); solidMesh(sculpt(hard, { step: 0.0095, blend: 0.02, sharp: 120 }), plate(), g); solidMesh(sculpt(boot, { step: 0.009, blend: 0.02, sharp: 140, rough: (x, y, z) => (y > ank[1] - 0.01 && y < ank[1] + 0.05 ? 0.003 * Math.sin(y * 260) : 0) }), std({ vertexColors: true, roughness: 0.48 }, { scale: 130, amp: 0.12, spots: 0.12 }), g);

  // Upper body: leans forward from the hips.
  const U = new THREE.Group(); U.position.set(0, hipY, hz); g.add(U); const hand = [0.075, 0.2, 0.45], el = [0.27, 0.2, 0.17], sh = [0.205, 0.44, 0];
  solidMesh(sculpt([
    { a: [0, 0.04, 0], r: 0.155, s: [1.02, 0.9, 0.82], c: CLOTH }, { a: [0, 0.19, 0], r: 0.16, s: [1.0, 1, 0.76], c: CLOTH }, { a: [0, 0.35, -0.005], r: 0.195, s: [1.08, 0.88, 0.7], c: CLOTH }, { m: true, a: [0.05, 0.5, -0.02], b: [0.17, 0.455, -0.01], r: 0.062, r2: 0.06, c: CLOTH }, { a: [0, 0.46, -0.005], b: [0, 0.6, 0.03], r: 0.075, r2: 0.068, c: BLACK },
    { m: true, a: sh, r: 0.08, c: CLOTH }, { m: true, a: sh, b: mid(sh, el, 0.5), r: 0.068, r2: 0.066, c: CLOTH, k: 0.03 }, { m: true, a: mid(sh, el, 0.5), b: el, r: 0.064, r2: 0.049, c: CLOTH, k: 0.03 }, { m: true, a: el, b: mid(el, hand, 0.35), r: 0.049, r2: 0.052, c: CLOTH, k: 0.02 }, { m: true, a: mid(el, hand, 0.35), b: mid(el, hand, 0.9), r: 0.051, r2: 0.032, c: CLOTH, k: 0.02 },
  ], { step: 0.0115, blend: 0.045, rough: wr }), fab(), U);
  const cuff = mid(el, hand, 0.3), dirA = new V3(hand[0] - el[0], 0, hand[2] - el[2]).normalize(), fin = [0.42, 0.55, 0.68].map((u) => { const p = mid(el, hand, u); return { m: true, a: [p[0] + 0.035 * dirA.z, p[1] - 0.012, p[2] - 0.035 * dirA.x], b: [p[0] + 0.085 * dirA.z - 0.04 * dirA.x, p[1] - 0.012, p[2] - 0.085 * dirA.x - 0.05 * dirA.z], r: 0.016, r2: 0.004, c: BLACK, k: 0.012 }; });
  solidMesh(sculpt([{ m: true, a: cuff, b: mid(el, hand, 0.86), r: 0.058, r2: 0.039, c: BLACK, k: 0.01 }, { m: true, a: cuff, b: mid(el, hand, 0.33), r: 0.062, c: ARM, k: 0.004 }, ...fin, ...[1, -1].flatMap((s) => fist(s * hand[0], hand[1], hand[2], s, BLACK))], { step: 0.0072, blend: 0.02, sharp: 140 }), std({ vertexColors: true, roughness: 0.5 }, { scale: 140, amp: 0.12, spots: 0.1 }), U);
  solidMesh(sculpt([
    { m: true, a: [0.08, 0.385, 0.08], r: 0.108, s: [1, 0.76, 0.53], c: ARM }, { a: [0, 0.205, 0.03], r: 0.13, s: [0.72, 1.05, 0.82], c: ARM, k: 0.008 }, { m: true, a: [0.098, 0.215, 0.025], r: 0.1, s: [0.62, 1.05, 0.95], c: ARM, k: 0.006 }, { cut: true, a: [0, 0.32, 0.142], b: [0, 0.11, 0.14], r: 0.0075, k: 0.008 }, ...[0.16, 0.215, 0.27].map((y) => ({ cut: true, m: true, a: [0, y, 0.142], b: [0.085, y + 0.012, 0.112], r: 0.0075, k: 0.008 })),
    { m: true, a: [0.222, 0.462, 0.0], r: 0.088, s: [0.98, 0.78, 1.02], c: ARM, k: 0.04 }, { m: true, a: [0.243, 0.4, 0.035], r: 0.076, s: [0.85, 0.85, 1], c: ARM, k: 0.04 }, { m: true, a: [0.08, 0.37, -0.1], r: 0.1, s: [1, 1.1, 0.45], c: ARM }, { m: true, a: off(el, 0.0).map((v, i) => v + [0.02, -0.02, -0.02][i]), r: 0.045, c: ARM },
  ], { step: 0.0082, blend: 0.008, sharp: 120 }), plate(), U);
  // Emblem: a plain bat outline of our own; belt with pouches.
  { const s = new THREE.Shape(), P = [[0, -0.3], [0.16, -0.12], [0.36, -0.2], [0.46, -0.06], [0.72, -0.1], [1, 0.24], [0.62, 0.3], [0.32, 0.12], [0.16, 0.16], [0.12, 0.32], [0.05, 0.2]]; [...P, ...P.slice(1).reverse().map(([x, y]) => [-x, y])].forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); const G = new THREE.ExtrudeGeometry(s, { depth: 0.08, bevelSize: 0.02, bevelThickness: 0.03, bevelSegments: 2 }); G.scale(0.105, 0.105, 0.105); const p = G.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) - 2.6 * p.getX(i) ** 2); G.computeVertexNormals(); const o = solidMesh(G, std({ color: 0xaeb4bd, metalness: 0.6, roughness: 0.42 }), U); o.position.set(0, 0.395, 0.143); o.rotation.x = -0.14; }
  const bm = std({ color: 0xa67a2c, metalness: 0.35, roughness: 0.48 }, { scale: 90, amp: 0.15, spots: 0.35 }), B = [{ a: [0, 0.075, 0], r: 0.171, s: [1.0, 0.15, 0.83], c: 0xffffff }]; for (let i = -3; i <= 3; i++) { const a = i * 0.42; B.push({ a: [Math.sin(a) * 0.168, 0.073, Math.cos(a) * 0.139], r: 0.032, s: i ? [0.8, 1.05, 0.7] : [1.4, 1.1, 0.55], c: 0xffffff, k: 0.004 }); } solidMesh(sculpt(B, { step: 0.0075, blend: 0.01 }), bm, U);

  // Head: cowl with two ears, open jaw.
  const N = new THREE.Group(); N.position.set(0, 0.665, 0.045); N.scale.setScalar(1.06); U.add(N);
  solidMesh(sculpt([
    { a: [0, 0.022, -0.008], r: 0.118, s: [0.87, 1.1, 1.0], c: BLACK }, { a: [0, -0.02, -0.03], b: [0, -0.16, -0.035], r: 0.085, r2: 0.088, c: BLACK, k: 0.05 }, { m: true, a: [0.074, -0.02, 0.025], b: [0.066, -0.095, -0.01], r: 0.028, r2: 0.03, c: BLACK, k: 0.025 }, { a: [0, -0.15, -0.02], r: 0.115, s: [1.15, 0.45, 1], c: BLACK, k: 0.05 },
    { m: true, a: [0.008, 0.03, 0.111], b: [0.074, 0.054, 0.072], r: 0.0145, r2: 0.013, c: BLACK, k: 0.02 }, { a: [0, 0.03, 0.108], b: [0, -0.026, 0.129], r: 0.0125, r2: 0.0165, c: BLACK, k: 0.018 }, { m: true, a: [0.045, -0.018, 0.083], r: 0.028, s: [1.25, 0.7, 0.7], c: BLACK, k: 0.025 },
    { cut: true, m: true, a: [0.04, 0.0145, 0.112], r: 0.017, s: [1.35, 0.62, 1], k: 0.008 }, { cut: true, a: [0, -0.088, 0.1], r: 0.062, s: [0.9, 0.86, 1.05], k: 0.01 },
    { m: true, a: [0.062, 0.1, -0.012], b: [0.078, 0.225, -0.026], r: 0.03, r2: 0.0035, c: BLACK, k: 0.02 }, { cut: true, m: true, a: [0.066, 0.13, 0.024], b: [0.078, 0.2, 0.0], r: 0.013, r2: 0.004, k: 0.01 },
  ], { step: 0.0056, blend: 0.03, sharp: 150 }), std({ vertexColors: true, roughness: 0.52, color: 0xffffff }, { scale: 150, amp: 0.2, spots: 0.12 }), N);
  const lip = 0x7c4234; solidMesh(sculpt([{ a: [0, -0.03, 0.02], r: 0.085, s: [0.88, 1, 0.95], c: SKIN }, { m: true, a: [0.056, -0.055, 0.03], b: [0.02, -0.106, 0.078], r: 0.026, r2: 0.022, c: SKIN, k: 0.03 }, { a: [0, -0.108, 0.082], r: 0.026, s: [1.15, 0.8, 0.9], c: SKIN, k: 0.025 }, { a: [0, -0.06, 0.078], r: 0.036, s: [1.2, 0.8, 0.8], c: SKIN, k: 0.03 }, { a: [0, -0.0625, 0.105], r: 0.013, s: [1.9, 0.45, 0.8], c: lip, k: 0.006 }, { a: [0, -0.0745, 0.104], r: 0.0135, s: [1.55, 0.55, 0.8], c: lip, k: 0.006 }, { cut: true, m: true, a: [0, -0.0685, 0.117], b: [0.027, -0.07, 0.1], r: 0.0022, k: 0.003 }, { paint: true, a: [0, -0.115, 0.07], r: 0.05, s: [1.4, 0.7, 1], c: 0x5e3d2a, soft: 0.03, o: 0.45 }], { step: 0.005, blend: 0.025, sharp: 160 }), std({ vertexColors: true, roughness: 0.55 }, { scale: 220, amp: 0.2, spots: 0.15 }), N);
  for (const s of [-1, 1]) { const e = eye(0.0165, 0x3a1f10, "round", 0xe9e2d6); e.position.set(s * 0.0365, 0.0135, 0.083); e.lookAt(new V3(s * 0.12, -0.02, 1)); N.add(e); }

  // Cape: gathered on the shoulders, wide and full of folds behind him.
  const wind = (t) => (u, v) => { const e = Math.abs(u), a = v ** 1.15, w = 0.19 + 0.52 * v ** 0.8, y0 = 0.545 - 0.075 * e * e, z0 = -0.075 + 0.07 * e * e, wave = Math.sin(v * 6.2 - t * 13 + u * 1.3) * 0.085 * v, f = Math.sin(u * 13 + Math.sin(v * 4 - t * 5) * 0.7) * 0.05 * Math.min(1, v * 2.2) * (0.55 + 0.45 * v), hem = v > 0.9 ? (v - 0.9) * 10 * 0.13 * (0.5 - 0.5 * Math.cos(u * Math.PI * 5)) : 0, L = 1.32 * a - hem; return [u * w + Math.sin(v * 4 - t * 7) * 0.05 * v, y0 - 0.1 * Math.sin(Math.min(1, v * 6) * 1.57) - 0.2 * L * L - 0.12 * L + wave + f - e * e * 0.12 * v, z0 - 0.07 * Math.min(1, v * 9) - L * 0.93 + e * 0.06 * v]; };
  const cape = sheet(wind(0), 84, 64, std({ color: 0x1d1f26, roughness: 0.74, side: THREE.DoubleSide, sheen: 0.7, sheenRoughness: 0.45, sheenColor: new THREE.Color(0x5a6478) }), U); cape.mesh.receiveShadow = false; // its own thin shadow only makes stripes
  const rein = [1, -1].map(() => rope(buf.jute, buf.group, 0.0085, 70)), LEAN = 0.33, V = new V3(), get = (o, p) => buf.group.worldToLocal(o.localToWorld(V.set(...p)).clone());
  return { group: g, body: U, head: N, ride(t) {
    const w = (t / buf.period) * Math.PI * 2; U.rotation.x = LEAN + Math.sin(w - 1.5) * 0.055; U.position.y = hipY; N.rotation.set(-0.24 - Math.sin(w - 1.7) * 0.05, Math.sin(t * 1.3) * 0.1, 0); cape.set(wind(t));
    buf.group.updateWorldMatrix(true, true);
    rein.forEach((r, i) => { const s = i ? -1 : 1, sag = Math.sin(w - 1) * 0.02; r.set([get(buf.head, [s * 0.172, -0.1, 0.16]), get(buf.head, [s * 0.215, 0.0, -0.1]), get(buf.neck, [s * 0.215, 0.18 + sag, 0.2]), get(buf.back, [s * 0.14, 1.47 + sag, 0.62]), get(U, [s * (hand[0] + 0.004), hand[1] + 0.002, hand[2] + 0.05]), get(U, [s * (hand[0] + 0.004), hand[1] + 0.002, hand[2] - 0.05]), get(U, [s * 0.085, hand[1] - 0.07, hand[2] - 0.12])]); });
  } };
}

// ───────────── the thief ─────────────
/** A barefoot thief running with a gunny sack over his shoulder. run(t); its ground speed is set by the period. */
export function sackThief(speed = 4.3) {
  const SK = 0x8a5a3a, SH = 0xc8b48c, PT = 0x3d4a5e, J = [[0.09, 0.9, 0], [0.095, 0.49, 0.012], [0.095, 0.09, -0.01]], A = [[0.2, 1.36, -0.01], [0.3, 1.11, -0.02], [0.37, 0.89, 0.04]], SHARP = 420;
  const leg = [{ m: true, a: J[0], b: [0.1, 0.6, 0.005], r: 0.105, r2: 0.092, c: PT }, { m: true, a: [0.1, 0.62, 0.005], b: [0.1, 0.55, 0.005], r: 0.094, r2: 0.097, c: PT, k: 0.01 }, { m: true, a: [0.095, 0.62, 0.008], b: J[1], r: 0.066, r2: 0.055, c: SK, k: 0.008 }, { m: true, a: [0.095, 0.5, 0.02], r: 0.056, c: SK, k: 0.02 }, { m: true, a: J[1], b: [0.096, 0.33, -0.012], r: 0.053, r2: 0.055, c: SK, k: 0.03 }, { m: true, a: [0.096, 0.33, -0.012], b: J[2], r: 0.054, r2: 0.034, c: SK, k: 0.03 }, { m: true, a: [0.096, 0.045, -0.035], r: 0.038, c: SK, k: 0.03 }, { m: true, a: [0.097, 0.07, 0.0], b: [0.102, 0.034, 0.12], r: 0.036, r2: 0.03, c: SK, k: 0.03 }, ...[0, 1, 2, 3, 4].map((i) => ({ m: true, a: [0.08 + i * 0.0135, 0.026, 0.135 - i * i * 0.0022], b: [0.078 + i * 0.0145, 0.02, 0.172 - i * i * 0.0036], r: i ? 0.0105 : 0.014, c: SK, k: 0.006 }))];
  const grip = [-0.1, 1.27, 0.19], elb = [-0.29, 1.13, 0.07], shr = [-0.2, 1.36, -0.01], half = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
  const up = [{ a: [0, 0.93, -0.005], r: 0.15, s: [1.08, 0.8, 0.86], c: PT }, { a: [0, 1.0, 0], r: 0.15, s: [1.12, 0.32, 0.88], c: SH, k: 0.01 }, { a: [0, 1.1, 0], r: 0.155, s: [1.0, 1, 0.8], c: SH }, { a: [0, 1.27, -0.005], r: 0.18, s: [1.08, 0.88, 0.7], c: SH }, { a: [-0.15, 1.375, -0.01], b: [0.15, 1.375, -0.01], r: 0.063, c: SH }, { a: [0, 1.38, 0], b: [0, 1.5, 0.02], r: 0.056, r2: 0.052, c: SK, k: 0.012 },
    { a: A[0], b: half(A[0], A[1], 0.55), r: 0.072, r2: 0.07, c: SH, k: 0.03 }, { a: half(A[0], A[1], 0.4), b: A[1], r: 0.047, r2: 0.04, c: SK, k: 0.006 }, { a: A[1], b: A[2], r: 0.041, r2: 0.027, c: SK, k: 0.02 }, ...fist(A[2][0], A[2][1] - 0.045, A[2][2] + 0.015, 1, SK),
    { a: shr, b: half(shr, elb, 0.55), r: 0.072, r2: 0.07, c: SH, k: 0.03 }, { a: half(shr, elb, 0.4), b: elb, r: 0.047, r2: 0.04, c: SK, k: 0.006 }, { a: elb, b: grip, r: 0.041, r2: 0.028, c: SK, k: 0.02 }, ...fist(grip[0], grip[1] + 0.02, grip[2], -1, SK)];
  const wr = (x, y, z) => (y > 0.55 && y < 1.4 ? 0.0045 * Math.sin((y * 1.1 + x * 0.8 + z * 0.5) * 60 + noise(x * 8, y * 8, z * 8) * 5) * (0.5 + 0.5 * noise(x * 5, y * 5 + 3, z * 5)) : 0), geo = sculpt([...leg, ...up], { step: 0.0098, blend: 0.035, sharp: SHARP, rough: wr });
  { const p = geo.attributes.position, c = geo.attributes.color, sh = new THREE.Color(SH), dk = new THREE.Color(0x7a2f28), q = new THREE.Color(); for (let i = 0; i < p.count; i++) { q.fromBufferAttribute(c, i); const d = Math.abs(q.r - sh.r) + Math.abs(q.g - sh.g) + Math.abs(q.b - sh.b); if (d < 0.1) { const s = clamp01((Math.sin(p.getY(i) * 92) - 0.15) * 4); q.lerp(dk, s); c.setXYZ(i, q.r, q.g, q.b); } } }
  const sx = (l, s) => l.map((v) => [v[0] * s, v[1], v[2]]), spec = { hip: { p: [0, 0.93, 0], caps: [[[0, 0.98, 0], [0, 0.93, 0], 0.13]] }, torso: { up: "hip", p: [0, 1.0, 0], caps: [[[0, 1.12, 0], [0, 1.4, 0], 0.15], [shr, elb, 0.06], [elb, grip, 0.05]] }, arm1: { up: "torso", p: A[0], caps: [[half(A[0], A[1], 0.25), A[1], 0.06, 0.045]] }, arm2: { up: "arm1", p: A[1], caps: [[half(A[1], A[2], 0.12), [A[2][0] + 0.03, 0.8, A[2][2]], 0.04]] } };
  for (const [n, s] of [["L", 1], ["R", -1]]) { const [a, b, c] = sx(J, s); spec[n + 1] = { up: "hip", p: a, caps: [[half(a, b, 0.25), b, 0.09, 0.055]] }; spec[n + 2] = { up: n + 1, p: b, caps: [[half(b, c, 0.1), c, 0.05, 0.035]] }; spec[n + 3] = { up: n + 2, p: c, caps: [[[c[0], 0.04, -0.03], [c[0], 0.03, 0.15], 0.035]] }; }
  const S = skeleton(spec), B = S.B; S.wear(solidMesh(geo, std({ vertexColors: true, roughness: 0.78 }, { scale: 150, amp: 0.28, spots: 0.18 })), 48);
  // Head: hair, a cloth tied over nose and mouth, wide eyes.
  const H = new THREE.Group(); H.position.set(0, 0.6, 0.03); B.torso.add(H); const RAG = 0x2c3b58;
  const hg = sculpt([{ a: [0, 0.025, -0.005], r: 0.108, s: [0.86, 1.08, 1.0], c: SK, hair: 0 }, { a: [0, -0.04, 0.03], r: 0.076, s: [0.95, 1, 0.98], c: SK, hair: 0 }, { a: [0, 0.018, 0.1], b: [0, -0.02, 0.122], r: 0.012, r2: 0.017, c: SK, hair: 0, k: 0.02 }, { m: true, a: [0.008, 0.046, 0.097], b: [0.06, 0.046, 0.073], r: 0.011, c: SK, hair: 0, k: 0.018 }, { m: true, a: [0.093, 0.0, -0.005], r: 0.028, s: [0.45, 1.15, 0.75], c: SK, hair: 0, k: 0.012 }, { cut: true, m: true, a: [0.036, 0.017, 0.105], r: 0.0215, s: [1.15, 0.85, 1], k: 0.014 },
    { a: [0, -0.045, 0.042], r: 0.086, s: [0.98, 0.66, 1.02], c: RAG, hair: 0, k: 0.006 }, { a: [0, -0.075, 0.075], b: [0, -0.15, 0.085], r: 0.06, r2: 0.014, c: RAG, hair: 0, k: 0.03 }, { a: [0, -0.03, -0.02], r: 0.103, s: [0.93, 0.24, 1.02], c: RAG, hair: 0, k: 0.006 }, { m: true, a: [0.01, -0.03, -0.12], b: [0.05, -0.09, -0.17], r: 0.02, r2: 0.014, c: RAG, hair: 0, k: 0.01 },
    { paint: true, a: [0, 0.055, -0.062], r: 0.115, s: [1, 0.95, 0.95], c: 0x0f0c0b, hair: 1, soft: 0.006 }, { paint: true, a: [0, 0.135, 0.03], r: 0.06, s: [1.4, 0.75, 1.25], c: 0x0f0c0b, hair: 1, soft: 0.006 }, { paint: true, m: true, a: [0.018, 0.05, 0.11], b: [0.06, 0.055, 0.085], r: 0.0075, c: 0x120d0b, soft: 0.004 }], { step: 0.0062, blend: 0.03, sharp: 170, rough: (x, y, z) => (y < -0.02 && y > -0.12 ? 0.0025 * Math.sin((y * 1.4 + Math.abs(x) * 0.8) * 150) : 0) });
  solidMesh(hg, std({ vertexColors: true, roughness: 0.66 }, { scale: 190, amp: 0.22, spots: 0.15 }), H); H.add(coat(hg, { n: 16000, len: 0.045, width: 0.0022, lift: 0.42, droop: 0.2, flow: (x, y, z) => [x * 3, -0.3, -1], segs: 4, tint: 0.5, rough: 0.45 })); for (const s of [-1, 1]) { const e = eye(0.0195, 0x3a1f10, "round", 0xf0ebe0); e.position.set(s * 0.036, 0.016, 0.083); e.lookAt(new V3(s * 0.1, 0.02, 1)); H.add(e); }
  // The gunny sack: heavy, lumpy, tied with a rope.
  const sg = new THREE.SphereGeometry(1, 90, 70), p = sg.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(x, z), l = 1 + 0.1 * noise(x * 2.4 + 7, y * 2.4, z * 2.4) + 0.05 * noise(x * 6, y * 6, z * 6), n = clamp01((y - 0.45) / 0.55), pin = 1 - 0.55 * n ** 0.7 + 0.05 * n * Math.sin(a * 13); p.setXYZ(i, x * 0.25 * l * pin, (y * 0.29 + n * n * 0.1) * l - 0.03 * (1 - n), z * 0.225 * l * pin); } sg.computeVertexNormals();
  const sack = new THREE.Group(), hs = pbr("hessian_230", { repeat: [4, 3], color: 0xd9b98a }); solidMesh(sg, hs, sack); solidMesh(sculpt([{ a: [0, 0.35, 0], b: [0, 0.42, 0.015], r: 0.045, r2: 0.075, c: 0xb08a5a }], { step: 0.009, rough: (x, y, z) => 0.012 * Math.sin(Math.atan2(x, z) * 9) }), std({ vertexColors: true, roughness: 0.95 }, { scale: 120, amp: 0.4, spots: 0.4 }), sack); const jt = std({ color: 0x8a6a3a, roughness: 0.95 }), tr = rope(jt, sack, 0.01, 60); tr.set(Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * 6.283; return [Math.sin(a) * 0.056, 0.352, Math.cos(a) * 0.056]; })); sack.position.set(-0.13, 0.05, -0.27); sack.rotation.set(0.5, 0, 0.0); B.torso.add(sack);
  const DUTY = 0.34, ST = 0.72, T = ST / (DUTY * speed);
  return { group: S.root, head: H, run(t, look = 0) {
    const f = t / T, w = f * Math.PI * 2, bob = -0.05 + 0.035 * Math.cos(w * 2 - 0.4), lean = 0.17; B.hip.position.y = 0.93 + bob; B.hip.rotation.x = 0.05; B.torso.rotation.set(lean, Math.sin(w) * 0.12, 0); H.rotation.set(-0.14, look, 0); sack.rotation.x = 0.5 + Math.cos(w * 2 - 1) * 0.05; sack.position.y = 0.05 + Math.cos(w * 2 - 1.2) * 0.018;
    B.arm1.rotation.set(-0.1 - Math.sin(w + 0.4) * 0.95, 0, -0.24); B.arm2.rotation.x = -1.45 - Math.sin(w + 0.4) * 0.25;
    for (const [n, ph] of [["L", 0], ["R", 0.5]]) { const u = fr(f + ph); let y, z, toe; if (u < DUTY) { const q = u / DUTY; z = ST * (0.45 - q); y = 0.09 + 0.07 * clamp01((q - 0.6) / 0.4) ** 2; toe = 0.75 * clamp01((q - 0.55) / 0.45); } else { const v = (u - DUTY) / (1 - DUTY), e = v * v * (3 - 2 * v); z = ST * (e - 0.55); y = 0.09 + 0.07 * (1 - v) + Math.sin(v ** 0.8 * Math.PI) * 0.4; toe = 0.75 * (1 - v) + Math.sin(v * Math.PI) * 0.5 - 0.15 * v; } const Y = y - 0.93 - bob, c = Math.cos(0.05), s = Math.sin(0.05), r = reach(B[n + 1], B[n + 2], J, 0.93 + Y * c + z * s, -Y * s + z * c, -1); B[n + 3].rotation.x = toe - r - 0.05; }
  } };
}

/** Soft road dust kicked up behind running feet: from = [[x, z], …]. at(t). */
export function kickedDust(parent, from, { n = 34, speed = 4.3, color = 0xd8b48a, o = 0.3 } = {}) {
  const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d"); for (let i = 0; i < 26; i++) { const a = hash(i, 1) * 6.28, r = hash(i, 2) * 34, X = 64 + Math.cos(a) * r, Y = 64 + Math.sin(a) * r, R = 14 + hash(i, 3) * 16, q = x.createRadialGradient(X, Y, 0, X, Y, R); q.addColorStop(0, "rgba(255,255,255,.22)"); q.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = q; x.fillRect(0, 0, 128, 128); } const map = new THREE.CanvasTexture(c);
  const P = Array.from({ length: n }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, color, transparent: true, depthWrite: false })); parent.add(s); return s; });
  return { at: (t) => P.forEach((s, i) => { const u = fr(t * 1.35 + hash(i, 4)), [X, Z] = from[i % from.length]; s.position.set(X + (hash(i, 5) - 0.5) * 0.3 * (1 + u), 0.05 + u * (0.25 + hash(i, 6) * 0.3), Z - u * speed * 0.38); s.scale.setScalar(0.18 + u * 0.85); s.material.opacity = o * Math.min(1, u * 8) * (1 - u) ** 1.4; s.material.rotation = i + u; }) };
}
