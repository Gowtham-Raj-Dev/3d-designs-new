/** Ceiling fan, its capacitor and its motor: from Short 25 (why a fan stops when the capacitor fails). */
import { THREE, lerp } from "/core.js";
import { V2, V3, std, mesh, group, tex, shell, lathe } from "/kit/shapes-a.js";

let MAT = null;
function mats() {
  if (MAT) return MAT;
  // Brushed steel face (fine circular brush marks + soft noise) and a laminated side (thin stacked plates).
  const brushed = tex(512, (g, s, rnd) => {
    g.fillStyle = "#b9c3d1";
    g.fillRect(0, 0, s, s);
    for (let i = 0; i < 2600; i++) {
      const x = rnd() * s, y = rnd() * s, l = 6 + rnd() * 30;
      g.strokeStyle = rnd() > 0.5 ? "rgba(255,255,255,.10)" : "rgba(60,72,92,.10)";
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + l, y + (rnd() - 0.5) * 2);
      g.stroke();
    }
  }, { repeat: [0.8, 0.8] });
  const lam = tex(256, (g, s) => {
    g.fillStyle = "#aeb9c8";
    g.fillRect(0, 0, s, s);
    const n = 32;
    for (let i = 0; i < n; i++) {
      const y = (i * s) / n;
      g.fillStyle = "#6f7c90";
      g.fillRect(0, y, s, 2);
      g.fillStyle = "rgba(255,255,255,.35)";
      g.fillRect(0, y + 3, s, 1);
    }
  }, { repeat: [24, 1] });
  MAT = {
    steel: std(0xffffff, { roughness: 0.34, metalness: 0.45, map: brushed }),
    steelSide: std(0xffffff, { roughness: 0.42, metalness: 0.4, map: lam }),
    steelDark: std(0x5d6b80, { roughness: 0.5, metalness: 0.3 }),
    rotorIron: std(0x6c7787, { roughness: 0.42, metalness: 0.45, map: brushed }),
    chrome: std(0xdfe5ee, { roughness: 0.18, metalness: 0.85 }),
    gold: std(0xd9a441, { roughness: 0.3, metalness: 0.75 }),
    rotorSide: std(0xffffff, {
      roughness: 0.4,
      map: tex(256, (g, s) => {
        g.fillStyle = "#c3ccd8";
        g.fillRect(0, 0, s, s);
        for (let i = 0; i < 16; i++) {
          g.fillStyle = "#8f9db0";
          g.fillRect((i * s) / 16, 0, s / 40, s);
          g.fillStyle = "rgba(255,255,255,.35)";
          g.fillRect((i * s) / 16 + s / 40, 0, s / 120, s);
        }
      }),
    }),
    rotorFace: std(0xdfe6ef, { roughness: 0.35 }),
    alu: std(0xeef2f7, { roughness: 0.3 }),
    mark: std(0xffc531, { roughness: 0.4 }),
    shaft: std(0x3b4252, { roughness: 0.3, metalness: 0.3 }),
    plate1: std(0xff7a1a, { roughness: 0.4 }),
    plate2: std(0x2a7bff, { roughness: 0.4 }),
    capBody: std(0x1d3f94, { roughness: 0.35 }),
    capBand: std(0xf4f6fa, { roughness: 0.4 }),
    capTop: std(0x101a33, { roughness: 0.5 }),
    wireR: std(0xe0322b, { roughness: 0.45 }),
    wireK: std(0x23262e, { roughness: 0.45 }),
    // Fan and room
    fanWhite: new THREE.MeshPhysicalMaterial({ color: 0xf7f5ef, roughness: 0.28, metalness: 0, clearcoat: 0.8, clearcoatRoughness: 0.2, side: THREE.DoubleSide }),
    fanInside: std(0xd9dde3, { roughness: 0.7, side: THREE.DoubleSide }),
    blade: new THREE.MeshPhysicalMaterial({ color: 0x2d63c8, roughness: 0.3, metalness: 0.25, clearcoat: 1, clearcoatRoughness: 0.12 }),
    trim: std(0xffc531, { roughness: 0.4 }),
    arm: std(0xd3d9e2, { roughness: 0.2, metalness: 0.85 }),
  };
  return MAT;
}
/** Copper winding: horizontal turns, so they wrap round the pole. Each coil set has its own material (glow). */
let COPPER = null;
function copperMat(emissive) {
  if (!COPPER)
    COPPER = tex(256, (g, s) => {
      // Enamelled copper wire turns: a dark gap, a body and a bright highlight per turn.
      g.fillStyle = "#c66a26";
      g.fillRect(0, 0, s, s);
      const n = 22;
      for (let i = 0; i < n; i++) {
        const y = (i * s) / n, h = s / n;
        const gr = g.createLinearGradient(0, y, 0, y + h);
        gr.addColorStop(0, "#7a3410");
        gr.addColorStop(0.25, "#c8682a");
        gr.addColorStop(0.5, "#ffc08a");
        gr.addColorStop(0.75, "#c8682a");
        gr.addColorStop(1, "#7a3410");
        g.fillStyle = gr;
        g.fillRect(0, y, s, h);
      }
    }, { repeat: [1, 4] });
  return std(0xffffff, { roughness: 0.3, metalness: 0.5, map: COPPER, emissive, emissiveIntensity: 0 });
}

