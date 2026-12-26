/** The parts of a lift, and Otis's safety hoist of 1854: from Short 49. Metres. */
import { THREE, V3 } from "/core.js";
import { pbr, metal, METAL, rbox, rope } from "/kit/real.js";
// Rope wheel radius; the cabin; the counterweight's height; the governor wheel's radius.
const SR = 0.675, CAB_W = 1.5, CAB_H = 2.4, CAB_D = 1.5, HITCH = 2.8, CW_H = 1.8, GR = 0.26;
function mesh(geo, mat, parent, x = 0, y = 0, z = 0, shadow = true) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = shadow;
  if (parent) parent.add(m);
  return m;
}
/** A cylinder whose axis is z (wheels, drums, motor). */
function cylZ(r, len, seg, mat, parent, x = 0, y = 0, z = 0) {
  const m = mesh(new THREE.CylinderGeometry(r, r, len, seg), mat, parent, x, y, z);
  m.rotation.x = Math.PI / 2;
  return m;
}
function helixGeo(r, h, turns, tube, axis = "y", seg = 220) {
  const pts = [];
  for (let i = 0; i <= seg; i++) {
    const f = i / seg, a = f * turns * Math.PI * 2;
    pts.push(axis === "y" ? new V3(Math.cos(a) * r, f * h, Math.sin(a) * r) : new V3(f * h - h / 2, Math.cos(a) * r, Math.sin(a) * r));
  }
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), seg, tube, 7, false);
}
/** A curved brake pad: ring sector r0…r1 between angles a0…a1, depth along z. */
function padGeo(a0, a1, r0, r1, depth) {
  const sh = new THREE.Shape();
  sh.absarc(0, 0, r1, a0, a1, false);
  sh.absarc(0, 0, r0, a1, a0, true);
  sh.closePath();
  const g = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: false, curveSegments: 18 });
  g.translate(0, 0, -depth / 2);
  return g;
}
let MAT = null;
function mats() {
  if (MAT) return MAT;
  const phys = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.4, metalness: 0, ...o });
  const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.7, metalness: 0, ...o });
  MAT = {
    concrete: pbr("rock_01", { tile: 2.4, color: 0xebe7df }),
    slab: pbr("rock_01", { tile: 2.2, color: 0xe6e0d6 }),
    plaster: pbr("rock_01", { tile: 3, color: 0xf3ebde }),
    cabin: phys(0x2f6fe0, { roughness: 0.3, metalness: 0.2, clearcoat: 0.7, clearcoatRoughness: 0.15 }),
    cabinDark: phys(0x1d4fb0, { roughness: 0.38, metalness: 0.3 }),
    cw: phys(0xff8a1f, { roughness: 0.42, metalness: 0.1, clearcoat: 0.4 }),
    rope: phys(0xf2c230, { roughness: 0.32, metalness: 0.6 }),
    govRope: phys(0x22c55e, { roughness: 0.4 }),
    steel: metal(0xa7afb8, { roughness: 0.33, scratches: "rust_coarse_01" }),
    steelDark: metal(0x5d636b, { roughness: 0.45 }),
    motor: metal(0x8f949b, { roughness: 0.4 }),
    teal: phys(0x14b8a6, { roughness: 0.35, clearcoat: 0.5 }),
    brake: phys(0xe5322d, { roughness: 0.4, clearcoat: 0.4 }),
    gov: phys(0x22c55e, { roughness: 0.38, clearcoat: 0.4 }),
    wedge: new THREE.MeshPhysicalMaterial({ color: 0xff5a1f, roughness: 0.35, clearcoat: 0.5, emissive: 0xff5a1f, emissiveIntensity: 0 }),
    buffer: phys(0x8b5cf6, { roughness: 0.32, clearcoat: 0.6 }),
    lock: phys(0xffd21f, { roughness: 0.35, clearcoat: 0.5 }),
    chrome: metal(METAL.silver, { roughness: 0.18 }),
    door: metal(0xc6ccd3, { roughness: 0.28 }),
    lamp: std(0xffffff, { emissive: 0xfff4d6, emissiveIntensity: 1.2 }),
    dark: std(0x2a2d33, { roughness: 0.6 }),
    // Otis 1854
    wood: pbr("raw_wooden_floor_01", { tile: 1.3, color: 0xb48a62 }),
    post: pbr("raw_wooden_floor_01", { tile: 0.9, color: 0x8a6440 }),
    iron: metal(METAL.iron, { roughness: 0.55, scratches: "rust_coarse_01" }),
    hemp: phys(0xcaa774, { roughness: 0.85 }),
  };
  return MAT;
}
function sawGeo(h, step, depth, thick) {
  const sh = new THREE.Shape();
  sh.moveTo(0, 0);
  const n = Math.floor(h / step);
  for (let i = 0; i < n; i++) {
    sh.lineTo(depth, i * step + step * 0.85);
    sh.lineTo(0, (i + 1) * step);
  }
  sh.lineTo(-0.02, n * step);
  sh.lineTo(-0.02, 0);
  sh.closePath();
  const g = new THREE.ExtrudeGeometry(sh, { depth: thick, bevelEnabled: false });
  g.translate(0, 0, -thick / 2);
  return g;
}

