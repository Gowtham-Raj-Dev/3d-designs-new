/** The Kallanai dam of loose boulders and the raft that carried them: from Short 27. */
import { THREE, hash } from "/core.js";
import { pbr } from "/kit/real.js";
import { std, mesh, group, Batch, rockGeo, streaks } from "./b-kit.js";

let MAT = null;
const mats = () => (MAT ??= {
  stones: [0xf0d2ac, 0xd8b48c, 0xc4a078].map((c) => pbr("rock_boulder_dry", { tile: 1.3, color: c, roughness: 0.95 })),
  sand: pbr("brown_mud_dry", { tile: 2.6, color: 0xffe6b4, normalScale: 0.4 }),
  sandTop: std(0xe8cf9a, { roughness: 0.95 }),
  clay: std(0x9c5530, { roughness: 0.95 }),
  grass: std(0x77b552, { roughness: 0.95 }),
  water: std(0x3d93d8, { roughness: 0.1, transparent: true, opacity: 0.78, depthWrite: false }),
  foam: std(0xffffff, { roughness: 0.5 }),
  log: pbr("bark_brown_02", { tile: 0.7, color: 0xd8a878 }),
  end: pbr("raw_wooden_floor_01", { tile: 0.4, color: 0xd2b088 }),
  rope: pbr("hessian_230", { tile: 0.05, color: 0xc9a978 }),
});

const BED = 0.9; // top of the sand
/** A piece of the river: deep water behind the dam (−z), shallow in front (+z). */
export function kallanaiDam() {
  const M = mats(), g = group(), b = new Batch();
  b.box(M.sand, 7, BED, 5.4, 0, BED / 2, 0);
  for (const s of [-1, 1]) {
    b.box(M.sand, 0.9, 1.35, 5.4, s * 3.05, BED + 0.675, 0);
    b.box(M.grass, 0.94, 0.12, 5.44, s * 3.05, BED + 1.4, 0, { bevel: 0.05 });
    for (let i = 0; i < 9; i++) b.geo(M.stones[i % 3], rockGeo(i + 3, 1), { p: [s * (2.58 + hash(i, 4) * 0.1), BED + 0.1 + hash(i, 5) * 0.3, -2.3 + i * 0.56], s: [0.22, 0.24, 0.26] });
  }
  b.into(g);
  mesh(new THREE.BoxGeometry(5.2, 1.0, 2.5), M.water, g, 0, BED + 0.5, -1.42, false);
  mesh(new THREE.BoxGeometry(5.2, 0.26, 2.4), M.water, g, 0, BED + 0.13, 1.47, false);
  // The boulders: three layers, each in five lots that can drop in one after another.
  const lots = [], ROWS = [[-0.6, 0.3, 0.44], [0, 0.3, 0.46], [0.6, 0.3, 0.44], [-0.32, 0.8, 0.41], [0.32, 0.8, 0.41], [0, 1.24, 0.38]];
  const make = Array.from({ length: 15 }, () => new Batch());
  ROWS.forEach(([z, y, r], ri) => {
    const layer = ri < 3 ? 0 : ri < 5 ? 1 : 2;
    for (let i = 0; i < 10; i++) {
      const x = -2.35 + (ri % 2) * 0.22 + i * 0.5, s = r * (0.9 + 0.2 * hash(i, ri + 60));
      make[layer * 5 + Math.floor(i / 2)].geo(M.stones[(i * 7 + ri) % 3], rockGeo(1 + ((i + ri) % 7)), { p: [x, BED + y, z + (hash(i, ri + 50) - 0.5) * 0.14], r: [hash(i, ri + 70) * 3, hash(i, ri + 80) * 6, hash(i, ri + 90)], s: [s, s, s] });
    }
  });
  make.forEach((q) => lots.push(q.into(group(g))));
  // Clay pushed into the gaps.
  const clay = new Batch().box(M.clay, 4.9, 0.95, 0.62, 0, BED + 0.52, 0, { bevel: 0.2 }).into(group(g));
  const flow = streaks(g, 22, M.foam, 0.34);
  return { group: g, lots, clay, flow, BED };
}

/** A log raft on a square of river, with one big uncut stone on it. */
export function stoneRaft() {
  const M = mats(), g = group(), b = new Batch();
  b.box(M.sand, 3.4, 0.2, 3.4, 0, 0.1, 0);
  b.into(g);
  mesh(new THREE.BoxGeometry(3.4, 0.9, 3.4), M.water, g, 0, 0.65, 0, false);
  const raft = group(g, 0, 1.12, -0.35), r = new Batch();
  for (let i = 0; i < 9; i++) {
    const L = 1.9 + hash(i, 3) * 0.16, x = -0.68 + i * 0.17;
    r.cyl(M.log, 0.085, 0.08, L, x, 0, 0, { seg: 14, r: [Math.PI / 2, 0, 0], shift: [i * 0.3, 0] });
    for (const s of [-1, 1]) r.cyl(M.end, 0.07, 0.07, 0.012, x, 0, (s * L) / 2, { seg: 14, r: [Math.PI / 2, 0, 0] });
  }
  for (const z of [-0.65, 0.65]) {
    r.cyl(M.log, 0.045, 0.045, 1.6, 0, 0.115, z, { seg: 12, r: [0, 0, Math.PI / 2] });
    for (let i = 0; i < 9; i++) r.geo(M.rope, new THREE.TorusGeometry(0.075, 0.013, 6, 14), { p: [-0.68 + i * 0.17, 0.09, z], r: [0, 0.35, 0] });
  }
  r.into(raft);
  const stone = group(g, 0, 1.55, -0.35);
  mesh(rockGeo(5), M.stones[1], stone).scale.setScalar(0.45);
  const rings = [0, 1].map(() => { const o = mesh(new THREE.TorusGeometry(0.5, 0.018, 6, 40).rotateX(Math.PI / 2), M.foam, g, 0, 1.1, 1.15, false); o.scale.setScalar(0.0001); return o; });
  return { group: g, raft, stone, rings };
}