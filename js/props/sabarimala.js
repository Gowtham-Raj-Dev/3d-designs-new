/** The Sabarimala temple (simplified), its flag post and a brass lamp: from Short 48. Metres. */
import { THREE, V3, lerp } from "/core.js";
import { pbr, metal, METAL, rbox as softBox, worldUV } from "/kit/real.js";
/** Lighter blocks than the kit's: these models have hundreds. */
const rbox = (w, h, d, m, x, y, z, p = null, o = {}) => softBox(w, h, d, m, x, y, z, p, { seg: 1, ...o });
function mesh(geo, mat, cast = true) {
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = cast;
  m.receiveShadow = true;
  return m;
}
/** A squared beam from a to b (w across, h up), world UVs at real size. */
function beam(a, b, w, h, mat) {
  const len = a.distanceTo(b);
  const m = rbox(w, h, len, mat, 0, 0, 0, null, { bevel: Math.min(0.02, w / 4) });
  m.position.copy(a).add(b).multiplyScalar(0.5);
  m.lookAt(b);
  return m;
}

let MAT = null;
function mats() {
  if (MAT) return MAT;
  MAT = {
    flag: new THREE.MeshStandardMaterial({ color: 0xc8281e, roughness: 0.8, side: THREE.DoubleSide }),
    blocks: pbr("sandstone_blocks_05", { tile: 2.4, color: 0xb2afa8 }),
    smooth: pbr("rock_01", { tile: 1.6, color: 0xbab6ae }),
    paving: pbr("rock_01", { tile: 2.4, color: 0xc6c2ba }),
    step: pbr("rock_01", { tile: 1.3, color: 0xaeaaa2 }),
    wood: pbr("raw_wooden_floor_01", { tile: 1.6, color: 0xb07a4c }),
    wall: pbr("raw_wooden_floor_01", { tile: 1.8, color: 0x8a5a38, rotation: Math.PI / 2 }),
    sack: pbr("hessian_230", { tile: 0.6, color: 0xe8dcc0 }),
    copper: metal(METAL.copper, { roughness: 0.36, scratches: "rust_coarse_01", tile: 1.5 }),
    gold: metal(0xffc94d, { roughness: 0.26, scratches: "rust_coarse_01", tile: 2, metalness: 0.88, emissive: 0x3a2400 }),
    bronze: metal(0xd0a55c, { roughness: 0.28, scratches: "rust_coarse_01", tile: 1 }),
    brass: metal(METAL.brass, { roughness: 0.3 }),
    dark: new THREE.MeshStandardMaterial({ color: 0x120c08, roughness: 0.95 }),
    flame: new THREE.MeshBasicMaterial({ color: 0xffc061, toneMapped: false }),
  };
  return MAT;
}
const ZC = -7.5; // sreekovil centre z (on the platform)
const PH = 4.5; // platform height = 18 steps × 0.25 m
const YB = PH + 1.2; // top of the granite base
const YW = YB + 2.3; // top of the walls
const YE = YW + 0.12, EX = 3.9, EZ = 4.7, RH = 3.1, YR = YE + RH, RR = EZ - EX; // hip roof
/** The roof's four faces [A, B, C, D] (eave left, eave right, top right, top left, seen from outside). */
function faces() {
  const v = (x, y, z) => new V3(x, y, z + ZC);
  return [
    [v(-EX, YE, EZ), v(EX, YE, EZ), v(0, YR, RR), v(0, YR, RR)],
    [v(EX, YE, EZ), v(EX, YE, -EZ), v(0, YR, -RR), v(0, YR, RR)],
    [v(EX, YE, -EZ), v(-EX, YE, -EZ), v(0, YR, -RR), v(0, YR, -RR)],
    [v(-EX, YE, -EZ), v(-EX, YE, EZ), v(0, YR, RR), v(0, YR, -RR)],
  ];
}
const ROWS = 7;
/** One row of roof sheets on all four faces (row 0 = eave), lifted `off` m off the roof. */
function sheetRow(j, off, gap = 0.014) {
  const pos = [];
  for (const [A, B, C, D] of faces()) {
    const u0 = j / ROWS + gap, u1 = (j + 1) / ROWS;
    const P0 = A.clone().lerp(D, u0), P1 = B.clone().lerp(C, u0), P2 = B.clone().lerp(C, u1), P3 = A.clone().lerp(D, u1);
    const n = new V3().subVectors(B, A).cross(new V3().subVectors(D, A)).normalize();
    const nc = Math.max(1, Math.round(P0.distanceTo(P1) / 0.9));
    for (let c = 0; c < nc; c++) {
      const s0 = c / nc + gap * 0.5, s1 = (c + 1) / nc - gap * 0.5;
      const q = [P0.clone().lerp(P1, s0), P0.clone().lerp(P1, s1), P3.clone().lerp(P2, s1), P3.clone().lerp(P2, s0)].map((p) => p.addScaledVector(n, off));
      for (const i of [0, 1, 2, 0, 2, 3]) pos.push(q[i].x, q[i].y, q[i].z);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return worldUV(g);
}
function lathe(profile, mat, seg = 24) {
  return mesh(worldUV(new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, y)), seg)), mat);
}
/** The temple (simplified): granite platform, the 18 steps with their metal covers, the shrine, its roof, flag post and lamps. */
function temple(scene, { wood, wall } = {}) {
  const M = mats();
  wood = wood ?? M.wood;
  wall = wall ?? M.wall;
  const P = { courses: [], plinth: [], steps: [], cov: [], deck: [], copper: [], gold: [], finials: [], lamps: [], flames: [] };
  const add = (m) => (scene.add(m), m);
  // Platform: 4 granite courses + a paved top.
  for (let c = 0; c < 4; c++) P.courses.push(add(rbox(18 - c * 0.12, PH / 4 - 0.04, 16 - c * 0.12, M.blocks, 0, (c + 0.5) * (PH / 4) - 0.075, -6, null, { bevel: 0.05, uvShift: [c * 1.3, c * 0.7] })));
  P.cap = add(rbox(18.2, 0.16, 16.2, M.paving, 0, PH - 0.08, -6, null, { bevel: 0.03 }));
  // 18 steps (0.25 m rise, 0.35 m tread) from the plateau to the platform, front at z = 2 … 8.3.
  for (let i = 0; i < 18; i++) {
    const hgt = (i + 1) * 0.25, z = 2 + (17.5 - i) * 0.35;
    P.steps.push(add(rbox(3.4, hgt - 0.02, 0.36, M.step, 0, hgt / 2, z, null, { bevel: 0.025, uvShift: [i * 0.37, 0] })));
    const cv = add(rbox(3.44, 0.05, 0.38, M.bronze, 0, hgt + 0.012, z, null, { bevel: 0.012 }));
    const fr = add(rbox(3.44, 0.25, 0.03, M.bronze, 0, hgt - 0.12, z + 0.185, null, { bevel: 0.008 }));
    P.cov.push([cv, fr]);
  }
  for (const s of [-1, 1]) {
    P.parapet = add(beam(new V3(s * 1.95, 0.75, 8.5), new V3(s * 1.95, PH + 0.7, 1.9), 0.45, 0.9, M.smooth));
    add(rbox(0.62, 1.3, 0.62, M.smooth, s * 1.95, 0.65, 8.6, null, { bevel: 0.04 }));
  }
  // Sreekovil base: 4 moulded granite courses.
  let y = PH;
  for (const [w, h, mat] of [[7.4, 0.45, M.blocks], [7.0, 0.3, M.smooth], [6.8, 0.2, M.smooth], [7.05, 0.25, M.smooth]]) {
    P.plinth.push(add(rbox(w, h, w + 1.6, mat, 0, y + h / 2, ZC, null, { bevel: 0.04, uvShift: [y, 0] })));
    y += h;
  }
  // Walls, corner posts, wall plate, door.
  const walls = new THREE.Group();
  walls.add(rbox(5.8, 2.3, 7.4, wall, 0, YB + 1.15, ZC, null, { bevel: 0.03 }));
  for (const [x, z] of [[-2.9, 3.7], [2.9, 3.7], [-2.9, -3.7], [2.9, -3.7], [-1.2, 3.7], [1.2, 3.7]]) walls.add(rbox(0.28, 2.3, 0.28, wood, x, YB + 1.15, ZC + z, null, { bevel: 0.03 }));
  walls.add(rbox(6.1, 0.2, 7.7, wood, 0, YW + 0.05, ZC, null, { bevel: 0.03 }));
  walls.add(rbox(1.5, 2.0, 0.12, M.brass, 0, YB + 1.0, ZC + 3.72, null, { bevel: 0.03 }));
  walls.add(rbox(1.1, 1.75, 0.14, M.dark, 0, YB + 0.92, ZC + 3.74, null, { bevel: 0.01 }));
  scene.add(walls);
  P.walls = walls;
  for (let j = 0; j < ROWS; j++) {
    P.deck.push(add(mesh(sheetRow(j, 0.0, 0.004), wood)));
    P.copper.push(add(mesh(sheetRow(j, 0.035), M.copper)));
    P.gold.push(add(mesh(sheetRow(j, 0.06), M.gold)));
  }
  for (const L of [...P.deck, ...P.copper, ...P.gold]) L.material.side = THREE.DoubleSide;
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(EX * 2 - 0.1, EZ * 2 - 0.1), M.dark);
  ceil.rotation.x = Math.PI / 2;
  ceil.position.set(0, YE - 0.05, ZC);
  scene.add(ceil);
  P.ceil = ceil;
  P.ridge = add(rbox(0.3, 0.22, RR * 2 + 0.5, M.gold, 0, YR + 0.1, ZC, null, { bevel: 0.05 }));
  for (const z of [-0.6, -0.2, 0.2, 0.6]) {
    const f = lathe([[0, 0], [0.16, 0], [0.2, 0.1], [0.14, 0.22], [0.07, 0.3], [0.09, 0.42], [0.025, 0.72], [0, 0.74]], M.gold);
    f.position.set(0, YR + 0.18, ZC + z);
    P.finials.push(add(f));
  }
  // Flag post (gold-plated) on a stone pedestal, left of the path to the door.
  const flag = new THREE.Group();
  flag.add(rbox(1.3, 0.9, 1.3, M.smooth, 0, 0.45, 0, null, { bevel: 0.05 }));
  const pole = mesh(new THREE.CylinderGeometry(0.11, 0.19, 10.5, 20), M.gold);
  pole.position.y = 0.9 + 5.25;
  flag.add(pole);
  for (const h of [1.4, 4, 7, 9.8]) {
    const ring = mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.14, 20), M.gold);
    ring.position.y = h;
    flag.add(ring);
  }
  flag.position.set(-3.6, PH, -0.6);
  scene.add(flag);
  P.flag = flag;
  // Lamps: brass stands along the platform edge and both parapets, each with a small flame.
  const lampAt = [];
  for (let i = 0; i < 7; i++) lampAt.push([-8.4 + i * 1.1, PH, 1.7], [8.4 - i * 1.1, PH, 1.7]);
  for (let i = 0; i < 6; i++) {
    const u = (i + 0.5) / 6;
    for (const s of [-1, 1]) lampAt.push([s * 1.95, lerp(0.75, PH + 0.7, u) + 0.45, lerp(8.5, 1.9, u)]);
  }
  const lg = new THREE.Group();
  const fg = new THREE.ConeGeometry(0.05, 0.16, 10).translate(0, 0.08, 0);
  for (const [x, yy, z] of lampAt) {
    const l = lathe([[0, 0], [0.12, 0], [0.05, 0.05], [0.035, 0.34], [0.12, 0.38], [0.13, 0.42], [0, 0.42]], M.brass, 14);
    l.position.set(x, yy, z);
    l.castShadow = false;
    lg.add(l);
    const f = new THREE.Mesh(fg, M.flame);
    f.position.set(x, yy + 0.42, z);
    lg.add(f);
    P.flames.push(f);
  }
  scene.add(lg);
  P.lampGroup = lg;
  P.lampAt = lampAt;
  return P;
}

