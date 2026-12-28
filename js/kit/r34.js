// Copied by tools/sync-shorts.mjs from the video project: change it there.
/**
 * ex3d kit r34: the Chand Baori stepwell (REAL look), built from code at true size (1 unit = 1 m).
 *   stepwell()   13 terraces on three sides with paired zigzag flights, the pillared palace on the fourth (+z), water
 *   village()    the land round it: ground with a hole, trees, flat-roofed houses, a small old temple
 *   oldWell()    an ordinary stone-lined shaft with a pulley, a coir rope and an iron bucket, open to a cutaway
 *   kudam() bucket() sandal() thermometer() tower10() upPyramid()
 * surf(): PBR texture laid by WORLD position (no repeats between instances), weather stains, water marks, a little
 * hand-made occlusion. Every surf material is cut by CUT (keeps z < cut): setCut(99) = whole.
 */
import { THREE, V3, lerp, clamp01, hash } from "/core.js";
import { pbr, metal, METAL, rope, worldUV } from "/kit/real.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { surf } from "/kit/webstone.js";

const PI = Math.PI;
export const N = 13, DEPTH = 30, LH = DEPTH / N, R0 = 17.5, D = 1.05, SP = 0.74, PW = 4.0, ZP = 7, O = 19.4;
/** Half-width of the opening at level i (0 = top). */
export const rAt = (i) => R0 - i * D;
export const CUT = new THREE.Plane(new V3(0, 0, -1), 999);
export const setCut = (z = 999) => { CUT.constant = z; };
export const G = (p) => { const g = new THREE.Group(); p?.add(g); return g; };
export const add = (geo, mat, p, pos = null, sh = true) => { const m = new THREE.Mesh(geo, mat); m.castShadow = m.receiveShadow = sh; if (pos) m.position.set(...pos); p?.add(m); return m; };

// ───────────── geometry helpers ─────────────
const clean = (g) => { const q = g.index ? g.toNonIndexed() : g; for (const a of Object.keys(q.attributes)) if (a !== "position" && a !== "normal") q.deleteAttribute(a); q.groups = []; return q; };
const withUV = (g) => { g.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); return g; };
/** Collects blocks and shapes into one geometry (position, normal, a dummy uv: surf uses world UVs). */
export class Pile {
  list = [];
  put(g, x = 0, y = 0, z = 0, r = null, s = null) { const q = clean(g), m = new THREE.Matrix4().compose(new V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(...(r ?? [0, 0, 0]))), new V3(...(s ?? [1, 1, 1]))); q.applyMatrix4(m); this.list.push(q); return this; }
  box(w, h, d, x, y, z, b = 0.02, r = null) { return this.put(new THREE.BoxGeometry(w, h, d), x, y, z, r); }
  geo() { return withUV(mergeGeometries(this.list)); }
  mesh(mat, p) { return add(this.geo(), mat, p); }
}
const O3 = new THREE.Object3D();
function inst(geo, mat, n, p, sh = true) { const m = new THREE.InstancedMesh(geo, mat, n); m.castShadow = m.receiveShadow = sh; m.frustumCulled = false; p?.add(m); return m; }
const setI = (m, i, p, r = [0, 0, 0], s = 1) => { O3.position.set(...p); O3.rotation.set(...r); Array.isArray(s) ? O3.scale.set(...s) : O3.scale.setScalar(s); O3.updateMatrix(); m.setMatrixAt(i, O3.matrix); };

