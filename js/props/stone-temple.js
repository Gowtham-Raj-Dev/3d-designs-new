/** Temple stonework from Short 33: a gopuram, Hampi's stone chariot and pillar hall, a bell, and the hand that taps. */
import { THREE, V3, lerp, hash, clamp01 } from "/core.js";
import { pbr, metal, METAL, worldUV } from "/kit/real.js";
import { std, mesh, group, lat, Batch } from "./b-kit.js";

let MAT = null;
const mats = () => (MAT ??= {
  stone: pbr("rock_01", { tile: 2.2, color: 0xf0d6b4 }),
  dark: pbr("rock_01", { tile: 2.2, color: 0xa08a70 }),
  base: pbr("sandstone_blocks_05", { tile: 3.4, color: 0xb8a488 }),
  brick: pbr("sandstone_blocks_05", { tile: 2.2, color: 0xb98a68 }),
  stucco: pbr("clay_plaster", { tile: 3, color: 0xfff3da }),
  stucco2: pbr("rock_01", { tile: 2.4, color: 0xf6dcb0 }),
  niche: std(0x5e3a26, { roughness: 0.9 }),
  gold: metal(METAL.gold, { roughness: 0.3 }),
  brass: metal(METAL.brass, { roughness: 0.28 }),
  wood: pbr("raw_wooden_floor_01", { tile: 0.5, color: 0x8a6040 }),
  skin: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62 }),
  nail: std(0xd8a58a, { roughness: 0.35 }),
  cloth: std(0xece2cc, { roughness: 0.95, side: THREE.DoubleSide }),
});
const oct = (pts, y = 0) => { const g = lat(pts, 8, Math.PI / 8).toNonIndexed().translate(0, y, 0); g.computeVertexNormals(); return g; };

export function stoneChariot() {
  const M = mats(), g = group(), up = group(g), b = new Batch();
  for (const [w, h, d, y, e] of [[3.3, 0.35, 2.1, 0.5, 0.04], [3.1, 0.25, 1.95, 0.8, 0.08], [3.4, 0.2, 2.2, 1.02, 0.05], [2.3, 1.45, 1.45, 1.85, 0.03], [3.1, 0.16, 2.2, 2.64, 0.07], [2.7, 0.2, 1.8, 2.8, 0.06], [2.1, 0.5, 1.35, 3.12, 0.05], [2.3, 0.12, 1.5, 3.4, 0.05], [1.4, 0.35, 0.95, 3.62, 0.08]]) b.box(M.stone, w, h, d, 0, y, 0, { bevel: e, seg: 2 });
  for (const x of [-1.25, -0.42, 0.42, 1.25]) for (const z of [-0.82, 0.82]) {
    b.box(M.stone, 0.2, 1.45, 0.2, x, 1.84, z, { bevel: 0.03 });
    for (const y of [1.25, 1.85, 2.4]) b.box(M.stone, 0.27, 0.12, 0.27, x, y, z, { bevel: 0.03 });
  }
  for (const x of [-1.15, -0.4, 0.4, 1.15]) for (const z of [-0.78, 0.78]) b.box(M.stone, 0.42, 0.26, 0.34, x, 3.0, z, { bevel: 0.03 }).geo(M.stone, oct([[0.27, 0], [0.28, 0.06], [0.2, 0.19], [0.06, 0.27], [0, 0.28]], 3.13), { p: [x, 0, z] });
  b.geo(M.stone, oct([[0.62, 0], [0.66, 0.12], [0.5, 0.42], [0.16, 0.62], [0.1, 0.8], [0, 0.82]], 3.78));
  for (const z of [-0.735, 0.735]) for (const x of [-0.83, 0, 0.83]) b.box(M.dark, 0.42, 0.95, 0.03, x, 1.8, z);
  for (const x of [-1.16, 1.16]) b.box(M.dark, 0.03, 1.1, 0.6, x, 1.75, 0);
  for (let i = 0; i < 13; i++) for (const s of [-1, 1]) b.geo(M.stone, new THREE.SphereGeometry(1, 8, 6).scale(0.09, 0.09, 0.05), { p: [-1.44 + i * 0.24, 0.8, s * 0.99] });
  for (const x of [-1, 1]) b.cyl(M.dark, 0.1, 0.1, 2.3, x, 0.62, 0, { seg: 12, r: [Math.PI / 2, 0, 0] });
  b.into(up);
  const w = new Batch();
  w.geo(M.dark, new THREE.CylinderGeometry(0.62, 0.62, 0.2, 36).rotateX(Math.PI / 2));
  for (const r of [0.58, 0.36, 0.22]) w.geo(M.stone, new THREE.TorusGeometry(r, 0.04, 7, 36).translate(0, 0, 0.1));
  w.geo(M.stone, new THREE.CylinderGeometry(0.13, 0.17, 0.2, 18).rotateX(Math.PI / 2).translate(0, 0, 0.14));
  for (let i = 0; i < 12; i++) w.geo(M.stone, new THREE.SphereGeometry(1, 8, 6).scale(0.04, 0.1, 0.03).translate(0, 0.47, 0.1).rotateZ((i / 12) * Math.PI * 2));
  const wheels = [];
  for (const x of [-1, 1]) for (const s of [-1, 1]) { const q = group(g, x, 0.62, s * 1.18); if (s < 0) q.scale.z = -1; w.into(q); wheels.push(q); }
  return { group: g, up, wheels };
}

