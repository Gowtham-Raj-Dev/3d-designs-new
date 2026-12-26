/** Delhi's iron pillar, the Qutb Minar beside it, and a small forge: from Short 28. */
import { THREE, V2, hash } from "/core.js";
import { pbr, metal } from "/kit/real.js";
import { std, mesh, group, lat, Batch, coals, cylUV } from "./b-kit.js";

let MAT = null;
const mats = () => (MAT ??= {
  iron: pbr("rust_coarse_01", { tile: 1.1, color: 0xffffff, metalness: 0.15, roughness: 0.75, normalScale: 0.5 }),
  stone: pbr("rock_01", { tile: 1.6, color: 0xf0d4ac }),
  rail: std(0x30353d, { roughness: 0.4, metalness: 0.5 }),
  film: new THREE.MeshStandardMaterial({ color: 0x2aa79a, roughness: 0.25, transparent: true, opacity: 0.62, depthWrite: false }),
  red: pbr("sandstone_blocks_05", { tile: 3.4, color: 0xd98058 }),
  cream: pbr("rock_01", { tile: 3, color: 0xffecca }),
  dark: std(0x4a2a1c, { roughness: 0.9 }),
  brick: pbr("sandstone_blocks_05", { tile: 0.9, color: 0xb8623e }),
  anvil: metal(0x5b6068, { roughness: 0.42, scratches: "rust_coarse_01", tile: 0.3 }),
  wood: pbr("bark_brown_02", { tile: 0.5, color: 0xb98a60 }),
  handle: pbr("raw_wooden_floor_01", { tile: 0.3, color: 0xb89468 }),
  hot: std(0x7a2408, { emissive: 0xff4a08, emissiveIntensity: 0.9, roughness: 0.6 }),
});

const PB = 0.32;
export function ironPillar() {
  const M = mats(), g = group(), b = new Batch();
  b.box(M.stone, 2.6, 0.18, 2.6, 0, 0.09, 0, { bevel: 0.03 }).box(M.stone, 1.9, 0.14, 1.9, 0, 0.25, 0, { bevel: 0.03 });
  b.into(g);
  const p = new Batch(), at = { p: [0, PB, 0], keepUV: true };
  p.geo(M.iron, cylUV(lat([[0.215, 0], [0.21, 0.05], [0.2, 1.2], [0.185, 3.0], [0.168, 4.7], [0.16, 5.05]], 48), 0.35), at);
  const add = (geo, y) => p.geo(M.iron, geo, { p: [0, PB + y, 0] });
  add(new THREE.CylinderGeometry(0.2, 0.2, 0.07, 40), 5.08);
  // The bell is a lotus with hanging petals.
  const bell = lat([[0.0, 0], [0.17, 0], [0.22, 0.05], [0.3, 0.2], [0.33, 0.32], [0.3, 0.4], [0.2, 0.43], [0, 0.43]], 72), q = bell.attributes.position;
  for (let i = 0; i < q.count; i++) { const a = Math.atan2(q.getX(i), q.getZ(i)), f = 1 + 0.055 * Math.cos(a * 18); q.setX(i, q.getX(i) * f); q.setZ(i, q.getZ(i) * f); }
  bell.computeVertexNormals();
  add(bell, 5.11);
  for (const [r, t, y] of [[0.22, 0.07, 5.62], [0.19, 0.035, 5.74], [0.17, 0.03, 5.8]]) add(new THREE.TorusGeometry(r, t, 10, 32).rotateX(Math.PI / 2), y);
  add(new THREE.CylinderGeometry(0.19, 0.2, 0.34, 32), 5.7);
  add(new THREE.BoxGeometry(0.56, 0.12, 0.56), 5.9);
  add(new THREE.BoxGeometry(0.34, 0.2, 0.34), 6.06);
  p.into(g);
  // Six lines of old writing.
  const w = new Batch();
  for (let r = 0; r < 6; r++) for (let i = 0; i < 9; i++) w.box(M.rail, 0.016, 0.018 + hash(i, r) * 0.012, 0.006, Math.sin((i - 4) * 0.125) * 0.2, PB + 1.55 - r * 0.045, Math.cos((i - 4) * 0.125) * 0.2, {});
  w.into(g, false);
  const film = group(g, 0, PB, 0);
  mesh(lat([[0.232, 0], [0.217, 1.2], [0.2, 3.0], [0.184, 4.7], [0.176, 5.05]], 40), M.film, film, 0, 0, 0, false);
  film.scale.set(0.0001, 0.0001, 0.0001);
  const fence = group(g), f = new Batch(), R = 1.85;
  for (let i = 0; i < 20; i++) { const a = (i / 20) * Math.PI * 2; f.cyl(M.rail, 0.025, 0.025, 1.1, Math.cos(a) * R, 0.55, Math.sin(a) * R, { seg: 8 }); f.ball(M.rail, 0.04, Math.cos(a) * R, 1.12, Math.sin(a) * R, { seg: 8 }); }
  for (const y of [0.5, 1.03]) f.geo(M.rail, new THREE.TorusGeometry(R, 0.022, 6, 64).rotateX(Math.PI / 2), { p: [0, y, 0] });
  f.into(fence);
  return { group: g, film, fence };
}

