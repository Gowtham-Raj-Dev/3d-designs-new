/** The big temple of Thanjavur, its Nandi, a working elephant and a stone sled: from Short 47. Metres. */
import { THREE, V3, lerp } from "/core.js";
import { pbr, metal, METAL, rbox as softBox, worldUV, rope } from "/kit/real.js";
/** A block: soft edges only where they are big enough to see, or the file gets too heavy. */
function rbox(w, h, d, mat, x, y, z, parent = null, o = {}) {
  if ((o.bevel ?? 0) >= 0.14) return softBox(w, h, d, mat, x, y, z, parent, { seg: 1, ...o });
  const g = worldUV(new THREE.BoxGeometry(w, h, d)), uv = g.attributes.uv, [u, v] = o.uvShift ?? [0, 0];
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) + u, uv.getY(i) + v);
  const m = new THREE.Mesh(g, mat);
  m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = true;
  if (parent) parent.add(m);
  return m;
}
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.8, metalness: 0, ...o });
function mesh(geo, mat, parent, x = 0, y = 0, z = 0, shadow = true) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = shadow;
  if (parent) parent.add(m);
  return m;
}
/** A dark pill with white text (2D), centred at x, y. */
let MAT = null;
function mats() {
  if (MAT) return MAT;
  MAT = {
    harness: pbr("hessian_230", { repeat: [60, 1], color: 0xc9a978 }),
    eye: std(0x15100c, { roughness: 0.25 }),
    blocks: pbr("sandstone_blocks_05", { tile: 3.6, color: 0xb9ae9e }),
    smooth: pbr("rock_01", { tile: 2.6, color: 0xc4baab }),
    niche: pbr("rock_01", { tile: 2, color: 0x6a645b }),
    rough: pbr("rock_boulder_dry", { tile: 1.5, color: 0xb8b0a6 }),
    planks: pbr("raw_wooden_floor_01", { tile: 1.2 }),
    bark: pbr("bark_brown_02", { repeat: [2, 1] }),
    ele: pbr("clay_plaster", { repeat: [3, 2], color: 0xd2cecb, normalScale: 1 }),
    nandi: pbr("rock_01", { repeat: [3, 3], color: 0x5a544d, roughness: 0.5 }),
    gold: metal(METAL.gold, { roughness: 0.3 }),
    brass: metal(METAL.brass, { roughness: 0.35 }),
    ivory: std(0xe6dcc4, { roughness: 0.5 }),
    saffron: std(0xa8261c, { side: THREE.DoubleSide }),
    trim: std(0xe0a83a, { side: THREE.DoubleSide, roughness: 0.55 }),
    domeSide: pbr("rock_01", { tile: 2.6, color: 0xc4baab, side: THREE.DoubleSide }),
  };
  return MAT;
}

// ───────────── the temple ─────────────
const PL = 3.2, WALL = 13.5, TY = PL + WALL; // plinth top, wall top (tiers start)
const NT = 13, TH = 2.55;
const tierW = (i) => lerp(27.5, 10, i / (NT - 1));
const TOP = TY + NT * TH; // top of the 13th tier
const CAP_H = 1.2;
const NECK = 1.8;
const DOME_Y = TOP + CAP_H + NECK;