/** A rounded rectangle shape (w × d, corner r), centred. */
function rrShape(w, d, r) {
  const s = new THREE.Shape();
  s.moveTo(-w / 2 + r, -d / 2);
  s.lineTo(w / 2 - r, -d / 2);
  s.quadraticCurveTo(w / 2, -d / 2, w / 2, -d / 2 + r);
  s.lineTo(w / 2, d / 2 - r);
  s.quadraticCurveTo(w / 2, d / 2, w / 2 - r, d / 2);
  s.lineTo(-w / 2 + r, d / 2);
  s.quadraticCurveTo(-w / 2, d / 2, -w / 2, d / 2 - r);
  s.lineTo(-w / 2, -d / 2 + r);
  s.quadraticCurveTo(-w / 2, -d / 2, -w / 2 + r, -d / 2);
  return s;
}
/** A wound coil block: rounded, turns stacked along local y (height h), centred at 0. */
let COILGEO = null;
function coilGeo() {
  if (COILGEO) return COILGEO;
  const h = 0.22;
  const g = new THREE.ExtrudeGeometry(rrShape(0.42, DEPTH + 0.1, 0.1), { depth: h, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 3, curveSegments: 10 });
  g.rotateX(-Math.PI / 2);
  g.translate(0, -h / 2, 0);
  COILGEO = g;
  return g;
}

/** A rounded little box (the capacitor). */
function capBox(w, h, d) {
  const M = mats();
  const g = new THREE.Group();
  const s = new THREE.Shape();
  const r = Math.min(w, d) * 0.22;
  s.moveTo(-w / 2 + r, -d / 2);
  s.lineTo(w / 2 - r, -d / 2);
  s.quadraticCurveTo(w / 2, -d / 2, w / 2, -d / 2 + r);
  s.lineTo(w / 2, d / 2 - r);
  s.quadraticCurveTo(w / 2, d / 2, w / 2 - r, d / 2);
  s.lineTo(-w / 2 + r, d / 2);
  s.quadraticCurveTo(-w / 2, d / 2, -w / 2, d / 2 - r);
  s.lineTo(-w / 2, -d / 2 + r);
  s.quadraticCurveTo(-w / 2, -d / 2, -w / 2 + r, -d / 2);
  const body = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: true, bevelThickness: h * 0.04, bevelSize: h * 0.04, bevelSegments: 2, curveSegments: 10 });
  body.rotateX(-Math.PI / 2);
  body.translate(0, -h / 2, 0);
  g.add(mesh(body, M.capBody));
  const band = mesh(new THREE.BoxGeometry(w * 1.02, h * 0.22, d * 1.02), M.capBand, false);
  band.position.y = h * 0.05;
  g.add(band);
  const top = mesh(new THREE.BoxGeometry(w * 0.9, h * 0.06, d * 0.8), M.capTop, false);
  top.position.y = h / 2 + h * 0.04;
  g.add(top);
  return g;
}
/** A wire along points, as a tube. */
function wire(pts, mat, r = 0.022) {
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => new V3(...p)));
  const m = mesh(new THREE.TubeGeometry(curve, 48, r, 10, false), mat, false);
  m.userData.curve = curve;
  return m;
}
const RING_O = 1.2, RING_I = 0.9, DEPTH = 0.5, ROT_R = 0.47;

