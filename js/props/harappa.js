/** Covered street drains of the Indus cities, a piece of a street, and the brick kiln: from Short 36. */
import { THREE, hash } from "/core.js";
import { pbr } from "/kit/real.js";
import { std, mesh, group, Batch, coals, flame, streaks, rodGeo } from "./b-kit.js";

let MAT = null;
const mats = () => (MAT ??= {
  bricks: [0xd8784e, 0xc4643c, 0xe08c60].map((c) => pbr("clay_plaster", { tile: 0.5, color: c })),
  mortar: std(0xd8bd92, { roughness: 1 }),
  earth: pbr("brown_mud_dry", { tile: 1.4, color: 0xd8b088 }),
  street: std(0xe2c48e, { roughness: 1 }),
  slab: pbr("rock_01", { tile: 0.7, color: 0xf0e6d4 }),
  clay: pbr("clay_plaster", { tile: 0.3, color: 0xd08058 }),
  water: std(0x4ab0ea, { roughness: 0.06, transparent: true, opacity: 0.85 }),
  foam: std(0xffffff, { roughness: 0.4 }),
  wall: pbr("sandstone_blocks_05", { tile: 1.5, color: 0xd87c50 }),
  roof: std(0xdcb080, { roughness: 0.95 }),
  door: pbr("raw_wooden_floor_01", { tile: 0.9, color: 0x8a6040 }),
  dark: std(0x3b2618, { roughness: 0.9 }),
  log: pbr("bark_brown_02", { tile: 0.4, color: 0xc49a74 }),
});
const L = 3.0;
/** A 3 m piece of street with its brick channel, cover stones and a house pipe. */
export function coveredDrain() {
  const M = mats(), g = group(), b = new Batch(), G = 0.72; // street level
  const wallZ = 0.27, B = [0.28, 0.07, 0.14];
  b.box(M.earth, L, 0.14, 2.2, 0, 0.07, 0).box(M.mortar, L - 0.01, 0.5, 0.3, 0, 0.39, -0.42).box(M.mortar, L - 0.01, 0.5, 0.3, 0, 0.39, 0.42);
  for (const s of [-1, 1]) b.box(M.earth, L, G - 0.14, 0.53, 0, 0.14 + (G - 0.14) / 2, s * 0.835).box(M.street, L, 0.03, 0.53, 0, G + 0.015, s * 0.835);
  const brick = (x, y, z, w = B[0], i = 0) => b.box(M.bricks[Math.floor(hash(i, 3) * 3)], w - 0.012, B[1] - 0.008, B[2] - 0.01, x, y, z, { shift: [hash(i, 1), hash(i, 2)] });
  let n = 0;
  for (let r = 0; r < 8; r++) for (const s of [-1, 1]) for (const row of [0, 1]) for (let i = 0; i <= 11; i++) {
    let x0 = -L / 2 + i * B[0] - ((r + row) % 2) * 0.14, x1 = x0 + B[0];
    x0 = Math.max(x0, -L / 2); x1 = Math.min(x1, L / 2);
    if (x1 - x0 < 0.05) continue;
    brick((x0 + x1) / 2, 0.175 + r * 0.071, s * (wallZ + 0.07 + row * 0.145), x1 - x0, n++);
  }
  for (let i = 0; i < 21; i++) for (const k of [-1, 0, 1, 2]) b.box(M.bricks[Math.floor(hash(n++, 3) * 3)], 0.135, 0.05, 0.13, -L / 2 + 0.071 + i * 0.1428, 0.165, -0.2025 + k * 0.137 - 0.003);
  // The house pipe.
  b.geo(M.clay, new THREE.CylinderGeometry(0.075, 0.075, 0.95, 20, 1, true).rotateX(Math.PI / 2), { p: [0.55, 0.6, -0.72] }).geo(M.clay, new THREE.CylinderGeometry(0.055, 0.055, 0.95, 20, 1, true).scale(-1, 1, 1).rotateX(Math.PI / 2), { p: [0.55, 0.6, -0.72] }).geo(M.clay, new THREE.TorusGeometry(0.066, 0.014, 7, 22), { p: [0.55, 0.6, -0.245] });
  b.into(g);
  const water = mesh(new THREE.BoxGeometry(L - 0.004, 0.14, 0.535), M.water, g, 0, 0.262, 0, false);
  const fall = mesh(rodGeo([0.55, 0.57, -0.3], [0.55, 0.32, -0.12], 0.03, 0.035), M.water, g, 0, 0, 0, false);
  const flow = streaks(g, 14, M.foam, 0.16);
  const lids = [];
  for (let i = 0; i < 7; i++) {
    const c = group(g, -L / 2 + 0.215 + i * 0.428, G + 0.05, 0), q = new Batch();
    if (i % 2) q.box(M.slab, 0.41, 0.085, 0.92, 0, 0, 0, { bevel: 0.018, shift: [i, 0] });
    else for (let j = 0; j < 3; j++) for (let k = 0; k < 3; k++) q.box(M.bricks[(i + j * 2 + k) % 3], 0.13, 0.08, 0.3, -0.137 + j * 0.137, 0, -0.307 + k * 0.307, { shift: [j, k] });
    q.into(c);
    lids.push(c);
  }
  return { group: g, lids, water, fall, flow };
}