/** A Tamil temple gate: granite base, seven storeys, a barrel top with seven gold pots. */
export function gopuram() {
  const M = mats(), g = group(), b = new Batch(), BW = 17, BD = 10, BH = 7.4;
  for (const s of [-1, 1]) {
    b.box(M.base, (BW - 4) / 2, BH, BD, s * (2 + (BW - 4) / 4), BH / 2, 0).box(M.base, (BW - 4) / 2 + 0.5, 0.9, BD + 0.7, s * (2 + (BW - 4) / 4), 0.45, 0, { bevel: 0.08 });
    for (const x of [2.5, 4.2, 5.9, 7.6]) for (const f of [-1, 1]) b.box(M.base, 0.5, BH - 1.6, 0.4, s * x, 0.9 + (BH - 1.6) / 2, f * (BD / 2 + 0.12));
    for (const x of [3.35, 6.75]) for (const f of [-1, 1]) b.box(M.niche, 0.9, 2.7, 0.2, s * x, 3.6, f * (BD / 2 + 0.02));
  }
  b.box(M.base, BW, 1.7, BD, 0, BH - 0.85, 0).box(M.stone, BW + 1.1, 0.5, BD + 1.1, 0, BH + 0.1, 0, { bevel: 0.18 }).box(M.base, 4, 0.12, BD, 0, 0.06, 0);
  b.into(g);
  // Two wooden doors stand in the passage.
  const doors = [-1, 1].map((s) => { const d = group(g, s * 2, 0.12, 2.6), q = new Batch(); q.box(M.wood, 1.98, 5.5, 0.2, -s * 0.99, 2.75, 0); for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) q.ball(M.gold, 0.1, -s * (0.4 + j * 0.6), 0.6 + i * 1.05, 0.12, { seg: 6 }); q.into(d); return d; });
  // A standing figure, 1 unit tall.
  const f = new Batch();
  f.geo(M.stucco2, new THREE.CylinderGeometry(0.1, 0.15, 0.5, 6), { p: [0, 0.25, 0] }).geo(M.stucco2, new THREE.SphereGeometry(1, 6, 5).scale(0.17, 0.2, 0.12), { p: [0, 0.62, 0] }).ball(M.stucco2, 0.1, 0, 0.88, 0, { seg: 6 }).geo(M.stucco2, new THREE.ConeGeometry(0.09, 0.2, 6), { p: [0, 1.02, 0] });
  for (const s of [-1, 1]) f.geo(M.stucco2, new THREE.CylinderGeometry(0.035, 0.035, 0.42, 4, 1, true).rotateZ(s * 0.7).translate(s * 0.2, 0.58, 0.04));
  const figs = f.map.get(M.stucco2), storeys = [];
  const vault = (r, L) => new THREE.CylinderGeometry(r, r, L, 10, 1, false, 0, Math.PI).rotateZ(Math.PI / 2);
  let y = BH + 0.35;
  for (let i = 0; i < 7; i++) {
    const u = i / 6, w = lerp(15.6, 8.4, u), d = lerp(8.8, 4.4, u), h = lerp(2.75, 2.0, u), s = group(g, 0, y, 0), q = new Batch(), n = Math.round(lerp(17, 10, u));
    const fig = (x, z, a, sc) => figs.forEach((e) => q.geo(M.stucco2, e.clone().scale(sc, sc, sc).rotateY(a).translate(x, 0.03, z)));
    q.box(M.stucco, w, h * 0.8, d, 0, h * 0.4, 0).box(M.stucco2, w + 0.6, h * 0.12, d + 0.6, 0, h * 0.72, 0, { bevel: 0.1 }).box(M.stucco, w - 0.9, h * 0.24, d - 0.9, 0, h * 0.88, 0);
    for (const k of [-1, 1]) {
      q.box(M.niche, lerp(1.5, 0.9, u), h * 0.52, 0.12, 0, h * 0.3, k * (d / 2 + 0.02));
      for (let j = 0; j < n; j++) { const x = -w / 2 + 0.35 + (j * (w - 0.7)) / (n - 1); if (Math.abs(x) < 0.9) continue; if (j % 2) q.box(M.stucco2, 0.2, h * 0.62, 0.22, x, h * 0.32, k * (d / 2 + 0.06)); else fig(x, k * (d / 2 + 0.22), k > 0 ? 0 : Math.PI, h * 0.5); }
      for (let j = 0; j < 4; j++) fig(k * (w / 2 + 0.2), -d / 2 + 0.7 + (j * (d - 1.4)) / 3, (k * Math.PI) / 2, h * 0.5);
      const m = i < 4 ? 7 : 5, sh = h * 0.24;
      for (let j = 0; j < m; j++) { const x = -w / 2 + 0.6 + (j * (w - 1.2)) / (m - 1), L = j === (m - 1) / 2 ? 2.0 : 1.0; q.box(M.stucco, L, sh, 0.7, x, h * 0.78 + sh / 2, k * (d / 2 - 0.2)).geo(M.stucco2, vault(0.36, L * 1.05), { p: [x, h * 0.78 + sh, k * (d / 2 - 0.2)] }); }
    }
    q.into(s);
    storeys.push(s);
    y += h;
  }
  const top = group(g, 0, y, 0), t = new Batch();
  t.box(M.stucco, 7.6, 1.0, 3.4, 0, 0.5, 0).box(M.stucco2, 8.2, 0.25, 4.0, 0, 1.1, 0, { bevel: 0.08 }).geo(M.stucco2, new THREE.CylinderGeometry(1.75, 1.75, 7.8, 24, 1, false, 0, Math.PI).rotateZ(Math.PI / 2), { p: [0, 1.2, 0] });
  for (const s of [-1, 1]) t.geo(M.stucco, new THREE.TorusGeometry(1.75, 0.24, 7, 20, Math.PI).rotateY(Math.PI / 2), { p: [s * 3.95, 1.2, 0] });
  for (let i = -3; i <= 3; i++) t.geo(M.gold, lat([[0.001, 0], [0.12, 0], [0.28, 0.18], [0.24, 0.38], [0.08, 0.5], [0.14, 0.62], [0.03, 1.05], [0.001, 1.1]], 12), { p: [i * 1.05, 2.9, 0] });
  t.into(top);
  storeys.push(top);
  return { group: g, storeys, doors };
}

