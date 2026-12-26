/** Things round a village pond: house, clay pot, lever pole, washing stone, bathing things, ox yoke, the ooruni: from Short 41. Metres. */
import { THREE, clamp01, ease, lerp, hash } from "/core.js";
import { pbr, metal, METAL, rbox, worldUV, rope } from "/kit/real.js";
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.8, metalness: 0, ...o });
function mesh(g, m, shadow = true) {
  const o = new THREE.Mesh(g, m);
  o.castShadow = o.receiveShadow = shadow;
  return o;
}
const GEO = new Map();
const cached = (key, make) => {
  if (!GEO.has(key)) GEO.set(key, make());
  return GEO.get(key);
};
/** Concatenate geometries (position, normal, uv; indexed or not) into one indexed geometry. */
const lat = (pts, seg = 32) => new THREE.LatheGeometry(new THREE.SplineCurve(pts.map(([r, y]) => new THREE.Vector2(r, y))).getPoints(pts.length * 4).map((p) => p.setX(Math.max(0.001, p.x))), seg);
/** A cloth folded n times: one long strip that goes to and fro (w wide, h high, d deep), centred. */
function folded(w, h, d, n, mat, x, y, z) {
  const t = h / n, a = [], b = [], e = t * 0.47, X = w / 2 - t / 2;
  for (let i = 0; i < n; i++) {
    const s = i % 2 ? -1 : 1, yc = (i + 0.5) * t - h / 2;
    for (const u of [-1, -0.5, 0, 0.5, 1]) { a.push([u * s * X, yc - e * s * 1]); b.push([u * s * X, yc + e * s * 1]); }
    if (i < n - 1) for (let k = 1; k < 8; k++) {
      const q = -Math.PI / 2 + (k / 8) * Math.PI, c = Math.cos(q), v = Math.sin(q), yy = yc + t / 2;
      const out = [s * X + s * c * (t / 2 + e), yy + v * (t / 2 + e)], inn = [s * X + s * c * (t / 2 - e), yy + v * (t / 2 - e)];
      (s > 0 ? a : b).push(out);
      (s > 0 ? b : a).push(inn);
    }
  }
  const g = new THREE.ExtrudeGeometry(new THREE.Shape([...a, ...b.reverse()].map(([p, q]) => new THREE.Vector2(p, q))), { depth: d, bevelEnabled: false }).translate(0, 0, -d / 2);
  const o = mesh(worldUV(g), mat);
  o.position.set(x, y, z);
  return o;
}
const CLEAR = new THREE.Color(0x1d5a60);
let MAT = null;
function mats() {
  if (MAT) return MAT;
  MAT = {
    straw: pbr("hessian_230", { repeat: [14, 1], color: 0xd8b878, normalScale: 1.4 }),
    water: new THREE.MeshPhysicalMaterial({ color: CLEAR, roughness: 0.1, clearcoat: 0.6, transparent: true, opacity: 0.86 }),
    earth: pbr("brown_mud_dry", { tile: 1.8, color: 0xc49a78 }),
    wood: pbr("raw_wooden_floor_01", { tile: 0.7, color: 0x7a5236 }),
    dark: std(0x1c130d, { roughness: 0.95 }),
    step: pbr("rock_01", { tile: 1.3, color: 0xd6cab6 }),
    step2: pbr("rock_01", { tile: 1.3, color: 0xc4b6a2 }),
    coping: pbr("rock_01", { tile: 1.0, color: 0xcabda8 }),
    floor: pbr("brown_mud_dry", { tile: 1.6, color: 0x6a5644 }),
    post: pbr("bark_brown_02", { repeat: [1, 2], color: 0x9a8472 }),
    pole: pbr("bark_brown_02", { repeat: [5, 1], color: 0x9a8472 }),
    rail: pbr("bark_brown_02", { repeat: [6, 1], color: 0xa88e78 }),
    rope: pbr("hessian_230", { repeat: [1, 30], color: 0xc9a978 }),
    pot: pbr("clay_plaster", { repeat: [3, 1], color: 0xb4623a }),
    brass: metal(METAL.brass, { roughness: 0.3 }),
    towel: pbr("hessian_230", { tile: 0.25, color: 0xf2ece0 }),
    cloth: [pbr("hessian_230", { tile: 0.25, color: 0xc8324a }), pbr("hessian_230", { tile: 0.25, color: 0x2a62b8 }), pbr("hessian_230", { tile: 0.25, color: 0xe0a82a }), pbr("hessian_230", { tile: 0.25, color: 0x2f8a5a })],
    stone: pbr("rock_boulder_dry", { tile: 0.9, color: 0xa8a29a }),
    yoke: pbr("bark_brown_02", { repeat: [5, 1], color: 0xb89270 }),
    wall: pbr("clay_plaster", { tile: 1.4, color: 0xe2d2b6 }),
    wall2: pbr("clay_plaster", { tile: 1.4, color: 0xd8b48e }),
    thatch: pbr("reed_roof_04", { tile: 1.6, color: 0xc4ae84 }),
  };
  return MAT;
}