function latheGeo(points, seg, phiStart = 0, phiLen = Math.PI * 2) {
  const g = new THREE.LatheGeometry(points.map(([r, y]) => new THREE.Vector2(r, y)), seg, phiStart, phiLen);
  const n = g.toNonIndexed();
  n.computeVertexNormals();
  return worldUV(n);
}
const GEO = {};
function geos() {
  if (GEO.ok) return GEO;
  GEO.ok = true;
  GEO.neck = latheGeo([[0, 0], [3.4, 0], [3.4, 1.5], [3.75, NECK], [0, NECK]], 8);
  const DP = [[0, 0], [4.3, 0], [4.6, 0.45], [4.45, 1.5], [3.9, 2.7], [2.7, 3.7], [1.3, 4.25], [0, 4.4]];
  GEO.wedges = [];
  for (let j = 0; j < 8; j++) GEO.wedges.push(latheGeo(DP, 1, (j * Math.PI) / 4 + Math.PI / 8, Math.PI / 4));
  const kg = new THREE.LatheGeometry([[0.001, 0], [0.95, 0], [1.25, 0.5], [1.05, 1.25], [0.45, 1.65], [0.6, 2.05], [0.18, 3.0], [0.001, 3.2]].map(([r, y]) => new THREE.Vector2(r, y)), 32);
  GEO.kal = worldUV(kg);
  GEO.kuta = [];
  GEO.roofX = [];
  GEO.roofZ = [];
  for (let i = 0; i < NT; i++) {
    const s = lerp(1.5, 0.85, i / (NT - 1));
    GEO.kuta.push(latheGeo([[0, 0], [0.82 * s, 0], [0.86 * s, 0.14 * s], [0.6 * s, 0.5 * s], [0.14 * s, 0.78 * s], [0, 0.82 * s]], 8));
    const r = new THREE.CylinderGeometry(0.62 * s, 0.62 * s, 3.4 * s, 12, 1, false, 0, Math.PI);
    r.rotateZ(Math.PI / 2);
    GEO.roofX.push(worldUV(r.toNonIndexed()));
    const rz = r.clone();
    rz.rotateY(Math.PI / 2);
    GEO.roofZ.push(worldUV(rz.toNonIndexed()));
  }
  return GEO;
}

