/** The Chand Baori stepwell, an ordinary deep well, and a clay water pot: from Short 34. */
import { THREE, V3, hash } from "/core.js";
import { pbr } from "/kit/real.js";
import { std, mesh, group, lat, Batch, cylUV } from "./b-kit.js";

let MAT = null;
const mats = () => (MAT ??= {
  stone: pbr("sandstone_blocks_05", { tile: 2.4, color: 0xe8b47c }),
  step: std(0xf6cd8a, { roughness: 0.75 }),
  tread: std(0xe0ae70, { roughness: 0.85 }),
  dark: std(0x5a3520, { roughness: 0.9 }),
  pav: std(0xf6d8a4, { roughness: 0.7 }),
  water: std(0x2f8fc8, { roughness: 0.06 }),
  earth: pbr("brown_mud_dry", { tile: 1.6, color: 0xd8a070 }),
  sand: std(0xe6bd80, { roughness: 1 }),
  wood: pbr("bark_brown_02", { tile: 0.5, color: 0xb98a60 }),
  rope: std(0xc09a64, { roughness: 1 }),
  bucket: std(0xc9822e, { roughness: 0.35, metalness: 0.6 }),
  hoop: std(0x6b4a2a, { roughness: 0.6, metalness: 0.3 }),
  pot: pbr("clay_plaster", { tile: 0.16, color: 0xd8764a, normalScale: 0.6 }),
  band: std(0xf0d8b0, { roughness: 0.8 }),
  stream: std(0x6cc4f0, { roughness: 0.05, transparent: true, opacity: 0.8 }),
});