const LH = 0.26, NL = 6, D = 0.36; // step height, levels, step width
const FLOOR = -NL * LH;
const OOR = { x: 0.4, z: 4.2, R: 3.2 }; // the new drinking pond → the ooruni
const FH = OOR.R + 0.6; // fence half-size round the ooruni
/** A square stepped tank at P (granite steps, mud floor, a coping) and its water (a separate sheet). */
function pond(scene, P, murk = 0) {
  const M = mats();
  const g = new THREE.Group();
  const R = P.R;
  for (let i = 0; i < NL; i++) {
    const r = R - (i + 1) * D, w = R - r, yc = -(i + 0.5) * LH, m = i % 2 ? M.step2 : M.step;
    const o = { bevel: 0.035, uvShift: [i * 0.37, i * 0.53] };
    g.add(rbox(2 * R, LH, w, m, 0, yc, -(R + r) / 2, null, o));
    g.add(rbox(2 * R, LH, w, m, 0, yc, (R + r) / 2, null, o));
    g.add(rbox(w, LH, 2 * r, m, -(R + r) / 2, yc, 0, null, o));
    g.add(rbox(w, LH, 2 * r, m, (R + r) / 2, yc, 0, null, o));
  }
  g.add(rbox(2 * R, 0.2, 2 * R, M.floor, 0, FLOOR - 0.1, 0));
  const cw = 0.35;
  g.add(rbox(2 * R + 2 * cw, 0.1, cw, M.coping, 0, 0.03, -R - cw / 2, null, { bevel: 0.03 }));
  g.add(rbox(2 * R + 2 * cw, 0.1, cw, M.coping, 0, 0.03, R + cw / 2, null, { bevel: 0.03 }));
  g.add(rbox(cw, 0.1, 2 * R, M.coping, -R - cw / 2, 0.03, 0, null, { bevel: 0.03 }));
  g.add(rbox(cw, 0.1, 2 * R, M.coping, R + cw / 2, 0.03, 0, null, { bevel: 0.03 }));
  g.position.set(P.x, 0, P.z);
  scene.add(g);
  return g;
}
// ───────────── objects ─────────────
const POT_H = 0.36;
/** A round clay pot (kudam), base at y 0, and the water in its mouth. */
function potMesh(scene, waterColor) {
  const M = mats();
  const g = new THREE.Group();
  g.add(mesh(cached("pot", () => lat([[0.001, 0], [0.08, 0.008], [0.16, 0.07], [0.19, 0.16], [0.165, 0.25], [0.1, 0.305], [0.088, 0.33], [0.108, 0.36], [0.094, 0.36], [0.078, 0.335], [0.078, 0.29], [0.001, 0.29]], 48)), M.pot));
  const wm = new THREE.MeshPhysicalMaterial({ color: waterColor, roughness: 0.08, clearcoat: 1 });
  const w = mesh(cached("potw", () => new THREE.CircleGeometry(0.08, 24).rotateX(-Math.PI / 2)), wm, false);
  w.position.y = 0.33;
  g.add(w);
  scene.add(g);
  return { group: g, waterMat: wm };
}
/** A washing stone on the bank (slab tilted towards the water) with a heap of clothes. ry: +z of it → the water. */
function washStone(scene, x, z, ry) {
  const M = mats();
  const g = new THREE.Group();
  g.add(rbox(0.8, 0.32, 0.5, M.stone, 0, 0.16, -0.05, null, { bevel: 0.06 }));
  const slab = rbox(1.1, 0.14, 0.66, M.stone, 0, 0.36, 0.02, null, { bevel: 0.05, uvShift: [0.3, 0.2] });
  slab.rotation.x = 0.28;
  g.add(slab);
  const clothes = [];
  for (let i = 0; i < 4; i++) {
    const cl = folded(0.5 - i * 0.05, 0.05, 0.36, 4, M.cloth[i], (i - 1.5) * 0.06, 0.465 + i * 0.053, -0.04 + (i % 2) * 0.03);
    cl.rotation.set(0.28, i * 0.16 - 0.2, 0);
    g.add(cl);
    clothes.push(cl);
  }
  g.position.set(x, 0, z);
  g.rotation.y = ry;
  scene.add(g);
  return g;
}
/** A folded towel and a small brass pot (chombu) on a step: the bathing place. */
function bathKit(scene, x, y, z) {
  const M = mats();
  const g = new THREE.Group();
  g.add(folded(0.5, 0.075, 0.3, 4, M.towel, 0, 0.0385, 0));
  g.add(folded(0.45, 0.05, 0.27, 4, M.cloth[1], 0.01, 0.102, 0.01));
  const ch = mesh(cached("chombu", () => lat([[0.001, 0], [0.06, 0.005], [0.085, 0.06], [0.07, 0.12], [0.045, 0.15], [0.06, 0.18], [0.052, 0.18], [0.04, 0.16], [0.001, 0.16]], 40)), M.brass);
  ch.position.set(0.42, 0, 0.02);
  g.add(ch);
  g.position.set(x, y, z);
  scene.add(g);
  return g;
}
/** A wooden yoke lying on the ground (a beam with two pairs of neck pegs). */
function yoke(scene, x, z, ry) {
  const M = mats();
  const g = new THREE.Group();
  const beam = mesh(cached("yoke", () => new THREE.CylinderGeometry(0.06, 0.06, 1.8, 10).rotateZ(Math.PI / 2)), M.yoke);
  beam.position.y = 0.06;
  g.add(beam);
  for (const px of [-0.62, -0.3, 0.3, 0.62]) {
    const p = mesh(cached("peg", () => new THREE.CylinderGeometry(0.025, 0.025, 0.4, 6).rotateX(Math.PI / 2)), M.yoke);
    p.position.set(px, 0.05, 0.16);
    g.add(p);
  }
  g.position.set(x, 0, z);
  g.rotation.y = ry;
  scene.add(g);
  return g;
}
/** Wooden post-and-rail fence round the ooruni (continuous, cattle can't get in). grow(u 0–1). */
function fence(scene) {
  const M = mats();
  const posts = [], rails = [];
  const HP = 1.0;
  const pg = cached("fpost", () => new THREE.CylinderGeometry(0.05, 0.06, HP, 8).translate(0, HP / 2, 0));
  const rg = cached("frail", () => new THREE.CylinderGeometry(0.03, 0.03, 1, 6).rotateZ(Math.PI / 2));
  const sides = [
    [[FH, FH], [-FH, FH]],
    [[-FH, FH], [-FH, -FH]],
    [[-FH, -FH], [FH, -FH]],
    [[FH, -FH], [FH, FH]],
  ];
  sides.forEach(([a, b], si) => {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const n = Math.round(len / 0.95);
    for (let i = 0; i < n; i++) {
      const f = i / n;
      const p = mesh(pg, M.post);
      p.position.set(OOR.x + lerp(a[0], b[0], f), 0, OOR.z + lerp(a[1], b[1], f));
      p.rotation.set((hash(posts.length, 4) - 0.5) * 0.06, hash(posts.length, 5) * 3, (hash(posts.length, 6) - 0.5) * 0.06);
      scene.add(p);
      posts.push({ m: p, o: (si + f) / 4 });
    }
    for (const y of [0.42, 0.82]) {
      const r = mesh(rg, M.rail);
      r.scale.x = len;
      r.position.set(OOR.x + (a[0] + b[0]) / 2, y, OOR.z + (a[1] + b[1]) / 2);
      r.rotation.y = -Math.atan2(b[1] - a[1], b[0] - a[0]);
      scene.add(r);
      rails.push({ m: r, o: si / 4, len });
    }
  });
  const grow = (u) => {
    for (const p of posts) {
      const e = ease(clamp01((u * 1.25 - p.o * 0.8) / 0.3));
      p.m.visible = e > 0.002;
      p.m.scale.set(1, Math.max(0.001, e), 1);
    }
    for (const r of rails) {
      const e = ease(clamp01((u * 1.25 - r.o * 0.8 - 0.25) / 0.3));
      r.m.visible = e > 0.002;
      r.m.scale.x = Math.max(0.001, e) * r.len;
    }
  };
  grow(1);
  return grow;
}