/** The temple from the first step to the golden roof. gold / copper = the rows of roof sheets, 0 = the eave. */
export function sabarimala() {
  const g = new THREE.Group(), all = new THREE.Group(), P = temple(all);
  all.position.z = 3;
  const crown = new THREE.Group();
  crown.add(P.ridge, ...P.finials);
  all.add(crown);
  g.add(all);
  return { group: g, gold: P.gold, copper: P.copper, crown, flames: P.flames };
}
/** The gold-covered flag post (kodimaram) on its stone base, with a small red flag. */
export function flagPost() {
  const M = mats(), g = new THREE.Group();
  for (const [w, h, y] of [[2.0, 0.3, 0.15], [1.6, 0.3, 0.45], [1.3, 0.6, 0.9]]) g.add(rbox(w, h, w, M.smooth, 0, y, 0, null, { bevel: 0.04, uvShift: [y, 0] }));
  g.add(lathe([[0, 1.2], [0.42, 1.2], [0.46, 1.27], [0.3, 1.36], [0.36, 1.46], [0.22, 1.56], [0.19, 1.6], [0.12, 7.6], [0, 7.6]], M.gold, 28));
  for (let i = 0; i < 9; i++) {
    const y = 2.1 + i * 0.62, r = 0.235 - i * 0.008;
    g.add(lathe([[0, y - 0.05], [r - 0.04, y - 0.05], [r, y], [r - 0.04, y + 0.05], [0, y + 0.05]], M.gold, 24));
  }
  // The three cross plates and the finial at the top.
  for (const [y, w] of [[7.0, 0.95], [7.28, 0.8], [7.56, 0.65]]) g.add(rbox(w, 0.05, 0.3, M.gold, w / 2 - 0.12, y, 0, null, { bevel: 0.015 }));
  g.add(lathe([[0, 7.6], [0.1, 7.6], [0.15, 7.7], [0.1, 7.82], [0.05, 7.88], [0.065, 7.96], [0.015, 8.2], [0, 8.22]], M.gold));
  for (const x of [0.4, 0.55, 0.7]) for (const y of [7.0]) g.add(lathe([[0, y - 0.17], [0.05, y - 0.17], [0.04, y - 0.1], [0.018, y - 0.05], [0, y - 0.02]], M.gold, 12).translateX(x));
  // The flag: three linked pieces, so that it can wave.
  const flag = [], H = 0.72, W = 0.42, L = 3;
  let at = g, x = -0.14;
  for (let i = 0; i < L; i++) {
    const p = new THREE.Group(), h0 = H * (1 - i / L), h1 = H * (1 - (i + 1) / L);
    p.position.set(x, i ? 0 : 6.4, 0);
    const s = new THREE.BufferGeometry();
    s.setAttribute("position", new THREE.Float32BufferAttribute([0, -h0 / 2, 0, 0, h0 / 2, 0, -W, -h1 / 2, 0, -W, h1 / 2, 0], 3));
    s.setIndex([0, 1, 2, 2, 1, 3]);
    s.computeVertexNormals();
    p.add(mesh(s, M.flag, false));
    at.add(p);
    at = p;
    x = -W;
    flag.push(p);
  }
  return { group: g, flag };
}
/** A standing brass lamp with five wicks. */
export function brassLamp() {
  const M = mats(), g = new THREE.Group(), all = new THREE.Group(), flames = [];
  all.add(lathe([[0, 0], [0.12, 0], [0.125, 0.012], [0.1, 0.03], [0.055, 0.045], [0.03, 0.06], [0.026, 0.1], [0.04, 0.115], [0.026, 0.13], [0.022, 0.2], [0.038, 0.215], [0.022, 0.23], [0.02, 0.32], [0.034, 0.335], [0.025, 0.35], [0.06, 0.362], [0.105, 0.38], [0.118, 0.398], [0.112, 0.4], [0.1, 0.388], [0.03, 0.378], [0.018, 0.4], [0.03, 0.42], [0.014, 0.44], [0.018, 0.46], [0.004, 0.5], [0, 0.502]], M.brass, 40));
  const oil = new THREE.Mesh(new THREE.RingGeometry(0.02, 0.106, 36).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x8a6414, roughness: 0.1 }));
  oil.position.y = 0.392;
  all.add(oil);
  const fg = new THREE.LatheGeometry([[0, 0], [0.007, 0.006], [0.0095, 0.017], [0.006, 0.034], [0, 0.052]].map(([r, y]) => new THREE.Vector2(r, y)), 14);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2, s = Math.sin(a), c = Math.cos(a);
    const w = mesh(new THREE.CylinderGeometry(0.0035, 0.0035, 0.05, 6).rotateX(Math.PI / 2 - 0.3), M.sack);
    const arm = new THREE.Group();
    w.position.set(0, 0.399, 0.095);
    arm.rotation.y = a;
    arm.add(w);
    const f = new THREE.Mesh(fg, M.flame);
    f.position.set(s * 0.119, 0.405, c * 0.119);
    all.add(arm, f);
    flames.push(f);
  }
  g.add(all);
  return { group: g, lamp: all, flames };
}
