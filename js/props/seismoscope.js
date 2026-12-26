/** Zhang Heng's dragon earthquake detector, its dragon and toad, and a Han hall: from Short 30. */
import { THREE, V3, hash } from "/core.js";
import { std, mesh, group, lat, FRONT, BACK, capGeo, Batch } from "./b-kit.js";
import { pbr, metal } from "/kit/real.js";

let MAT = null;
const mats = () => (MAT ??= {
  bronze: metal(0xc08a45, { roughness: 0.36, metalness: 0.85 }),
  gold: metal(0xf0c050, { roughness: 0.25, metalness: 0.9 }),
  toad: metal(0x9c7434, { roughness: 0.42, metalness: 0.8 }),
  cut: std(0x7a4c1c, { roughness: 0.7 }),
  inside: std(0x5c3a18, { roughness: 0.8, side: THREE.BackSide }),
  mouth: std(0x2a1608, { roughness: 0.9 }),
  eye: std(0xffffff, { roughness: 0.3 }),
  pupil: std(0x111111, { roughness: 0.3 }),
  plinth: pbr("rock_01", { tile: 1.4, color: 0xd8c4a4 }),
  red: std(0xb82c24, { roughness: 0.45 }),
  roof: std(0x3a4c66, { roughness: 0.55 }),
  roofEdge: std(0x26344a, { roughness: 0.6 }),
  wall: std(0xf3e6cc, { roughness: 0.85 }),
  door: std(0x7a2a1c, { roughness: 0.65 }),
  lantern: std(0xe8382c, { roughness: 0.5, emissive: 0x8a1408, emissiveIntensity: 0.6 }),
});
const JAR = [[0, 0], [0.62, 0.02], [0.9, 0.25], [1.02, 0.7], [1.0, 1.15], [0.88, 1.55], [0.68, 1.82], [0.6, 1.95]];
/** The jar's wall, closed: outside up, inside down. */
function jarWall() {
  const c = new THREE.CatmullRomCurve3(JAR.map(([r, y]) => new V3(r, y, 0)), false, "centripetal").getPoints(30).map((p) => [Math.max(0.0005, p.x), p.y]);
  return [...c, ...c.slice().reverse().map(([r, y]) => [Math.max(0.0005, r - 0.06), Math.max(0.06, y)])];
}
/** A dragon on the jar, head down (local +x = outward) with a ball in its mouth. */
function dragon(parent) {
  const M = mats(), g = group(parent), b = new Batch();
  const curve = new THREE.CatmullRomCurve3([new V3(0.42, 1.99, 0), new V3(0.68, 1.92, 0.07), new V3(0.9, 1.74, -0.06), new V3(1.03, 1.52, 0.05), new V3(1.08, 1.36, 0)]);
  b.geo(M.bronze, new THREE.TubeGeometry(curve, 18, 0.065, 9));
  b.geo(M.bronze, new THREE.ConeGeometry(0.063, 0.3, 9).rotateZ(1.35), { p: [0.29, 2.0, -0.02] });
  for (let i = 0; i < 8; i++) { const p = curve.getPoint(i / 8.4); b.geo(M.gold, new THREE.ConeGeometry(0.03, 0.1, 5), { p: [p.x + 0.03, p.y + 0.07, p.z], r: [0, 0, -0.5] }); }
  for (const s of [-1, 1]) b.rod(M.bronze, [0.9, 1.72, s * 0.04], [0.98, 1.56, s * 0.17], 0.03, 0.022, 7).ball(M.gold, 0.032, 0.99, 1.54, s * 0.175, { seg: 7 });
  b.into(g);
  const head = group(g, 1.1, 1.34, 0), h = new Batch();
  head.rotation.z = -0.55;
  head.scale.setScalar(1.4);
  h.ball(M.bronze, 0.11, 0, 0.02, 0, { seg: 16, s: [1.25, 1, 1] }).box(M.bronze, 0.27, 0.08, 0.15, 0.17, 0.035, 0, { bevel: 0.03 }).ball(M.gold, 0.045, 0.3, 0.07, 0, { seg: 8 });
  for (const s of [-1, 1]) {
    h.ball(M.eye, 0.034, 0.07, 0.1, s * 0.065, { seg: 9 }).ball(M.pupil, 0.018, 0.095, 0.105, s * 0.08, { seg: 7 });
    h.geo(M.gold, new THREE.ConeGeometry(0.026, 0.2, 7), { p: [-0.08, 0.135, s * 0.05], r: [0, 0, 1.0] });
    h.geo(M.gold, new THREE.ConeGeometry(0.018, 0.2, 6), { p: [0.24, 0.0, s * 0.1], r: [s * 1.1, 0, 0.6] });
  }
  h.into(head);
  const jaw = group(head, 0.04, -0.03, 0);
  new Batch().box(M.bronze, 0.25, 0.045, 0.13, 0.12, -0.02, 0, { bevel: 0.018 }).into(jaw);
  return { group: g, head, jaw };
}
/** A squatting toad below, its mouth open to the sky. */
function toad(b, ang = 0, D = 0) {
  const M = mats(), R = new THREE.Matrix4().makeRotationY(ang), put = (m, g, p, s = [1, 1, 1], r = 0) => b.geo(m, g.rotateX(r).scale(...s).translate(p[0] - D, p[1], p[2]).applyMatrix4(R));
  const ball = (r, n) => new THREE.SphereGeometry(r, n, Math.round(n * 0.7));
  put(M.toad, ball(0.2, 16), [1.54, 0.14, 0], [1.15, 0.72, 1.05]);
  put(M.toad, ball(0.16, 16), [1.38, 0.26, 0]);
  put(M.mouth, new THREE.CylinderGeometry(0.11, 0.09, 0.03, 16), [1.36, 0.392, 0]);
  put(M.toad, new THREE.TorusGeometry(0.115, 0.024, 7, 20), [1.36, 0.4, 0], [1, 1, 1], Math.PI / 2);
  for (const s of [-1, 1]) {
    put(M.toad, ball(0.045, 9), [1.45, 0.38, s * 0.1]);
    put(M.pupil, ball(0.024, 7), [1.45, 0.415, s * 0.115]);
    put(M.toad, new THREE.CylinderGeometry(0.03, 0.04, 0.2, 7), [1.33, 0.1, s * 0.13]);
    put(M.toad, ball(0.09, 9), [1.64, 0.06, s * 0.17], [1.4, 0.6, 0.8]);
    for (const q of [-0.4, 0, 0.4]) put(M.toad, ball(0.028, 6), [1.28 - Math.cos(q) * 0.03, 0.02, s * 0.13 + q * 0.09], [1.5, 0.6, 0.8]);
  }
  for (let i = 0; i < 9; i++) put(M.gold, ball(0.017, 6), [1.52 + hash(i, 1) * 0.2, 0.255 - hash(i, 1) * 0.06, (hash(i, 2) - 0.5) * 0.24]);
}
const ballMesh = (p, r = 0.1) => mesh(new THREE.SphereGeometry(r, 18, 12), mats().gold, p);
const MOUTH = new V3(1.36, 0.42, 0), REST = new V3(0.3, -0.03, 0).multiplyScalar(1.4).applyAxisAngle(new V3(0, 0, 1), -0.55).add(new V3(1.1, 1.34, 0));