/** The temple. opts: { mandapa } (the finished front hall + Nandi pavilion). Returns handles to animate. */
function temple(parent, { mandapa = false } = {}) {
  const M = mats(), G = geos();
  const g = new THREE.Group();
  parent.add(g);
  const front = []; // pieces on the +z side (hidden for the cut-away)
  const plinth = [];
  let y = 0;
  for (const [w, h, mat, bev] of [[34, 1.0, M.blocks, 0.05], [33, 0.5, M.smooth, 0.05], [32.2, 0.6, M.smooth, 0.22], [33, 0.4, M.smooth, 0.05], [32, 0.7, M.blocks, 0.05]]) {
    plinth.push(rbox(w, h, w, mat, 0, y + h / 2, 0, g, { bevel: bev, uvShift: [y * 0.7, y * 0.3] }));
    y += h;
  }
  // Hollow walls in 4 courses (4 slabs each).
  const courses = [];
  const CH = WALL / 4;
  for (let q = 0; q < 4; q++) {
    const cy = PL + CH * q + CH / 2, sh = [q * 0.37, q * 0.21];
    const f = rbox(30, CH, 3, M.blocks, 0, cy, 13.5, g, { bevel: 0.04, uvShift: sh });
    const b = rbox(30, CH, 3, M.blocks, 0, cy, -13.5, g, { bevel: 0.04, uvShift: sh });
    const l = rbox(3, CH, 24.02, M.blocks, -13.5, cy, 0, g, { bevel: 0.04, uvShift: sh });
    const r = rbox(3, CH, 24.02, M.blocks, 13.5, cy, 0, g, { bevel: 0.04, uvShift: sh });
    front.push(f);
    courses.push([f, b, l, r]);
  }
  // Two storeys of pilasters + niches on each face, a cornice over each.
  const storeys = [new THREE.Group(), new THREE.Group()];
  storeys.forEach((sg) => g.add(sg));
  for (let st = 0; st < 2; st++) {
    const y0 = PL + st * (WALL / 2), sh = WALL / 2;
    for (let s = 0; s < 4; s++) {
      const side = new THREE.Group();
      for (const x of [-14.5, -10.9, -5.5, -2.3, 2.3, 5.5, 10.9, 14.5]) rbox(0.95, sh - 0.9, 0.5, M.smooth, x, y0 + (sh - 0.9) / 2 + 0.1, 15.2, side, { bevel: 0.05 });
      for (const x of [-8.2, 0, 8.2]) {
        const wN = x === 0 ? 3.4 : 2.7;
        rbox(wN, 4.4, 0.32, M.smooth, x, y0 + 3.0, 15.14, side, { bevel: 0.06 });
        rbox(wN - 0.9, 3.5, 0.34, M.niche, x, y0 + 2.85, 15.12, side, { bevel: 0.02 });
        rbox(wN + 0.5, 0.45, 0.6, M.smooth, x, y0 + 5.4, 15.25, side, { bevel: 0.08 });
      }
      rbox(31.6, 0.65, 1.3, M.smooth, 0, y0 + sh - 0.32, 15.05, side, { bevel: 0.18 });
      side.rotation.y = (s * Math.PI) / 2;
      storeys[st].add(side);
      if (s === 0) front.push(side);
    }
  }
  // 13 hollow tiers, each with a cornice and a parapet of little shrines.
  const tiers = [];
  for (let i = 0; i < NT; i++) {
    const tg = new THREE.Group();
    g.add(tg);
    tiers.push(tg);
    const y0 = TY + i * TH, w = tierW(i), th = 1.6, wh = 1.95, s = lerp(1.5, 0.85, i / (NT - 1));
    const sh = [i * 0.29, i * 0.17];
    const o = w / 2 - th / 2;
    const f = rbox(w, wh, th, M.blocks, 0, y0 + wh / 2, o, tg, { bevel: 0.05, uvShift: sh });
    rbox(w, wh, th, M.blocks, 0, y0 + wh / 2, -o, tg, { bevel: 0.05, uvShift: sh });
    rbox(th, wh, w - 2 * th + 0.02, M.blocks, -o, y0 + wh / 2, 0, tg, { bevel: 0.05, uvShift: sh });
    rbox(th, wh, w - 2 * th + 0.02, M.blocks, o, y0 + wh / 2, 0, tg, { bevel: 0.05, uvShift: sh });
    const co = o + 0.2;
    const cf = rbox(w + 0.9, 0.6, th + 0.4, M.smooth, 0, y0 + wh + 0.3, co, tg, { bevel: 0.14 });
    rbox(w + 0.9, 0.6, th + 0.4, M.smooth, 0, y0 + wh + 0.3, -co, tg, { bevel: 0.14 });
    rbox(th + 0.4, 0.58, w + 0.86, M.smooth, -co, y0 + wh + 0.29, 0, tg, { bevel: 0.14 });
    rbox(th + 0.4, 0.58, w + 0.86, M.smooth, co, y0 + wh + 0.29, 0, tg, { bevel: 0.14 });
    front.push(f, cf);
    const y1 = y0 + wh + 0.6, q = w / 2 - 0.75 * s;
    for (const [sx, sz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) {
      const kb = rbox(1.3 * s, 0.95 * s, 1.3 * s, M.smooth, sx * q, y1 + 0.475 * s, sz * q, tg, { bevel: 0.05 });
      const kc = mesh(G.kuta[i], M.smooth, tg, sx * q, y1 + 0.95 * s, sz * q);
      if (sz > 0) front.push(kb, kc);
    }
    const qm = w / 2 - 0.65 * s;
    for (const [sx, sz] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
      const alongX = sz !== 0;
      const sb = rbox(alongX ? 3.4 * s : 1.2 * s, 0.85 * s, alongX ? 1.2 * s : 3.4 * s, M.smooth, sx * qm, y1 + 0.425 * s, sz * qm, tg, { bevel: 0.05 });
      const sr = mesh(alongX ? G.roofX[i] : G.roofZ[i], M.smooth, tg, sx * qm, y1 + 0.85 * s, sz * qm);
      if (sz > 0) front.push(sb, sr);
    }
  }
  // The top: the big square block, the neck, the 8-piece dome, the gold kalasam.
  const cap = rbox(8.4, CAP_H, 8.4, M.smooth, 0, TOP + CAP_H / 2, 0, g, { bevel: 0.1 });
  const neck = mesh(G.neck, M.smooth, g, 0, TOP + CAP_H, 0);
  const dome = new THREE.Group();
  dome.position.y = DOME_Y;
  g.add(dome);
  const wedges = G.wedges.map((wg) => mesh(wg, M.domeSide, dome));
  const kal = mesh(G.kal, M.gold, g, 0, DOME_Y + 4.4, 0);
  let extra = null;
  if (mandapa) extra = hall(g);
  return { g, plinth, courses, storeys, tiers, front, cap, neck, dome, wedges, kal, extra };
}

/** The front hall (mandapa). */
function hall(g) {
  const M = mats(), G = geos();
  rbox(22, PL, 43, M.blocks, 0, PL / 2, 36.5, g, { bevel: 0.06 });
  rbox(19, 9, 42, M.blocks, 0, PL + 4.5, 36.5, g, { bevel: 0.05, uvShift: [0.4, 0.2] });
  rbox(20.6, 0.7, 43.6, M.smooth, 0, PL + 9.35, 36.5, g, { bevel: 0.2 });
  for (let z = 18; z <= 56; z += 3.2) for (const sx of [-1, 1]) rbox(0.45, 8.2, 0.8, M.smooth, sx * 9.62, PL + 4.3, z, g, { bevel: 0.05 });
  for (let z = 18; z <= 56; z += 6.3)
    for (const sx of [-1, 1]) {
      rbox(1.0, 1.0, 2.6, M.smooth, sx * 9.6, PL + 10.2, z, g, { bevel: 0.05 });
      mesh(G.roofZ[4], M.smooth, g, sx * 9.6, PL + 10.7, z);
    }
  rbox(4.2, 6.2, 0.3, M.niche, 0, PL + 3.1, 58.05, g, { bevel: 0.02 });
  rbox(5.6, 7.2, 0.5, M.smooth, 0, PL + 3.6, 57.9, g, { bevel: 0.06 });
  for (let s = 0; s < 4; s++) rbox(8, PL - s * 0.8, 1.0, M.smooth, 0, (PL - s * 0.8) / 2, 58.5 + s, g, { bevel: 0.04 });
  return true;
}

/** A tube that gets thinner: radius r0 at the start, r1 at the end. */
function taper(points, r0, r1, N = 26, W = 16) {
  const c = new THREE.CatmullRomCurve3(points.map((q) => new V3(...q))), g = new THREE.TubeGeometry(c, N, 1, W, false), p = g.attributes.position, v = new V3();
  for (let i = 0; i <= N; i++) {
    const o = c.getPointAt(i / N), r = lerp(r0, r1, i / N);
    for (let j = 0; j <= W; j++) { const k = i * (W + 1) + j; v.fromBufferAttribute(p, k).sub(o).multiplyScalar(r).add(o); p.setXYZ(k, v.x, v.y, v.z); }
  }
  g.computeVertexNormals();
  return g;
}
/** A cloth lying on the elephant's round back: x from x0 to x1, from angle -a (or a0) to a over the back, f = how far out. */
function drape(x0, x1, a, f, a0 = -a) {
  const g = new THREE.PlaneGeometry(1, 1, 12, 24), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = lerp(x0, x1, p.getX(i) + 0.5), q = lerp(a0, a, p.getY(i) + 0.5), r = Math.sqrt(1 - (x / 1.6) ** 2) * f;
    p.setXYZ(i, x, Math.cos(q) * 1.15 * r, -Math.sin(q) * r);
  }
  g.computeVertexNormals();
  return g;
}
/** (Balls of 30, not 32: glb.js swaps every 32-sided unit ball for a plain round one.) The big stone bull, lying with folded legs, facing +z. About 6 m long. */
function nandi() {
  const M = mats(), g = new THREE.Group(), N = M.nandi, b = 0.45;
  const L = (sx, sy, sz, x, y, z, rx = 0, rz = 0, mat = N) => { const big = Math.max(sx, sy, sz) > 0.3, m = mesh(new THREE.SphereGeometry(1, big ? 30 : 14, big ? 20 : 10).scale(sx, sy, sz), mat, g, x, b + y, z); m.rotation.set(rx, 0, rz); return m; };
  const tube = (pts, r0, r1) => mesh(taper(pts, r0, r1), N, g, 0, b, 0);
  rbox(3.6, 0.45, 7.4, M.smooth, 0, 0.225, 0, g, { bevel: 0.06 });
  L(1.2, 1.05, 2.3, 0, 1.15, -0.55);
  L(1.0, 1.25, 1.05, 0, 1.4, 1.1);
  L(0.42, 0.5, 0.7, 0, 2.4, 0.55);
  tube([[0, 1.5, 0.9], [0, 2.3, 1.55], [0, 3.05, 2.05]], 1.0, 0.52);
  L(0.2, 0.95, 0.5, 0, 1.85, 2.0, -0.35);
  L(0.52, 0.5, 0.6, 0, 3.12, 2.2, 0.3);
  tube([[0, 3.1, 2.3], [0, 2.86, 2.75], [0, 2.62, 3.12]], 0.46, 0.33);
  L(0.37, 0.29, 0.26, 0, 2.58, 3.16, 0.4);
  for (const s of [-1, 1]) {
    L(0.05, 0.05, 0.04, s * 0.16, 2.64, 3.4, 0, 0, M.eye);
    L(0.06, 0.09, 0.12, s * 0.45, 3.14, 2.58, 0, 0, M.eye);
    L(0.42, 0.17, 0.1, s * 0.78, 3.28, 2.05, 0, s * -0.25);
    tube([[s * 0.28, 3.45, 2.1], [s * 0.5, 3.8, 2.05], [s * 0.42, 4.15, 2.15]], 0.13, 0.04);
    // Front legs: folded under the chest. Back legs: a big round haunch and a foot along the side.
    L(0.42, 0.65, 0.6, s * 0.78, 0.75, 1.45);
    tube([[s * 0.9, 0.55, 1.5], [s * 0.95, 0.32, 2.2], [s * 0.88, 0.27, 2.75]], 0.34, 0.25);
    L(0.29, 0.27, 0.3, s * 0.88, 0.27, 2.8);
    tube([[s * 0.86, 0.24, 2.75], [s * 0.6, 0.2, 2.3], [s * 0.5, 0.18, 1.7]], 0.2, 0.17);
    L(0.55, 0.9, 1.05, s * 0.88, 0.88, -1.5);
    tube([[s * 1.15, 0.45, -2.0], [s * 1.3, 0.24, -1.2], [s * 1.25, 0.2, -0.3]], 0.3, 0.19);
    L(0.22, 0.18, 0.28, s * 1.25, 0.18, -0.15);
  }
  tube([[0, 1.75, -2.6], [0.35, 1.35, -2.95], [0.8, 0.6, -2.75], [1.2, 0.2, -2.45]], 0.12, 0.08);
  L(0.12, 0.12, 0.3, 1.32, 0.14, -2.25);
  // A chain of bells round the neck.
  const ring = new THREE.Group(), R = 0.98;
  ring.position.set(0, b + 2.1, 1.4);
  ring.rotation.x = 0.85;
  mesh(new THREE.TorusGeometry(R, 0.05, 8, 40).rotateX(Math.PI / 2), M.brass, ring);
  for (let i = 0; i < 18; i++) { const a = (i / 18) * Math.PI * 2; mesh(new THREE.SphereGeometry(0.095, 12, 8), M.brass, ring, Math.sin(a) * (R + 0.03), -0.04, Math.cos(a) * (R + 0.03)); }
  g.add(ring);
  return g;
}

