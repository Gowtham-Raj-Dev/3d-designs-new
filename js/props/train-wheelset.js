/** Cone wheelset on track and the blue coach: from Short 22 (how a train turns without steering). */
import { THREE, clamp01, ease, lerp, hash } from "/core.js";
import { V3, std, mesh, group, canvasTex } from "/kit/shapes-a.js";

const bx = (w, h, d, m, x, y, z, parent, shadow = true) => { const o = mesh(new THREE.BoxGeometry(w, h, d), m, shadow); o.position.set(x, y, z); parent?.add(o); return o; };
// ───────────── dimensions (toy scale: gauge = 1) ─────────────
const G = 1.0, HALF = G / 2;
const SLP = 0.08; // sleeper top
const RT = SLP + 0.145; // rail top
const HEAD_W = 0.05;
const TW = 0.18; // tread width
const FE = 0.09; // the tread's flange-side edge sits FE inside the rail centre (wheelset centred)
const R0 = 0.39; // flat wheel radius (= cone radius at the rail centre)
const R1 = 0.44, R2 = 0.34; // cone: flange side (big), outer side (small) — exaggerated for the eye
const RF = 0.5; // flange radius
const S_MAX = 0.055; // biggest sideways shift we show
/** Straight track along -z; u = metres travelled. */
const pathAt = (u) => ({ x: 0, z: -u, dx: 0, dz: -1 });
const curveness = () => 0;
const yawOf = (dx, dz) => Math.atan2(-dx, -dz);
/** Contact radius at distance d from the tread's flange-side edge; m = 0 flat, 1 cone. */
const rAt = (d, m) => lerp(R0, R1 - ((R1 - R2) * d) / TW, m);