/** Hampi's hall of 56 musical pillars. */
export function pillarHall() {
  const M = mats(), g = group(), b = new Batch(), HW = 7.6;
  let y = 0;
  for (const [w, h] of [[2 * HW + 0.7, 0.3], [2 * HW + 0.3, 0.18], [2 * HW, 0.5], [2 * HW + 0.3, 0.14], [2 * HW + 0.6, 0.38]]) { b.box(M.base, w, h, w, 0, y + h / 2, 0); y += h; }
  const PH = y;
  for (let i = 0; i < 6; i++) b.box(M.base, 3.4, PH - i * 0.25, 0.4, 0, (PH - i * 0.25) / 2, HW + 0.5 + i * 0.36);
  for (const s of [-1, 1]) b.box(M.base, 0.5, 0.8, 2.6, s * 1.95, 0.4, HW + 1.4, { bevel: 0.1 });
  for (let i = 0; i < 26; i++) for (let s = 0; s < 4; s++) b.geo(M.stone, new THREE.SphereGeometry(1, 6, 4).scale(0.17, 0.17, 0.07).translate(-HW + 0.6 + i * 0.576, 0.73, HW).rotateY((s * Math.PI) / 2));
  b.into(g);
  const p = new Batch(), T = (r, h, yy, x = 0, z = 0, seg = 6) => p.geo(M.stone, new THREE.CylinderGeometry(r, r, h, seg, 1, true).translate(x, yy, z));
  p.box(M.stone, 1.0, 0.42, 1.0, 0, 0.21, 0).box(M.stone, 0.94, 0.26, 0.94, 0, 2.5, 0).box(M.stone, 1.7, 0.22, 0.32, 0, 2.74, 0).box(M.stone, 0.32, 0.22, 1.7, 0, 2.74, 0).box(M.stone, 0.6, 0.24, 0.6, 0, 2.96, 0);
  T(0.16, 1.96, 1.4);
  for (let j = 0; j < 10; j++) { const a = ((j + 0.5) / 10) * Math.PI * 2; T(0.055, 1.96, 1.4, Math.sin(a) * 0.36, Math.cos(a) * 0.36, 5); }
  const rows = [], list = p.map.get(M.stone);
  for (let k = 0; k < 8; k++) { const r = group(g, 0, PH, (k - 3.5) * 1.9), q = new Batch(); for (let a = 0; a < 7; a++) list.forEach((e) => q.geo(M.stone, e.clone().translate((a - 3) * 2.2, 0, 0))); q.into(r); rows.push(r); }
  const roof = group(g, 0, PH + 3.08, 0), r = new Batch(), S = Math.SQRT2;
  for (let k = 0; k < 8; k++) r.box(M.dark, 14.6, 0.3, 0.45, 0, 0.15, (k - 3.5) * 1.9);
  for (let a = 0; a < 7; a++) r.box(M.dark, 0.45, 0.28, 14.2, (a - 3) * 2.2, 0.15, 0);
  const eave = lat([[7.0 * S, 0.3], [7.7 * S, 0.22], [8.2 * S, 0.02], [8.5 * S, -0.24], [8.56 * S, -0.22], [8.3 * S, 0.12], [7.8 * S, 0.38], [7.2 * S, 0.5], [0, 0.5]], 4, Math.PI / 4).toNonIndexed();
  eave.computeVertexNormals();
  r.geo(M.dark, eave).box(M.stone, 14.6, 0.3, 14.6, 0, 0.62, 0);
  for (let s = 0; s < 4; s++) for (let i = 0; i < 9; i++) { const h = 0.35 + 0.6 * hash(i, 40 + s); if (hash(i, 50 + s) < 0.22) continue; r.geo(M.brick, new THREE.BoxGeometry(1.25, h, 0.5).translate(-6.2 + i * 1.55, 0.75 + h / 2, 6.8).rotateY((s * Math.PI) / 2)); }
  r.into(roof);
  return { group: g, rows, roof };
}

