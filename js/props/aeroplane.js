/** Airliner, cabin window and scissor lift: from Short 17 (the tiny hole in the flight window). */
import { THREE, lerp } from "/core.js";
import { V2, V3, std, mesh, box, cyl, group } from "/kit/shapes-a.js";

// ───────────── the airliner (nose at +x while it is built) ─────────────
function mat(color, rough = 0.35, metal = 0.05) {
  return new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal });
}

/** A swept, tapered surface (wing or fin) from a 2D outline, extruded `thick`. */
function surface(points, thick, m) {
  const shape = new THREE.Shape(points.map(([x, y]) => new V2(x, y)));
  const g = new THREE.ExtrudeGeometry(shape, { depth: thick, bevelEnabled: true, bevelThickness: thick * 0.4, bevelSize: thick * 0.4, bevelSegments: 3 });
  g.translate(0, 0, -thick / 2);
  const mesh = new THREE.Mesh(g, m);
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}
function makePlane({ body = 0xffffff, stripe = 0x2a6fdb, tail = 0xff8a1f, window = 0x1b2a41, engine = 0xd9dde3 } = {}) {
  const group = new THREE.Group();
  const M = { body: mat(body, 0.32), stripe: mat(stripe, 0.4), tail: mat(tail, 0.4), win: mat(window, 0.15, 0.2), engine: mat(engine, 0.3, 0.3), dark: mat(0x2b2f36, 0.5) };

  // Fuselage: a lathe profile (radius by position along the body), turned to lie along x.
  const R = 0.36;
  const prof = [[0, -3.0], [0.12, -2.98], [0.2, -2.9], [0.26, -2.6], [0.33, -2.0], [R, -1.2], [R, 1.9], [0.34, 2.35], [0.29, 2.65], [0.2, 2.86], [0.1, 2.97], [0.001, 3.0]];
  const pts = new THREE.SplineCurve(prof.map(([r, y]) => new V2(r, y))).getSpacedPoints(48);
  const fus = new THREE.Mesh(new THREE.LatheGeometry(pts, 64), M.body);
  fus.rotation.z = -Math.PI / 2;
  fus.castShadow = fus.receiveShadow = true;
  group.add(fus);
  // Tail cone tilts up a little: lift the rear by squashing the bottom (cheap: a wedge-shaped cap).
  // Belly stripe and cheat line.
  const band = new THREE.Mesh(new THREE.CylinderGeometry(R + 0.004, R + 0.004, 3.1, 64, 1, true, Math.PI * 0.62, Math.PI * 0.76), M.stripe);
  band.rotation.z = -Math.PI / 2;
  band.position.x = 0.3;
  group.add(band);

  // Cockpit windows: a dark band at the nose.
  const cock = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.16, 32, 1, true, -Math.PI * 0.32, Math.PI * 0.64), M.win);
  cock.rotation.z = -Math.PI / 2;
  cock.rotation.y = 0;
  cock.position.set(2.48, 0.1, 0);
  cock.scale.set(1, 1, 1);
  group.add(cock);

  // Cabin windows: small rounded dark pills along both sides.
  const winG = new THREE.CapsuleGeometry(0.028, 0.03, 4, 10);
  for (const side of [1, -1])
    for (let i = 0; i < 22; i++) {
      const w = new THREE.Mesh(winG, M.win);
      w.position.set(-1.55 + i * 0.16, 0.1, side * (R - 0.004));
      w.rotation.x = Math.PI / 2;
      w.scale.set(1, 0.4, 1);
      group.add(w);
    }

  // Wings (swept back), low on the body.
  const wingPts = [[0.55, 0], [-0.25, 0], [-1.05, 2.7], [-0.75, 2.75]];
  for (const side of [1, -1]) {
    const w = surface(wingPts, 0.05, M.body);
    w.rotation.x = Math.PI / 2;
    w.position.set(0.15, -0.18, 0);
    w.scale.set(1, side, 1);
    w.rotation.z = 0;
    w.rotation.y = 0;
    const holder = new THREE.Group();
    holder.add(w);
    holder.rotation.x = side * -0.06; // dihedral
    group.add(holder);
    // Engine under the wing.
    const eng = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.11, 0.55, 32), M.engine);
    eng.rotation.z = -Math.PI / 2;
    eng.position.set(0.25, -0.33, side * 0.95);
    eng.castShadow = true;
    group.add(eng);
    const fan = new THREE.Mesh(new THREE.CircleGeometry(0.11, 32), M.dark);
    fan.rotation.y = Math.PI / 2;
    fan.position.set(0.53, -0.33, side * 0.95);
    group.add(fan);
    const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.12, 0.03), M.body);
    pylon.position.set(0.2, -0.23, side * 0.95);
    group.add(pylon);
    // Tailplane.
    const tp = surface([[0, 0], [-0.4, 0], [-0.62, 1.0], [-0.45, 1.02]], 0.03, M.body);
    tp.rotation.x = Math.PI / 2;
    tp.scale.set(1, side, 1);
    tp.position.set(-2.35, 0.08, 0);
    group.add(tp);
  }
  // Fin.
  const fin = surface([[0, 0], [-0.85, 0], [-1.05, 1.05], [-0.72, 1.07]], 0.035, M.tail);
  fin.position.set(-1.95, 0.22, 0);
  group.add(fin);

  return { group, materials: M };
}