/** The five-storey tower, at 1:10. */
export function qutbMinar() {
  const M = mats(), g = group(), b = new Batch(), S = 0.25;
  b.cyl(M.cream, 1.05, 1.0, 0.18, 0, 0.09, 0, { seg: 48 });
  b.into(g);
  const list = [[9.5, 3.0, 2.55, M.red], [7.5, 2.45, 2.1, M.red], [6.0, 2.05, 1.8, M.red], [4.5, 1.75, 1.55, M.cream], [4.0, 1.5, 1.35, M.red]], storeys = [];
  let y = 0.18;
  list.forEach(([h0, rb0, rt0, m], i) => {
    const h = h0 * S, rb = rb0 * S, rt = rt0 * S, s = group(g, 0, y, 0), q = new Batch(), geo = new THREE.CylinderGeometry(rt, rb, h, 120, 1, true), p = geo.attributes.position;
    for (let j = 0; j < p.count; j++) { const a = Math.atan2(p.getZ(j), p.getX(j)), f = i === 3 ? 1 : 1 + 0.09 * Math.abs(Math.cos(a * 10)); p.setX(j, p.getX(j) * f); p.setZ(j, p.getZ(j) * f); }
    geo.computeVertexNormals();
    q.geo(m, geo, { p: [0, h / 2, 0] });
    // Carved bands, then the balcony on its brackets.
    for (const f of i < 3 ? [0.3, 0.62] : [0.5]) { const r = (rb + (rt - rb) * f) * 1.11; q.cyl(M.cream, r, r, 0.1, 0, h * f, 0, { seg: 48 }); }
    q.cyl(M.cream, rt + 0.03, rt + 0.15, 0.13, 0, h - 0.065, 0, { seg: 40 }).cyl(M.cream, rt + 0.17, rt + 0.17, 0.035, 0, h + 0.017, 0, { seg: 40 });
    if (i < 4) for (let k = 0; k < 28; k++) { const a = (k / 28) * Math.PI * 2; q.box(M.cream, 0.03, 0.1, 0.03, Math.sin(a) * (rt + 0.15), h + 0.08, Math.cos(a) * (rt + 0.15)); }
    if (i < 4) q.geo(M.cream, new THREE.TorusGeometry(rt + 0.15, 0.016, 6, 40).rotateX(Math.PI / 2), { p: [0, h + 0.135, 0] });
    q.box(M.dark, 0.16 - i * 0.015, 0.34 - i * 0.03, 0.06, 0, i ? 0.19 : 0.17, rb * 1.06);
    if (i === 4) q.geo(M.cream, new THREE.SphereGeometry(rt * 0.86, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2), { p: [0, h + 0.03, 0] });
    q.into(s);
    storeys.push(s);
    y += h + 0.03;
  });
  return { group: g, storeys };
}

/** Lumps of hot iron, an anvil and a hammer: lumps are beaten together into a pillar. */
export function ironForge() {
  const M = mats(), g = group(), b = new Batch();
  for (const [w, d, x, z] of [[1.1, 0.12, 0, 0.36], [1.1, 0.12, 0, -0.36], [0.12, 0.6, -0.49, 0], [0.12, 0.6, 0.49, 0]]) b.box(M.brick, w, 0.62, d, -0.95 + x, 0.31, z, { bevel: 0.015 });
  b.box(M.brick, 0.95, 0.46, 0.65, -0.95, 0.23, 0);
  coals(b, 70, (i) => [-0.95 + (hash(i, 1) - 0.5) * 0.82, 0.5 + hash(i, 4) * 0.07, (hash(i, 2) - 0.5) * 0.56], 0.055);
  b.cyl(M.wood, 0.26, 0.24, 0.42, 0.35, 0.21, 0.1, { seg: 24 });
  // The anvil: waist, face, horn.
  const s = new THREE.Shape([[-0.17, 0], [0.17, 0], [0.15, 0.05], [0.08, 0.09], [0.08, 0.17], [0.2, 0.22], [0.2, 0.31], [-0.24, 0.31], [-0.24, 0.24], [-0.08, 0.17], [-0.08, 0.09], [-0.15, 0.05]].map((q) => new V2(...q)));
  b.geo(M.anvil, new THREE.ExtrudeGeometry(s, { depth: 0.13, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.01, bevelSegments: 2 }).translate(0, 0, -0.065), { p: [0.35, 0.43, 0.1] });
  b.geo(M.anvil, new THREE.ConeGeometry(0.066, 0.25, 20).rotateZ(-Math.PI / 2 + 0.08), { p: [0.665, 0.675, 0.1] });
  b.box(M.brick, 0.62, 0.08, 0.62, 1.2, 0.04, -0.2, { bevel: 0.02 });
  b.into(g);
  // Six lumps: five wait on the coals, one lies on the anvil.
  const lumps = [], from = [[-1.2, 0.62, -0.1], [-0.95, 0.63, 0.12], [-0.7, 0.62, -0.08], [-1.1, 0.63, 0.17], [-0.82, 0.62, -0.2], [0.34, 0.78, 0.1]];
  for (let i = 0; i < 6; i++) { const l = group(g, ...from[i]); mesh(new THREE.CylinderGeometry(0.105, 0.11, 0.1, 28), M.hot, l); lumps.push(l); }
  const hammer = group(g, 0.9, 0.86, 0.1), h = new Batch();
  h.box(M.anvil, 0.07, 0.17, 0.07, -0.56, 0.055, 0, { bevel: 0.012 }).rod(M.handle, [-0.6, 0.06, 0], [0.08, 0.06, 0], 0.016, 0.019);
  h.into(hammer);
  return { group: g, lumps, hammer, from, to: (i) => [1.2, 0.13 + i * 0.1, -0.2] };
}