/** Wooden sled on log rollers (faces +x). */
function sled(parent, len = 4.2, wid = 2.4) {
  const M = mats();
  const g = new THREE.Group();
  const rollers = [];
  for (let i = 0; i < 5; i++) {
    const r = new THREE.CylinderGeometry(0.16, 0.16, wid + 0.5, 14);
    r.rotateX(Math.PI / 2);
    const m = mesh(r, M.bark, g, -len / 2 + 0.3 + (i * (len - 0.6)) / 4, 0.16, 0);
    rollers.push(m);
  }
  rbox(len, 0.18, wid, M.planks, 0, 0.41, 0, g, { bevel: 0.03 });
  for (const z of [-wid / 2 + 0.15, wid / 2 - 0.15]) rbox(len + 0.4, 0.16, 0.22, M.planks, 0.1, 0.4, z, g, { bevel: 0.03 });
  parent.add(g);
  return { g, rollers, top: 0.5 };
}

/** Tower and front hall. tiers = the 13 storeys, crown = the top stone, neck, dome and golden finial. */
export function bigTemple() {
  const g = new THREE.Group(), all = new THREE.Group(), t = temple(all, { mandapa: true }), crown = new THREE.Group();
  crown.add(t.cap, t.neck, t.dome, t.kal);
  t.g.add(crown);
  all.position.z = -21;
  g.add(all);
  return { group: g, tiers: t.tiers, crown };
}
/** The Nandi on its base, facing +z. */
export function bigNandi() {
  const g = new THREE.Group(), all = new THREE.Group(), n = nandi(), [base, ...body] = n.children, bull = new THREE.Group();
  body.forEach((o) => bull.add(o));
  n.add(bull);
  all.add(n);
  const spin = new THREE.Group();
  spin.add(all);
  g.add(spin);
  return { group: g, spin, bull };
}
/** A working elephant with a cloth and a chest rope, facing +z. Legs: front left, front right, back left, back right. */
export function elephant() {
  const M = mats(), g = new THREE.Group(), e = new THREE.Group(), body = new THREE.Group();
  const S = (r, sx, sy, sz, w = 22, h = 14) => new THREE.SphereGeometry(r, w, h).scale(sx, sy, sz);
  g.add(e);
  e.rotation.y = -Math.PI / 2;
  e.add(body);
  mesh(S(1, 1.6, 1.15, 1.0, 30, 20), M.ele, body, 0, 2.05, 0);
  // A cloth over the back, with a gold edge all round.
  mesh(drape(-0.85, 0.42, 1.15, 1.02), M.saffron, body, 0, 2.05, 0);
  for (const [a, b, c, d] of [[-0.85, -0.76, -1.15, 1.15], [0.33, 0.42, -1.15, 1.15], [-0.85, 0.42, -1.15, -1.07], [-0.85, 0.42, 1.07, 1.15]]) mesh(drape(a, b, d, 1.028, c), M.trim, body, 0, 2.05, 0);
  const band = mesh(new THREE.TorusGeometry(1, 0.035, 8, 40).rotateY(Math.PI / 2).scale(1, 1.02, 0.9), M.harness, body, 0.72, 2.08, 0);
  band.rotation.z = 0.08;
  const HX = 1.25, HY = 2.5, head = new THREE.Group();
  head.position.set(HX, HY, 0);
  body.add(head);
  mesh(S(0.8, 0.95, 1.05, 0.9, 28, 18), M.ele, head, 0.5, 0.05, 0);
  const trunk = new THREE.Group();
  trunk.position.set(1.05, -0.05, 0);
  head.add(trunk);
  mesh(taper([[-0.15, 0.15, 0], [0.25, -0.4, 0], [0.4, -1.1, 0], [0.36, -1.8, 0], [0.55, -2.15, 0]], 0.4, 0.13), M.ele, trunk);
  mesh(S(0.13, 1, 1, 1, 12, 8), M.ele, trunk, 0.55, -2.15, 0);
  const ears = [];
  for (const s of [1, -1]) {
    const ear = new THREE.Group();
    ear.position.set(0.3, 0.15, s * 0.62);
    mesh(S(0.36, 1, 0.9, 0.85), M.ele, head, 0.5, 0.62, s * 0.26);
    mesh(S(0.8, 0.72, 1, 0.08, 24, 14), M.ele, ear, -0.5, -0.2, s * 0.2).rotation.y = s * 0.36;
    head.add(ear);
    ears.push(ear);
    const tusk = mesh(new THREE.CylinderGeometry(0.02, 0.075, 0.75, 10).translate(0, 0.37, 0), M.ivory, head, 1.08, -0.5, s * 0.27);
    tusk.rotation.z = -1.9;
    mesh(S(0.055, 1, 1, 1, 12, 8), M.eye, head, 1.06, 0.2, s * 0.47);
  }
  const legs = [];
  for (const [x, z] of [[1.0, 0.5], [1.0, -0.5], [-1.0, 0.5], [-1.0, -0.5]]) {
    const p = new THREE.Group();
    p.position.set(x, 1.7, z);
    mesh(new THREE.CylinderGeometry(0.34, 0.3, 1.7, 18).translate(0, -0.85, 0), M.ele, p);
    for (const a of [-0.5, 0, 0.5]) mesh(S(0.075, 0.6, 0.8, 1, 8, 6), M.ivory, p, Math.cos(a) * 0.29, -1.63, Math.sin(a) * 0.29);
    mesh(S(0.44, 1, 1.35, 0.85), M.ele, p, 0, -0.05, 0);
    e.add(p);
    legs.push(p);
  }
  const tail = new THREE.Group();
  tail.position.set(-1.5, 2.45, 0);
  tail.rotation.z = -0.3;
  mesh(new THREE.CylinderGeometry(0.045, 0.03, 1.2, 8).translate(0, -0.6, 0), M.ele, tail);
  mesh(S(0.07, 1, 2, 1, 10, 8), M.eye, tail, 0, -1.25, 0);
  body.add(tail);
  return { group: g, body, head, trunk, ears, legs, tail };
}
/** The sled on five logs, with a cut granite block. move(x): the sled goes x metres, the logs roll half as far. */
export function stoneSled() {
  const M = mats(), g = new THREE.Group(), s = sled(g), load = new THREE.Group();
  s.g.children.filter((o) => !s.rollers.includes(o)).forEach((o) => load.add(o));
  s.g.add(load);
  rbox(2.5, 1.35, 1.7, M.rough, -0.1, 0.5 + 0.675, 0, load, { bevel: 0.06 });
  for (const x of [-0.85, 0.65]) {
    const c = new THREE.Curve(), sq = (v) => Math.sign(v) * Math.abs(v) ** 0.32;
    c.getPoint = (u, out = new V3()) => { const a = u * Math.PI * 2; return out.set(x, 1.1 + sq(Math.cos(a)) * 0.79, sq(Math.sin(a)) * 0.89); };
    load.add(rope(c, { radius: 0.035, pitch: 0.16 }));
  }
  // Two pulling ropes at the front.
  for (const z of [-0.8, 0.8]) load.add(rope(new THREE.CatmullRomCurve3([new V3(2.25, 0.42, z), new V3(2.7, 0.2, z * 0.95), new V3(3.2, 0.04, z * 0.85), new V3(3.9, 0.04, z * 0.6)]), { radius: 0.035, pitch: 0.16 }));
  s.g.rotation.y = -Math.PI / 2;
  s.rollers.forEach((r) => { const e = mesh(new THREE.CylinderGeometry(0.165, 0.165, 0.02, 14).rotateX(Math.PI / 2), M.planks, r, 0, 0, 1.451); e.castShadow = false; mesh(new THREE.BoxGeometry(0.2, 0.03, 0.01), M.bark, r, 0, 0, 1.463); });
  const rest = s.rollers.map((r) => r.position.x);
  const move = (x) => {
    load.position.x = x;
    s.rollers.forEach((r, i) => { r.position.x = rest[i] + x / 2; r.rotation.z = -x / 2 / 0.16; });
  };
  return { group: g, load, rollers: s.rollers, move };
}