const PL = 0.15;
/** The whole instrument. Dragon i points to angle i·45° from +x towards +z; number 2 (front) drops its ball. */
export function seismoscope() {
  const M = mats(), g = group(), base = new Batch(), wall = jarWall();
  base.cyl(M.plinth, 2.05, 1.95, PL, 0, PL / 2, 0, { seg: 48 }).into(g);
  const lid = [[0.0005, 0.44], [0.2, 0.42], [0.45, 0.31], [0.62, 0.13], [0.68, 0.0], [0.6, -0.02]].map(([r, y]) => [r, y + 1.86]);
  const halves = [BACK, FRONT].map(([a, len], front) => {
    const h = group(g, 0, PL, 0), b = new Batch();
    b.geo(M.bronze, lat(wall, 28, a, len)).geo(M.bronze, lat(lid, 28, a, len));
    for (const [y, r] of [[0.25, 0.92], [1.55, 0.9], [0.95, 1.035]]) b.geo(M.gold, new THREE.TorusGeometry(r, 0.03, 7, 28, Math.PI).rotateX(front ? Math.PI / 2 : -Math.PI / 2), { p: [0, y, 0] });
    b.geo(M.cut, front ? capGeo(wall).rotateY(Math.PI) : capGeo(wall));
    if (!front) b.ball(M.gold, 0.1, 0, 2.34, 0);
    b.into(h);
    return h;
  });
  const dragons = [], balls = [], toads = [new Batch(), new Batch()];
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4, f = i > 0 && i < 4 ? 1 : 0, d = dragon(halves[f]);
    d.group.rotation.y = -a;
    const s = group(halves[f]);
    s.rotation.y = -a;
    const o = ballMesh(s);
    o.position.copy(REST);
    balls.push(o);
    dragons.push(d);
    toad(toads[f], -a);
  }
  toads.forEach((t, f) => t.into(halves[f]));
  // Inside: the heavy pendulum and the eight arms it can push.
  const pend = group(g, 0, PL + 1.9, 0);
  new Batch().cyl(M.gold, 0.03, 0.03, 1.0, 0, -0.5, 0, { seg: 10 }).cyl(M.gold, 0.22, 0.2, 0.45, 0, -1.15, 0, { seg: 28 }).ball(M.gold, 0.06, 0, 0, 0, { seg: 10 }).into(pend);
  const rods = new Batch();
  for (let i = 4; i <= 8; i++) { const a = (i * Math.PI) / 4, c = Math.cos(a), s = Math.sin(a); rods.box(M.toad, 0.6, 0.05, 0.05, c * 0.56, PL + 0.78, s * 0.56, { r: [0, -a, 0] }); rods.box(M.toad, 0.05, 0.36, 0.05, c * 0.88, PL + 0.95, s * 0.88, { r: [0, -a, 0] }); }
  rods.into(g);
  return { group: g, front: halves[1], jaw: dragons[2].jaw, ball: balls[2], pend, rest: REST, mouth: MOUTH };
}