export function airliner() {
  const out = group(), plane = makePlane(), body = group(out, plane.group), M = plane.materials;
  plane.group.rotation.y = -Math.PI / 2; // nose to +z
  const fans = [];
  for (const s of [1, -1]) {
    // Fan blades in each engine.
    const f = group(plane.group);
    f.position.set(0.535, -0.33, s * 0.95);
    for (let i = 0; i < 8; i++) {
      const b = mesh(new THREE.BoxGeometry(0.008, 0.095, 0.03), M.engine, false);
      b.position.y = 0.052;
      const arm = group(f, b);
      arm.rotation.x = (i / 8) * Math.PI * 2;
    }
    const nose = mesh(new THREE.SphereGeometry(0.025, 14, 10), M.body, false);
    f.add(nose);
    fans.push(f);
  }
  // Landing gear: one leg at the nose, two under the wings.
  for (const [x, z] of [[2.05, 0], [-0.25, 0.42], [-0.25, -0.42]]) {
    const leg = cyl(0.018, 0.018, 0.4, M.engine, 12);
    leg.position.set(x, -0.4, z);
    plane.group.add(leg);
    for (const d of [-0.045, 0.045]) {
      const w = cyl(0.075, 0.075, 0.05, M.dark, 24);
      w.rotation.x = Math.PI / 2;
      w.position.set(x, -0.6, z + d);
      plane.group.add(w);
    }
  }
  body.position.y = 0.675;
  return { group: out, body, fans };
}

// ───────────── the window ─────────────
/** Rounded rectangle outline (centred). */
function rr(w, h, r) {
  r = Math.max(0.0005, Math.min(r, w / 2 - 0.0005, h / 2 - 0.0005));
  const s = new THREE.Shape();
  s.moveTo(-w / 2 + r, -h / 2);
  s.lineTo(w / 2 - r, -h / 2);
  s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
  s.lineTo(w / 2, h / 2 - r);
  s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2);
  s.lineTo(-w / 2 + r, h / 2);
  s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r);
  s.lineTo(-w / 2, -h / 2 + r);
  s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
  return s;
}
const WW = 0.28, WH = 0.38, R = 0.105; // the window and its round corners
/** A rounded panel (w × h, corner r) with an opening (iw × ih, corner ir), d thick, centred. */
function panel(w, h, r, iw, ih, ir, d) {
  const s = rr(w, h, r);
  if (iw) s.holes.push(rr(iw, ih, ir));
  const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 16 });
  return g.translate(0, 0, -d / 2);
}
/** Fuselage skin, 1 texture per metre: off-white, panel seams with rivets, a blue band low down. */
function skinTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 512;
  const g = c.getContext("2d");
  g.fillStyle = "#eef1f5";
  g.fillRect(0, 0, 512, 512);
  g.fillStyle = "#2a6fdb";
  g.fillRect(0, 300, 512, 46);
  g.fillStyle = "#ff8a1f";
  g.fillRect(0, 352, 512, 10);
  g.strokeStyle = "rgba(90,104,126,.35)";
  g.lineWidth = 2;
  for (const x of [0, 256]) {
    g.beginPath();
    g.moveTo(x + 1, 0);
    g.lineTo(x + 1, 512);
    g.stroke();
  }
  g.beginPath();
  g.moveTo(0, 2);
  g.lineTo(512, 2);
  g.stroke();
  g.fillStyle = "rgba(90,104,126,.45)";
  for (let y = 10; y < 512; y += 22) for (const x of [9, 265]) g.fillRect(x, y, 3, 3);
  for (let x = 10; x < 512; x += 22) g.fillRect(x, 9, 3, 3);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