/** Four houses along a street with a drain on each side. */
export function indusStreet() {
  const M = mats(), g = group(), b = new Batch(), P = 0.6;
  b.box(M.earth, 8, P, 9.6, 0, P / 2, 0);
  b.box(M.street, 7.96, 0.06, 1.72, 0, P + 0.03, 0);
  for (const s of [-1, 1]) {
    b.box(M.street, 7.96, 0.06, 3.5, 0, P + 0.03, s * 3.0);
    b.box(M.dark, 7.96, 0.02, 0.4, 0, P + 0.01, s * 1.05).box(M.bricks[1], 7.98, 0.1, 0.07, 0, P + 0.02, s * 0.88).box(M.bricks[1], 7.98, 0.1, 0.07, 0, P + 0.02, s * 1.22);
  }
  b.into(g);
  const lids = [], roofs = [], doors = [];
  for (const s of [-1, 1]) for (let i = 0; i < 15; i++) {
    const c = group(g, -3.72 + i * 0.53, P + 0.09, s * 1.05);
    new Batch().box(i % 2 ? M.slab : M.bricks[i % 3], 0.5, 0.07, 0.42, 0, 0, 0, { bevel: 0.015 }).into(c);
    lids.push(c);
  }
  for (const s of [-1, 1]) for (const [k, x] of [[0, -2.05], [1, 1.95]]) {
    const h = 2.5 + hash(k, s + 5) * 0.9, w = 3.2, d = 3.0, q = group(g, x, P + 0.06, s * (1.55 + d / 2)), a = new Batch(), f = -s * (d / 2);
    // Walls round an open court.
    a.box(M.wall, w, h, 0.25, 0, h / 2, -d / 2 + 0.125).box(M.wall, w, h, 0.25, 0, h / 2, d / 2 - 0.125);
    for (const e of [-1, 1]) a.box(M.wall, 0.25, h, d - 0.5, e * (w / 2 - 0.125), h / 2, 0);
    a.box(M.street, w - 0.5, 0.04, d - 0.5, 0, 0.02, 0).box(M.dark, 0.72, 1.42, 0.05, -0.6, 0.71, f - s * -0.01).box(M.roof, 0.92, 0.12, 0.1, -0.6, 1.48, f);
    for (const wx of [0.35, 0.95]) a.box(M.dark, 0.26, 0.16, 0.05, wx, h - 0.6, f);
    a.geo(M.clay, new THREE.CylinderGeometry(0.06, 0.06, 0.4, 12).rotateX(Math.PI / 2), { p: [0.4, 0.1, f - s * 0.18] });
    a.into(q);
    const r = group(q, 0, h, 0), rb = new Batch();
    rb.box(M.roof, w + 0.14, 0.13, d + 0.14, 0, 0.065, 0);
    for (const e of [-1, 1]) rb.box(M.wall, w + 0.14, 0.24, 0.14, 0, 0.25, e * (d / 2)).box(M.wall, 0.14, 0.24, d, e * (w / 2), 0.25, 0);
    rb.into(r);
    roofs.push(r);
    const o = group(q, -0.94, 0, f - s * 0.03);
    new Batch().box(M.door, 0.68, 1.38, 0.06, 0.34, 0.69, 0).into(o);
    o.userData.s = s;
    doors.push(o);
  }
  return { group: g, lids, roofs, doors, P };
}