/** A brass temple bell in a wooden frame. */
export function templeBell() {
  const M = mats(), g = group(), b = new Batch();
  for (const s of [-1, 1]) b.box(M.wood, 0.07, 0.78, 0.07, s * 0.36, 0.43, 0, { bevel: 0.01 }).box(M.wood, 0.09, 0.07, 0.42, s * 0.36, 0.035, 0, { bevel: 0.012 });
  b.box(M.wood, 0.92, 0.075, 0.085, 0, 0.84, 0, { bevel: 0.014 }).box(M.wood, 0.7, 0.05, 0.05, 0, 0.06, 0, { bevel: 0.01 });
  b.into(g);
  const bell = group(g, 0, 0.8, 0), q = new Batch();
  q.geo(M.brass, lat([[0.0005, 0.31], [0.03, 0.31], [0.055, 0.295], [0.068, 0.25], [0.078, 0.19], [0.085, 0.13], [0.098, 0.075], [0.125, 0.025], [0.142, 0.008], [0.146, 0], [0.136, 0], [0.115, 0.02], [0.088, 0.075], [0.074, 0.13], [0.066, 0.19], [0.055, 0.25], [0.0005, 0.28]], 56), { p: [0, -0.4, 0] });
  for (const [r, y] of [[0.0885, -0.27], [0.0825, -0.235], [0.125, -0.368]]) q.geo(M.brass, new THREE.TorusGeometry(r, 0.0045, 6, 56).rotateX(Math.PI / 2), { p: [0, y, 0] });
  q.geo(M.brass, new THREE.TorusGeometry(0.025, 0.008, 8, 20), { p: [0, -0.065, 0] }).geo(M.brass, new THREE.TorusGeometry(0.03, 0.007, 8, 20), { p: [0, -0.02, 0], r: [0, Math.PI / 2, 0] });
  q.into(bell);
  const clapper = group(bell, 0, -0.13, 0);
  new Batch().rod(M.brass, [0, 0, 0], [0, -0.27, 0], 0.006).ball(M.brass, 0.032, 0, -0.29, 0).into(clapper);
  return { group: g, bell, clapper };
}