export function villageHouse() {
  const M = mats(), g = new THREE.Group(), w = 4.2, d = 3.2, h = 2.3, T = 0.24, DX = w * 0.18, DW = 0.8, DH = 1.6;
  rbox(w + 0.5, 0.12, d + 0.9, M.wall2, 0, 0.06, 0.15, g, { bevel: 0.04 }); // the raised sitting edge
  const y0 = 0.12, wall = (ww, hh, dd, x, y, z) => rbox(ww, hh, dd, M.wall, x, y0 + y, z, g, { bevel: 0.03, uvShift: [x * 0.3, z * 0.3] });
  wall(w, h, T, 0, h / 2, -d / 2 + T / 2);
  for (const s of [-1, 1]) wall(T, h, d - 2 * T + 0.06, s * (w / 2 - T / 2), h / 2, 0);
  const l = DX - DW / 2 + w / 2, r = w / 2 - DX - DW / 2;
  wall(l, h, T, -w / 2 + l / 2, h / 2, d / 2 - T / 2);
  wall(r, h, T, w / 2 - r / 2, h / 2, d / 2 - T / 2);
  wall(DW + 0.06, h - DH, T, DX, DH + (h - DH) / 2, d / 2 - T / 2);
  for (const s of [-1, 1]) rbox(0.09, DH, T + 0.06, M.wood, DX + s * (DW / 2 - 0.03), y0 + DH / 2, d / 2 - T / 2, g, { bevel: 0.01 });
  rbox(DW + 0.2, 0.1, T + 0.06, M.wood, DX, y0 + DH + 0.03, d / 2 - T / 2, g, { bevel: 0.01 });
  // A small barred window.
  rbox(0.62, 0.62, 0.05, M.dark, -1.05, y0 + 1.35, d / 2 + 0.005, g, { bevel: 0.01 });
  for (const x of [-0.3, 0.3]) rbox(0.07, 0.7, 0.09, M.wood, -1.05 + x, y0 + 1.35, d / 2 + 0.01, g, { bevel: 0.01 });
  for (const y of [-0.32, 0.32]) rbox(0.68, 0.07, 0.09, M.wood, -1.05, y0 + 1.35 + y, d / 2 + 0.01, g, { bevel: 0.01 });
  for (const x of [-0.13, 0, 0.13]) rbox(0.03, 0.6, 0.03, M.wood, -1.05 + x, y0 + 1.35, d / 2 + 0.03, g, { bevel: 0.005 });
  const door = new THREE.Group();
  door.position.set(DX - DW / 2 + 0.03, y0, d / 2 - 0.05);
  door.add(rbox(DW - 0.1, DH - 0.03, 0.05, M.wood, DW / 2 - 0.03, DH / 2, 0, null, { bevel: 0.01 }));
  for (const y of [0.35, 1.2]) door.add(rbox(DW - 0.16, 0.09, 0.03, M.wood, DW / 2 - 0.03, y, 0.035, null, { bevel: 0.008, uvShift: [0.3, 0.4] }));
  g.add(door);
  const s = new THREE.Shape([new THREE.Vector2(-w / 2 - 0.4, 0), new THREE.Vector2(w / 2 + 0.4, 0), new THREE.Vector2(0, 1.6)]);
  const roof = new THREE.Group();
  roof.position.y = y0 + h - 0.05;
  // The gable ends are mud, the two slopes are thick grass.
  const gable = new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(-w / 2, 0), new THREE.Vector2(w / 2, 0), new THREE.Vector2(0, 1.38)]), { depth: d - 0.02, bevelEnabled: false }).translate(0, 0.02, -d / 2 + 0.01);
  roof.add(mesh(worldUV(gable), M.wall));
  const L = Math.hypot(w / 2 + 0.45, 1.6), a = Math.atan2(1.6, w / 2 + 0.45);
  for (const sd of [-1, 1]) {
    const slope = rbox(L + 0.12, 0.24, d + 0.8, M.thatch, sd * (w / 4 + 0.2), 0.78, 0, roof, { bevel: 0.08, uvShift: [sd * 0.4, 0] });
    slope.rotation.z = -sd * a;
  }
  const ridge = mesh(new THREE.CylinderGeometry(0.17, 0.17, d + 0.86, 14).rotateX(Math.PI / 2), M.thatch);
  worldUV(ridge.geometry);
  ridge.position.y = 1.62;
  roof.add(ridge);
  g.add(roof);
  return { group: g, door, roof };
}