/** The kiln, and bricks all of one size: 1 high, 2 wide, 4 long. */
export function brickKiln() {
  const M = mats(), g = group(), b = new Batch(), R = 1.05;
  b.cyl(M.earth, 1.35, 1.3, 0.08, -0.7, 0.04, -0.2, { seg: 40 }).box(M.earth, 1.7, 0.08, 1.5, 1.15, 0.04, 0.35, { bevel: 0.03 });
  // The dome, laid in rings of real bricks with a mouth in front.
  b.geo(M.dark, new THREE.SphereGeometry(R - 0.09, 30, 14, 0, Math.PI * 2, 0, Math.PI / 2), { p: [-0.7, 0.08, -0.2] });
  for (let r = 0; r < 13; r++) {
    const e = ((r + 0.5) / 14.2) * (Math.PI / 2), rr = R * Math.cos(e), y = 0.08 + R * Math.sin(e), n = Math.max(6, Math.round((rr * 6.283) / 0.27));
    for (let i = 0; i < n; i++) {
      const a = ((i + (r % 2) * 0.5) / n) * Math.PI * 2, x = Math.sin(a) * rr, z = Math.cos(a) * rr;
      if (z > 0 && Math.hypot(x, y - 0.08) < 0.4) continue;
      const q = new THREE.BoxGeometry(((rr * 6.283) / n) * 0.95, 0.108, 0.16).rotateX(-e).rotateY(a).translate(x - 0.7, y, z - 0.2);
      b.geo(M.bricks[Math.floor(hash(i, r) * 3)], q, { shift: [hash(i, r + 1), 0] });
    }
  }
  for (let i = 0; i < 11; i++) { const a = ((i + 0.5) / 11) * Math.PI; b.geo(M.bricks[i % 3], new THREE.BoxGeometry(0.16, 0.115, 0.26).rotateZ(a).translate(Math.cos(a) * 0.45 - 0.7, 0.08 + Math.sin(a) * 0.45, R - 0.24)); }
  coals(b, 34, (i) => [-0.7 + (hash(i, 1) - 0.5) * 0.6, 0.11, 0.62 + hash(i, 2) * 0.24], 0.05);
  for (let i = 0; i < 5; i++) b.geo(M.log, new THREE.CylinderGeometry(0.045, 0.05, 0.6, 10).rotateX(Math.PI / 2 + (hash(i, 4) - 0.5) * 0.1), { p: [-1.62 + (i % 3) * 0.1 + (i > 2 ? 0.05 : 0), 0.05 + (i > 2 ? 0.08 : 0), 0.95] });
  b.into(g);
  const fires = [flame(g, -0.86, 0.1, 0.68, 0.075, 0.34), flame(g, -0.7, 0.1, 0.72, 0.09, 0.42), flame(g, -0.53, 0.1, 0.68, 0.07, 0.3)];
  // 36 loose bricks in crossed layers.
  const bricks = [], W = 0.16, LL = 0.32, H = 0.08;
  for (let l = 0; l < 6; l++) for (let i = 0; i < 6; i++) {
    const c = i % 3, r = (i / 3) | 0, t = l % 2, q = group(g, 1.15 + (t ? (c - 1) * W * 1.03 + 0 : (r - 0.5) * LL * 1.02), 0.08 + H / 2 + l * H, 0.35 + (t ? (r - 0.5) * LL * 1.02 : (c - 1) * W * 1.03));
    q.rotation.y = t ? Math.PI / 2 : 0;
    new Batch().box(M.bricks[(l + i * 2) % 3], LL * 0.98, H * 0.97, W * 0.98, 0, 0, 0, { bevel: 0.008, shift: [hash(l, i), hash(i, l)] }).into(q);
    bricks.push(q);
  }
  return { group: g, fires, bricks };
}