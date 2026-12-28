// Copied by tools/sync-shorts.mjs from the video project: change it there.
/**
 * ex3d kit of Ulagam Ippo 36 (Harappan covered drains), REAL look, metres. Everything is modelled here:
 * single baked bricks (28 × 7 × 14 cm = 1 : 2 : 4, each with its own chips and tone) laid in English bond with mud
 * mortar, a lane between two house walls, a brick drain with loose cover bricks and stone slabs, a bathing room cut
 * open, terracotta pipes and jars, running water, a settling pit in section, the outfall in the town wall, a relief map,
 * a mosquito. Motion is set from outside, a pure function of t.
 * Lane axes: the street runs along z, the cut (section) faces the camera at z = CUT; the drain is at x 0.68 to 1.02.
 */
import { THREE, V3, hash, lerp, clamp01, fract } from "/core.js";
import { pbr, rbox, worldUV } from "/kit/real.js";
import { earth, flowM } from "/kit/webstone.js";
import { mergeVertices, mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { noise, sculpt } from "/kit/zodiac.js";

const PI = Math.PI, HP = PI / 2, G = () => new THREE.Group(), C = (c) => new THREE.Color(c);
const sm = (a, b, x) => { const u = clamp01((x - a) / (b - a)); return u * u * (3 - 2 * u); };
const _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new V3(), _s = new V3();
export const mtx = (p, r = [0, 0, 0], s = [1, 1, 1]) => new THREE.Matrix4().compose(_p.set(...p), _q.setFromEuler(_e.set(...r)), _s.set(...s));
export const mesh = (geo, mat, parent, p = [0, 0, 0], r = [0, 0, 0]) => { const o = new THREE.Mesh(geo, mat); o.castShadow = o.receiveShadow = true; o.position.set(...p); o.rotation.set(...r); parent?.add(o); return o; };
const std = (color, roughness = 0.9, o = {}) => new THREE.MeshStandardMaterial({ color, roughness, ...o });
export const brickM = (o = {}) => earth(std(0xffffff, 0.92), { bump: 0.005, mott: 0.55, pits: 0.5, foot: 0.4, dust: 0xa98560, inst: true, ...o });
export const mudM = (o = {}) => earth(std(0x7d6147, 0.98), { bump: 0.012, mott: 0.55, up: 0.3, foot: 0.4, ...o });
export const terraM = (color = 0xb0603a, o = {}) => earth(std(color, 0.82), { bump: 0.0022, mott: 0.4, pits: 0.35, up: 0.18, ...o });
export const woodM = (tile = 1.1, color = 0xb08a64) => pbr("raw_wooden_floor_01", { tile, color });
const slabM = () => earth(pbr("rock_01", { tile: 0.9, color: 0xe6d3b4 }), { bump: 0.007, mott: 0.42, pits: 0.4, up: 0.34, dust: 0xb89c78, inst: true });
// ───────────────────────── single bricks ─────────────────────────
/** A worn block: rounded edges (r), chips (chip) where the edges broke, faces not quite flat. */
export function worn(w, h, d, seed = 0, { nx = 4, ny = 3, nz = 3, r = 0.006, chip = 0.012, flat = 0.0015, wob = 0 } = {}) {
  const g = new THREE.BoxGeometry(w, h, d, nx, ny, nz); g.deleteAttribute("uv"); g.deleteAttribute("normal"); const m = mergeVertices(g, 1e-5), p = m.attributes.position, H = [w / 2, h / 2, d / 2], N = [nx, ny, nz];
  for (let i = 0; i < p.count; i++) {
    const v = [p.getX(i), p.getY(i), p.getZ(i)].map((x, a) => { const j = Math.round((x / (2 * H[a]) + 0.5) * N[a]); return j === 0 ? -H[a] : j === N[a] ? H[a] : lerp(-H[a] + r, H[a] - r, (j - 1) / (N[a] - 2)); });
    const c = v.map((x, a) => Math.max(-H[a] + r, Math.min(H[a] - r, x))), o = v.map((x, a) => x - c[a]), l = Math.hypot(...o), e = o.filter((x) => Math.abs(x) > 1e-6).length;
    let q = l > 0 ? c.map((x, a) => x + (o[a] / l) * r) : v;
    if (e > 1) { const n = Math.max(0, noise(q[0] * 26 + seed * 9, q[1] * 26, q[2] * 26 + seed * 3) - 0.12) * 1.6; q = q.map((x, a) => x - Math.sign(o[a]) * (Math.abs(o[a]) > 1e-6 ? n * chip * (e === 3 ? 1.3 : 1) : 0)); }
    q = q.map((x, a) => x + noise(q[0] * 17 + a * 5, q[1] * 17 + seed * 7, q[2] * 17) * flat + (wob ? noise(q[0] * 5 + a * 9, seed * 3, q[2] * 5) * wob * (a === 1 ? 0.25 : 1) * (Math.abs(v[a]) > H[a] * 0.8 ? 1 : 0.5) : 0));
    p.setXYZ(i, ...q);
  }
  m.computeVertexNormals(); return worldUV(m);
}
const BR = [0.28, 0.07, 0.14]; let FAR = null, NEAR = null, SLAB = null, BIG = null;
const farG = () => (FAR ??= [0, 1, 2, 3, 4].map((s) => worn(...BR, s)));
const nearG = () => (NEAR ??= [0, 1, 2, 3, 4, 5].map((s) => worn(...BR, s + 20, { nx: 6, ny: 4, nz: 5, r: 0.005, chip: 0.016, flat: 0.003 })));
const bigG = () => (BIG ??= [0, 1, 2].map((s) => worn(0.46, 0.085, 0.225, s + 40, { nx: 14, ny: 5, nz: 8, r: 0.007, chip: 0.018, flat: 0.004 })));
const slabG = () => (SLAB ??= [0, 1, 2, 3].map((s) => worn(0.72, 0.085, 0.5, s + 60, { nx: 22, ny: 5, nz: 16, r: 0.012, chip: 0.03, flat: 0.006, wob: 0.03 })));
const TONES = [0xa9603c, 0xb46c46, 0x9c563a, 0xbd8058, 0x93492f, 0xa86a4a, 0xb87850].map(C), BURNT = C(0x62463a), PALE = C(0xc79c74);
export const tone = (i, s = 0) => { const h = hash(i, s + 5), c = TONES[Math.floor(h * 6.99)].clone().lerp(TONES[Math.floor(hash(i, s + 6) * 6.99)], 0.4); if (hash(i, s + 7) > 0.94) c.lerp(BURNT, 0.75); else if (hash(i, s + 8) > 0.88) c.lerp(PALE, 0.7); return c.multiplyScalar(0.86 + 0.26 * hash(i, s + 9)); };
/** Many blocks from a few shapes. list: [{ m: Matrix4, c?: Color }]. set(i, matrix), show nothing with scale 0. */
export function many(list, geos, mat, parent, { shadow = true, moving = false } = {}) {
  const n = geos.length, L = geos.map((g, j) => {
    const cnt = Math.ceil((list.length - j) / n); if (cnt <= 0) return null; const gg = g.clone(), sd = new Float32Array(cnt * 3), o = new THREE.InstancedMesh(gg, mat, cnt);
    for (let i = 0; i < cnt; i++) { const b = list[i * n + j], q = i * n + j; o.setMatrixAt(i, b.m); o.setColorAt(i, b.c ?? tone(q)); sd.set([hash(q, 1) * 40, hash(q, 2) * 40, hash(q, 3) * 40], i * 3); }
    gg.setAttribute("aSeed", new THREE.InstancedBufferAttribute(sd, 3)); o.castShadow = shadow; o.receiveShadow = true; o.frustumCulled = !moving; parent.add(o); return o;
  });
  return { meshes: L, n: list.length, set: (i, m) => { const o = L[i % n]; o.setMatrixAt((i - (i % n)) / n, m); o.instanceMatrix.needsUpdate = true; } };
}
/**
 * Bricks of a wall in English bond (a course of long sides, a course of heads) pushed into `out`: the wall stands on y0,
 * runs along the frame's +x for L metres and faces its +z. open: [{a, b, lo, hi}] gaps; top(u) = broken height.
 */
export function wall(out, frame, { L, y0 = 0, H, open = [], top = null, seed = 0, jit = 0.004 }) {
  const rows = Math.round(H / 0.08);
  for (let j = 0; j < rows; j++) {
    const y = y0 + j * 0.08 + 0.04, hd = j % 2 === 1, w = hd ? 0.14 : 0.28, step = w + 0.01; let u = hd ? -0.075 : -0.0;
    for (let i = 0; u < L; i++, u += step) {
      let segs = [[Math.max(0.004, u), Math.min(L - 0.004, u + w)]]; for (const o of open) if (y + 0.03 > o.lo && y - 0.03 < o.hi) segs = segs.flatMap(([a, b]) => [[a, Math.min(b, o.a)], [Math.max(a, o.b), b]].filter(([x, z]) => z > x));
      for (const [a, b] of segs) {
        const l = b - a; if (l < 0.035) continue; const mid = (a + b) / 2, id = j * 977 + i * 13 + seed * 5003; if (top && y > top(mid) + (hash(id, 1) - 0.5) * 0.14) continue;
        const z = (hd ? -0.14 : -0.07) + (hash(id, 2) - 0.6) * jit * 2, r = (hash(id, 3) - 0.5) * 0.016;
        out.push({ m: frame.clone().multiply(mtx([mid, y + (hash(id, 4) - 0.5) * 0.003, z], [0, (hd ? HP : 0) + r, (hash(id, 5) - 0.5) * 0.01], hd ? [1, 1, l / 0.14] : [l / 0.28, 1, 1])), c: tone(id, 1) });
      }
    }
  }
}
/** The mud mortar behind the bricks. holes: polygons. */
export function mortar(parent, frame, { L, y0 = 0, H, holes = [], top = null, depth = 0.25 }, mat) {
  const s = new THREE.Shape(); s.moveTo(0, y0); s.lineTo(L, y0); if (top) for (let i = 40; i >= 0; i--) s.lineTo((L * i) / 40, Math.min(y0 + H, top((L * i) / 40) - 0.05)); else { s.lineTo(L, y0 + H); s.lineTo(0, y0 + H); }
  for (const h of holes) { const q = new THREE.Path(); h.forEach(([x, y], i) => (i ? q.lineTo(x, y) : q.moveTo(x, y))); q.closePath(); s.holes.push(q); }
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false }); g.translate(0, 0, -depth - 0.011); const o = mesh(worldUV(g), mat, parent); o.applyMatrix4(frame); return o;
}