/** One dragon and its toad, with a slice of the jar as the stand. */
export function dragonAndToad() {
  const M = mats(), g = group(), t = group(g, 0, 0, -1.0), b = new Batch(), w = 0.55, wall = jarWall();
  t.rotation.y = -Math.PI / 2;
  b.geo(M.bronze, lat(wall, 14, Math.PI / 2 - w / 2, w).translate(0, 0.1, 0));
  for (const s of [-1, 1]) { const c = new THREE.ShapeGeometry(new THREE.Shape(wall.map(([r, y]) => new THREE.Vector2(r, y)))).rotateY((s * w) / 2); b.geo(M.cut, s > 0 ? c.toNonIndexed().rotateX(0) : flipped(c)); }
  for (const [y, r] of [[0.25, 0.92], [0.95, 1.035], [1.55, 0.9]]) b.geo(M.gold, new THREE.TorusGeometry(r, 0.03, 7, 14, w).rotateX(Math.PI / 2).rotateY(w / 2).translate(0, y + 0.1, 0));
  b.box(M.plinth, 1.62, 0.1, 1.1, 1.13, 0.05, 0, { bevel: 0.03 });
  b.into(t);
  const up = group(t, 0, 0.1, 0), tb = new Batch(), d = dragon(up), tg = group(up);
  toad(tb);
  tb.into(tg);
  const ball = ballMesh(up);
  ball.position.copy(REST);
  return { group: g, head: d.head, jaw: d.jaw, ball, toad: tg, rest: REST, mouth: MOUTH };
}
function flipped(g0) {
  const g = g0.toNonIndexed(), p = g.attributes.position;
  for (let i = 0; i < p.count; i += 3) { const x = p.getX(i + 1), y = p.getY(i + 1), z = p.getZ(i + 1); p.setXYZ(i + 1, p.getX(i + 2), p.getY(i + 2), p.getZ(i + 2)); p.setXYZ(i + 2, x, y, z); }
  g.computeVertexNormals();
  return g;
}

/** The bronze toad alone, with its ball. */
export function bronzeToad() {
  const g = group(), t = group(g), b = new Batch();
  t.rotation.y = Math.PI / 2;
  toad(b, 0, 1.46);
  b.into(t);
  const ball = ballMesh(g, 0.095);
  ball.position.set(0, 0.45, 0.1);
  return { group: g, toad: t, ball };
}