// ───────────── the zigzag flights ─────────────
const NS = 8, RISE = LH / NS, TREAD = 0.25;
/** Outline of one pair of flights (both = 0), or only the left (-1) or right (1) half, a little uneven by hand and by wear. */
function flight(half, seed) {
  const L = [], j = (i, s, a) => (hash(i + seed * 40, s) - 0.5) * a, x0 = -PW / 2 + 0.02;
  const side = (s) => { const q = []; for (let i = 0; i < NS; i++) { const x = s * (Math.abs(x0) - i * TREAD) + j(i, 1 + s, 0.018), y = (i + 1) * RISE + (i < NS - 1 ? j(i, 4 + s, 0.02) : 0.02), y0 = i ? q.at(-1)[1] : 0; q.push([x, y0], [x - s * 0.004, y]); if (i < NS - 1) q.push([s * (Math.abs(x0) - (i + 0.55) * TREAD), y - 0.012 - 0.008 * hash(i, seed)]); } return q; };
  const l = half <= 0 ? side(-1) : [[-0.24, 0], [-0.24, LH + 0.02]], r = half >= 0 ? side(1) : [[0.24, 0], [0.24, LH + 0.02]];
  for (const p of l) L.push(new THREE.Vector2(...p));
  for (const p of r.reverse()) L.push(new THREE.Vector2(...p));
  const g = new THREE.ExtrudeGeometry(new THREE.Shape(L), { depth: SP - 0.02, bevelEnabled: false, steps: 1 });
  return withUV(clean(g));
}
/** Every flight of the well: { f face (0 back, 1 left, 2 right), i level, x place along the wall, h half, p, ry }. */
function flightList() {
  const out = [];
  for (let i = 0; i < N; i++) {
    const r = rAt(i), y = -(i + 1) * LH, half = r - SP;
    let n = 0; while ((n + 0.5) * PW + PW <= half) n++;
    for (let j = -n; j <= n; j++) if (Math.abs(j) * PW + PW / 2 <= half) out.push({ f: 0, i, x: j * PW, h: 0, p: [j * PW, y, -r], ry: 0 });
    const cov = n * PW + PW / 2;
    if (half - cov > PW / 2) for (const s of [-1, 1]) out.push({ f: 0, i, x: s * (cov + PW / 2), h: s < 0 ? 1 : -1, p: [s * (cov + PW / 2), y, -r], ry: 0 });
    const len = ZP + half, m = Math.floor(len / PW);
    for (const s of [-1, 1]) {
      for (let j = 0; j < m; j++) { const z = ZP - PW / 2 - j * PW; out.push({ f: s < 0 ? 1 : 2, i, x: z, h: 0, p: [s * r, y, z], ry: s < 0 ? PI / 2 : -PI / 2 }); }
      if (len - m * PW > PW / 2) { const z = ZP - m * PW - PW / 2; out.push({ f: s < 0 ? 1 : 2, i, x: z, h: s < 0 ? -1 : 1, p: [s * r, y, z], ry: s < 0 ? PI / 2 : -PI / 2 }); }
    }
  }
  return out;
}