/** The lever pole over a small stone-ringed well. pose(a): pole angle, negative = pot in the water. */
export function leverWell() {
  const M = mats(), g = new THREE.Group(), X = -1.25, L = 0.78;
  const post = mesh(new THREE.CylinderGeometry(0.06, 0.085, 1.78, 10).translate(0, 0.89, 0), M.post);
  const fork = mesh(new THREE.TorusGeometry(0.07, 0.022, 6, 12, Math.PI).rotateZ(Math.PI).rotateY(Math.PI / 2), M.post);
  post.position.x = X;
  fork.position.set(X, 1.81, 0);
  const pole = new THREE.Group();
  pole.position.set(X, 1.74, 0);
  pole.add(mesh(new THREE.CylinderGeometry(0.032, 0.05, 3.1, 8).rotateZ(Math.PI / 2).translate(0.55, 0, 0), M.pole));
  pole.add(rbox(0.3, 0.24, 0.26, M.stone, -0.85, -0.15, 0));
  const hang = new THREE.Group(), line = mesh(new THREE.CylinderGeometry(0.012, 0.012, L + 0.02, 6), M.rope);
  line.position.y = -L / 2;
  const pot = potMesh(hang, CLEAR);
  pot.group.position.y = -L - POT_H;
  hang.add(line);
  const well = mesh(worldUV(new THREE.LatheGeometry([[0.44, 0], [0.62, 0], [0.62, 0.3], [0.6, 0.34], [0.46, 0.34], [0.44, 0.3], [0.44, 0]].map(([r, y]) => new THREE.Vector2(r, y)), 36)), M.stone);
  const water = mesh(new THREE.CircleGeometry(0.45, 36).rotateX(-Math.PI / 2), M.water);
  water.position.y = 0.22;
  const at = X + 2.1 * Math.cos(0.22);
  well.position.x = water.position.x = at;
  g.add(post, fork, pole, hang, well, water);
  const pose = (a) => {
    pole.rotation.z = a;
    hang.position.set(X + 2.1 * Math.cos(a), 1.74 + 2.1 * Math.sin(a), 0);
  };
  pose(0.2);
  return { group: g, pole, hang, pose };
}