const box = rbox;
/** Two steel guide rails from the floor up to h, d either side of x. */
function railPair(parent, x, h, d = 0.88) {
  const M = mats();
  for (const s of [-1, 1]) {
    box(0.03, h, 0.15, M.steel, x + s * (d + 0.045), h / 2, 0, parent, { bevel: 0.006 });
    box(0.11, h, 0.03, M.steel, x + s * (d - 0.025), h / 2, 0, parent, { bevel: 0.006 });
  }
}
/** The cabin with its frame and safety wedges. Origin = the cabin floor. */
function cabin() {
  const M = mats(), cab = new THREE.Group(), wedges = [];
  box(CAB_W, 0.14, CAB_D, M.cabinDark, 0, -0.07, 0, cab, { bevel: 0.02 });
  box(CAB_W, CAB_H, 0.06, M.cabin, 0, CAB_H / 2, -CAB_D / 2 + 0.03, cab, { bevel: 0.015 });
  for (const s of [-1, 1]) {
    box(0.06, CAB_H, CAB_D, M.cabin, s * (CAB_W / 2 - 0.03), CAB_H / 2, 0, cab, { bevel: 0.015 });
    box(0.13, CAB_H, 0.08, M.cabin, s * (CAB_W / 2 - 0.065), CAB_H / 2, CAB_D / 2 - 0.04, cab, { bevel: 0.015 });
  }
  box(CAB_W, 0.22, 0.08, M.cabin, 0, CAB_H - 0.11, CAB_D / 2 - 0.04, cab, { bevel: 0.015 });
  box(CAB_W + 0.04, 0.1, CAB_D + 0.04, M.cabinDark, 0, CAB_H + 0.05, 0, cab, { bevel: 0.02 });
  mesh(new THREE.BoxGeometry(0.9, 0.025, 0.5), M.lamp, cab, 0, CAB_H - 0.015, 0, false);
  box(1.2, 0.04, 0.04, M.chrome, 0, 0.95, -CAB_D / 2 + 0.1, cab, { bevel: 0.01 });
  // The button panel inside.
  box(0.02, 0.5, 0.2, M.chrome, CAB_W / 2 - 0.07, 1.25, 0.25, cab, { bevel: 0.005 });
  for (let i = 0; i < 6; i++) mesh(new THREE.SphereGeometry(0.018, 10, 8), M.lamp, cab, CAB_W / 2 - 0.082, 1.09 + Math.floor(i / 2) * 0.12, 0.2 + (i % 2) * 0.1, false);
  // The steel frame that carries it.
  for (const s of [-1, 1]) box(0.08, 0.14, 0.08, M.steelDark, s * 0.4, CAB_H + 0.17, 0, cab, { bevel: 0.01 });
  box(CAB_W + 0.3, 0.14, 0.2, M.steelDark, 0, HITCH - 0.17, 0, cab, { bevel: 0.02 });
  box(0.55, 0.06, 0.32, M.steel, 0, HITCH - 0.07, 0, cab, { bevel: 0.01 });
  for (const s of [-1, 1]) box(0.08, HITCH + 0.24, 0.12, M.steelDark, s * 0.83, (HITCH - 0.1 - 0.34) / 2, -0.22, cab, { bevel: 0.01 });
  box(CAB_W + 0.3, 0.12, 0.3, M.steelDark, 0, -0.26, -0.05, cab, { bevel: 0.015 });
  for (const s of [-1, 1]) {
    const rx = s * 0.855;
    box(0.18, 0.06, 0.26, M.steelDark, rx + s * 0.02, -0.38, 0, cab, { bevel: 0.008 });
    for (const zs of [-1, 1]) {
      const w = mesh(new THREE.BoxGeometry(0.16, 0.3, 0.06), M.wedge, cab, rx, -0.2, zs * 0.085);
      w.rotation.x = zs * 0.1;
      wedges.push(w);
    }
    for (const y of [-0.22, HITCH - 0.2]) box(0.1, 0.14, 0.12, M.dark, s * 0.86, y, 0, cab, { bevel: 0.01 });
  }
  /** 0 = free, 1 = the wedges bite the rails. */
  const grab = (u) => wedges.forEach((w, i) => { w.position.y = -0.2 + 0.07 * u; w.position.z = (i % 2 ? 1 : -1) * (0.085 - 0.04 * u); });
  return { cab, wedges, grab };
}
export function liftCabin() {
  const M = mats(), g = new THREE.Group(), c = cabin();
  box(2.3, 0.08, 1.7, M.steelDark, 0, 0.04, 0, g, { bevel: 0.02 });
  railPair(g, 0, 4.7);
  for (const s of [-1, 1]) box(0.12, 0.04, 0.3, M.steelDark, s * 0.93, 0.1, 0, g, { bevel: 0.01 });
  for (let j = 0; j < 4; j++) cylY(0.018, 0.75, 8, M.rope, c.cab, (j - 1.5) * 0.09, HITCH + 0.33, 0);
  c.cab.position.y = 0.52;
  g.add(c.cab);
  return { group: g, cabin: c.cab, wedges: c.wedges, grab: c.grab };
}
function cylY(r, len, seg, mat, parent, x, y, z) {
  return mesh(new THREE.CylinderGeometry(r, r, len, seg), mat, parent, x, y, z);
}
/** The grooved wheel that the ropes run over (axis z). */
function sheaveWheel(parent) {
  const M = mats(), w = new THREE.Group();
  parent.add(w);
  cylZ(SR - 0.03, 0.3, 56, M.steelDark, w);
  for (const z of [-0.12, 0, 0.12]) mesh(new THREE.TorusGeometry(SR - 0.025, 0.018, 8, 56), M.steel, w, 0, 0, z);
  for (let i = 0; i < 3; i++) mesh(new THREE.BoxGeometry(SR * 1.8, 0.09, 0.03), M.steel, w, 0, 0, 0.16).rotation.z = (i * Math.PI) / 3;
  cylZ(0.13, 0.06, 28, M.teal, w, 0, 0, 0.18);
  return w;
}
function motorBody(parent) {
  const M = mats();
  cylZ(0.44, 0.75, 44, M.motor, parent, 0, 0, -0.625);
  cylZ(0.455, 0.06, 44, M.teal, parent, 0, 0, -1.03);
  cylZ(0.46, 0.09, 44, M.teal, parent, 0, 0, -0.42);
  for (const z of [-0.58, -0.7, -0.82, -0.94]) cylZ(0.47, 0.025, 44, M.motor, parent, 0, 0, z);
  box(1.0, 0.46, 0.85, M.steelDark, 0, -0.67, -0.62, parent, { bevel: 0.02 });
}
/** The ropes over the top of the wheel. */
function overRopes(parent, zs) {
  for (const z of zs) mesh(new THREE.TorusGeometry(SR + 0.018, 0.018, 7, 40, Math.PI), mats().rope, parent, 0, 0, z);
}
/** The motor, the rope wheel and the spring brake. open(u): 0 = the brake holds, 1 = it is open. */
export function liftMotor() {
  const M = mats(), g = new THREE.Group(), Y = 1.0, H = 0.9;
  box(2.1, 0.1, 2.1, M.concrete, 0, 0.05, -0.28, g, { bevel: 0.02 });
  const mot = new THREE.Group();
  mot.position.y = Y;
  g.add(mot);
  const wheel = sheaveWheel(mot);
  motorBody(mot);
  cylZ(0.07, 0.95, 16, M.steel, mot, 0, 0, 0.22);
  const drum = new THREE.Group();
  drum.position.z = 0.39;
  mot.add(drum);
  cylZ(0.34, 0.2, 44, M.chrome, drum);
  mesh(new THREE.BoxGeometry(0.28, 0.06, 0.21), M.dark, drum, 0, 0.17, 0);
  const zs = [-0.125, -0.075, -0.025, 0.025, 0.075, 0.125];
  overRopes(mot, zs);
  for (const z of zs) for (const s of [-1, 1]) cylY(0.018, H, 7, M.rope, mot, s * (SR + 0.018), -H / 2, z);
  // The brake: two arms with red pads, pressed together by the long spring.
  const brk = new THREE.Group(), PIV = -H + 0.15, arms = [];
  brk.position.z = 0.39;
  mot.add(brk);
  for (const s of [-1, 1]) {
    box(0.16, 0.15, 0.18, M.steelDark, s * 0.5, PIV - 0.075, 0, brk, { bevel: 0.01 });
    const piv = new THREE.Group();
    piv.position.set(s * 0.5, PIV, 0);
    brk.add(piv);
    box(0.09, 1.42, 0.09, M.steel, 0, 0.71, 0, piv, { bevel: 0.012 });
    const a0 = s < 0 ? Math.PI - 0.62 : -0.62;
    mesh(padGeo(a0, a0 + 1.24, 0.348, 0.43, 0.2), M.brake, piv, -s * 0.5, -PIV, 0);
    box(0.1, 0.14, 0.12, M.steel, -s * 0.03, -PIV, 0, piv, { bevel: 0.01 });
    arms.push(piv);
  }
  const spring = mesh(helixGeo(0.065, 1.0, 10, 0.016, "x", 160), M.chrome, brk, 0, PIV + 1.34, 0);
  box(0.34, 0.2, 0.22, M.motor, 0, 0.47, 0, brk, { bevel: 0.02 });
  mesh(new THREE.BoxGeometry(0.28, 0.14, 0.02), M.teal, brk, 0, 0.47, 0.115);
  box(0.1, 0.12, 0.06, M.steelDark, 0, 0.42, -0.13, brk, { bevel: 0.01 });
  const open = (u) => {
    arms[0].rotation.z = 0.1 * u;
    arms[1].rotation.z = -0.1 * u;
    spring.scale.x = 1 + 2 * Math.sin(0.1 * u) * 1.34;
  };
  return { group: g, motor: mot, wheel, drum, arms, spring, open };
}
/** The speed governor on its stand, with its own green rope. fly(u): weights out; lock(u): the red hook drops in. */
export function governor() {
  const M = mats(), g = new THREE.Group(), Y = 0.72;
  box(0.85, 0.06, 0.42, M.steelDark, 0, 0.03, -0.03, g, { bevel: 0.01 });
  box(0.16, Y - 0.05, 0.1, M.steelDark, 0, (Y - 0.05) / 2 + 0.05, -0.13, g, { bevel: 0.01 });
  const gov = new THREE.Group();
  gov.position.y = Y;
  g.add(gov);
  cylZ(0.035, 0.2, 14, M.steel, gov, 0, 0, -0.05);
  const wheel = new THREE.Group();
  gov.add(wheel);
  cylZ(GR - 0.02, 0.09, 40, M.gov, wheel);
  mesh(new THREE.TorusGeometry(GR - 0.01, 0.016, 8, 40), M.steelDark, wheel);
  for (let i = 0; i < 2; i++) mesh(new THREE.BoxGeometry(GR * 1.7, 0.045, 0.02), M.steel, wheel, 0, 0, 0.055).rotation.z = (i * Math.PI) / 2;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    mesh(new THREE.BoxGeometry(0.05, 0.035, 0.03), M.steelDark, wheel, Math.cos(a) * (GR - 0.035), Math.sin(a) * (GR - 0.035), 0.06).rotation.z = a;
  }
  const weights = [-1, 1].map((s) => mesh(new THREE.BoxGeometry(0.08, 0.055, 0.035), M.dark, wheel, s * 0.09, 0, 0.08));
  const pawl = new THREE.Group();
  pawl.position.set(0.12, GR + 0.1, 0.07);
  pawl.rotation.z = 0.95;
  gov.add(pawl);
  box(0.045, 0.17, 0.035, M.brake, 0, -0.085, 0, pawl, { bevel: 0.008 });
  // The arm that carries the hook.
  box(0.05, GR + 0.2, 0.04, M.steelDark, 0.12, (GR + 0.2) / 2 - 0.05, -0.1, gov, { bevel: 0.008 });
  cylZ(0.02, 0.22, 12, M.steel, gov, 0.12, GR + 0.1, 0);
  mesh(new THREE.TorusGeometry(GR + 0.012, 0.014, 8, 40, Math.PI), M.govRope, gov);
  for (const s of [-1, 1]) cylY(0.014, Y - 0.05, 8, M.govRope, gov, s * (GR + 0.012), -(Y - 0.05) / 2, 0);
  const fly = (u) => weights.forEach((w, i) => { w.position.x = (i ? 1 : -1) * (0.09 + 0.07 * u); });
  const lock = (u) => { pawl.rotation.z = 0.95 * (1 - u); };
  return { group: g, wheel, weights, pawl, fly, lock };
}
/** The spring at the bottom of the shaft. press(d): squeezed by d metres (at most 0.45). */
export function liftBuffer() {
  const M = mats(), g = new THREE.Group();
  box(0.62, 0.06, 0.62, M.steelDark, 0, 0.03, 0, g, { bevel: 0.01 });
  for (const x of [-1, 1]) for (const z of [-1, 1]) cylY(0.025, 0.03, 6, M.steel, g, x * 0.25, 0.07, z * 0.25);
  const coil = mesh(helixGeo(0.2, 0.94, 7, 0.036, "y", 220), M.buffer, g, 0, 0.06, 0);
  const pad = mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.08, 36), M.dark, g, 0, 1.04, 0);
  const press = (d) => { coil.scale.y = (0.94 - d) / 0.94; pad.position.y = 1.04 - d; };
  return { group: g, coil, pad, press };
}
/** A whole small lift: cabin, counterweight, ropes and motor in an open steel tower. go(y): the cabin floor's height. */
export function wholeLift() {
  const M = mats(), g = new THREE.Group(), TOP = 5.3, SY = TOP + 1.0;
  box(3.1, 0.1, 2.2, M.concrete, -0.33, 0.05, -0.1, g, { bevel: 0.02 });
  for (const x of [-1.75, 1.1]) for (const z of [-1.0, 0.85]) box(0.1, TOP, 0.1, M.steelDark, x, TOP / 2, z, g, { bevel: 0.01 });
  for (const z of [-1.0, 0.85]) box(2.95, 0.1, 0.1, M.steelDark, -0.325, TOP / 2, z === 0.85 ? -1.0 : z, g, { bevel: 0.01 });
  box(3.1, 0.1, 2.2, M.concrete, -0.33, TOP + 0.05, -0.1, g, { bevel: 0.02 });
  railPair(g, -SR, TOP);
  for (const s of [-1, 1]) box(0.05, TOP, 0.08, M.steel, SR + s * 0.3, TOP / 2, 0, g, { bevel: 0.006 });
  const mot = new THREE.Group();
  mot.position.y = SY;
  g.add(mot);
  const wheel = sheaveWheel(mot);
  motorBody(mot);
  for (const s of [-1, 1]) box(0.12, 0.92, 0.08, M.steelDark, s * 0.2, -0.45, 0.24, mot, { bevel: 0.01 }).rotation.z = s * 0.42;
  cylZ(0.07, 0.4, 16, M.steel, mot, 0, 0, 0.12);
  const zs = [-0.12, -0.04, 0.04, 0.12];
  overRopes(mot, zs);
  const c = cabin();
  c.cab.position.x = -SR;
  g.add(c.cab);
  const cw = new THREE.Group();
  cw.position.x = SR;
  g.add(cw);
  for (const s of [-1, 1]) box(0.05, CW_H, 0.3, M.steelDark, s * 0.25, -CW_H / 2 - 0.06, 0, cw, { bevel: 0.01 });
  for (const y of [-0.08, -CW_H - 0.04]) box(0.56, 0.08, 0.32, M.steelDark, 0, y, 0, cw, { bevel: 0.01 });
  for (let i = 0; i < 8; i++) box(0.44, 0.19, 0.26, M.cw, 0, -0.22 - i * 0.205, 0, cw, { bevel: 0.018 });
  const ropes = [-1, 1].map((s) => {
    const r = new THREE.Group();
    r.position.set(s * (SR + 0.018), SY, 0);
    for (const z of zs) mesh(new THREE.CylinderGeometry(0.018, 0.018, 1, 7).translate(0, -0.5, 0), M.rope, r, 0, 0, z);
    g.add(r);
    return r;
  });
  const go = (y) => {
    c.cab.position.y = y;
    cw.position.y = 5.65 - y;
    ropes[0].scale.y = SY - y - HITCH + 0.06;
    ropes[1].scale.y = SY - cw.position.y + 0.05;
    wheel.rotation.z = (y - 0.55) / SR * -1;
  };
  go(0.55);
  return { group: g, cabin: c.cab, weight: cw, wheel, ropes, wedges: c.wedges, go };
}
/** A landing door with its yellow lock; the cabin waits behind it. slide(u): doors open; hook(u): 1 = locked. */
export function liftDoor() {
  const M = mats(), g = new THREE.Group(), W = 3.0, HH = 2.75;
  box(W, 0.12, 1.7, M.slab, 0, 0.06, -0.35, g, { bevel: 0.02 });
  const y0 = 0.12;
  for (const s of [-1, 1]) box((W - 1.24) / 2, HH, 0.14, M.plaster, s * (0.62 + (W - 1.24) / 4), y0 + HH / 2, -0.12, g, { bevel: 0.015, uvShift: [s, 0] });
  box(1.24 + 0.02, HH - 2.25, 0.14, M.plaster, 0, y0 + 2.25 + (HH - 2.25) / 2, -0.12, g, { bevel: 0.01 });
  // The cabin behind.
  box(1.3, 2.2, 0.05, M.cabin, 0, y0 + 1.1, -1.1, g, { bevel: 0.01 });
  for (const s of [-1, 1]) box(0.05, 2.2, 0.9, M.cabin, s * 0.64, y0 + 1.1, -0.65, g, { bevel: 0.01 });
  box(1.3, 0.05, 0.9, M.cabinDark, 0, y0 + 2.22, -0.65, g, { bevel: 0.01 });
  mesh(new THREE.BoxGeometry(0.8, 0.02, 0.4), M.lamp, g, 0, y0 + 2.18, -0.65, false);
  box(1.0, 0.04, 0.04, M.chrome, 0, y0 + 0.95, -1.03, g, { bevel: 0.01 });
  // Rail over the doors, sill under them.
  box(2.6, 0.1, 0.06, M.chrome, 0, y0 + 2.3, 0.0, g, { bevel: 0.01 });
  box(2.6, 0.04, 0.1, M.chrome, 0, y0 + 0.0, 0.0, g, { bevel: 0.01 });
  const panels = [-1, 1].map((s) => box(0.6, 2.2, 0.04, M.door, s * 0.3, y0 + 1.14, 0, g, { bevel: 0.008 }));
  const keeper = box(0.07, 0.07, 0.07, M.lock, 0.09, y0 + 2.14, 0.06, g, { bevel: 0.01 });
  box(0.04, 0.2, 0.03, M.lock, 0.09, y0 + 2.23, 0.055, g, { bevel: 0.006 });
  const latch = new THREE.Group();
  latch.position.set(-0.07, 1.02, 0.06);
  panels[1].add(latch);
  box(0.34, 0.045, 0.03, M.lock, -0.15, 0.0, 0, latch, { bevel: 0.008 });
  box(0.035, 0.11, 0.03, M.lock, -0.305, 0.035, 0, latch, { bevel: 0.006 });
  cylZ(0.035, 0.05, 14, M.dark, latch);
  // The floor button beside the door.
  box(0.12, 0.26, 0.02, M.chrome, 1.0, y0 + 1.15, -0.04, g, { bevel: 0.005 });
  for (const y of [-0.05, 0.05]) mesh(new THREE.SphereGeometry(0.022, 12, 8), M.lamp, g, 1.0, y0 + 1.15 + y, -0.028, false);
  const slide = (u) => panels.forEach((p, i) => { p.position.x = (i ? 1 : -1) * (0.3 + 0.56 * u); });
  const hook = (u) => { latch.rotation.z = 0.5 * (1 - u); };
  return { group: g, panels, latch, keeper, slide, hook };
}
/** Otis's hoist of 1854: two posts with iron teeth. set(y, cut): platform height; cut 0 = the rope pulls, 1 = it is cut. */
export function otisLift() {
  const M = mats(), g = new THREE.Group(), ST = 0.5, PX = 1.35, TOPY = 6.4;
  box(4.6, ST, 2.6, M.wood, 0.1, ST / 2, 0, g, { bevel: 0.03 });
  for (const s of [-1, 1]) {
    box(0.26, TOPY - ST, 0.26, M.post, s * PX, ST + (TOPY - ST) / 2, 0, g, { bevel: 0.02 });
    mesh(sawGeo(5.1, 0.16, 0.07, 0.1), M.iron, g, s * (PX - 0.13), ST + 0.5, 0).scale.x = -s;
    for (const z of [-1, 1]) {
      const b = box(0.12, 1.5, 0.12, M.post, s * PX, ST + 0.55, z * 0.55, g, { bevel: 0.01 });
      b.rotation.x = -z * 0.7;
    }
  }
  box(3.4, 0.28, 0.32, M.post, 0.15, TOPY + 0.14, 0, g, { bevel: 0.02 });
  const PUL = [0, PX + 0.32];
  for (const x of PUL) {
    cylZ(0.16, 0.08, 24, M.iron, g, x, TOPY - 0.16, 0);
    for (const z of [-0.06, 0.06]) box(0.07, 0.3, 0.02, M.iron, x, TOPY - 0.09, z, g, { bevel: 0.004 });
  }
  box(0.1, 0.3, 0.12, M.iron, PX + 0.16, 1.5, 0, g, { bevel: 0.01 });
  const plat = new THREE.Group();
  g.add(plat);
  box(2.3, 0.14, 1.7, M.wood, 0, -0.07, 0, plat, { bevel: 0.02 });
  for (const s of [-1, 1]) {
    box(0.1, 2.3, 0.1, M.post, s * 1.06, 1.15, 0, plat, { bevel: 0.01 });
    box(0.06, 0.9, 0.06, M.post, s * 1.06, 0.45, -0.8, plat, { bevel: 0.008 });
  }
  box(2.3, 0.14, 0.14, M.post, 0, 2.35, 0, plat, { bevel: 0.015 });
  box(2.2, 0.06, 0.06, M.post, 0, 0.9, -0.8, plat, { bevel: 0.008 });
  for (const [x, z, sz] of [[-0.65, -0.4, 0.55], [0.6, -0.45, 0.45], [-0.6, 0.35, 0.36]]) box(sz, sz, sz, M.wood, x, sz / 2, z, plat, { bevel: 0.02, uvShift: [x, z] });
  mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.55, 20), M.wood, plat, 0.55, 0.275, 0.35);
  for (const y of [0.1, 0.28, 0.46]) mesh(new THREE.CylinderGeometry(0.207, 0.207, 0.035, 20), M.iron, plat, 0.55, y, 0.35);
  const spring = mesh(new THREE.TorusGeometry(0.95, 0.03, 8, 32, Math.PI), M.iron, plat, 0, 2.42, 0);
  spring.scale.y = 0.32;
  const pawls = [-1, 1].map((s) => box(0.24, 0.07, 0.1, M.iron, s * 0.98, 2.47, 0, plat, { bevel: 0.01 }));
  const line = () => mesh(new THREE.CylinderGeometry(0.026, 0.026, 1, 8).translate(0, -0.5, 0), M.hemp, g);
  const up = line(), side = line(), top = mesh(new THREE.CylinderGeometry(0.026, 0.026, PUL[1], 8).rotateZ(Math.PI / 2), M.hemp, g, PUL[1] / 2, TOPY + 0.0, 0);
  top.position.y = TOPY - 0.0;
  up.position.set(0, TOPY, 0);
  side.position.set(PUL[1] + 0.16, TOPY - 0.16, 0);
  side.scale.y = TOPY - 0.16 - 1.6;
  const set = (y, cut = 0) => {
    plat.position.y = y;
    spring.scale.y = 0.32 - 0.22 * cut;
    pawls.forEach((p, i) => { p.position.x = (i ? 1 : -1) * (0.98 + 0.17 * cut); });
    up.scale.y = Math.max(0.05, (TOPY - y - 2.42 - 0.95 * (0.32 - 0.22 * cut)) * (1 - 0.6 * cut));
  };
  set(2.4);
  return { group: g, platform: plat, spring, pawls, rope: up, set };
}