// ───────────── the palace side ─────────────
/** A carved pillar, h = 1 high unit scaled later: square foot, eight-sided and round bands, cushion, cross bracket. */
function pillarGeo() {
  const P = new Pile(), H = 3.3, cy = (r, h, y, seg, rot = 0, r2 = r) => { const g = new THREE.CylinderGeometry(r2, r, h, seg); P.put(seg <= 8 ? g.toNonIndexed() : g, 0, y, 0, [0, rot, 0]); };
  P.box(0.62, 0.2, 0.62, 0, 0.1, 0, 0.02).box(0.54, 0.1, 0.54, 0, 0.25, 0, 0.03).box(0.46, 0.07, 0.46, 0, 0.335, 0, 0.02).box(0.4, 0.75, 0.4, 0, 0.74, 0, 0.015);
  for (const [x, z] of [[0, 0.2], [0, -0.2], [0.2, 0], [-0.2, 0]]) P.box(x ? 0.03 : 0.22, 0.26, z ? 0.03 : 0.22, x, 0.8, z, 0.01);
  P.box(0.46, 0.06, 0.46, 0, 1.13, 0, 0.02); cy(0.215, 0.5, 1.41, 8, PI / 8); cy(0.24, 0.06, 1.69, 8, PI / 8); cy(0.19, 0.42, 1.93, 10); cy(0.205, 0.16, 2.25, 10, 0, 0.17); cy(0.17, 0.07, 2.36, 10, 0, 0.29);
  P.box(0.5, 0.12, 0.5, 0, 2.46, 0, 0.04).box(0.44, 0.1, 0.44, 0, 2.57, 0, 0.02);
  for (const r of [0, PI / 2]) { P.box(0.8, 0.12, 0.3, 0, 2.68, 0, 0.05, [0, r, 0]).box(1.08, 0.14, 0.32, 0, 2.81, 0, 0.03, [0, r, 0]); }
  P.box(0.5, H - 2.88, 0.5, 0, (H + 2.88) / 2, 0, 0.02);
  return P.geo();
}
export const PIL = 3.3;
/** The scalloped (multifoil) arch bay of the top arcade. */
function archGeo(w = 2.5, h = 3.7, d = 0.5) {
  const s = new THREE.Shape([[-w / 2, 0], [w / 2, 0], [w / 2, h], [-w / 2, h]].map((p) => new THREE.Vector2(...p))), q = [], R = w * 0.38, y0 = h * 0.5;
  q.push([-R, 0]); for (let i = 0; i <= 45; i++) { const a = PI - (i / 45) * PI, b = R * (0.88 + 0.12 * Math.sqrt(Math.abs(Math.sin(a * 4.5 + (a > PI / 2 ? 0 : 0))))); q.push([Math.cos(a) * b, y0 + Math.sin(a) * b * 1.18]); } q.push([R, 0]);
  s.holes.push(new THREE.Path(q.reverse().map((p) => new THREE.Vector2(...p))));
  return clean(new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 1, curveSegments: 4 }));
}
function palace(p) {
  const g = G(p), W = new Pile(), C = new Pile(), pil = [], X = 18.6; // W = walls, C = carved parts
  const wall = (y0, y1, z = ZP, x = X, d = 9) => W.box(2 * x, y1 - y0, d, 0, (y0 + y1) / 2, z + d / 2, 0);
  const mould = (y, hw, z, list = [[0.1, 0.16], [0.18, 0.1], [0.07, 0.12]]) => { let yy = y; for (const [out, h] of list) { C.box(2 * hw, h, 0.5, 0, yy + h / 2, z + 0.25 - out, 0.025); yy += h; } };
  /** A framed niche with a stepped pediment on a wall at z. */
  const niche = (x, y, z, w = 0.9, h = 1.35) => { C.box(0.13, h, 0.16, x - w / 2, y + h / 2, z - 0.04, 0.015).box(0.13, h, 0.16, x + w / 2, y + h / 2, z - 0.04, 0.015).box(w + 0.36, 0.12, 0.26, x, y - 0.06, z - 0.05, 0.02).box(w + 0.4, 0.12, 0.3, x, y + h + 0.06, z - 0.06, 0.02); for (let i = 0; i < 3; i++) C.box((w + 0.1) * (0.8 - i * 0.24), 0.13, 0.2, x, y + h + 0.19 + i * 0.13, z - 0.04, 0.03); C.put(new THREE.SphereGeometry(0.1, 12, 8), x, y + h + 0.62, z - 0.06); C.box(w * 0.55, h * 0.72, 0.1, x, y + h * 0.42, z + 0.0, 0.05); C.box(w * 0.3, h * 0.5, 0.14, x, y + h * 0.4, z - 0.01, 0.06); };
  const chajja = (y, hw, z, out = 0.85) => { C.box(2 * hw + 0.3, 0.09, out + 0.25, 0, y - 0.12, z - out / 2 + 0.1, 0.03, [-0.32, 0, 0]); C.box(2 * hw + 0.1, 0.16, 0.5, 0, y + 0.1, z + 0.2, 0.03); };
  const rail = (y, x0, x1, z) => { const w = x1 - x0, x = (x0 + x1) / 2; C.box(w, 0.1, 0.16, x, y + 0.72, z - 0.06, 0.02).box(w, 0.1, 0.16, x, y + 0.06, z, 0.02); const n = Math.max(2, Math.round(w / 0.24)); for (let i = 0; i < n; i++) C.box(0.12, 0.6, 0.07, x0 + ((i + 0.5) * w) / n, y + 0.38, z - 0.03, 0.02, [-0.09, 0, 0]); };
  /** A projecting balcony: corbels, floor, railing, four small pillars, eave and stepped roof. */
  const jharokha = (x, y, z, w = 2.7, d = 1.45) => {
    for (let i = 0; i < 5; i++) C.box(w * (0.42 + i * 0.13), 0.2, d * (0.2 + i * 0.18), x, y - 1.05 + i * 0.2, z - (d * (0.2 + i * 0.18)) / 2 + 0.05, 0.05);
    C.box(w + 0.16, 0.16, d + 0.12, x, y - 0.02, z - d / 2, 0.03);
    for (const [ax, az] of [[-1, 1], [1, 1], [-1, 0.12], [1, 0.12]]) pil.push([x + ax * (w / 2 - 0.2), y + 0.05, z - d * az + (az === 1 ? 0.2 : 0), 0.62, 0.7]);
    rail(y + 0.06, x - w / 2 + 0.3, x + w / 2 - 0.3, z - d + 0.16); for (const s of [-1, 1]) { C.box(0.1, 0.1, d - 0.4, x + s * (w / 2 - 0.1), y + 0.78, z - d / 2, 0.02); for (let i = 0; i < 4; i++) C.box(0.07, 0.6, 0.12, x + s * (w / 2 - 0.1), y + 0.44, z - 0.3 - i * 0.28, 0.02); }
    const yt = y + 0.05 + PIL * 0.7; C.box(w + 0.05, 0.2, d + 0.05, x, yt + 0.1, z - d / 2, 0.03);
    C.put(new THREE.CylinderGeometry(0.72, 1, 0.34, 4, 1).rotateY(PI / 4).toNonIndexed(), x, yt + 0.3, z - d / 2, null, [(w / 2 + 0.5) * 1.414, 1, (d / 2 + 0.45) * 1.414]);
    C.put(new THREE.CylinderGeometry(1, 1, 0.05, 4, 1).rotateY(PI / 4).toNonIndexed(), x, yt + 0.12, z - d / 2, null, [(w / 2 + 0.5) * 1.414, 1, (d / 2 + 0.45) * 1.414]);
    for (let i = 0; i < 4; i++) C.box(w * (0.86 - i * 0.2), 0.15, d * (0.86 - i * 0.2), x, yt + 0.54 + i * 0.14, z - d / 2, 0.05);
    C.put(new THREE.SphereGeometry(0.24, 18, 10), x, yt + 1.12, z - d / 2, null, [1, 0.5, 1]); C.put(new THREE.SphereGeometry(0.1, 12, 8), x, yt + 1.3, z - d / 2);
    W.box(w * 0.5, PIL * 0.7, 0.1, x, y + PIL * 0.35, z + 0.02, 0);
  };
  // Foot of the wall, right down into the water.
  wall(-DEPTH - 1, -23.08, ZP - 0.25); mould(-24.1, 7.2, ZP - 0.25, [[0.1, 0.18], [0.2, 0.12], [0.1, 0.14], [0.24, 0.16]]);
  mould(-27.2, 6.4, ZP - 0.25); for (const x of [-4.2, -2.1, 0, 2.1, 4.2]) niche(x, -26.4, ZP - 0.25, 0.95, 1.4);
  for (const x of [-5.4, -3.15, -1.05, 1.05, 3.15, 5.4]) C.box(0.34, 2.8, 0.2, x, -25.4, ZP - 0.28, 0.02);
  // Three storeys: a moulded foot wall with niches, an open pillared gallery, a deep eave.
  [[-23.08, 7.0], [-16.15, 10.1], [-9.23, 13.2]].forEach(([y, hw], s) => {
    const z = ZP + s * 0.25, yf = y + 1.95, yt = yf + PIL;
    wall(y, yf, z); wall(yf, yt + 0.1, z + 2.9, X, 6); wall(yt, y + 6.93, z, X, 9);
    for (const q of [-1, 1]) W.box(X - hw + 0.4, PIL + 0.1, 3.2, q * (hw + (X - hw) / 2), (yf + yt) / 2, z + 1.6, 0);
    mould(y + 0.15, hw + 1.2, z, [[0.16, 0.16], [0.07, 0.14], [0.2, 0.12]]); mould(yf - 0.3, hw + 0.6, z, [[0.1, 0.12], [0.22, 0.18]]);
    const n = Math.round((2 * hw) / 1.95), sp = (2 * hw - 0.8) / n, J = s === 1 ? [-6.4, 6.4] : [-(hw * 0.58), hw * 0.58];
    for (let i = 0; i <= n; i++) { const x = -hw + 0.4 + i * sp; pil.push([x, yf, z + 0.42, 1, 1], [x, yf, z + 2.5, 1, 1]); if (i < n) { const xm = x + sp / 2; if (!J.some((q) => Math.abs(q - xm) < 1.5)) rail(yf, x + 0.26, x + sp - 0.26, z + 0.24); if (i % 2 === (n % 2 ? 1 : 0) || s === 0) niche(xm, yf + 0.5, z + 2.9, 0.8, 1.3); } if (i < n && !J.some((q) => Math.abs(q - x - sp / 2) < 1.7)) niche(x + sp / 2, y + 0.62, z, 0.62, 0.62); }
    chajja(yt + 0.35, hw + 0.5, z); mould(yt + 0.55, hw + 1.4, z, [[0.12, 0.14], [0.26, 0.12], [0.08, 0.16]]);
    for (const x of J) jharokha(x, yf + 0.02, z);
    if (s === 1) jharokha(0, yf + 0.02, z, 3.4, 1.7);
  });
  wall(-2.3, 0, ZP + 0.5, X, 8.5); mould(-0.35, X, ZP + 0.5, [[0.12, 0.15], [0.25, 0.2]]);
  // The arcade at the rim: scalloped arches, eave, flat roof with a parapet.
  const zt = ZP + 0.6, ag = archGeo(), nb = 15; for (let i = 0; i < nb; i++) { const x = (i - (nb - 1) / 2) * 2.5; C.put(ag.clone(), x, 0, zt + 0.1); C.box(0.5, 3.7, 0.16, x + 1.25, 1.85, zt + 0.05, 0.04); C.box(0.62, 0.4, 0.3, x + 1.25, 0.2, zt + 0.05, 0.03); }
  W.box(37.6, 3.7, 0.4, 0, 1.85, zt + 3.6, 0).box(37.8, 0.35, 4.4, 0, 3.87, zt + 1.9, 0); C.box(38.4, 0.1, 1.1, 0, 3.72, zt - 0.32, 0.03, [-0.3, 0, 0]);
  for (let i = 0; i < 62; i++) C.box(0.42, 0.5, 0.14, (i - 30.5) * 0.61, 4.32, zt + 0.02, 0.06); C.box(37.8, 0.14, 0.3, 0, 4.12, zt + 0.02, 0.03);
  const stone = { sat: 0.86, deep: 0.32, room: ZP + 0.9, normalScale: 0.9 };
  W.mesh(surf("old_sandstone_02", { tile: 2.4, gain: 2.0, ...stone }), g); const cm = surf("old_sandstone_02", { tile: 3.1, gain: 2.25, ...stone }); C.mesh(cm, g);
  const im = inst(pillarGeo(), cm, pil.length, g); pil.forEach(([x, y, z, r, h], i) => setI(im, i, [x, y, z], [0, 0, 0], [r, h, r]));
  return g;
}