export function ceilingFan() {
  const out = group(), M = mats(), FAN_Y = 0, scene = group(out);
  const g = new THREE.Group();
  g.position.y = FAN_Y;
  scene.add(g);
  // Canopy, cut open at the front so the capacitor inside shows.
  const cp = shell([[0.05, 0], [0.15, 0.03], [0.21, 0.11], [0.22, 0.2]], 0.012);
  const canopy = lathe(cp.section, M.fanWhite, [0.95, Math.PI * 2 - 1.9]);
  canopy.castShadow = true;
  g.add(canopy);
  const cap = capBox(0.15, 0.1, 0.075);
  cap.position.set(0, 0.11, 0.1);
  g.add(cap);
  // Downrod, two wires down its front.
  const rod = mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.62, 24), M.fanWhite);
  rod.position.y = -0.28;
  g.add(rod);
  const wpath = (sx) => [[sx * 0.03, 0.06, 0.1], [sx * 0.018, -0.02, 0.05], [sx * 0.016, -0.3, 0.042], [sx * 0.016, -0.55, 0.042]];
  const wr = wire(wpath(-1), M.wireR, 0.008), wk = wire(wpath(1), M.wireK, 0.008);
  g.add(wr, wk);
  // Ceiling plate under the canopy, and a chrome coupling where the rod meets the motor.
  const plate = mesh(new THREE.CylinderGeometry(0.235, 0.235, 0.012, 48), M.fanWhite, false);
  plate.position.y = 0.195;
  g.add(plate);
  const MY = -0.66;
  const coup = mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.07, 24), M.chrome, false);
  coup.position.y = MY + 0.17;
  g.add(coup);
  // Motor housing: one smooth turned body (a lathe profile), a gold trim band, a chrome finial.
  
  const prof = [[0.0005, 0.15], [0.07, 0.15], [0.16, 0.13], [0.26, 0.09], [0.315, 0.05], [0.33, 0.01], [0.33, -0.04], [0.31, -0.08], [0.24, -0.13], [0.13, -0.165], [0.0005, -0.18]].reverse().map(([r, y]) => new V2(r, y));
  const house = lathe(prof, M.fanWhite, [0, Math.PI * 2], 72);
  house.position.y = MY;
  g.add(house);
  const trim = mesh(new THREE.TorusGeometry(0.333, 0.016, 12, 72), M.gold, false);
  trim.rotation.x = Math.PI / 2;
  trim.position.y = MY - 0.015;
  g.add(trim);
  const trim2 = mesh(new THREE.TorusGeometry(0.29, 0.008, 8, 72), M.gold, false);
  trim2.rotation.x = Math.PI / 2;
  trim2.position.y = MY + 0.075;
  g.add(trim2);
  const fin = mesh(new THREE.SphereGeometry(0.04, 20, 14), M.chrome, false);
  fin.position.y = MY - 0.2;
  g.add(fin);
  // Blades: chrome brackets + tapered, rounded blades (extruded, bevelled), slightly pitched.
  const bs = new THREE.Shape();
  bs.moveTo(0.34, -0.055);
  bs.lineTo(1.3, -0.1);
  bs.quadraticCurveTo(1.46, -0.1, 1.46, 0);
  bs.quadraticCurveTo(1.46, 0.1, 1.3, 0.1);
  bs.lineTo(0.34, 0.055);
  bs.quadraticCurveTo(0.3, 0, 0.34, -0.055);
  const bgeo = new THREE.ExtrudeGeometry(bs, { depth: 0.01, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.006, bevelSegments: 2, curveSegments: 12 });
  bgeo.rotateX(Math.PI / 2);
  const blades = new THREE.Group();
  blades.position.y = MY - 0.03;
  g.add(blades);
  for (let i = 0; i < 3; i++) {
    const b = new THREE.Group();
    b.rotation.y = (i * Math.PI * 2) / 3;
    const armM = mesh(new THREE.BoxGeometry(0.34, 0.022, 0.075), M.arm);
    armM.position.set(0.4, 0.012, 0);
    const pitch = new THREE.Group();
    pitch.rotation.x = 0.13;
    pitch.add(mesh(bgeo, M.blade));
    for (const sx of [0.42, 0.52]) {
      const sc = mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.03, 10), M.chrome, false);
      sc.position.set(sx, 0.02, 0);
      b.add(sc);
    }
    b.add(armM, pitch);
    blades.add(b);
  }
  scene.position.y = 0.92;
  return { group: out, blades, capacitor: cap };
}