/** The pointing hand, modelled in code as one smooth skin. The finger points up. */
export function pointingHand() {
  const M = mats();
  const PALM = [[-0.002, 0.03, 0.006, -0.088, 0.014, 0.0, 0.0118, 0.0135], [0.002, 0.009, 0.009, -0.088, 0.004, 0.002, 0.0122, 0.014], [-0.004, -0.012, 0.007, -0.088, -0.006, 0.0, 0.0118, 0.0135], [-0.014, -0.031, 0.002, -0.088, -0.013, -0.002, 0.0112, 0.013], [-0.066, 0.02, -0.012, -0.026, 0.03, -0.012, 0.0145, 0.0115], [-0.072, -0.016, -0.011, -0.03, -0.024, -0.009, 0.0135, 0.011]];
  const FING = [
    [0, 0.03, 0.007, 0.046, 0.034, 0.006, 0.0106, 0.0089], [0.046, 0.034, 0.006, 0.071, 0.0305, 0.0, 0.0089, 0.0079], [0.071, 0.0305, 0.0, 0.0918, 0.024, -0.006, 0.0079, 0.0066],
    [0.004, 0.0085, 0.01, 0.043, 0.0115, 0.0, 0.0109, 0.0094], [0.043, 0.0115, 0.0, 0.037, 0.0105, -0.028, 0.0094, 0.0085], [0.037, 0.0105, -0.028, 0.013, 0.008, -0.034, 0.0085, 0.0076],
    [-0.003, -0.0125, 0.008, 0.033, -0.0105, -0.002, 0.0103, 0.009], [0.033, -0.0105, -0.002, 0.027, -0.0105, -0.028, 0.009, 0.0082], [0.027, -0.0105, -0.028, 0.004, -0.011, -0.033, 0.0082, 0.0074],
    [-0.013, -0.031, 0.003, 0.016, -0.0305, -0.005, 0.0092, 0.008], [0.016, -0.0305, -0.005, 0.011, -0.03, -0.026, 0.008, 0.0073], [0.011, -0.03, -0.026, -0.008, -0.028, -0.029, 0.0073, 0.0066],
    [-0.05, 0.026, -0.014, -0.014, 0.044, -0.021, 0.0135, 0.0112], [-0.014, 0.044, -0.021, 0.018, 0.04, -0.028, 0.0112, 0.0096], [0.018, 0.04, -0.028, 0.04, 0.03, -0.031, 0.0096, 0.0078],
  ];
  const cap = (s, x, y, z) => { const ux = s[3] - s[0], uy = s[4] - s[1], uz = s[5] - s[2], px = x - s[0], py = y - s[1], pz = z - s[2], h = Math.max(0, Math.min(1, (px * ux + py * uy + pz * uz) / (ux * ux + uy * uy + uz * uz))); return Math.hypot(px - ux * h, py - uy * h, pz - uz * h) - (s[6] + (s[7] - s[6]) * h); };
  const smin = (a, b, k) => { const h = Math.max(0, k - Math.abs(a - b)) / k; return Math.min(a, b) - h * h * k * 0.25; };
  const ARM = [-0.095, 0, 0, -0.32, 0, 0, 0.0262, 0.039];
  const sdf = (x, y, z) => {
    let d = 1;
    for (const s of PALM) d = smin(d, cap(s, x, y, z), 0.016);
    d = smin(d, cap(ARM, x, y, z * 1.28) * 0.86, 0.022);
    for (let f = 0; f < 5; f++) { let q = 1; for (let j = 0; j < 3; j++) q = smin(q, cap(FING[f * 3 + j], x, y, z), 0.0045); d = smin(d, q, f === 4 ? 0.009 : 0.0055); }
    return d;
  };
  // A smooth skin on a 3 mm grid (surface nets).
  const st = 0.003, x0 = -0.24, y0 = -0.056, z0 = -0.054, nx = Math.ceil(0.346 / st), ny = Math.ceil(0.118 / st), nz = Math.ceil(0.1 / st), E = 0.0006;
  const F = new Float32Array(nx * ny * nz), id = (i, j, l) => i + nx * (j + ny * l), cell = new Int32Array(nx * ny * nz).fill(-1), pos = [], nor = [], col = [], ix = [], base = new THREE.Color(0xa87552);
  for (let l = 0; l < nz; l++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) F[id(i, j, l)] = sdf(x0 + i * st, y0 + j * st, z0 + l * st);
  const JO = [[0.046, 0.034, 0.013, 0.006], [0.071, 0.0305, 0.007, 0.005], [0, 0.031, 0.017, 0.009], [0.004, 0.0085, 0.02, 0.009], [-0.003, -0.0125, 0.018, 0.009], [-0.013, -0.031, 0.012, 0.008]];
  for (let l = 0; l < nz - 1; l++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let n = 0, sx = 0, sy = 0, sz = 0;
    const v = [];
    for (let q = 0; q < 8; q++) v.push(F[id(i + (q & 1), j + ((q >> 1) & 1), l + (q >> 2))]);
    for (let q = 0; q < 8; q++) for (const b of [1, 2, 4]) { if (q & b) continue; const a0 = v[q], a1 = v[q | b]; if (a0 < 0 === a1 < 0) continue; const u = a0 / (a0 - a1); sx += (q & 1) + (b === 1 ? u : 0); sy += ((q >> 1) & 1) + (b === 2 ? u : 0); sz += (q >> 2) + (b === 4 ? u : 0); n++; }
    if (!n) continue;
    let x = x0 + (i + sx / n) * st, y = y0 + (j + sy / n) * st, z = z0 + (l + sz / n) * st, gx, gy, gz;
    for (let it = 0; it < 2; it++) { gx = sdf(x + E, y, z) - sdf(x - E, y, z); gy = sdf(x, y + E, z) - sdf(x, y - E, z); gz = sdf(x, y, z + E) - sdf(x, y, z - E); const m = Math.hypot(gx, gy, gz) || 1; gx /= m; gy /= m; gz /= m; if (it) break; const d = sdf(x, y, z); x -= gx * d; y -= gy * d; z -= gz * d; }
    cell[id(i, j, l)] = pos.length / 3;
    pos.push(x, y, z);
    nor.push(gx, gy, gz);
    let dk = 0;
    for (const [a, b, c, r] of JO) dk = Math.max(dk, Math.exp((-1.3 * ((x - a) ** 2 + (y - b) ** 2 + (z - c) ** 2)) / (r * r)));
    const f = 1 - 0.25 * dk + clamp01(-gz * 0.8 - 0.1) * 0.28, tip = clamp01((x - 0.082) / 0.012) * 0.1;
    col.push(base.r * (f + tip), base.g * (f + tip * 0.35), base.b * (f + tip * 0.3));
  }
  const quad = (a, b, c, d, flip) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; flip ? ix.push(a, c, b, a, d, c) : ix.push(a, b, c, a, c, d); };
  for (let l = 1; l < nz - 1; l++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const s = F[id(i, j, l)] < 0;
    if (s !== F[id(i + 1, j, l)] < 0) quad(cell[id(i, j - 1, l - 1)], cell[id(i, j, l - 1)], cell[id(i, j, l)], cell[id(i, j - 1, l)], !s);
    if (s !== F[id(i, j + 1, l)] < 0) quad(cell[id(i - 1, j, l - 1)], cell[id(i - 1, j, l)], cell[id(i, j, l)], cell[id(i, j, l - 1)], !s);
    if (s !== F[id(i, j, l + 1)] < 0) quad(cell[id(i - 1, j - 1, l)], cell[id(i, j - 1, l)], cell[id(i, j, l)], cell[id(i - 1, j, l)], !s);
  }
  const skin = new THREE.BufferGeometry();
  skin.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  skin.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  skin.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  skin.setIndex(ix);
  const g = group(), hand = group(g, 0, 0.02, 0), h = group(hand, 0, 0.36, 0);
  h.rotation.set(0, 0, Math.PI / 2); // finger (+x) → up
  h.rotateX(-0.5);
  mesh(skin, M.skin, h);
  const nail = mesh(new THREE.SphereGeometry(1, 16, 10).scale(0.0068, 0.0049, 0.0016), M.nail, h, 0.0875, 0.0265, 0.0012, false);
  nail.rotation.set(0, 0.3, -0.29, "YZX");
  // A cotton sleeve with folds, standing on its cuff.
  const N = 30, S = 36, sp = [], si = [];
  for (let i = 0; i <= N; i++) { const u = i / N, x = -0.17 - u * 0.21; for (let j = 0; j <= S; j++) { const a = (j / S) * Math.PI * 2, fold = 0.09 * Math.sin(u * 22 + 2 * Math.sin(a + 0.6)) * (0.5 + 0.5 * Math.sin(a * 2 + u * 9)) + 0.035 * Math.sin(a * 5 + u * 8), r = (0.046 + 0.016 * u) * (1 + fold * Math.min(1, u * 8 + 0.2)); sp.push(x, Math.cos(a) * r, Math.sin(a) * r * 0.9); if (i < N && j < S) { const q = i * (S + 1) + j; si.push(q, q + S + 1, q + 1, q + 1, q + S + 1, q + S + 2); } } }
  const sg = new THREE.BufferGeometry();
  sg.setAttribute("position", new THREE.Float32BufferAttribute(sp, 3));
  sg.setIndex(si);
  sg.computeVertexNormals();
  mesh(worldUV(sg), M.cloth, h);
  return { group: g, hand };
}