const MAT = {};
function mats() {
  if (MAT.tread) return MAT;
  const DS = THREE.DoubleSide;
  // Steel wheel: a bright machined tread and flange, a darker rim, a painted dished web with
  // one white workshop stripe (so the spin reads), a machined hub.
  MAT.tread = std(0xd9dfe6, { metalness: 0.6, roughness: 0.22 });
  MAT.flange = std(0xc3cad2, { metalness: 0.6, roughness: 0.26, side: DS });
  MAT.rim = std(0x8f99a4, { metalness: 0.5, roughness: 0.38, side: DS });
  MAT.web = std(0xffffff, {
    metalness: 0.3,
    roughness: 0.5,
    side: DS,
    map: canvasTex(512, (g, s) => {
      g.fillStyle = "#5f6874";
      g.fillRect(0, 0, s, s);
      for (let i = 0; i < 260; i++) {
        const v = Math.round(84 + hash(i, 61) * 30);
        g.fillStyle = `rgba(${v},${v + 6},${v + 14},0.35)`;
        g.fillRect(hash(i, 62) * s, hash(i, 63) * s, 2 + hash(i, 64) * 30, 1 + hash(i, 65) * 3);
      }
      g.fillStyle = "#f4f6f8";
      g.fillRect(0, 0, s * 0.014, s);
      g.fillStyle = "#ffcf33";
      g.fillRect(s * 0.5, s * 0.55, s * 0.012, s * 0.45);
    }),
  });
  MAT.hub = std(0x6d7681, { metalness: 0.55, roughness: 0.32, side: DS });
  MAT.axle = std(0xa7b0ba, { metalness: 0.6, roughness: 0.3 });
  MAT.box = std(0x2e343e, { metalness: 0.2, roughness: 0.5 });
  MAT.bolt = std(0xc2c9d1, { metalness: 0.65, roughness: 0.3 });
  MAT.railHead = std(0xe9edf2, { metalness: 0.6, roughness: 0.18 });
  MAT.railBody = std(0x7d5643, { roughness: 0.82 });
  MAT.sleeper = std(0xffffff, {
    roughness: 0.92,
    map: canvasTex(256, (g, s) => {
      g.fillStyle = "#bdb8ae";
      g.fillRect(0, 0, s, s);
      for (let i = 0; i < 1400; i++) {
        const v = Math.round(150 + hash(i, 51) * 70);
        g.fillStyle = `rgba(${v},${v - 3},${v - 9},0.55)`;
        g.fillRect(hash(i, 52) * s, hash(i, 53) * s, 1 + hash(i, 54) * 3, 1 + hash(i, 55) * 3);
      }
    }),
  });
  MAT.clip = std(0x2b3038, { metalness: 0.35, roughness: 0.45 });
  MAT.pad = std(0x1c1e22, { roughness: 0.9 });
  MAT.body = std(0x2c62c4, { roughness: 0.34, metalness: 0.1 });
  MAT.band = std(0xf1e3c6, { roughness: 0.5 });
  MAT.win = std(0x15202f, { roughness: 0.08, metalness: 0.3 });
  MAT.winFrame = std(0xdde2e8, { roughness: 0.35, metalness: 0.4 });
  MAT.door = std(0x234f9a, { roughness: 0.45 });
  MAT.roof = std(0xbfc6ce, { roughness: 0.45, metalness: 0.25 });
  MAT.frame = std(0x2f343d, { roughness: 0.6, metalness: 0.15 });
  MAT.bellow = std(0x1d2026, { roughness: 0.85 });
  MAT.spring = std(0x4a515b, { roughness: 0.45, metalness: 0.3 });
  return MAT;
}
// Real rail cross-sections (x = sideways, y = up from the sleeper top), counter-clockwise.
const RAIL_BODY = [[-0.065, 0], [0.065, 0], [0.065, 0.011], [0.017, 0.027], [0.012, 0.036], [0.012, 0.08], [0.024, 0.094], [-0.024, 0.094], [-0.012, 0.08], [-0.012, 0.036], [-0.017, 0.027], [-0.065, 0.011]];
const RAIL_HEAD = (() => {
  const p = [[-0.025, 0.092], [0.025, 0.092], [0.026, 0.126]];
  for (let i = 1; i < 12; i++) {
    const a = (i / 12) * Math.PI;
    p.push([0.026 * Math.cos(a), 0.126 + 0.019 * Math.pow(Math.sin(a), 0.6)]);
  }
  p.push([-0.026, 0.126]);
  return p;
})();
/** A profile extruded along a straight piece (local -z, length len), at sideways x0. */
function straightProfile(prof, len, x0, m) {
  const s = new THREE.Shape(prof.map(([x, y]) => new THREE.Vector2(x, y)));
  const g = new THREE.ExtrudeGeometry(s, { depth: len, bevelEnabled: false, curveSegments: 4 });
  const o = mesh(g, m);
  o.position.set(x0, SLP, -len);
  return o;
}
// ───────────── wheels ─────────────
/** One wheel, local +x = outward (flange side at x = 0). setCone(m): 0 flat → 1 cone (morphs the tread). */
/** A lathe surface from [[radius, axial], …] (axial +x = outward); open polylines keep crisp edges. */
function lath(pts, m, seg = 56, shadow = true) {
  const o = mesh(new THREE.LatheGeometry(pts.map(([r, a]) => new THREE.Vector2(r, a)), seg), m, shadow);
  o.rotation.z = -Math.PI / 2; // lathe +y → +x
  return o;
}
const RIM_IN = 0.3;
function makeWheel(treadMat, flangeMat) {
  const M = mats();
  const w = new THREE.Group();
  const geo = new THREE.CylinderGeometry(R0, R0, TW, 64, 1, true);
  const base = geo.attributes.position.array.slice();
  const tread = mesh(geo, treadMat || M.tread);
  tread.rotation.z = -Math.PI / 2; // +y (top, small end) → +x (outer side)
  tread.position.x = TW / 2;
  // Flange: a rounded lip on the inner edge of the rim.
  const flange = lath([[RIM_IN - 0.01, -0.04], [RF - 0.03, -0.04], [RF - 0.008, -0.033], [RF, -0.02], [RF - 0.006, -0.008], [RF - 0.03, 0], [R1 + 0.004, 0.0], [RIM_IN - 0.01, 0.0], [RIM_IN - 0.01, -0.04]], flangeMat || M.flange, 64);
  // Rim: the outer face (scales with the tread's small end) and the inside of the rim.
  const rimFace = lath([[R0, TW], [RIM_IN, TW]], M.rim, 64, false);
  const rimIn = lath([[RIM_IN, TW], [RIM_IN, -0.04]], M.rim, 72, false);
  // Dished web (painted, one white stripe), both faces.
  const webOut = lath([[RIM_IN, 0.13], [0.26, 0.122], [0.215, 0.092], [0.17, 0.066], [0.135, 0.068]], M.web, 72);
  const webIn = lath([[0.135, 0.02], [0.17, 0.016], [0.215, 0.042], [0.26, 0.074], [RIM_IN, 0.088]], M.web, 72);
  // Hub boss with its end faces, six bolts.
  const hub = new THREE.Group();
  hub.add(lath([[0.135, -0.07], [0.135, 0.2]], M.hub, 48), lath([[0.135, 0.2], [0.06, 0.2]], M.hub, 48), lath([[0.06, -0.07], [0.135, -0.07]], M.hub, 48, false));
  const boltG = new THREE.CylinderGeometry(0.014, 0.014, 0.02, 8);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const b = mesh(boltG, M.bolt, false);
    b.rotation.z = -Math.PI / 2;
    b.position.set(0.21, Math.cos(a) * 0.105, Math.sin(a) * 0.105);
    hub.add(b);
  }
  w.add(tread, flange, rimFace, rimIn, webOut, webIn, hub);
  const face = rimFace;
  let mm = -1;
  return {
    group: w,
    tread,
    flange,
    setCone(m) {
      if (Math.abs(m - mm) < 1e-4) return;
      mm = m;
      const p = geo.attributes.position.array;
      const fTop = lerp(1, R2 / R0, m), fBot = lerp(1, R1 / R0, m);
      for (let i = 0; i < p.length; i += 3) {
        const f = base[i + 1] > 0 ? fTop : fBot;
        p[i] = base[i] * f;
        p[i + 2] = base[i + 2] * f;
      }
      geo.attributes.position.needsUpdate = true;
      geo.computeVertexNormals();
      geo.computeBoundingSphere();
      face.scale.set(fTop, 1, fTop); // lathe local y = the axle direction: keep it
    },
  };
}
/**
 * A wheelset: two wheels + one solid axle. group (position, yaw) → roll (tilt) → spin (rolling).
 * place(P, s, dist): on the track point P, shifted s sideways (+ = right), rolled dist along.
 */