export function washingStone() {
  const g = new THREE.Group(), M = mats(), std2 = (c, o) => std(c, { roughness: 0.6, ...o }), add = (geo, m, x, y, z, to = g) => { const o = mesh(geo, m); o.position.set(x, y, z); to.add(o); return o; };
  // The bank with a stone step, and the water in front.
  const suds = std2(0xffffff, { roughness: 0.35 }), H = 0.14;
  rbox(2.3, H, 1.15, M.earth, 0, H / 2, -0.25, g, { bevel: 0.03 });
  rbox(2.3, 0.03, 1.15, std2(0x7fae4c, { roughness: 1 }), 0, H + 0.005, -0.25, g, { bevel: 0.012 });
  rbox(2.3, 0.09, 0.28, M.step, 0, 0.045, 0.45, g, { bevel: 0.02 });
  add(new THREE.BoxGeometry(2.3, 0.05, 0.42), std2(0x3f9fc4, { roughness: 0.08 }), 0, 0.025, 0.8);
  for (let i = 0; i < 12; i++) add(new THREE.SphereGeometry(0.022 + 0.022 * hash(i, 3), 10, 7).scale(1, 0.45, 1), suds, -0.45 + hash(i, 1) * 0.8, 0.052, 0.66 + hash(i, 2) * 0.24);
  const st = washStone(g, 0, -0.12, 0);
  st.position.y = H;
  const clothes = st.children.slice(2);
  // A wet cloth hangs over the low edge of the slab.
  const pts = [];
  for (let i = 0; i <= 14; i++) { const u = i / 14; pts.push(u < 0.55 ? [0.02 + u * 0.62, 0.448 - u * 0.62 * 0.29] : [0.361 + Math.sin(Math.min(1, (u - 0.55) / 0.12) * Math.PI / 2) * 0.03, 0.349 - (u - 0.55) * 0.55]); }
  const wet = new THREE.PlaneGeometry(0.3, 1, 18, 14), p = wet.attributes.position;
  for (let i = 0; i < p.count; i++) { const [z, y] = pts[Math.floor(i / 19)], f = Math.sin(p.getX(i) * 62) * 0.009; p.setXYZ(i, p.getX(i) + 0.37, y + 0.012 + Math.abs(f), z + f); }
  wet.computeVertexNormals();
  st.add(mesh(worldUV(wet), pbr("hessian_230", { tile: 0.25, color: 0xf0f0e8, side: THREE.DoubleSide })));
  const soap = rbox(0.11, 0.045, 0.07, std2(0xf28ab2, { roughness: 0.35 }), -0.4, 0.42, 0.16, st, { bevel: 0.015 });
  soap.rotation.set(0.28, 0.3, 0);
  for (let i = 0; i < 9; i++) add(new THREE.SphereGeometry(0.012 + 0.014 * hash(i, 5), 9, 7), suds, -0.36 + hash(i, 6) * 0.14, 0.405, 0.18 + hash(i, 7) * 0.09, st);
  // A steel bucket of soapy water and the wooden beater.
  const steel = metal(0xb9c2ca, { roughness: 0.3 }), bk = new THREE.Group();
  bk.position.set(0.85, H + 0.02, 0.02);
  g.add(bk);
  add(new THREE.LatheGeometry([[0, 0], [0.12, 0], [0.125, 0.01], [0.165, 0.27], [0.175, 0.275], [0.172, 0.285], [0.155, 0.275], [0.115, 0.02], [0, 0.02]].map(([r, y]) => new THREE.Vector2(r, y)), 32), steel, 0, 0, 0, bk);
  add(new THREE.CylinderGeometry(0.148, 0.148, 0.01, 28), std2(0x9fd4ea, { roughness: 0.1 }), 0, 0.225, 0, bk);
  for (let i = 0; i < 16; i++) { const a = i * 2.4, r = 0.125 * Math.sqrt(hash(i, 8)); add(new THREE.SphereGeometry(0.02 + 0.025 * hash(i, 9), 10, 8), suds, Math.cos(a) * r, 0.235, Math.sin(a) * r, bk); }
  const bail = add(new THREE.TorusGeometry(0.17, 0.006, 6, 24, Math.PI), steel, 0, 0.27, 0, bk);
  bail.rotation.x = 1.25;
  const bat = new THREE.Group();
  bat.position.set(-0.82, H + 0.045, 0.02);
  bat.rotation.y = 0.5;
  g.add(bat);
  rbox(0.11, 0.04, 0.34, M.yoke, 0, 0, 0, bat, { bevel: 0.015 });
  add(new THREE.CylinderGeometry(0.018, 0.022, 0.2, 10).rotateX(Math.PI / 2), M.yoke, 0, 0, 0.26, bat);
  return { group: g, clothes };
}
export function bathingThings() {
  const g = new THREE.Group(), kit = bathKit(g, -0.12, 0, 0), [towel, cloth, chombu] = kit.children;
  return { group: g, towel, cloth, chombu };
}
export function oxYoke() {
  const g = new THREE.Group(), y = yoke(g, 0, 0, 0);
  y.position.y = 0;
  // The pegs hang down, as on the necks of two bulls; a rope ring in the middle for the plough.
  const bar = new THREE.Group();
  y.position.set(0, -0.06, 0);
  bar.add(y);
  const ring = mesh(new THREE.TorusGeometry(0.075, 0.013, 8, 24).rotateY(Math.PI / 2), mats().rope);
  bar.add(ring);
  const hold = new THREE.Group();
  hold.add(bar);
  bar.rotation.x = Math.PI / 2;
  hold.position.y = 0.42;
  g.add(hold);
  // Two forked sticks hold it up.
  for (const s of [-1, 1]) {
    const st = mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.38, 8).translate(0, 0.19, 0), mats().post);
    st.position.x = s * 0.8;
    g.add(st, rbox(0.12, 0.05, 0.4, mats().yoke, s * 0.8, 0.025, 0, null, { bevel: 0.012 }));
  }
  return { group: g, yoke: hold };
}

/** The ooruni cut out of the ground as a square block: steps, clear water, a fence on all sides. */
export function ooruni() {
  const M = mats(), g = new THREE.Group(), all = new THREE.Group(), deep = -FLOOR + 0.2, E = FH + 0.35, r = OOR.R + 0.02;
  g.add(all);
  all.position.y = deep;
  const p = pond(all, OOR);
  p.position.set(0, 0, 0);
  for (const s of [-1, 1]) {
    rbox(2 * E, deep, E - r, M.earth, 0, -deep / 2, (s * (E + r)) / 2, all, { bevel: 0.04 });
    rbox(E - r, deep, 2 * r, M.earth, (s * (E + r)) / 2, -deep / 2, 0, all, { bevel: 0.04 });
  }
  const water = mesh(new THREE.PlaneGeometry(2 * OOR.R - 0.02, 2 * OOR.R - 0.02).rotateX(-Math.PI / 2), M.water, false);
  water.position.y = -0.4;
  all.add(water);
  const f = new THREE.Group();
  f.position.set(-OOR.x, 0, -OOR.z);
  fence(f)(1);
  const rails = new THREE.Group();
  rails.add(f);
  all.add(rails);
  return { group: g, water, fence: rails };
}