/** The little box, with what is written on a real one, and its two wires. */
export function fanCapacitor() {
  const out = group(), M = mats(), g = group(out), b = capBox(0.4, 0.3, 0.24);
  g.position.y = 0.165;
  g.add(b);
  b.children[1].visible = false;
  const label = tex(256, (x, s) => {
    x.fillStyle = "#f4f6fa";
    x.fillRect(0, 0, s, s);
    x.fillStyle = "#1d3f94";
    x.textAlign = "center";
    x.font = "bold 60px Arial, sans-serif";
    x.fillText("2.5 µF", s / 2, 105);
    x.font = "bold 34px Arial, sans-serif";
    x.fillText("FAN CAPACITOR", s / 2, 165, 236);
    x.fillText("440 V AC  50 Hz", s / 2, 212, 236);
  });
  for (const s of [1, -1]) {
    const p = mesh(new THREE.PlaneGeometry(0.33, 0.2), std(0xffffff, { roughness: 0.4, map: label }), false);
    p.position.z = s * 0.1335;
    if (s < 0) p.rotation.y = Math.PI;
    g.add(p);
  }
  const wires = [[-1, M.wireR], [1, M.wireK]].map(([s, m]) => {
    const w = group(g, wire([[s * 0.08, 0.14, 0], [s * 0.09, 0.26, 0], [s * 0.2, 0.36, 0.02], [s * 0.31, 0.3, 0.05], [s * 0.36, 0.2, 0.08]], m, 0.013));
    const tip = mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.05, 8), M.gold, false); // bare copper end
    tip.position.set(s * 0.368, 0.175, 0.087);
    tip.rotation.set(-0.3, 0, s * 0.35);
    w.add(tip);
    return w;
  });
  return { group: out, box: g, wires };
}