// ───────────────────────── water ─────────────────────────
/** A flat sheet, uv in metres, flow along +z. */
export function sheet(w, len, mat, parent, p, nx = 1, nz = 1) { const g = new THREE.PlaneGeometry(w, len, nx, nz).rotateX(-HP), a = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < a.count; i++) uv.setXY(i, a.getX(i), a.getZ(i) + len / 2); const o = mesh(g, mat, parent, p); o.castShadow = false; return o; }
/** A falling jet from p with speed v down to y = end; `u` head in metres. */
export function jet(parent, p, v, end, r = 0.03, mat = null) {
  const T = (v[1] + Math.sqrt(v[1] ** 2 + 19.62 * (p[1] - end))) / 9.81, cv = new THREE.Curve(); cv.getPoint = (s, o = new V3()) => { const t = s * T; return o.set(p[0] + v[0] * t, p[1] + v[1] * t - 4.905 * t * t, p[2] + v[2] * t); };
  const g = new THREE.TubeGeometry(cv, 30, r, 16), a = g.attributes.position, uv = g.attributes.uv, L = cv.getLength(); for (let i = 0; i < a.count; i++) { const s = uv.getX(i), b = uv.getY(i), c = cv.getPointAt(s), k = 1 + 0.28 * noise(s * 7, b * 6, p[2] * 5) + s * 0.25; a.setXYZ(i, c.x + (a.getX(i) - c.x) * k, a.getY(i), c.z + (a.getZ(i) - c.z) * k); uv.setXY(i, b * 0.2, s * L); } g.computeVertexNormals();
  const m = mat ?? flowM({ a: 0x8d8f82, speed: 1.9, amp: 0.55, foam: 0.35, opacity: 0.66, streak: 0.9 }), o = mesh(g, m, parent); o.castShadow = false; const e = cv.getPoint(1); return { mesh: o, mat: m, L, end: [e.x, e.y, e.z] };
}
// ───────────────────────── clay things, rope ─────────────────────────
const lat = (pts, seg = 56, a = 0, l = PI * 2) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg, a, l);
/** Tapered drain-pipe pieces, each one stuck in the next, from a to b. half: cut open along its length towards +z. */
export function pipe(parent, a, b, { r = 0.06, half = false, piece = 0.36, mat = terraM() } = {}) {
  const A = new V3(...a), B = new V3(...b), d = B.clone().sub(A), L = d.length(), n = Math.max(1, Math.round(L / piece)), l = L / n, g = G(), w = 0.012; mat.side = THREE.DoubleSide;
  for (let i = 0; i < n; i++) { const prof = [[r - w, -0.0], [r - w, l], [r, l], [r, 0.06], [r * 1.22, 0.05], [r * 1.27, 0.03], [r * 1.22, -0.015], [r * 1.08, -0.02], [r - w, 0]], o = mesh(lat(prof, half ? 28 : 40, half ? HP : 0, half ? PI : PI * 2), mat, g, [0, i * l, 0]); o.rotation.y = hash(i, 4) * 0; }
  const y = d.normalize(), z = new V3(0, 0, 1).addScaledVector(y, -y.z).normalize(), x = y.clone().cross(z); if (Math.abs(y.z) < 0.99) g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)); else g.quaternion.setFromUnitVectors(new V3(0, 1, 0), y);
  g.position.copy(A); parent.add(g); return g;
}
/** A Harappan water jar, black bands and leaf pattern on red clay, r ≈ 0.2, open; pivot at its middle. */
export function jar(s = 1) {
  const c = document.createElement("canvas"); c.width = 2048; c.height = 1024; const x = c.getContext("2d"); x.fillStyle = "#b8653c"; x.fillRect(0, 0, 2048, 1024); x.globalAlpha = 0.86; x.fillStyle = x.strokeStyle = "#23150e";
  for (const [y, h] of [[424, 20], [560, 8], [640, 10], [656, 5], [778, 6], [790, 14], [846, 6]]) for (let i = 0; i < 2048; i += 3) x.fillRect(i, y + Math.sin(i * 0.02) * 1.5 + hash(i >> 4, y) * 1.2, 3, h * (0.85 + 0.25 * hash(i >> 3, y)));
  for (let i = 0; i < 16; i++) { const u = i * 128 + 64; x.lineWidth = 7; x.beginPath(); x.ellipse(u, 718, 50, 48, 0, 0, 7); x.stroke(); x.beginPath(); x.moveTo(u, 672); x.lineTo(u, 766); x.stroke(); for (let j = -2; j < 3; j++) { x.lineWidth = 4; x.beginPath(); x.moveTo(u - 38, 710 + j * 14); x.lineTo(u, 726 + j * 14); x.lineTo(u + 38, 710 + j * 14); x.stroke(); } } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 8;
  const g = G(), prof = [[0.001, -0.2], [0.07, -0.195], [0.13, -0.16], [0.18, -0.09], [0.2, 0.0], [0.185, 0.08], [0.14, 0.145], [0.095, 0.18], [0.088, 0.21], [0.1, 0.235], [0.122, 0.25], [0.122, 0.26], [0.1, 0.252], [0.08, 0.21], [0.088, 0.17], [0.13, 0.13], [0.17, 0.06], [0.18, 0]], m = earth(new THREE.MeshStandardMaterial({ map: t, roughness: 0.7, side: THREE.DoubleSide }), { bump: 0.0016, mott: 0.3, pits: 0.25, up: 0.12 });
  mesh(lat(new THREE.SplineCurve(prof.map(([r, y]) => new THREE.Vector2(r, y))).getPoints(110).map((q) => [Math.max(0.0005, q.x), q.y]), 112), m, g); g.scale.setScalar(s); return g;
}
/** A straight twisted-looking rope between two points; place(a, b) moves it. */
export function cord(parent, r = 0.011) { const g = new THREE.CylinderGeometry(r, r, 1, 10, 1), o = mesh(g, pbr("hessian_230", { repeat: [1, 26], color: 0xc9a46c, normalScale: 1.6 }), parent); return (a, b) => { const A = new V3(...a), B = new V3(...b), d = B.clone().sub(A); o.position.copy(A).addScaledVector(d, 0.5); o.scale.set(1, d.length(), 1); o.quaternion.setFromUnitVectors(new V3(0, 1, 0), d.normalize()); }; }
// ───────────────────────── the relief map ─────────────────────────
const COAST = [[61, 25.2], [63.5, 25.25], [66.4, 25.35], [66.7, 24.85], [67.4, 24.0], [68.2, 23.65], [68.6, 23.2], [69.3, 22.8], [70.2, 22.9], [70.5, 22.98], [70.2, 22.6], [69.5, 22.4], [69.0, 22.3], [69.3, 21.9], [69.7, 21.5], [70.4, 20.85], [71.0, 20.72], [71.6, 21.0], [72.1, 21.3], [72.25, 21.9], [72.45, 22.25], [72.62, 21.9], [72.6, 21.3], [72.8, 20.6], [72.75, 19.5], [72.9, 18], [80, 18], [80, 37], [61, 37]];
const INDUS = [[74.6, 34.6], [72.4, 34], [71.8, 32.9], [71.2, 32.2], [70.85, 31], [70.7, 29.7], [70.2, 28.9], [69.2, 28.2], [68.55, 27.7], [68.3, 27.3], [67.85, 26.7], [67.95, 26.0], [68.35, 25.4], [68.1, 24.8], [67.6, 24.1]];
const seg = (x, y, P, closed) => { let d = 1e9; for (let i = 0; i < P.length - (closed ? 0 : 1); i++) { const [ax, ay] = P[i], [bx, by] = P[(i + 1) % P.length], dx = bx - ax, dy = by - ay, h = clamp01(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)); d = Math.min(d, Math.hypot(x - ax - dx * h, y - ay - dy * h)); } return d; };
const inside = (x, y) => { let c = false; for (let i = 0, j = COAST.length - 1; i < COAST.length; j = i++) { const [a, b] = COAST[i], [e, f] = COAST[j]; if (b > y !== f > y && x < ((e - a) * (y - b)) / (f - b) + a) c = !c; } return c; };
/** A carved relief of the Indus country (lon 64.5–76, lat 19.2–33) lying in a wooden frame; pos(lon, lat) = a point on it. */
export function relief() {
  const g = G(), W = 2.3, D = 2.76, X0 = 64.5, Y0 = 19.2, s = 0.2, nx = 160, nz = 192, geo = new THREE.PlaneGeometry(W, D, nx, nz).rotateX(-HP), p = geo.attributes.position, col = new Float32Array(p.count * 3), c = C(0), lo = C(0xb8925e), hi = C(0x7a5434), gn = C(0x7f8246), salt = C(0xd9cdb4), snow = C(0xe8e2d6), bed = C(0x3d5a5c);
  const hgt = (x, y) => { const jx = x + 0.12 * noise(x * 3, y * 3, 1), jy = y + 0.12 * noise(x * 3, y * 3, 7), l = inside(jx, jy), dc = seg(jx, jy, COAST, true); if (!l) return -0.03 * sm(0, 0.35, dc); const kir = Math.exp(-(((x - 67.1 - 0.16 * Math.max(0, y - 26)) / 1.0) ** 2)) * sm(25, 26.4, y), bal = sm(67.4, 65.4, x) * sm(25.2, 27, y), him = sm(0, 3.2, (y - 31.5) * 0.75 + (x - 74.2) * 0.62), arv = 0.35 * Math.exp(-(((x - 73.3 - (y - 24.6) * 0.55) / 0.6) ** 2)) * sm(23.4, 24.5, y) * sm(28, 26.6, y), gir = 0.22 * Math.exp(-((x - 70.6) ** 2 + (y - 21.4) ** 2) * 2.4), r = 0.55 + 0.45 * Math.abs(noise(x * 2.6, y * 2.6, 3)) + 0.4 * noise(x * 6, y * 6, 5); const dun = sm(69.3, 70.6, x) * sm(74.6, 73, x) * sm(24.6, 25.4, y) * sm(29.6, 28.4, y); return 0.009 * sm(0, 0.15, dc) + 0.004 * noise(x * 5, y * 5, 2) * sm(0.05, 0.3, dc) + dun * 0.016 * (1 - Math.abs(noise(x * 1.6 + y * 1.1, y * 5.5 - x * 2.2, 4)) * 2) * 0.8 + (kir * 0.13 + bal * 0.1 + him * 0.22 + arv * 0.12 + gir * 0.12) * r; };
  for (let i = 0; i < p.count; i++) { const x = X0 + (p.getX(i) + W / 2) / s, y = Y0 + (D / 2 - p.getZ(i)) / s, h = hgt(x, y), ri = seg(x + 0.06 * noise(x * 5, y * 5, 9), y, INDUS), rv = Math.exp(-((ri / 0.075) ** 2)) * (h > 0 ? 1 : 0), val = Math.exp(-((ri / 0.75) ** 2)); p.setY(i, h - rv * 0.012); c.copy(lo).lerp(hi, sm(0.03, 0.13, h)).lerp(gn, val * 0.62 * sm(0.09, 0.03, h)); const rn = Math.exp(-(((x - 70.2) / 1.35) ** 4 + ((y - 23.95) / 0.42) ** 4)); c.lerp(salt, 0.7 * rn * sm(0.05, 0.02, h)); c.lerp(snow, sm(0.2, 0.27, h)); if (h < 0) c.copy(bed); c.lerp(C(0x2f6f84), rv); c.toArray(col, i * 3); }
  geo.computeVertexNormals(); geo.setAttribute("color", new THREE.BufferAttribute(col, 3)); mesh(worldUV(geo), earth(std(0xffffff, 0.9, { vertexColors: true }), { bump: 0.003, mott: 0.35, up: 0, pits: 0.2, scale: 1.6 }), g); const wm = flowM({ a: 0x2f6470, speed: 0.03, amp: 0.16, foam: 0.05, opacity: 0.86, scale: 2.2, rough: 0.12 }); sheet(W, D, wm, g, [0, -0.004, 0]);
  const wd = woodM(0.8, 0x7a5236); for (const [w, d, x, z] of [[W + 0.24, 0.12, 0, D / 2 + 0.06], [W + 0.24, 0.12, 0, -D / 2 - 0.06], [0.12, D, W / 2 + 0.06, 0], [0.12, D, -W / 2 - 0.06, 0]]) rbox(w, 0.16, d, wd, x, -0.02, z, g, { bevel: 0.012 });
  const pos = (lon, la) => [(lon - X0) * s - W / 2, Math.max(0, hgt(lon, la)), D / 2 - (la - Y0) * s]; return { group: g, pos, at: (t) => (wm.u.uT.value = t) };
}
/** A small drain town on the map: a block of tiny brick walls round a baked-clay marker. */
export function marker() { const g = G(), L = []; for (let a = 0; a < 5; a++) for (let b = 0; b < 4; b++) { const h = 0.5 + hash(a * 5 + b, 3) * 0.6; if (hash(a, b + 9) > 0.86) continue; L.push({ m: mtx([(a - 2) * 0.038, h * 0.022, (b - 1.5) * 0.045], [0, 0, 0], [0.11, h * 0.62, 0.25]), c: tone(a * 7 + b, 2) }); } many(L, farG(), brickM({ foot: 0 }), g); const m = new THREE.MeshPhysicalMaterial({ color: 0xc8202a, roughness: 0.25, clearcoat: 1 }), st = new THREE.MeshStandardMaterial({ color: 0xd8c08a, metalness: 1, roughness: 0.25 }); mesh(new THREE.CylinderGeometry(0.005, 0.003, 0.24, 12), st, g, [0, 0.12, 0]); mesh(new THREE.SphereGeometry(0.026, 32, 24), m, g, [0, 0.255, 0]); return g; }