const paneMat = (color, opacity) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.04, clearcoat: 1, clearcoatRoughness: 0.05, transparent: true, opacity, side: THREE.DoubleSide, depthWrite: false });
const mats = () => ({
  skin: std(0xffffff, { roughness: 0.42, map: skinTexture() }),
  trim: std(0x3b4252, { roughness: 0.7 }),
  lining: std(0xf3e1c0, { roughness: 0.85 }),
  rim: std(0x2a78c8, { roughness: 0.4 }),
  hole: std(0x0d1420, { roughness: 0.8 }),
  ring: std(0xffd23c, { roughness: 0.4, emissive: 0xffa000, emissiveIntensity: 0.4 }),
  air: std(0x3fa9f5, { roughness: 0.3, emissive: 0x0f4e8a, emissiveIntensity: 0.4 }),
});
/** The breather hole: a dark spot with a bright ring. */
function breather(M, s = 1) {
  const h = group(null, mesh(new THREE.CylinderGeometry(0.0075 * s, 0.0075 * s, 0.014, 24).rotateX(Math.PI / 2), M.hole, false));
  for (const z of [-0.007, 0.007]) {
    const t = mesh(new THREE.TorusGeometry(0.0095 * s, 0.0026 * s, 10, 32), M.ring, false);
    t.position.z = z;
    h.add(t);
  }
  return h;
}

/** The whole window seen from the seat: cabin lining, three panes, fuselage skin. */
export function flightWindow() {
  const M = mats(), out = group(), g = group(out);
  g.position.y = 0.39;
  const layer = (z, ...kids) => { const l = group(g, ...kids); l.position.z = z; return l; };
  const pane = (tint, a, d) => {
    const p = mesh(panel(WW + 0.02, WH + 0.02, R + 0.01, 0, 0, 0, d), paneMat(tint, a), false);
    const rim = mesh(panel(WW + 0.03, WH + 0.03, R + 0.015, WW + 0.012, WH + 0.012, R + 0.006, d + 0.003), M.rim, false);
    return [p, rim];
  };
  const skin = layer(-0.07, mesh(panel(0.62, 0.78, 0.05, WW, WH, R, 0.02), M.skin));
  const outer = layer(-0.045, ...pane(0x5fbfff, 0.42, 0.012));
  const hole = breather(M), middle = layer(-0.015, ...pane(0x8fd6ff, 0.3, 0.012), hole);
  hole.position.set(0, -WH / 2 + 0.05, 0);
  const inner = layer(0.03, ...pane(0xdff4ff, 0.16, 0.005));
  const lining = layer(0.06, mesh(panel(0.62, 0.78, 0.05, WW + 0.02, WH + 0.02, R + 0.01, 0.02), M.lining), mesh(panel(WW + 0.05, WH + 0.05, R + 0.025, WW, WH, R, 0.036), M.trim));
  return { group: out, layers: [skin, outer, middle, inner, lining], hole };
}