/** A Han hall: stone base, red pillars, dark tiled roof with turned-up ends, two lanterns. */
export function hanHall() {
  const M = mats(), g = group(), b = new Batch();
  b.box(M.plinth, 14, 0.7, 6.4, 0, 0.35, 0, { bevel: 0.05 });
  for (let i = 0; i < 3; i++) b.box(M.plinth, 4, 0.7 - i * 0.23, 0.4, 0, (0.7 - i * 0.23) / 2, 3.4 + i * 0.4);
  b.box(M.wall, 12.4, 3.4, 0.3, 0, 2.4, -1.4);
  for (const s of [-1, 1]) b.box(M.wall, 0.3, 3.4, 1.3, s * 6.05, 2.4, -2.0).box(M.red, 0.25, 0.25, 3.4, s * 5, 3.95, 0.2);
  b.box(M.wall, 12.4, 3.4, 0.3, 0, 2.4, -2.7);
  for (const wx of [-4, 4]) { b.box(M.door, 1.9, 1.4, 0.1, wx, 2.5, -1.24); for (let i = 0; i < 6; i++) b.box(M.wall, 0.05, 1.2, 0.04, wx - 0.75 + i * 0.3, 2.5, -1.17); for (const y of [2.2, 2.8]) b.box(M.wall, 1.7, 0.05, 0.04, wx, y, -1.17); }
  b.box(M.mouth, 2.2, 2.6, 0.06, 0, 2.0, -1.26);
  for (let i = 0; i < 6; i++) b.cyl(M.red, 0.22, 0.2, 3.4, -5 + i * 2, 2.4, 1.8, { seg: 14 }).cyl(M.plinth, 0.34, 0.28, 0.16, -5 + i * 2, 0.78, 1.8, { seg: 14 }).box(M.red, 0.9, 0.18, 0.3, -5 + i * 2, 3.96, 1.8);
  b.box(M.red, 13.4, 0.3, 5.0, 0, 4.2, -0.3);
  b.into(g);
  const roof = group(g, 0, 4.35, -0.3), r = new Batch(), W = 15.8, n = 34;
  // Two curved slopes: the ends of the eaves turn up.
  for (const s of [-1, 1]) {
    const top = new THREE.PlaneGeometry(1, 1, 40, 8), p = top.attributes.position;
    for (let i = 0; i < p.count; i++) { const u = p.getX(i) * 2, v = 0.5 - p.getY(i); p.setXYZ(i, u * (W / 2) * (0.93 + 0.07 * v), 1.9 * (1 - v) ** 1.35 + 0.35 * Math.abs(u) ** 5 * v, s * v * 3.7); }
    const under = top.clone().translate(0, -0.16, 0);
    if (s > 0) r.geo(M.roof, computed(top)).geo(M.roofEdge, flipped(under)); else r.geo(M.roof, flipped(top)).geo(M.roofEdge, computed(under.toNonIndexed()));
    for (let i = 0; i <= n; i++) { // tile ridges
      const u = (i / n) * 2 - 1, pts = [];
      for (let j = 0; j <= 6; j++) { const v = j / 6; pts.push(new V3(u * (W / 2) * (0.93 + 0.07 * v), 1.93 * (1 - v) ** 1.35 + 0.35 * Math.abs(u) ** 5 * v + 0.02, s * v * 3.72)); }
      r.geo(M.roof, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 6, 0.075, 5));
    }
  }
  r.box(M.roofEdge, W * 0.93, 0.36, 0.34, 0, 2.0, 0, { bevel: 0.08 });
  for (const s of [-1, 1]) r.geo(M.roofEdge, new THREE.ConeGeometry(0.24, 0.9, 7), { p: [s * W * 0.46, 2.4, 0], r: [0, 0, s * 0.5] });
  // Closed gable ends.
  for (const s of [-1, 1]) { const f = new THREE.Shape([[-3.3, 0], [3.3, 0], [1.6, 0.6], [0.7, 1.25], [0, 1.85], [-0.7, 1.25], [-1.6, 0.6]].map((q) => new THREE.Vector2(...q))); r.geo(M.wall, new THREE.ExtrudeGeometry(f, { depth: 0.2, bevelEnabled: false }).rotateY(Math.PI / 2).translate(s * 6.6 - 0.1, 0, 0)); }
  r.into(roof);
  const lanterns = [-1, 1].map((s) => {
    const l = group(g, s * 3, 3.95, 2.5), q = new Batch();
    q.rod(M.roofEdge, [0, 0, 0], [0, -0.35, 0], 0.02).ball(M.lantern, 0.34, 0, -0.72, 0, { s: [1, 1.15, 1], seg: 18 }).cyl(M.gold, 0.16, 0.16, 0.08, 0, -0.35, 0, { seg: 14 }).cyl(M.gold, 0.16, 0.16, 0.08, 0, -1.1, 0, { seg: 14 }).cyl(M.gold, 0.02, 0.05, 0.4, 0, -1.33, 0, { seg: 8 });
    q.into(l);
    return l;
  });
  new Batch().box(M.red, 6.4, 0.12, 0.12, 0, 3.98, 2.5).into(g);
  const doors = [-1, 1].map((s) => { const q = group(g, s * 1.1, 0.7, -1.2); new Batch().box(M.door, 1.08, 2.6, 0.1, -s * 0.54, 1.3, 0).box(M.gold, 0.1, 0.1, 0.08, -s * 0.94, 1.3, 0.07).into(q); return q; });
  return { group: g, roof, lanterns, doors };
}
function computed(g) { g.computeVertexNormals(); return g; }