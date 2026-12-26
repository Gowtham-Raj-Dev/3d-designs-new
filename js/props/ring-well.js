/** The terracotta ring well of Keezhadi, and its ring: from Short 37. */
import { THREE, V3, hash } from "/core.js";
import { pbr } from "/kit/real.js";
import { std, mesh, group, lat, FRONT, BACK, capGeo, Batch, cylUV, org, rockGeo } from "./b-kit.js";

let MAT = null;
const mats = () => (MAT ??= {
  ring: pbr("clay_plaster", { tile: 0.32, color: 0xe8986a }),
  ring2: pbr("clay_plaster", { tile: 0.32, color: 0xc4703f }),
  cut: std(0xf0b088, { roughness: 0.95 }),
  cut2: std(0x9c4c2a, { roughness: 0.95 }),
  sand: pbr("brown_mud_dry", { tile: 1.3, color: 0xffe2ac, normalScale: 0.5 }),
  soil: std(0xb08a5c, { roughness: 1 }),
  soil2: std(0xdab880, { roughness: 1 }),
  wet: std(0x94744e, { roughness: 0.7 }),
  water: std(0x2f8aa8, { roughness: 0.05, transparent: true, opacity: 0.88 }),
  wood: pbr("bark_brown_02", { tile: 0.5, color: 0xc49a74 }),
  rope: std(0xc9a978, { roughness: 1 }),
  pot: pbr("clay_plaster", { tile: 0.25, color: 0xb8643c }),
});
const RI = 0.335, RO = 0.385, RM = 0.36, RH = 0.44, SP = 0.05, CH = 0.007, NR = 5;
const PROFILE = [[RM, 0], [RO - CH, 0], [RO, CH], [RO, RH - CH], [RO - CH, RH], [RM, RH], [RM, RH + SP], [RI + CH, RH + SP], [RI, RH + SP - CH], [RI, SP], [RM, SP], [RM, 0]];
/** One ring (or the front or back half of one, with its cut faces). */
function ring(parent, y, j, half = null) {
  const M = mats(), g = group(parent, 0, y, 0), b = new Batch(), m = j % 2 ? M.ring2 : M.ring, [a, len] = half ?? [0, Math.PI * 2], flat = lat(PROFILE, half ? 36 : 72, a, len).toNonIndexed();
  smoothRound(flat);
  b.geo(m, cylUV(flat, RO), { keepUV: true });
  b.geo(m, cylUV(lat([[RO - 0.002, 0.288], [RO + 0.008, 0.294], [RO + 0.01, 0.3], [RO + 0.008, 0.306], [RO - 0.002, 0.312]], half ? 36 : 72, a, len), RO), { keepUV: true });
  if (half) { const c = capGeo(PROFILE); b.geo(j % 2 ? M.cut2 : M.cut, half === FRONT ? c.rotateY(Math.PI) : c); }
  b.into(g);
  return g;
}
/** Normals: sharp along the profile, smooth round the ring. */
function smoothRound(g) {
  const p = g.attributes.position, n = g.attributes.normal, A = new V3(), B = new V3(), C = new V3();
  for (let i = 0; i < p.count; i += 3) {
    A.fromBufferAttribute(p, i); B.fromBufferAttribute(p, i + 1); C.fromBufferAttribute(p, i + 2);
    const f = B.clone().sub(A).cross(C.clone().sub(A)).normalize(), m = A.clone().add(B).add(C), a = Math.atan2(m.x, m.z), r = f.x * Math.sin(a) + f.z * Math.cos(a);
    for (let k = 0; k < 3; k++) { const q = Math.atan2(p.getX(i + k), p.getZ(i + k)); n.setXYZ(i + k, Math.sin(q) * r, f.y, Math.cos(q) * r); }
  }
}