const N = 13, LH = 0.6, A = 5.5, D = 0.31, rAt = (i) => A - (i + 1) * D, RB = rAt(N - 1), O = A + 0.6, FT = 0.7, DEPTH = N * LH, FL = 0.4, TOP = DEPTH + FL, NS = 6, SW = 0.09, SP = D * 0.62;
/** Zigzag stairs on the inside of layer i: only the faces that can be seen. */
function stairs(i) {
  const pos = [], r = rAt(i), m = SP + 0.02, P = 2 * NS * SW, y0 = TOP - (i + 1) * LH;
  const faces = [
    [[-r + m, -r], [1, 0], [0, 1], 2 * r - 2 * m],
    [[-r, -r + m], [0, 1], [1, 0], r + RB - m - 0.05],
    [[r, -r + m], [0, 1], [-1, 0], r + RB - m - 0.05],
  ];
  for (const [a, dir, n, len] of faces) {
    const pairs = Math.floor(len / P), off = (len - pairs * P) / 2, flip = dir[0] * n[1] - dir[1] * n[0] < 0;
    const at = (u, out, y) => [a[0] + dir[0] * u + n[0] * out, y, a[1] + dir[1] * u + n[1] * out];
    const quad = (p, q, s, t) => { const L = flip ? [p, s, q, p, t, s] : [p, q, s, p, s, t]; L.forEach((v) => pos.push(...v)); };
    for (let k = 0; k < pairs; k++) for (const side of [0, 1]) for (let j = 0; j < NS; j++) {
      const s = off + k * P, u0 = side ? s + P - (j + 1) * SW : s + j * SW, u1 = u0 + SW, h = y0 + ((j + 1) * LH) / NS, hp = h - LH / NS;
      quad(at(u0, SP, y0), at(u1, SP, y0), at(u1, SP, h), at(u0, SP, h)); // front
      quad(at(u0, SP, h), at(u1, SP, h), at(u1, 0, h), at(u0, 0, h)); // tread
      if (side) quad(at(u1, SP, hp), at(u1, 0, hp), at(u1, 0, h), at(u1, SP, h)); // riser
      else quad(at(u0, 0, hp), at(u0, SP, hp), at(u0, SP, h), at(u0, 0, h));
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return g;
}
export function stepwell() {
  const M = mats(), out = group(), g = group(out, 0, 0, (O - RB - FT) / 2), base = new Batch(), layers = [];
  base.box(M.stone, 2 * O, FL, O + RB + FT, 0, FL / 2, (RB + FT - O) / 2).into(g);
  for (let i = 0; i < N; i++) {
    const l = group(g), b = new Batch(), r = rAt(i), yc = TOP - (i + 0.5) * LH;
    b.box(M.stone, 2 * O, LH, O - r, 0, yc, -(O + r) / 2).box(M.stone, 2 * O, LH, FT, 0, yc, RB + FT / 2);
    for (const s of [-1, 1]) b.box(M.stone, O - r, LH, r + RB, (s * (O + r)) / 2, yc, (RB - r) / 2);
    if (i < N - 1) { const r2 = rAt(i + 1), ty = TOP - (i + 1) * LH + 0.012; b.box(M.tread, 2 * r, 0.025, D, 0, ty, -(r + r2) / 2); for (const s of [-1, 1]) b.box(M.tread, D, 0.025, r + RB, (s * (r + r2)) / 2, ty, (RB - r) / 2); }
    b.geo(M.step, stairs(i));
    if (!i) for (const [w, d, x, z] of [[2 * O, 0.25, 0, -O + 0.12], [0.25, O + RB, O - 0.12, (RB - O) / 2], [0.25, O + RB, -O + 0.12, (RB - O) / 2]]) b.box(M.stone, w, 0.35, d, x, TOP + 0.175, z);
    b.into(l);
    layers.push(l);
  }
  const water = mesh(new THREE.BoxGeometry(1, 1, 1), M.water, g, 0, 0, 0, false);
  /** Water level y above the tank floor. */
  const level = (y) => {
    const i = Math.min(N - 1, Math.max(0, Math.floor((DEPTH - y) / LH))), r = rAt(i) - 0.002;
    water.scale.set(2 * r, y, r + RB - 0.004);
    water.position.set(0, FL + y / 2, (RB - r) / 2);
  };
  level(0.75);
  // The pavilion on the side without stairs: galleries of pillars.
  const pav = group(g, 0, FL, RB), p = new Batch(), GW = 2 * RB - 0.1, GH = DEPTH / 3;
  for (let s = 0; s < 3; s++) {
    const y = s * GH;
    p.box(M.dark, GW, GH - 0.25, 0.06, 0, y + GH / 2, -0.03).box(M.pav, GW + 0.2, 0.16, 0.5, 0, y + GH - 0.08, -0.25).box(M.pav, GW + 0.3, 0.1, 0.6, 0, y + GH + 0.01, -0.3);
    for (let j = 0; j < 5; j++) { const x = -GW / 2 + 0.12 + (j * (GW - 0.24)) / 4; p.box(M.pav, 0.15, GH - 0.26, 0.15, x, y + (GH - 0.26) / 2, -0.35).box(M.pav, 0.26, 0.12, 0.24, x, y + GH - 0.3, -0.35); }
    p.box(M.pav, 0.5, 0.65, 0.05, 0, y + GH * 0.45, -0.07);
  }
  p.into(pav);
  return { group: out, layers, water, pav, level };
}

/** A block of ground cut open: a narrow deep shaft, water far down, a bucket on a rope. */
export function deepWell() {
  const M = mats(), g = group(), b = new Batch(), H = 5, S = 0.55, W = 3.4, Dz = 1.8;
  for (const s of [-1, 1]) { const w = W / 2 - S; b.box(M.earth, w, H, Dz, s * (S + w / 2), H / 2, 0).box(M.sand, w, 0.08, Dz, s * (S + w / 2), H + 0.04, 0); }
  b.box(M.earth, 2 * S, H, Dz / 2 - S, 0, H / 2, -(S + (Dz / 2 - S) / 2)).box(M.sand, 2 * S, 0.08, Dz / 2 - S, 0, H + 0.04, -(S + (Dz / 2 - S) / 2)).box(M.earth, 2 * S, 0.2, Dz, 0, 0.1, 0);
  // Stone lining and rim.
  for (let j = 0; j < 14; j++) for (const s of [-1, 1]) for (let i = 0; i < 3; i++) b.box(M.stone, 0.1, 0.345, 0.34, s * (S - 0.05), 0.38 + j * 0.352, -0.37 + i * 0.37, { bevel: 0.02, shift: [hash(j, i), hash(i, j)] });
  for (const s of [-1, 1]) b.box(M.stone, 0.42, 0.34, 1.35, s * (S + 0.21), H + 0.23, 0, { bevel: 0.05 });
  b.box(M.stone, 2 * S, 0.34, 0.3, 0, H + 0.23, -S - 0.15, { bevel: 0.05 });
  for (const s of [-1, 1]) b.cyl(M.wood, 0.06, 0.05, 1.7, s * (S + 0.2), H + 1.2, 0, { seg: 10 });
  b.cyl(M.wood, 0.05, 0.05, 2 * S + 0.8, 0, H + 1.98, 0, { seg: 10, r: [0, 0, Math.PI / 2] });
  b.into(g);
  const water = mesh(new THREE.BoxGeometry(2 * S - 0.2, 1, 2 * S - 0.02).translate(0, 0.5, 0), M.water, g, 0, 0.2, 0, false);
  water.scale.y = 0.9;
  const PY = H + 1.78, wheel = group(g, 0.17, PY, 0);
  const wb = new Batch().geo(M.hoop, new THREE.TorusGeometry(0.15, 0.03, 8, 28)).cyl(M.hoop, 0.035, 0.035, 0.12, 0, 0, 0, { seg: 10, r: [Math.PI / 2, 0, 0] });
  for (let i = 0; i < 4; i++) wb.geo(M.hoop, new THREE.BoxGeometry(0.28, 0.022, 0.022).rotateZ((i * Math.PI) / 4));
  wb.into(wheel);
  const rope = mesh(new THREE.CylinderGeometry(0.016, 0.016, 1, 7).translate(0, -0.5, 0), M.rope, g, 0, PY, 0);
  new Batch().rod(M.rope, [0.33, PY, 0], [S + 0.24, H + 0.55, 0.1], 0.016).into(g);
  const bucket = group(g), q = new Batch();
  q.geo(M.bucket, lat([[0, 0], [0.13, 0], [0.18, 0.3], [0.19, 0.3], [0.19, 0.31], [0.165, 0.31], [0.12, 0.02], [0, 0.02]], 24)).geo(M.hoop, new THREE.TorusGeometry(0.175, 0.01, 6, 20, Math.PI), { p: [0, 0.3, 0] }).cyl(M.water, 0.15, 0.15, 0.01, 0, 0.24, 0, { seg: 20 });
  q.into(bucket);
  const hang = (y) => { bucket.position.set(0, y, 0); rope.scale.y = PY - y - 0.475; };
  hang(3.6);
  return { group: g, water, bucket, rope, wheel, hang };
}

/** The round clay pot women carry water in. */
export function waterPot() {
  const M = mats(), g = group(), pot = group(g), b = new Batch();
  const P = new THREE.CatmullRomCurve3([[0.0005, 0], [0.07, 0.004], [0.14, 0.04], [0.178, 0.12], [0.165, 0.2], [0.1, 0.262], [0.068, 0.29], [0.072, 0.315], [0.1, 0.335], [0.094, 0.342], [0.066, 0.322], [0.058, 0.29], [0.09, 0.25], [0.15, 0.195], [0.164, 0.12], [0.13, 0.05], [0.0005, 0.02]].map(([x, y]) => new V3(x, y, 0)), false, "centripetal").getPoints(64).map((p) => [Math.max(0.0005, p.x), p.y]);
  b.geo(M.pot, cylUV(lat(P, 48), 0.16), { keepUV: true });
  // A painted band: two lines and a row of dots.
  for (const [r, y] of [[0.1785, 0.135], [0.1705, 0.185]]) b.geo(M.band, new THREE.TorusGeometry(r, 0.0024, 5, 56).rotateX(Math.PI / 2), { p: [0, y, 0] });
  for (let i = 0; i < 26; i++) { const a = (i / 26) * Math.PI * 2; b.geo(M.band, new THREE.SphereGeometry(0.0062, 7, 5), { p: [Math.sin(a) * 0.1762, 0.16, Math.cos(a) * 0.1762] }); }
  b.cyl(M.water, 0.064, 0.064, 0.004, 0, 0.3, 0, { seg: 28 });
  b.into(pot);
  const ringM = new Batch().geo(M.rope, new THREE.TorusGeometry(0.095, 0.022, 9, 32).rotateX(Math.PI / 2), { p: [0, 0.022, 0] });
  ringM.into(g);
  pot.position.y = 0.022;
  const stream = mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new V3(0, 0, 0), new V3(0.08, 0, 0), new V3(0.11, -0.26, 0)), 16, 0.014, 8), M.stream, g, 0.29, 0.27, 0, false);
  stream.scale.setScalar(0.0001);
  return { group: g, pot, stream };
}