function wheelset(scene, { cone = 1, treadMat = null, flangeMat = null } = {}) {
  const M = mats();
  const group = new THREE.Group(), roll = new THREE.Group(), spin = new THREE.Group();
  group.add(roll);
  roll.add(spin);
  const R = makeWheel(treadMat, flangeMat), Lw = makeWheel(treadMat, flangeMat);
  R.group.position.x = HALF - FE;
  Lw.group.position.x = -(HALF - FE);
  Lw.group.rotation.y = Math.PI;
  const axle = mesh(new THREE.CylinderGeometry(0.055, 0.055, 1.44, 32), M.axle);
  axle.rotation.z = Math.PI / 2;
  spin.add(R.group, Lw.group, axle);
  // Axle boxes (bearing housings) outside each wheel: they hold still while the wheels spin.
  const boxes = new THREE.Group();
  for (const side of [1, -1]) {
    const xb = side * (HALF - FE + 0.265);
    const hb = mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.1, 32), M.box);
    hb.rotation.z = Math.PI / 2;
    hb.position.x = xb;
    const cap = mesh(new THREE.CylinderGeometry(0.065, 0.07, 0.025, 32), M.box, false);
    cap.rotation.z = Math.PI / 2;
    cap.position.x = xb + side * 0.06;
    const lug = mesh(new THREE.BoxGeometry(0.1, 0.05, 0.22), M.box);
    lug.position.set(xb, 0.07, 0);
    boxes.add(hb, cap, lug);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + 0.6;
      const b = mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.02, 8), M.bolt, false);
      b.rotation.z = Math.PI / 2;
      b.position.set(xb + side * 0.075, Math.cos(a) * 0.045, Math.sin(a) * 0.045);
      boxes.add(b);
    }
  }
  roll.add(boxes);
  scene.add(group);
  R.setCone(cone);
  Lw.setCone(cone);
  return {
    group, roll, spin,
    /** On the track point P, shifted s sideways, rolled dist along: the two wheels then ride on different radii. */
    place(P, s, dist) {
      const rR = rAt(FE - s, cone), rL = rAt(FE + s, cone);
      group.position.set(P.x + s, RT + (rR + rL) / 2, P.z);
      group.rotation.y = yawOf(P.dx, P.dz);
      roll.rotation.z = Math.asin((rR - rL) / G);
      spin.rotation.x = -dist / R0;
    },
  };
}

