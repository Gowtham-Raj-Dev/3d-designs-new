/** The stone sun wheel of Konark and the chariot temple it belongs to: from Short 32. */
import { THREE, V2 } from "/core.js";
import { pbr } from "/kit/real.js";
import { std, mesh, group, lat, Batch } from "./b-kit.js";

let MAT = null;
const mats = () => (MAT ??= {
  wheel: pbr("rock_01", { tile: 0.9, color: 0xf6d09a }),
  dark: pbr("rock_01", { tile: 0.9, color: 0xc08a5a }),
  wall: pbr("rock_01", { tile: 1.6, color: 0xa87448 }),
  shade: std(0x140c06, { roughness: 1, transparent: true, opacity: 0.6, depthWrite: false }),
  stone: pbr("sandstone_blocks_05", { tile: 3.6, color: 0xe0a56c }),
  trim: pbr("rock_01", { tile: 3, color: 0xc88c58 }),
  horse: pbr("rock_01", { tile: 1.6, color: 0xecc08c }),
  gold: std(0xffc53a, { roughness: 0.3, metalness: 0.5 }),
});
const R = 1.5, RI = 1.26, HUB = 0.3, CY = 1.9;
function ringGeo(r0, r1, d, seg) {
  const s = new THREE.Shape(), h = new THREE.Path();
  s.absarc(0, 0, r1, 0, Math.PI * 2, false);
  h.absarc(0, 0, r0, 0, Math.PI * 2, true);
  s.holes.push(h);
  return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: seg }).translate(0, 0, -d / 2);
}
const X90 = [Math.PI / 2, 0, 0];
/** 8 wide and 8 thin spokes, a carved rim, and the pin that throws the shadow. */
export function konarkWheel() {
  const M = mats(), g = group(), w = new Batch();
  w.box(M.wall, 3.9, 0.3, 0.9, 0, 0.15, -0.05, { bevel: 0.04 }).box(M.wall, 3.6, 0.22, 0.75, 0, 0.36, -0.08, { bevel: 0.05 }).box(M.wall, 0.5, 1.5, 0.3, 0, 1.15, -0.32, { bevel: 0.03 });
  w.into(g);
  const wheel = group(g, 0, CY, 0), b = new Batch();
  b.geo(M.wheel, ringGeo(RI, R, 0.26, 48));
  b.geo(M.wheel, new THREE.TorusGeometry(R - 0.03, 0.045, 8, 80), { p: [0, 0, 0.13] }).geo(M.wheel, new THREE.TorusGeometry(RI + 0.03, 0.03, 7, 80), { p: [0, 0, 0.13] });
  for (let i = 0; i < 48; i++) { const a = (i / 48) * Math.PI * 2; b.geo(M.dark, new THREE.SphereGeometry(1, 7, 5).scale(0.05, 0.028, 0.03).rotateZ(a).translate(Math.cos(a) * 1.375, Math.sin(a) * 1.375, 0.13)); }
  for (let i = 0; i < 120; i++) { const a = ((i + 0.5) / 120) * Math.PI * 2; b.ball(M.wheel, 0.026, Math.cos(a) * 1.225, Math.sin(a) * 1.225, 0.1, { seg: 6 }); }
  const L = RI - HUB + 0.04, mid = HUB + L / 2 - 0.02;
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4, c = Math.cos(a), s = Math.sin(a);
    // A wide spoke swells in the middle, where a carved medallion sits.
    const f = new THREE.Shape();
    f.moveTo(-L / 2, -0.07); f.lineTo(-0.2, -0.11); f.lineTo(0.2, -0.11); f.lineTo(L / 2, -0.06); f.lineTo(L / 2, 0.06); f.lineTo(0.2, 0.11); f.lineTo(-0.2, 0.11); f.lineTo(-L / 2, 0.07);
    b.geo(M.wheel, new THREE.ExtrudeGeometry(f, { depth: 0.18, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 1 }).translate(0, 0, -0.09).rotateZ(a).translate(c * mid, s * mid, 0));
    b.cyl(M.wheel, 0.175, 0.165, 0.24, c * 0.8, s * 0.8, 0, { seg: 24, r: X90 });
    b.geo(M.wheel, new THREE.TorusGeometry(0.145, 0.018, 6, 24), { p: [c * 0.8, s * 0.8, 0.12] });
    for (let k = 0; k < 8; k++) { const q = (k / 8) * Math.PI * 2; b.ball(M.dark, 0.026, c * 0.8 + Math.cos(q) * 0.082, s * 0.8 + Math.sin(q) * 0.082, 0.12, { seg: 6 }); }
    b.ball(M.dark, 0.036, c * 0.8, s * 0.8, 0.125, { seg: 8 });
    const e = a + Math.PI / 8;
    b.geo(M.dark, new THREE.BoxGeometry(L, 0.055, 0.12).rotateZ(e).translate(Math.cos(e) * mid, Math.sin(e) * mid, -0.02));
    for (const r of [0.55, 0.8, 1.05]) b.ball(M.dark, 0.05, Math.cos(e) * r, Math.sin(e) * r, 0.03, { seg: 8 });
  }
  b.cyl(M.wheel, HUB, HUB, 0.34, 0, 0, 0.02, { seg: 40, r: X90 }).geo(M.wheel, new THREE.TorusGeometry(HUB - 0.03, 0.04, 8, 40), { p: [0, 0, 0.19] }).cyl(M.dark, 0.2, 0.17, 0.12, 0, 0, 0.23, { seg: 28, r: X90 });
  b.cyl(M.dark, 0.062, 0.055, 0.5, 0, 0, 0.45, { seg: 16, r: X90 }).ball(M.dark, 0.085, 0, 0, 0.71, { seg: 16 });
  b.into(wheel);
  const sh = new THREE.Shape([[0.2, -0.06], [1.2, -0.022], [1.2, 0.022], [0.2, 0.06]].map((q) => new V2(...q)));
  const shadow = group(g, 0, CY, 0.137);
  mesh(new THREE.ShapeGeometry(sh), M.shade, shadow, 0, 0, 0, false).renderOrder = 3;
  shadow.rotation.z = -0.9;
  return { group: g, wheel, shadow };
}