// ───────────────────────── mosquito ─────────────────────────
/** A mosquito, body about 1 long, head to −x, standing on y = 0. at(t, fly). */
export function mosquito() {
  const g = G(), b = G(); g.add(b); const dk = 0x241a14, br = 0x4a3524, wh = 0xe9e2d4, bl = [{ a: [0, 0.62, 0], r: 0.13, s: [1.25, 1.0, 0.9], c: br, k: 0.05 }, { a: [0.06, 0.68, 0], r: 0.1, s: [1.1, 0.9, 0.9], c: dk, k: 0.06 }, { a: [-0.23, 0.57, 0], r: 0.075, c: dk, k: 0.02 }, { a: [-0.15, 0.58, 0], r: 0.035, c: br, k: 0.03 }, { a: [-0.02, 0.76, 0.02], r: 0.03, s: [4, 0.4, 0.5], c: wh, paint: true, soft: 0.012 }, { a: [-0.02, 0.75, -0.05], r: 0.03, s: [4, 0.5, 0.4], c: wh, paint: true, soft: 0.012 }, { a: [-0.02, 0.73, 0.075], r: 0.03, s: [4, 0.5, 0.4], c: wh, paint: true, soft: 0.012 }];
  for (let i = 0; i < 8; i++) { const u = i / 7, x = 0.14 + u * 0.62, y = 0.6 - u * 0.17 - u * u * 0.06, r = 0.082 * (1 - 0.5 * u ** 2) * (i === 0 ? 0.8 : 1); bl.push({ a: [x, y, 0], r, s: [1.15, 1.05, 0.95], c: i % 7 === 0 ? dk : 0x4a2a1c, k: 0.045 }, { a: [x - 0.035, y + 0.008, 0], r: r * 1.12, s: [0.13, 1.08, 1.08], c: wh, paint: true, soft: 0.01, o: 0.85 }); }
  const skin = earth(new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.5, sheen: 0.4 }), { bump: 0.004, mott: 0.5, pits: 0, up: 0, scale: 1.4 }); mesh(sculpt(bl, { fine: true, step: 0.013, blend: 0.03, sharp: 90, rough: (x, y, z) => 0.0025 * noise(x * 60, y * 60, z * 60) }), skin, b);
  const eye = new THREE.MeshPhysicalMaterial({ color: 0x1f3a2c, roughness: 0.18, clearcoat: 1, iridescence: 0.7, iridescenceIOR: 1.6 }); for (const s of [-1, 1]) mesh(new THREE.SphereGeometry(0.06, 40, 30), eye, b, [-0.255, 0.585, s * 0.044]).scale.set(0.85, 1.05, 0.72);
  const vc = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.45 }), limb = (pts, r0, r1, bands, par) => { const cv = new THREE.CatmullRomCurve3(pts.map((q) => new V3(...q)), false, "catmullrom", 0.12), n = 90, gg = new THREE.TubeGeometry(cv, n, 1, 10), a = gg.attributes.position, cc = new Float32Array(a.count * 3), A = C(0x1c1410), Bc = C(wh); for (let i = 0; i <= n; i++) { const u = i / n, c = cv.getPointAt(u), kn = bands ? 1 + 0.25 * Math.exp(-(((u - 0.34) / 0.02) ** 2)) + 0.2 * Math.exp(-(((u - 0.68) / 0.02) ** 2)) : 1, r = lerp(r0, r1, u) * kn; for (let j = 0; j <= 10; j++) { const k = i * 11 + j; a.setXYZ(k, c.x + (a.getX(k) - c.x) * r, c.y + (a.getY(k) - c.y) * r, c.z + (a.getZ(k) - c.z) * r); ((bands && ((u > 0.325 && u < 0.35) || (u > 0.66 && u < 0.7) || (u > 0.72 && fract((u - 0.72) * 14) < 0.42))) ? Bc : A).toArray(cc, k * 3); } } gg.setAttribute("color", new THREE.BufferAttribute(cc, 3)); gg.computeVertexNormals(); return mesh(gg, vc, par); };
  limb([[-0.29, 0.55, 0], [-0.4, 0.44, 0], [-0.52, 0.29, 0]], 0.011, 0.007, false, b); for (const s of [-1, 1]) { limb([[-0.29, 0.58, s * 0.02], [-0.33, 0.56, s * 0.035], [-0.375, 0.5, s * 0.035]], 0.008, 0.009, false, b); const an = [[-0.29, 0.62, s * 0.025], [-0.39, 0.7, s * 0.08], [-0.52, 0.7, s * 0.14]]; limb(an, 0.007, 0.003, false, b); for (let i = 2; i < 13; i++) { const u = i / 13, x = lerp(-0.31, -0.5, u), y = 0.64 + 0.075 * Math.sin(u * 2), z = s * lerp(0.035, 0.135, u); for (const q of [-1, 1]) limb([[x, y, z], [x - 0.03, y + q * 0.035, z + s * 0.015]], 0.0025, 0.001, false, b); } }
  for (const s of [-1, 1]) for (const [hx, kx, ky, kz, ax, az, tx, tz] of [[-0.07, -0.28, 0.86, 0.24, -0.5, 0.36, -0.72, 0.42], [0.01, 0.06, 0.95, 0.36, 0.05, 0.62, -0.02, 0.82], [0.08, 0.42, 0.98, 0.3, 0.72, 0.5, 1.0, 0.62]]) limb([[hx, 0.55, s * 0.06], [lerp(hx, kx, 0.5), lerp(0.55, ky, 0.55), s * lerp(0.06, kz, 0.5)], [kx, ky, s * kz], [lerp(kx, ax, 0.5), ky * 0.5, s * lerp(kz, az, 0.5)], [ax, 0.03, s * az], [tx, 0.008, s * tz]], 0.0105, 0.0042, true, g);
  const wc = document.createElement("canvas"); wc.width = 1024; wc.height = 320; const x = wc.getContext("2d"); x.fillStyle = "rgba(205,190,160,0.30)"; x.beginPath(); x.moveTo(0, 150); x.bezierCurveTo(300, 20, 800, 20, 1010, 130); x.bezierCurveTo(1000, 260, 700, 310, 420, 290); x.bezierCurveTo(200, 270, 60, 200, 0, 170); x.fill(); x.save(); x.clip(); x.strokeStyle = "rgba(45,30,18,.9)"; for (const [a, c, d, w] of [[60, 34, 120, 9], [110, 70, 135, 6], [150, 120, 160, 5], [165, 175, 210, 5], [170, 225, 262, 5], [175, 265, 300, 5]]) { x.lineWidth = w; x.beginPath(); x.moveTo(0, 158); x.bezierCurveTo(260, a * 0.9, 700, c, 1010, d); x.stroke(); } x.lineWidth = 4; for (const q of [330, 470, 610, 760]) { x.beginPath(); x.moveTo(q, 60); x.lineTo(q + 26, 230); x.stroke(); } x.restore(); x.strokeStyle = "rgba(40,26,16,.95)"; x.lineWidth = 8; x.beginPath(); x.moveTo(0, 150); x.bezierCurveTo(300, 20, 800, 20, 1010, 130); x.bezierCurveTo(1000, 260, 700, 310, 420, 290); x.stroke();
  const wt = new THREE.CanvasTexture(wc); wt.colorSpace = THREE.SRGBColorSpace; const wm = new THREE.MeshPhysicalMaterial({ map: wt, transparent: true, roughness: 0.18, iridescence: 1, iridescenceIOR: 1.35, side: THREE.DoubleSide, depthWrite: false, clearcoat: 1 }), wings = [-1, 1].map((s) => { const p = G(), gg = new THREE.PlaneGeometry(0.78, 0.23, 24, 8), a = gg.attributes.position; for (let i = 0; i < a.count; i++) a.setZ(i, 0.018 * Math.sin(a.getX(i) * 6) + 0.02 * a.getY(i)); gg.computeVertexNormals(); gg.translate(0.39, 0, 0); gg.rotateX(-HP); mesh(gg, wm, p); p.position.set(0.02, 0.725, s * 0.055); b.add(p); return [p, s]; });
  return { group: g, body: b, wings, at(t, fly = 0) { wings.forEach(([p, s]) => { const f = Math.sin(t * 83) * fly; p.rotation.set(-s * f * 0.9 + s * (1 - fly) * 0.62, -s * (0.2 + fly * 0.95), -0.06 + 0.12 * fly); }); b.rotation.z = Math.sin(t * 2.1) * 0.02; b.position.y = Math.sin(t * 2.1) * 0.012 * (1 - fly); } };
}
export { slabG, nearG, bigG, farG, slabM, G, std };