/** The same window cut through the middle, with air balls that go through the hole. */
export function flightWindowCut() {
  const M = mats(), out = group(), g = group(out), D = 0.3, z = [-0.02, -0.065, -0.135];
  g.position.y = WH / 2 + 0.36;
  g.rotation.y = Math.PI; // the cabin side to +z
  const wall = group(g);
  for (const s of [1, -1]) {
    box(D, 0.36, 0.03, M.skin, 0, s * (WH / 2 + 0.18), -0.015, wall);
    box(D, 0.05, 0.1, M.trim, 0, s * (WH / 2 + 0.025), -0.08, wall);
    box(D, 0.36, 0.025, M.lining, 0, s * (WH / 2 + 0.18), -0.15, wall);
  }
  const panes = [[0x5fbfff, 0.012], [0x8fd6ff, 0.012], [0xcfeeff, 0.006]].map(([tint, d], i) => {
    const p = group(g, mesh(new THREE.BoxGeometry(D - 0.01, WH, d), paneMat(tint, 0.45), false));
    for (const s of [1, -1]) for (const y of [1, -1]) box(D - 0.008, 0.006, d + 0.002, M.rim, 0, (y * (WH - 0.006)) / 2, 0, p);
    for (const s of [1, -1]) box(0.006, WH, d + 0.002, M.rim, (s * (D - 0.014)) / 2, 0, 0, p);
    p.position.z = z[i];
    return p;
  });
  const hole = breather(M, 1.7);
  hole.position.y = -WH / 2 + 0.06;
  panes[1].add(hole);
  const air = Array.from({ length: 6 }, () => { const a = mesh(new THREE.SphereGeometry(0.0085, 14, 10), M.air, false); g.add(a); a.position.set(0, -WH / 2 + 0.06, -0.1); return a; });
  return {
    group: out, panes, air, hole,
    spread(x) { panes[0].position.z = z[0] + 0.12 * x; panes[2].position.z = z[2] - 0.14 * x; },
    /** Ball i at u (0 → 1): from the inner gap, through the hole, into the outer gap. */
    blow(i, u, y0) {
      const y = -WH / 2 + 0.06, a = air[i], q = u * 2;
      if (q < 1) a.position.set(0, lerp(y + y0, y, q), lerp(-0.115, -0.075, q));
      else a.position.set(0, lerp(y, y + y0, q - 1), lerp(-0.058, -0.042, q - 1));
    },
  };
}

// ───────────── the scissor lift ─────────────
export function scissorLift() {
  const out = group(), lift = group(out), L = 1.12;
  const M = { lift: std(0xf39c12, { roughness: 0.5 }), rail: std(0x2c3e50, { roughness: 0.5 }), tyre: std(0x1b1e24, { roughness: 0.85 }), hub: std(0xd5dbe2, { roughness: 0.35, metalness: 0.4 }) };
  box(1.4, 0.2, 0.9, M.rail, 0, 0.24, 0, lift);
  box(0.02, 0.1, 0.5, M.lift, 0.71, 0.24, 0, lift);
  const wheels = [];
  for (const x of [-0.48, 0.48]) for (const z of [-0.44, 0.44]) {
    const w = group(lift, cyl(0.15, 0.15, 0.1, M.tyre, 32), cyl(0.08, 0.08, 0.112, M.hub, 6));
    w.children.forEach((c) => (c.rotation.x = Math.PI / 2));
    w.position.set(x, 0.15, z);
    wheels.push(w);
  }
  // Two storeys of crossed bars on each side.
  const bars = [];
  for (const st of [0, 1]) for (const s of [1, -1]) for (const z of [-0.34, 0.34]) {
    const b = box(L, 0.055, 0.045, M.lift, 0, 0, z + s * 0.026, lift);
    bars.push({ b, st, s });
  }
  const pins = [0, 1].map(() => { const p = cyl(0.03, 0.03, 0.82, M.rail, 16); p.rotation.x = Math.PI / 2; lift.add(p); return p; });
  const deck = group(lift);
  box(1.3, 0.08, 0.9, M.lift, 0, 0.04, 0, deck);
  for (const y of [0.35, 0.62]) {
    for (const z of [-0.43, 0.43]) box(1.3, 0.035, 0.035, M.rail, 0, y, z, deck);
    for (const x of [-0.63, 0.63]) box(0.035, 0.035, 0.86, M.rail, x, y, 0, deck);
  }
  for (const x of [-0.63, 0, 0.63]) for (const z of [-0.43, 0.43]) box(0.035, 0.6, 0.035, M.rail, x, 0.36, z, deck);
  const raise = (u) => {
    const a = lerp(0.14, 0.82, u), h = L * Math.sin(a);
    for (const { b, st, s } of bars) { b.position.y = 0.37 + h * (st + 0.5); b.rotation.z = s * a; }
    pins.forEach((p, i) => (p.position.y = 0.37 + h * (i + 0.5)));
    deck.position.y = 0.4 + h * 2;
  };
  raise(1);
  return { group: out, lift, deck, bars: bars.map((x) => x.b), pins, wheels, raise };
}