function motorRig() {
  const M = mats(), g = group(), coil2 = true;
  // Stator ring (laminated iron: a few grooves round the outside).
  const s = new THREE.Shape();
  s.absarc(0, 0, RING_O, 0, Math.PI * 2, false);
  const hole = new THREE.Path();
  hole.absarc(0, 0, RING_I, 0, Math.PI * 2, true);
  s.holes.push(hole);
  const rg = new THREE.ExtrudeGeometry(s, { depth: DEPTH, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 3, curveSegments: 96 });
  rg.translate(0, 0, -DEPTH / 2);
  const ring = mesh(rg, [M.steel, M.steelSide]);
  g.add(ring);
  // Four bolts through the stack (front face), like a real stator.
  for (let j = 0; j < 4; j++) {
    const ang = Math.PI / 4 + (j * Math.PI) / 2;
    const b = mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.05, 6), M.chrome, false);
    b.rotation.x = Math.PI / 2;
    b.position.set(Math.cos(ang) * 1.06, Math.sin(ang) * 1.06, DEPTH / 2 + 0.045);
    g.add(b);
  }
  const m1 = copperMat(0xff5a00), m2 = copperMat(0xff6a10);
  const pole = (ang, coilMat, plateMat) => {
    const p = new THREE.Group();
    p.rotation.z = ang - Math.PI / 2;
    const core = mesh(new THREE.BoxGeometry(0.24, 0.36, DEPTH), M.steel);
    core.position.y = 0.74;
    const shoe = mesh(new THREE.BoxGeometry(0.5, 0.06, DEPTH), M.steel);
    shoe.position.y = 0.56;
    const coil = mesh(coilGeo(), coilMat);
    coil.position.y = 0.76;
    const plate = mesh(new THREE.BoxGeometry(0.46, 0.07, 0.02), plateMat, false);
    plate.position.set(0, 0.76, DEPTH / 2 + 0.07);
    p.add(core, shoe, coil, plate);
    g.add(p);
    return p;
  };
  const coilA = [pole(Math.PI / 2, m1, M.plate1), pole(-Math.PI / 2, m1, M.plate1)];
  const coilB = coil2 ? [pole(Math.PI, m2, M.plate2), pole(0, m2, M.plate2)] : [];
  // Rotor: an aluminium-barred drum, end ring, a yellow mark (so turning shows) and the shaft.
  const rotor = new THREE.Group();
  g.add(rotor);
  const drum = mesh(new THREE.CylinderGeometry(ROT_R, ROT_R, 0.56, 64, 1, true), M.rotorSide);
  drum.rotation.x = Math.PI / 2;
  rotor.add(drum);
  for (const z of [0.28, -0.28]) {
    const f = mesh(new THREE.CircleGeometry(ROT_R, 64), M.rotorIron);
    f.position.z = z;
    if (z < 0) f.rotation.y = Math.PI;
    rotor.add(f);
    const er = mesh(new THREE.TorusGeometry(ROT_R - 0.045, 0.045, 12, 64), M.alu, false);
    er.position.z = z;
    rotor.add(er);
  }
  // Cast aluminium cooling fins on the front end ring (they also show the rotor turning).
  for (let j = 0; j < 10; j++) {
    const ang = (j / 10) * Math.PI * 2;
    const fin = mesh(new THREE.BoxGeometry(0.03, 0.1, 0.09), M.alu, false);
    fin.position.set(Math.cos(ang) * (ROT_R - 0.045), Math.sin(ang) * (ROT_R - 0.045), 0.33);
    fin.rotation.z = ang - Math.PI / 2;
    rotor.add(fin);
  }
  const hubR = mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.04, 32), M.alu, false);
  hubR.rotation.x = Math.PI / 2;
  hubR.position.z = 0.29;
  rotor.add(hubR);
  const mark = mesh(new THREE.BoxGeometry(0.11, ROT_R - 0.12, 0.03), M.mark, false);
  mark.position.set(0, (ROT_R - 0.12) / 2 + 0.07, 0.325);
  rotor.add(mark);
  const shaft = mesh(new THREE.CylinderGeometry(0.065, 0.065, 1.0, 24), M.shaft);
  shaft.rotation.x = Math.PI / 2;
  rotor.add(shaft);
  return { group: g, coilA, coilB, rotor };
}
export function fanMotor() {
  const out = group(), m = motorRig(), M = mats();
  m.group.position.y = RING_O + 0.07;
  out.add(m.group);
  for (const s of [-1, 1]) {
    const f = mesh(new THREE.BoxGeometry(0.42, 0.09, DEPTH + 0.1), M.steelDark);
    f.position.set(s * 0.52, 0.045, 0);
    const leg = mesh(new THREE.BoxGeometry(0.14, 0.24, DEPTH), M.steelDark);
    leg.position.set(s * 0.52, 0.18, 0);
    out.add(f, leg);
  }
  return { group: out, rotor: m.rotor, coils: [...m.coilA, ...m.coilB] };
}