/** The wheelset on a short straight track. */
export function coneWheelset() {
  const out = group(), g = group(out), M = mats(), LEN = 2.3;
  for (const s of [1, -1]) for (const [prof, m] of [[RAIL_BODY, M.railBody], [RAIL_HEAD, M.railHead]]) {
    const r = straightProfile(prof, LEN, s * HALF, m);
    r.position.z = -LEN / 2;
    g.add(r);
  }
  for (let i = -2; i <= 2; i++) {
    bx(1.72, 0.075, 0.2, M.sleeper, 0, SLP - 0.0375, i * 0.46, g);
    for (const s of [1, -1]) for (const d of [1, -1]) bx(0.035, 0.03, 0.08, M.clip, s * HALF + d * 0.08, SLP + 0.015, i * 0.46, g);
  }
  const w = wheelset(g);
  const roll = (z, s, yaw = 0) => { w.place({ x: 0, z, dx: 0, dz: -1 }, s, -z); w.group.rotation.y = yaw; };
  roll(0, 0);
  return { group: out, wheels: w.group, tilt: w.roll, spin: w.spin, roll };
}

// ───────────── the coach ─────────────
const BY = 1.12; // body bottom
const WS_OFF = [1.7, 0.8, -0.8, -1.7];
function coach(scene) {
  const M = mats();
  const body = new THREE.Group();
  // Body shell: a rounded-corner section (slightly tumbled-in sides) extruded along the coach.
  const sec = new THREE.Shape();
  sec.moveTo(-0.7, 0);
  sec.lineTo(0.7, 0);
  sec.quadraticCurveTo(0.75, 0, 0.75, 0.06);
  sec.lineTo(0.76, 1.08);
  sec.quadraticCurveTo(0.76, 1.15, 0.7, 1.15);
  sec.lineTo(-0.7, 1.15);
  sec.quadraticCurveTo(-0.76, 1.15, -0.76, 1.08);
  sec.lineTo(-0.75, 0.06);
  sec.quadraticCurveTo(-0.75, 0, -0.7, 0);
  const shellG = new THREE.ExtrudeGeometry(sec, { depth: 3.9, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.02, bevelSegments: 3, curveSegments: 6 });
  const shellM = mesh(shellG, M.body);
  shellM.position.set(0, BY, -1.95);
  body.add(shellM);
  const SX = 0.785; // just outside the side wall
  for (const side of [1, -1]) {
    bx(0.012, 0.09, 3.7, M.band, side * SX, BY + 0.4, 0, body, false);
    bx(0.012, 0.035, 3.7, M.band, side * SX, BY + 0.98, 0, body, false);
    for (let i = 0; i < 5; i++) {
      const z = -1.2 + i * 0.6;
      bx(0.014, 0.4, 0.5, M.winFrame, side * SX, BY + 0.71, z, body, false);
      bx(0.018, 0.33, 0.43, M.win, side * (SX + 0.002), BY + 0.71, z, body, false);
      bx(0.02, 0.02, 0.43, M.winFrame, side * (SX + 0.004), BY + 0.75, z, body, false);
    }
    for (const z of [-1.72, 1.72]) {
      bx(0.014, 0.9, 0.32, M.door, side * SX, BY + 0.5, z, body, false);
      bx(0.018, 0.26, 0.16, M.win, side * (SX + 0.002), BY + 0.75, z, body, false);
      bx(0.03, 0.4, 0.02, M.winFrame, side * (SX + 0.01), BY + 0.55, z + 0.19, body, false);
    }
    // Skirt and under-frame boxes.
    bx(0.02, 0.14, 2.0, M.frame, side * 0.62, BY - 0.12, 0, body);
  }
  for (const z of [-1.99, 1.99]) {
    bx(0.42, 0.32, 0.02, M.win, 0, BY + 0.74, z, body, false);
    bx(0.9, 0.95, 0.12, M.bellow, 0, BY + 0.52, z * 1.03, body);
    bx(1.0, 0.06, 0.04, M.band, 0, BY + 0.4, z * 1.005, body, false);
  }
  const roofG = new THREE.CylinderGeometry(0.775, 0.775, 3.96, 48, 1, false, Math.PI / 2, Math.PI);
  roofG.rotateX(Math.PI / 2);
  roofG.scale(1, 0.3, 1);
  const roof = mesh(roofG, M.roof);
  roof.position.y = BY + 1.15;
  body.add(roof);
  for (let i = 0; i < 4; i++) {
    const v = mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.08, 20), M.roof);
    v.position.set(0, BY + 1.39, -1.35 + i * 0.9);
    body.add(v);
  }
  bx(1.3, 0.12, 3.5, M.frame, 0, BY - 0.06, 0, body);
  bx(0.7, 0.22, 0.9, M.frame, 0.1, BY - 0.22, 0, body);
  scene.add(body);
  const bogies = [0, 1].map(() => {
    const b = new THREE.Group();
    const yc = RT + R0;
    for (const side of [1, -1]) {
      bx(0.09, 0.2, 1.55, M.frame, side * 0.73, yc + 0.02, 0, b);
      for (const z of [-0.45, 0.45]) bx(0.15, 0.17, 0.2, M.frame, side * 0.73, yc, z, b);
      for (const z of [-0.25, 0.25]) {
        const sp = mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.2, 14), M.spring);
        sp.position.set(side * 0.73, yc + 0.22, z);
        b.add(sp);
      }
    }
    bx(1.46, 0.12, 0.34, M.frame, 0, yc + 0.17, 0, b);
    bx(1.3, 0.07, 0.5, M.frame, 0, BY - 0.15, 0, b);
    scene.add(b);
    return b;
  });
  const ws = WS_OFF.map(() => wheelset(scene, { cone: 1 }));
  const place = (z, sway = 0) => {
    ws.forEach((w, i) => w.place(pathAt(-z + WS_OFF[i]), 0, -z));
    bogies.forEach((b, i) => (b.position.z = z + (i ? 1.25 : -1.25)));
    body.position.set(sway * 0.35, 0, z);
    body.rotation.z = sway * 0.12;
  };
  place(0);
  return { body, bogies, spins: ws.map((w) => w.spin), wheels: ws.map((w) => w.group), place };
}
export function blueCoach() {
  const out = group(), g = group(out), c = coach(g);
  g.position.y = RF - R0 - RT; // the flanges just touch the floor
  return { group: out, ...c };
}