// ───────────── the stepwell ─────────────
let WELL = null;
/** One well for all scenes: call well(), add .group to the scene of the moment, and set({...}) every frame. */
export function stepwell(withPalace = true) {
  const g = G(), st = surf("old_sandstone_02", { tile: 1.9, sat: 0.85, gain: 2.05, deep: 0.3, ledge: 0.55, normalScale: 1.2 }), wm = surf("sandstone_blocks_05", { tile: 2.6, color: 0x94785a, sat: 0.8, gain: 0.92, deep: 0.28, ledge: 0.6, normalScale: 1.3 });
  // Terraces: square rings of masonry, open to the palace side.
  const W = new Pile();
  for (let i = 0; i < N; i++) {
    const r = rAt(i), y = -(i + 0.5) * LH, zc = (ZP + 0.6 - O) / 2, zl = ZP + 0.6 + O;
    W.box(2 * O, LH, O - r, 0, y, -(O + r) / 2, 0); for (const s of [-1, 1]) W.box(O - r, LH, zl, (s * (O + r)) / 2, y, zc, 0);
  }
  W.box(2 * O, 1, 2 * O, 0, -DEPTH - 0.5, 0, 0).mesh(wm, g);
  // Paving slabs on every ledge, slightly uneven, their edge a little over the wall below.
  const slab = [], line = (len, cb) => { const n = Math.max(1, Math.round(len / 1.25)); for (let j = 0; j < n; j++) cb(-len / 2 + ((j + 0.5) * len) / n, len / n - 0.012, slab.length); };
  for (let i = -1; i < N - 1; i++) {
    const rIn = rAt(i + 1), dp = i < 0 ? 1.5 : D + 0.05, y = -(i + 1) * LH - 0.07;
    line(2 * rIn + 2 * dp, (x, w, q) => slab.push([x, y + (hash(q, 1) - 0.5) * 0.014, -rIn - dp / 2 + 0.05 + (hash(q, 2) - 0.5) * 0.02, w, dp, 0]));
    for (const s of [-1, 1]) line(ZP + rIn, (z, w, q) => slab.push([s * (rIn + dp / 2 - 0.05 + (hash(q, 2) - 0.5) * 0.02), y + (hash(q, 1) - 0.5) * 0.014, (ZP - rIn) / 2 + z, dp, w, 0]));
  }
  const sm = inst(withUV(clean(new THREE.BoxGeometry(1, 1, 1))), st, slab.length, g), col = new THREE.Color();
  slab.forEach(([x, y, z, w, d], i) => { setI(sm, i, [x, y, z], [(hash(i, 3) - 0.5) * 0.006, 0, (hash(i, 4) - 0.5) * 0.006], [w, 0.18, d]); const v = 0.86 + hash(i, 5) * 0.26; sm.setColorAt(i, col.setRGB(v, v * (0.97 + hash(i, 6) * 0.04), v * 0.96)); });
  // The flights: three hand-worn variants of the pair, and the two halves for the corners.
  const list = flightList(), kinds = [[0, 1], [0, 2], [0, 3], [-1, 4], [1, 5]], bank = kinds.map(() => []);
  list.forEach((q, i) => { q.id = i; bank[q.h === 0 ? i % 3 : q.h < 0 ? 3 : 4].push(q); });
  const FL = kinds.map(([h, s], b) => { const m = inst(flight(h, s), st, Math.max(1, bank[b].length), g); bank[b].forEach((q, i) => { const v = 0.88 + hash(q.id, 8) * 0.24; m.setColorAt(i, col.setRGB(v, v * (0.96 + hash(q.id, 9) * 0.05), v * 0.95)); }); return m; });
  let last = null;
  const steps = (fn) => { if (!fn && last === "all") return; last = fn ? null : "all"; bank.forEach((B, b) => { B.forEach((q, i) => { const a = fn ? clamp01(fn(q)) : 1, e = 1 - (1 - a) ** 3; setI(FL[b], i, a < 0.01 ? [0, -200, 0] : [q.p[0], q.p[1] + (1 - e) * 1.6, q.p[2]], [0, q.ry, 0], a < 0.01 ? 0.0001 : [1, 0.25 + 0.75 * e, e]); }); FL[b].instanceMatrix.needsUpdate = true; }); };
  steps(null);
  const pal = withPalace ? palace(g) : null;
  void WELL; return { group: g, list, palace: pal };
}
const lathe = (pts, mat, p, pos = [0, 0, 0], seg = 56) => add(worldUV(new THREE.LatheGeometry(pts.map((q) => new THREE.Vector2(...q)), seg)), mat, p, pos);
/** A galvanised iron bucket (origin at its rim's middle), handle up. */
export function bucket() {
  const g = G(), m = metal(0xa4a8aa, { roughness: 0.62, scratches: "rust_coarse_01", tile: 0.25, side: THREE.DoubleSide }), rust = pbr("rust_coarse_01", { tile: 0.2, metalness: 0.6, color: 0xb8a090 });
  lathe([[0.001, -0.3], [0.112, -0.3], [0.118, -0.31], [0.124, -0.29], [0.136, -0.2], [0.141, -0.195], [0.139, -0.185], [0.154, -0.08], [0.16, -0.075], [0.158, -0.065], [0.166, -0.006], [0.173, 0], [0.166, 0.006], [0.161, -0.004], [0.152, -0.08], [0.118, -0.285], [0.001, -0.29]], m, g);
  const pts = []; for (let i = 0; i <= 20; i++) { const a = (i / 20) * PI; pts.push(new V3(Math.cos(a) * 0.17, Math.sin(a) * 0.2 - 0.015, 0)); } add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.007, 8), rust, g); for (const s of [-1, 1]) add(new RoundedBoxGeometry(0.012, 0.06, 0.05, 2, 0.004), rust, g, [s * 0.172, -0.03, 0]);
  const w = add(new THREE.CircleGeometry(0.15, 32).rotateX(-PI / 2), new THREE.MeshPhysicalMaterial({ color: 0x24443c, roughness: 0.06, clearcoat: 1 }), g, [0, -0.055, 0], false); return { group: g, water: w };
}
// ───────────── small things ─────────────
/** A brass water pot (kudam), 0.36 m high, origin at its foot. */
export function kudam() {
  const g = G(), m = metal(0xd8a650, { roughness: 0.42, scratches: "rust_coarse_01", tile: 0.35, side: THREE.DoubleSide }), P = [[0.001, 0], [0.07, 0], [0.078, 0.008], [0.072, 0.02], [0.1, 0.035], [0.15, 0.085], [0.172, 0.14], [0.166, 0.19], [0.135, 0.235], [0.09, 0.262], [0.07, 0.275], [0.066, 0.3], [0.074, 0.318], [0.108, 0.338], [0.112, 0.346], [0.106, 0.35], [0.07, 0.325], [0.058, 0.3], [0.06, 0.28]];
  add(worldUV(new THREE.LatheGeometry(new THREE.SplineCurve(P.map((q) => new THREE.Vector2(...q))).getPoints(120), 80)), m, g); for (const [y, r] of [[0.19, 0.1665], [0.2, 0.162], [0.262, 0.0905]]) add(new THREE.TorusGeometry(r, 0.0032, 8, 80).rotateX(PI / 2), m, g, [0, y, 0]); return { group: g };
}
/** A leather sandal, toe along +x, s = 1 left, -1 right. */
export function sandal(s = 1) {
  const g = G(), L = 0.27, out = []; for (let i = 0; i <= 60; i++) { const a = (i / 60) * PI * 2, x = Math.cos(a), w = 0.046 + 0.01 * x - 0.014 * Math.exp(-((x + 0.15) ** 2) * 9); out.push(new THREE.Vector2((x * L) / 2, Math.sin(a) * w + s * 0.007 * Math.cos(a * 2))); }
  const sole = (h, k, m, y) => { const q = new THREE.ExtrudeGeometry(new THREE.Shape(out.map((p) => p.clone().multiplyScalar(k))), { depth: h, bevelEnabled: true, bevelSize: 0.003, bevelThickness: 0.003, bevelSegments: 3 }).rotateX(-PI / 2); add(worldUV(q), m, g, [0, y, 0]); };
  const lea = pbr("clay_plaster", { tile: 0.2, color: 0xffc080, roughness: 0.75, emissive: 0x2a1408 }), dk = pbr("clay_plaster", { tile: 0.2, color: 0x4a2c1a, roughness: 0.9 }), strap = pbr("clay_plaster", { tile: 0.1, color: 0xd87c40, roughness: 0.6, side: THREE.DoubleSide }); sole(0.01, 1, dk, 0.003); sole(0.005, 0.97, lea, 0.018);
  const band = (a, b, c, w) => { const cv = new THREE.QuadraticBezierCurve3(new V3(...a), new V3(...b), new V3(...c)), q = new THREE.PlaneGeometry(1, 1, 24, 3), P = q.attributes.position; for (let i = 0; i < P.count; i++) { const o = cv.getPoint(P.getX(i) + 0.5); P.setXYZ(i, o.x + P.getY(i) * w, o.y + 0.002 * Math.cos(P.getY(i) * PI), o.z); } q.computeVertexNormals(); add(q, strap, g); }; band([0.03, 0.02, -0.05], [0.02, 0.105, 0], [0.03, 0.02, 0.05], 0.05); band([-0.035, 0.02, -0.044], [-0.03, 0.12, 0], [-0.035, 0.02, 0.044], 0.02);
  add(new THREE.TorusGeometry(0.019, 0.0055, 10, 28), strap, g, [0.098, 0.028, -s * 0.014]); add(new THREE.CylinderGeometry(0.007, 0.007, 0.004, 16), metal(METAL.brass), g, [-0.034, 0.072, 0]); return { group: g };
}
/** A wooden wall thermometer, 0.62 m, glass tube with red spirit. set(v 0–1), mark(v|null). */
export function thermometer() {
  const g = G(), wood = pbr("raw_wooden_floor_01", { tile: 0.5, color: 0xa8683a, normalScale: 0.5, rotation: PI / 2 }), c = document.createElement("canvas"); c.width = 256; c.height = 900; const x = c.getContext("2d"); x.fillStyle = "#efe6cf"; x.fillRect(0, 0, 256, 900); for (let i = 0; i < 1500; i++) { x.fillStyle = `rgba(120,90,50,${0.03 + hash(i, 1) * 0.05})`; x.fillRect(hash(i, 2) * 256, hash(i, 3) * 900, 3, 2 + hash(i, 4) * 6); } x.fillStyle = "#2a1c10"; for (let i = 0; i <= 40; i++) { const y = 60 + i * 18, w = i % 5 ? 30 : 58; x.fillRect(22, y, w, i % 5 ? 3 : 5); x.fillRect(256 - 22 - w, y, w, i % 5 ? 3 : 5); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; add(worldUV(new RoundedBoxGeometry(0.19, 0.64, 0.028, 4, 0.012)), wood, g); add(new RoundedBoxGeometry(0.14, 0.5, 0.006, 2, 0.002), pbr("clay_plaster", { tile: 0.3, color: 0xffffff }), g, [0, 0.03, 0.014]); add(new THREE.PlaneGeometry(0.136, 0.496), new THREE.MeshStandardMaterial({ map: t, roughness: 0.55 }), g, [0, 0.03, 0.0176]);
  const glass = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.03, transparent: true, opacity: 0.28, clearcoat: 1 }), red = new THREE.MeshPhysicalMaterial({ color: 0xd01010, roughness: 0.15, clearcoat: 1, emissive: 0x600404, emissiveIntensity: 1 }), br = metal(METAL.brass, { roughness: 0.35 }); add(new THREE.CapsuleGeometry(0.0125, 0.47, 8, 24), glass, g, [0, 0.03, 0.028], false); add(new THREE.SphereGeometry(0.024, 28, 20), red, g, [0, -0.225, 0.03]); const col = add(new THREE.CylinderGeometry(0.0085, 0.0085, 1, 18).translate(0, 0.5, 0), red, g, [0, -0.21, 0.029], false); for (const y of [-0.17, 0.25]) add(new RoundedBoxGeometry(0.05, 0.014, 0.022, 2, 0.004), br, g, [0, y, 0.027]); add(new THREE.TorusGeometry(0.02, 0.004, 10, 28), br, g, [0, 0.335, 0]);
  const y0 = -0.21, y1 = 0.25; return { group: g, red, yOf: (v) => lerp(y0, y1, v), set(v, ex = 1) { col.scale.y = lerp(y0, y1, v) - y0; red.emissiveIntensity = 0.35 / ex; } };
}
/** An ordinary ten-storey block of flats, 30 m high, 8.2 × 7.4 m, origin at its foot, front +z. */
export function tower10() {
  const g = G(), A = new Pile(), B = new Pile(), Gl = new Pile(), Me = new Pile(), W = 8.2, DD = 7.4, H = 3;
  A.box(W - 0.3, 30, DD - 1.3, 0, 15, -0.5, 0.03);
  for (let f = 0; f < 10; f++) { const y = f * H; B.box(W + 0.1, 0.24, DD + 0.1, 0, y + 0.12, 0, 0.03); for (const s of [-1, 1]) { A.box(0.3, H, DD, s * (W / 2 - 0.1), y + H / 2, 0, 0.02); A.box(W / 2 - 0.4, 0.95, 0.12, s * (W / 4), y + 0.7, DD / 2 - 0.06, 0.02); B.box(W / 2 - 0.3, 0.08, 0.2, s * (W / 4), y + 1.2, DD / 2 - 0.06, 0.02); Gl.box(2.2, 2.1, 0.05, s * 1.95, y + 1.35, DD / 2 - 1.13, 0.01); for (const q of [-1.1, 0, 1.1]) B.box(0.07, 2.1, 0.09, s * 1.95 + q, y + 1.35, DD / 2 - 1.11, 0.01); B.box(2.35, 0.08, 0.1, s * 1.95, y + 2.42, DD / 2 - 1.11, 0.01); for (const z of [-1.8, 0.4]) { Gl.box(0.05, 1.3, 1.2, s * (W / 2 + 0.03), y + 1.7, z, 0.01); B.box(0.12, 0.08, 1.4, s * (W / 2 + 0.06), y + 1.0, z, 0.01); } if (hash(f, 2 + s) > 0.45) Me.box(0.8, 0.55, 0.32, s * 3.2, y + 1.9, DD / 2 - 0.95, 0.03); } B.box(0.22, H, 0.3, 0, y + H / 2, DD / 2 - 0.12, 0.02); }
  B.box(W + 0.2, 0.3, DD + 0.2, 0, 30.1, 0, 0.03); for (const s of [-1, 1]) { A.box(W, 0.8, 0.15, 0, 30.6, s * (DD / 2 - 0.08), 0.02); A.box(0.15, 0.8, DD, s * (W / 2 - 0.08), 30.6, 0, 0.02); } A.box(2.6, 2.2, 2.4, -1.6, 31.2, -1, 0.03); Me.put(new THREE.CylinderGeometry(0.8, 0.8, 1.5, 28), 2, 31, -1);
  const o = { cut: false, local: true, wet: 0, stain: 0.35 }; A.mesh(surf("clay_plaster", { tile: 3, sat: 0.3, gain: 3.3, color: 0xf6e3c8, ...o }), g); B.mesh(surf("clay_plaster", { tile: 3, sat: 0.0, gain: 3.4, color: 0xffffff, ...o }), g); Gl.mesh(new THREE.MeshPhysicalMaterial({ color: 0x1c2c38, roughness: 0.06, metalness: 0.3, clearcoat: 1 }), g); Me.mesh(new THREE.MeshStandardMaterial({ color: 0xc8ccd0, roughness: 0.5 }), g); return g;
}