/** The whole well in a round plug of sand; the front half turns to the back. */
export function ringWell() {
  const M = mats(), g = group(), GY = NR * RH + 0.3, GR = 1.15, BOT = 0.3, front = group(g), back = group(g), rings = [];
  const soil = [[[RO + 0.004, 0], [GR, 0], [GR, 0.95], [RO + 0.004, 0.95]], [[RO + 0.004, 0.95], [GR, 0.95], [GR, GY - 0.32], [RO + 0.004, GY - 0.32]], [[RO + 0.004, GY - 0.32], [GR, GY - 0.32], [GR, GY], [RO + 0.004, GY]]], col = [M.wet, M.soil2, M.soil];
  [[back, BACK], [front, FRONT]].forEach(([h, half], f) => {
    const b = new Batch(), [a, len] = half;
    soil.forEach((s, i) => { const c = capGeo(s); b.geo(col[i], f ? c.rotateY(Math.PI) : c).geo(col[i], lat([s[1], s[2]], 40, a, len)); });
    b.geo(M.sand, lat([[GR, GY], [RO + 0.004, GY]], 40, a, len));
    b.geo(M.wet, lat([[RO + 0.004, BOT], [0, BOT]], 30, a, len)).geo(M.wet, f ? capGeo([[0, 0], [RO + 0.004, 0], [RO + 0.004, BOT], [0, BOT]]).rotateY(Math.PI) : capGeo([[0, 0], [RO + 0.004, 0], [RO + 0.004, BOT], [0, BOT]]));
    for (let i = 0; i < 16; i++) { const q = a + ((i + 0.5) / 16) * len, r = 0.62 + hash(i, f) * 0.45; b.geo(M.soil2, rockGeo(i % 5, 0), { p: [Math.sin(q) * r, GY, Math.cos(q) * r], s: [0.03, 0.02, 0.03].map((v) => v * (0.6 + hash(i, f + 3))) }); }
    b.into(h);
    if (!f) for (let j = 0; j < NR; j++) rings.push(ring(g, BOT + j * RH, j, BACK));
    else for (let j = 0; j < NR; j++) ring(h, BOT + j * RH, j, FRONT);
  });
  const water = mesh(new THREE.CylinderGeometry(RI - 0.003, RI - 0.003, 1, 36).translate(0, 0.5, 0), M.water, g, 0, BOT, 0, false);
  water.scale.y = 0.62;
  // The frame, the pulley and a pot on a rope.
  const FY = GY + 1.1, w = new Batch();
  for (const s of [-1, 1]) w.rod(M.wood, [s * 0.78, GY - 0.05, -0.02], [s * 0.7, FY + 0.12, -0.02], 0.045, 0.036);
  w.geo(M.wood, new THREE.CylinderGeometry(0.034, 0.034, 1.72, 10).rotateZ(Math.PI / 2), { p: [0, FY, -0.02] });
  w.into(g);
  const wheel = group(g, 0.075, FY - 0.09, -0.02);
  new Batch().geo(M.wood, new THREE.TorusGeometry(0.075, 0.02, 7, 24)).geo(M.wood, new THREE.BoxGeometry(0.15, 0.018, 0.018)).geo(M.wood, new THREE.BoxGeometry(0.018, 0.15, 0.018)).into(wheel);
  const PY = FY - 0.09, rope = mesh(new THREE.CylinderGeometry(0.008, 0.008, 1, 6).translate(0, -0.5, 0), M.rope, g, 0, PY, -0.02);
  new Batch().rod(M.rope, [0.15, PY, -0.02], [0.72, GY + 0.35, 0.02], 0.008, 0.008, 6).into(g);
  const pot = group(g);
  new Batch().geo(M.pot, cylUV(lat([[0.001, 0], [0.08, 0.01], [0.13, 0.08], [0.12, 0.16], [0.065, 0.21], [0.075, 0.25], [0.06, 0.25], [0.05, 0.2], [0.001, 0.18]], 32), 0.12), { keepUV: true }).geo(M.rope, new THREE.TorusGeometry(0.069, 0.009, 6, 20).rotateX(Math.PI / 2), { p: [0, 0.215, 0] }).rod(M.rope, [-0.065, 0.22, 0], [0, 0.36, 0], 0.006, 0.006, 5).rod(M.rope, [0.065, 0.22, 0], [0, 0.36, 0], 0.006, 0.006, 5).into(pot);
  const hang = (y) => { pot.position.set(0, y, -0.02); rope.scale.y = PY - y - 0.36; };
  hang(GY + 0.16);
  return { group: g, front, rings, water, pot, rope, wheel, hang, GY };
}

/** Three loose rings: a lip on each fits into the next. */
export function clayRings() {
  const g = group(), rings = [0, 1, 2].map((j) => ring(g, j * RH, j));
  return { group: g, rings, RH };
}