function smallWheel() {
  const M = mats(), b = new Batch();
  b.geo(M.wheel, ringGeo(0.6, 0.74, 0.14, 10)).cyl(M.wheel, 0.17, 0.14, 0.24, 0, 0, 0.03, { seg: 10, r: X90 });
  for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4, e = a + Math.PI / 8; b.geo(M.wheel, new THREE.BoxGeometry(0.5, 0.1, 0.09).rotateZ(a).translate(Math.cos(a) * 0.38, Math.sin(a) * 0.38, 0)); b.cyl(M.wheel, 0.09, 0.085, 0.12, Math.cos(a) * 0.4, Math.sin(a) * 0.4, 0, { seg: 8, r: X90 }); b.geo(M.dark, new THREE.BoxGeometry(0.5, 0.035, 0.06).rotateZ(e).translate(Math.cos(e) * 0.38, Math.sin(e) * 0.38, 0)); }
  return b;
}
/** carved = the big one on its own: more shape, harness and hair. */
function horse(parent, carved = false) {
  const M = mats(), b = new Batch(), m = M.horse, V = (x, y, r) => [x, y, r];
  // Body and neck as one smooth tube, thicker at chest and rump.
  const spine = [V(-0.46, 0.8, 0.13), V(-0.4, 0.83, 0.2), V(-0.2, 0.82, 0.215), V(0, 0.79, 0.205), V(0.22, 0.83, 0.225), V(0.36, 0.95, 0.19), V(0.46, 1.13, 0.13), V(0.53, 1.3, 0.1), V(0.6, 1.39, 0.095)];
  const curve = new THREE.CatmullRomCurve3(spine.map(([x, y]) => new THREE.Vector3(x, y, 0))), t = new THREE.TubeGeometry(curve, 24, 1, 12), p = t.attributes.position, c = new THREE.Vector3();
  for (let i = 0; i <= 24; i++) { const u = i / 24; curve.getPointAt(u, c); let k = 0, best = 9; spine.forEach(([x, y], j) => { const d = Math.hypot(x - c.x, y - c.y); if (d < best) { best = d; k = j; } }); const k2 = Math.min(spine.length - 1, Math.max(0, k + (c.x > spine[k][0] ? 1 : -1))), d2 = Math.hypot(spine[k2][0] - c.x, spine[k2][1] - c.y), r = (spine[k][2] * d2 + spine[k2][2] * best) / (best + d2 || 1); for (let j = 0; j <= 12; j++) { const q = i * 13 + j; p.setXYZ(q, c.x + (p.getX(q) - c.x) * r, c.y + (p.getY(q) - c.y) * r, p.getZ(q) * r * 0.92); } }
  t.computeVertexNormals();
  b.geo(m, t).ball(m, 0.135, -0.45, 0.8, 0, { seg: 10 });
  b.geo(m, new THREE.SphereGeometry(1, 12, 9).scale(0.13, 0.1, 0.085), { p: [0.66, 1.4, 0], r: [0, 0, -0.5] }).geo(m, new THREE.CapsuleGeometry(0.055, 0.16, 4, 10), { p: [0.78, 1.31, 0], r: [0, 0, 1.05] });
  for (const s of [-1, 1]) b.geo(m, new THREE.ConeGeometry(0.03, 0.12, 6), { p: [0.59, 1.52, s * 0.045] });
  if (carved) carve(b, M);
  else for (let i = 0; i < 7; i++) b.box(M.dark, 0.09, 0.12, 0.05, 0.56 - i * 0.045, 1.46 - i * 0.075, 0, { r: [0, 0, 0.6] });
  b.geo(M.dark, new THREE.ConeGeometry(0.06, 0.55, 8), { p: [-0.62, 0.66, 0], r: [0, 0, Math.PI - 0.35] });
  b.geo(M.gold, new THREE.TorusGeometry(0.18, 0.018, 5, 18), { p: [0.4, 1.02, 0], r: [0, Math.PI / 2, 0.75] });
  if (!carved) b.box(M.dark, 0.34, 0.03, 0.4, -0.05, 1.0, 0, { bevel: 0.012 });
  const g = b.into(group(parent)), legs = [];
  for (const [x, s, up] of [[0.27, 1, 1], [0.27, -1, 0], [-0.36, 1, 0], [-0.36, -1, 0]]) { const l = group(g, x, 0.78, s * 0.11), q = new Batch(); q.rod(m, [0, 0, 0], [0.02, -0.38, 0], 0.085, 0.05, 9).rod(m, [0.02, -0.38, 0], [up ? -0.02 : 0, -0.72, 0], 0.048, 0.036, 8).cyl(M.dark, 0.055, 0.042, 0.08, 0, -0.74, 0, { seg: 9 }); q.into(l); legs.push(l); }
  return { g, legs };
}
/** Eyes, bridle, mane, saddle cloth, bead strings and muscles for the big stone horse. */
function carve(b, M) {
  const PI = Math.PI, m = M.horse, d = M.dark, gold = M.gold;
  for (const s of [-1, 1]) {
    // Shoulder, thigh and cheek.
    b.geo(m, new THREE.SphereGeometry(1, 14, 10).scale(0.15, 0.2, 0.09), { p: [0.27, 0.82, s * 0.13], r: [0, 0, -0.25] }).geo(m, new THREE.SphereGeometry(1, 14, 10).scale(0.16, 0.2, 0.1), { p: [-0.37, 0.82, s * 0.12], r: [0, 0, 0.2] }).geo(m, new THREE.SphereGeometry(1, 12, 9).scale(0.075, 0.07, 0.03), { p: [0.64, 1.36, s * 0.07] });
    // Eye with its lid, and the nostril.
    b.ball(d, 0.021, 0.7, 1.425, s * 0.072, { seg: 10 }).geo(m, new THREE.TorusGeometry(0.024, 0.008, 6, 16), { p: [0.7, 1.427, s * 0.074], r: [0, s * 0.25, 0] }).ball(d, 0.013, 0.865, 1.28, s * 0.036, { seg: 8 });
    // Reins and saddle strap end.
    b.rod(gold, [0.76, 1.31, s * 0.06], [0.42, 1.17, s * 0.13], 0.009, 0.009, 6).rod(gold, [0.42, 1.17, s * 0.13], [0.1, 1.03, s * 0.12], 0.009, 0.009, 6);
    // Saddle cloth down each side, with a border and tassels.
    b.geo(M.trim, new THREE.BoxGeometry(0.4, 0.26, 0.02), { p: [-0.05, 0.88, s * 0.212], r: [s * -0.22, 0, 0] }).geo(gold, new THREE.BoxGeometry(0.42, 0.028, 0.026), { p: [-0.05, 0.755, s * 0.238], r: [s * -0.22, 0, 0] });
    for (let i = 0; i < 7; i++) b.geo(gold, new THREE.ConeGeometry(0.018, 0.06, 7), { p: [-0.23 + i * 0.06, 0.715, s * 0.242] });
    for (let i = 0; i < 3; i++) b.geo(gold, new THREE.CylinderGeometry(0.036, 0.036, 0.014, 18), { p: [-0.18 + i * 0.13, 0.885, s * 0.222], r: [PI / 2 - s * 0.22, 0, 0] });
  }
  // Bridle: round the nose and over the forehead.
  b.geo(gold, new THREE.TorusGeometry(0.066, 0.011, 6, 20), { p: [0.78, 1.31, 0], r: [0, PI / 2, -0.52, "ZYX"] }).geo(gold, new THREE.TorusGeometry(0.098, 0.011, 6, 22), { p: [0.655, 1.405, 0], r: [0, PI / 2, -0.3, "ZYX"] });
  // Mane: locks that fall to both sides of the crest; a tuft between the ears.
  for (let i = 0; i < 12; i++) for (const s of [-1, 1]) { const x = 0.57 - i * 0.027, y = 1.5 - i * 0.047; b.geo(d, new THREE.ConeGeometry(0.036, 0.19, 7), { p: [x - 0.05, y - 0.06, s * 0.055], r: [s * -2.75, 0, 0.45] }); }
  b.geo(d, new THREE.ConeGeometry(0.03, 0.14, 7), { p: [0.68, 1.5, 0], r: [0, 0, -2.2] });
  // Saddle, and three strings of beads on the chest.
  b.box(M.trim, 0.42, 0.035, 0.36, -0.05, 1.015, 0, { bevel: 0.015 }).box(d, 0.26, 0.06, 0.2, -0.05, 1.05, 0, { bevel: 0.028 });
  for (const [k, n] of [[0, 22], [1, 24]]) for (let i = 0; i < n; i++) { const a = (i / n) * PI * 2, c = Math.cos(a), z = Math.sin(a); b.ball(gold, 0.017, 0.33 + k * 0.05 + c * 0.17, 0.98 + k * 0.05 - c * 0.13, z * (0.205 - k * 0.012), { seg: 7 }); }
}
/** The temple as the sun god's chariot: 24 wheels and 7 horses, at a small scale. */
export function konarkTemple() {
  const M = mats(), g = group(), b = new Batch(), PX = 9.3, PZ = 3.6, PH = 1.9;
  b.box(M.trim, 26.6, 0.12, 10.4, 3.4, 0.06, 0);
  b.box(M.stone, 2 * PX, PH, 2 * PZ, 0, PH / 2, 0);
  for (const [y, h, o] of [[0.22, 0.24, 0.4], [1.05, 0.1, 0.14], [PH, 0.22, 0.4]]) b.box(M.trim, 2 * PX + o, h, 2 * PZ + o, 0, y, 0);
  for (let i = 0; i < 38; i++) for (const s of [-1, 1]) b.box(M.trim, 0.2, 0.5, 0.1, -9.05 + i * 0.49, 1.42, s * PZ);
  // The hall with its stepped roof.
  const HX = 4.2;
  b.box(M.stone, 6.2, 3.0, 6.2, HX, PH + 1.5, 0).box(M.trim, 6.6, 0.3, 6.6, HX, PH + 3.05, 0);
  for (const s of [-1, 1]) { b.box(M.trim, 1.6, 2.3, 0.2, HX, PH + 1.15, s * 3.12); for (const x of [-2.4, -1.5, 1.5, 2.4]) b.box(M.trim, 0.3, 2.9, 0.24, HX + x, PH + 1.45, s * 3.1); }
  b.box(M.trim, 0.2, 2.4, 1.8, HX + 3.12, PH + 1.2, 0);
  let y = PH + 3.2;
  [[6.8, 6.4, 6.0, 5.6, 5.2], [4.6, 4.2, 3.8, 3.4], [2.8, 2.4, 2.1]].forEach((t) => { for (const w of t) { b.box(M.stone, w, 0.2, w, HX, y + 0.1, 0).box(M.trim, w - 0.3, 0.12, w - 0.3, HX, y + 0.26, 0); y += 0.32; } const w = t.at(-1) - 0.6; b.box(M.trim, w, 0.45, w, HX, y + 0.22, 0); y += 0.45; });
  b.cyl(M.trim, 0.9, 0.9, 0.36, HX, y + 0.18, 0, { seg: 24 }).geo(M.trim, new THREE.SphereGeometry(0.95, 20, 8, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.5, 1), { p: [HX, y + 0.36, 0] }).ball(M.gold, 0.32, HX, y + 1.05, 0);
  // The tall curved tower behind it.
  const TX = -4.6;
  b.box(M.stone, 6.4, 3.6, 6.4, TX, PH + 1.8, 0);
  const wAt = (u) => 3.18 * (1 - 0.62 * u ** 2.4), TH = 8.2, n = 20;
  for (let i = 0; i < n; i++) { const u = i / n, w = wAt(u) * 2; b.box(i % 5 === 4 ? M.trim : M.stone, w, TH / n + 0.02, w, TX, PH + 3.6 + (i + 0.5) * (TH / n), 0); for (const [a, k] of [[0, 0.32], [0.62, 0.17], [-0.62, 0.17]]) for (const s of [-1, 1]) b.box(M.trim, w * k, TH / n - 0.05, 0.2, TX + (a * w) / 2, PH + 3.6 + (i + 0.5) * (TH / n), (s * w) / 2).box(M.trim, 0.2, TH / n - 0.05, w * k, TX + (s * w) / 2, PH + 3.6 + (i + 0.5) * (TH / n), (a * w) / 2); }
  const ty = PH + 3.6 + TH;
  b.cyl(M.trim, 0.9, 0.9, 0.3, TX, ty + 0.1, 0, { seg: 20 }).geo(M.trim, new THREE.SphereGeometry(1.45, 28, 10).scale(1, 0.32, 1), { p: [TX, ty + 0.55, 0] }).geo(M.gold, lat([[0, 0], [0.2, 0], [0.42, 0.25], [0.34, 0.5], [0.12, 0.62], [0.18, 0.72], [0.05, 1.2], [0, 1.25]], 18), { p: [TX, ty + 0.95, 0] });
  for (let i = 0; i < 6; i++) b.box(M.trim, 0.45, PH * (1 - i / 6), 2.6, PX + 0.22 + i * 0.45, (PH * (1 - i / 6)) / 2, 0);
  for (const z of [-1.9, 1.9]) b.rod(M.trim, [PX, 1.25, z], [PX + 5.6, 1.5, z], 0.09);
  b.into(g);
  const wheels = [], sw = smallWheel();
  for (let i = 0; i < 24; i++) { const s = i % 2 ? -1 : 1, w = group(g, -8.25 + ((i / 2) | 0) * 1.5, 0.86, s * (PZ + 0.12)); if (s < 0) w.scale.z = -1; sw.into(w); wheels.push(w); }
  const horses = [];
  for (let i = 0; i < 7; i++) { const h = group(g, PX + 5.1 + (i % 2) * 1.0, 0.12, (i - 3) * 1.2); h.scale.setScalar(1.75); horses.push({ h, legs: horse(h).legs }); }
  return { group: g, wheels, horses };
}
/** One of the temple's stone horses, on a carved base. */
export function stoneHorse() {
  const g = group(), M = mats(), b = new Batch();
  b.box(M.wall, 1.8, 0.08, 0.8, 0.05, 0.04, 0, { bevel: 0.02 }).box(M.stone, 1.66, 0.12, 0.66, 0.05, 0.14, 0, { bevel: 0.01 }).box(M.wall, 1.8, 0.06, 0.8, 0.05, 0.23, 0, { bevel: 0.02 });
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) b.geo(M.trim, new THREE.CylinderGeometry(0.045, 0.045, 0.03, 16), { p: [-0.67 + i * 0.18, 0.14, s * 0.335], r: [Math.PI / 2, 0, 0] });
  b.into(g);
  const h = group(g, 0, 0.255, 0), o = horse(h, true);
  return { group: g, horse: h, legs: o.legs };
}
