/** Rail joint with fishplates, rail clip, expansion joint and bogie: from Short 24 (the small gap in the rails). */
import { THREE, lerp } from "/core.js";
import { V3, std, mesh, box, group, tex, blotch } from "/kit/shapes-a.js";

// Track dimensions (toy scale, metres). Rails run along x, at z = ±G.
const G = 0.5; // half gauge
const HW = 0.075, HH = 0.045; // rail head
const WBW = 0.026, WBH = 0.085; // rail web
const FW = 0.16, FH = 0.024; // rail foot
const SLH = 0.12; // sleeper height (top)
const RB = SLH + 0.01; // rail base (on a tie plate)
const RT = RB + FH + WBH + HH; // rail top
const GAP = 0.05; // joint gap (exaggerated)
const R = 0.4, WB = 1.8; // wheel radius, bogie wheelbase
let MAT = null;
function mats() {
  if (MAT) return MAT;
  const wood = tex(256, (g, s, r) => {
    g.fillStyle = "#8d5a2f";
    g.fillRect(0, 0, s, s);
    for (let i = 0; i < 70; i++) {
      g.strokeStyle = r() < 0.5 ? "rgba(60,32,12,.35)" : "rgba(180,122,70,.3)";
      g.lineWidth = 1 + r() * 3;
      const y = r() * s;
      g.beginPath();
      g.moveTo(0, y);
      for (let x = 0; x <= s; x += 16) g.lineTo(x, y + Math.sin(x * 0.04 + i) * 3);
      g.stroke();
    }
  });
  // Rusty rail web/foot (real rails are rust-brown below a shiny running head).
  const rust = tex(256, (g, s, r) => blotch(g, s, r, "#7a4c33", [[22, 40, ["#5f3a27", "#8e5a3c", "#6b4a3a"], 0.5]], [[900, 3, ["#4a2e1f", "#a06a47", "#3d2a20", "#7d5a48"], 0.6]]), { repeat: [6, 1] });
  MAT = {
    head: std(0xd5dbe2, { roughness: 0.22, metalness: 0.6 }),
    web: std(0xffffff, { map: rust, roughness: 0.82, metalness: 0.1 }),
    wood: std(0xffffff, { map: wood, roughness: 0.85 }),
    concrete: std(0xcdc9c1, { roughness: 0.9 }),
    plate: std(0x4c5663, { roughness: 0.45, metalness: 0.3 }),
    bolt: std(0x2c3139, { roughness: 0.4, metalness: 0.4 }),
    clip: std(0xffc21a, { roughness: 0.4 }),
    wheel: std(0x3d4654, { roughness: 0.4, metalness: 0.3 }),
    tread: std(0xc7ced6, { roughness: 0.3, metalness: 0.4 }),
    hub: std(0xe8412c, { roughness: 0.45 }),
    frame: std(0x39424f, { roughness: 0.5, metalness: 0.25 }),
    spring: std(0xffc21a, { roughness: 0.4 }),
    axlebox: std(0x5a6270, { roughness: 0.45, metalness: 0.3 }),
    stripe: std(0xffd23c, { roughness: 0.45 }),
  };
  return MAT;
}
/** One rail part: a box from x 0 to len; with steps > 1 it can bend (non-indexed, base kept). */
const railPart = (len, h, w, y, mat) => mesh(new THREE.BoxGeometry(len, h, w).translate(len / 2, y, 0), mat);
/** A rail (I-section: foot, web, head) from local x 0 to len. */
function makeRail(len, mh = mats().head, mw = mats().web) {
  const g = new THREE.Group();
  g.add(railPart(len, FH, FW, RB + FH / 2, mw));
  g.add(railPart(len, WBH, WBW, RB + FH + WBH / 2, mw));
  g.add(railPart(len, HH, HW, RB + FH + WBH + HH / 2, mh));
  return g;
}
/** Fishplates at joint x on rail line s: two plates either side of the web, four bolts. */
function fishplates(scene, x, s) {
  const M = mats();
  const g = new THREE.Group();
  const y = RB + FH + WBH / 2;
  const off = WBW / 2 + 0.01;
  const pin = mesh(new THREE.BoxGeometry(0.6, 0.072, 0.02), M.plate);
  const pout = mesh(new THREE.BoxGeometry(0.6, 0.072, 0.02), M.plate);
  pin.position.set(0, y, -off);
  pout.position.set(0, y, off);
  g.add(pin, pout);
  const bolts = [];
  for (const bx of [-0.21, -0.08, 0.08, 0.21]) {
    const b = new THREE.Group();
    const rod = mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.1, 12), M.bolt, false);
    rod.rotation.x = Math.PI / 2;
    const nut1 = mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.016, 6), M.bolt, false);
    nut1.rotation.x = Math.PI / 2;
    nut1.position.z = off + 0.018;
    const nut2 = nut1.clone();
    nut2.position.z = -off - 0.018;
    b.add(rod, nut1, nut2);
    b.position.set(bx, y, 0);
    g.add(b);
    bolts.push(b);
  }
  g.position.set(x, 0, s * G);
  if (s < 0) g.rotation.y = Math.PI;
  scene.add(g);
  return { g, pin, pout, bolts, off };
}
/** One wheelset: two flanged wheels on an axle (origin at the axle centre). */
function wheelset() {
  const M = mats();
  const g = new THREE.Group();
  const spins = [];
  for (const s of [-1, 1]) {
    const w = new THREE.Group();
    const cyl = (r, d, m, seg = 48) => {
      const o = mesh(new THREE.CylinderGeometry(r, r, d, seg), m);
      o.rotation.x = Math.PI / 2;
      return o;
    };
    const tread = cyl(R, 0.12, M.tread);
    const disc = cyl(R * 0.84, 0.136, M.wheel);
    const flange = cyl(R + 0.04, 0.025, M.wheel);
    flange.position.z = -s * 0.07;
    const hub = cyl(0.11, 0.18, M.axlebox, 24);
    const mark = box(0.06, R * 0.5, 0.01, M.stripe, 0, R * 0.47, s * 0.072);
    mark.castShadow = false;
    w.add(tread, disc, flange, hub, mark);
    w.position.z = s * G;
    g.add(w);
    spins.push(w);
  }
  const axle = mesh(new THREE.CylinderGeometry(0.05, 0.05, 2 * G + 0.25, 16), M.bolt, false);
  axle.rotation.x = Math.PI / 2;
  g.add(axle);
  return { group: g, spins };
}
/** A coil spring (helix tube), built once. */
let SPRING = null;
function springGeo() {
  if (SPRING) return SPRING;
  class Helix extends THREE.Curve {
    getPoint(u, out = new V3()) {
      const a = u * Math.PI * 2 * 5;
      return out.set(Math.cos(a) * 0.055, u * 0.17, Math.sin(a) * 0.055);
    }
  }
  SPRING = new THREE.TubeGeometry(new Helix(), 90, 0.013, 6, false);
  return SPRING;
}
/** A bogie: two wheelsets + yellow side frames; place(x, dip) rolls it to x. */
function bogie(scene) {
  const M = mats();
  const g = new THREE.Group();
  const sets = [-WB / 2, WB / 2].map((x) => {
    const ws = wheelset();
    ws.group.position.set(x, RT + R, 0);
    g.add(ws.group);
    return ws;
  });
  const frame = new THREE.Group(), axles = sets.map((q) => q.group), spins = sets.flatMap((q) => q.spins);
  for (const s of [-1, 1]) {
    box(WB + 0.75, 0.2, 0.08, M.frame, 0, RT + R + 0.03, s * (G + 0.17), frame);
    for (const x of [-WB / 2, WB / 2]) box(0.26, 0.22, 0.12, M.plate, x, RT + R, s * (G + 0.17), frame);
    for (const x of [-0.35, 0.35]) {
      const sp = mesh(springGeo(), M.spring, false);
      sp.position.set(x, RT + R + 0.12, s * (G + 0.17));
      frame.add(sp);
    }
  }
  box(0.45, 0.16, 2 * G + 0.45, M.frame, 0, RT + R + 0.2, 0, frame);
  g.add(frame);
  scene.add(g);
  return {
    group: g,
frame, axles, spins,
    /** x = bogie centre (in its parent); off = the parent's own x (for the wheel spin). */
    place(x, dip = () => 0, off = 0) {
      g.position.x = x;
      let fy = 0;
      for (const ws of sets) {
        const xw = x + ws.group.position.x;
        ws.spins.forEach((w) => (w.rotation.z = -(xw + off) / R));
        const d = dip(xw);
        ws.group.position.y = RT + R + d;
        fy += d / 2;
      }
      frame.position.y = fy;
    },
  };
}

/** Two rail ends with a gap, held by two fishplates and four bolts. */
export function railJoint() {
  const out = group(), g = group(out), M = mats(), LEN = 0.75;
  for (const x of [-0.5, 0.5]) {
    box(0.24, SLH, 0.62, M.wood, x, SLH / 2, 0, g);
    box(0.2, 0.01, 0.22, M.plate, x, SLH + 0.005, 0, g);
  }
  const rails = [-1, 1].map((s) => {
    const r = makeRail(LEN), h = group(g, r);
    r.position.x = s < 0 ? 0 : -LEN;
    h.position.x = s * (LEN + GAP / 2); // the far end stays, the joint end moves
    return h;
  });
  const f = fishplates(g, 0, 0);
  /** gap: 1 = open, 0 = closed (hot rails). */
  const setGap = (u) => rails.forEach((h) => (h.scale.x = (LEN + (1 - u) * (GAP / 2 - 0.001)) / LEN));
  return { group: out, rails, plates: [f.pin, f.pout], bolts: f.bolts, setGap };
}

/** One rail on a concrete sleeper, held down by two spring clips. */
export function railClip() {
  const out = group(), M = mats();
  box(0.26, SLH, 0.8, M.concrete, 0, SLH / 2, 0, out);
  box(0.2, 0.01, 0.22, M.plate, 0, SLH + 0.005, 0, out);
  const rail = makeRail(0.6);
  rail.position.x = -0.3;
  out.add(rail);
  const clips = [-1, 1].map((d) => {
    const z = d * (FW / 2 + 0.03);
    box(0.09, 0.06, 0.05, M.plate, 0, SLH + 0.03, z + d * 0.045, out);
    const m = mesh(new THREE.TorusGeometry(0.05, 0.012, 10, 28, Math.PI * 1.45), M.clip);
    m.rotation.y = (d * Math.PI) / 2;
    m.position.set(0, RB + FH + 0.03, z);
    out.add(m);
    return m;
  });
  return { group: out, rail, clips };
}

/** Rail ends cut to a point that slide beside each other, so there is no gap. */
export function expansionJoint() {
  const scene = group(), M = mats();
  for (const x of [-0.75, -0.15, 0.45, 1.05, 1.65, 2.25]) {
    box(0.24, SLH, 1.75, M.concrete, x, SLH / 2, 0, scene);
    for (const s of [-G, G]) box(0.2, 0.01, 0.3, M.plate, x, SLH + 0.005, s, scene);
  }
  const L = 1.6; // taper length
  const mov = new THREE.Group(); // the long rail + its tapered tongue: slides
  scene.add(mov);
  const tongueHead = std(0xffd23c, { roughness: 0.3, metalness: 0.3 });
  for (const s of [-1, 1]) {
    // Moving side: the long rail ends at x = 0, then a tongue whose outer side tapers to a point.
    const r = makeRail(1.0);
    r.position.set(-1.0, 0, s * G);
    mov.add(r);
    const tf = box(L, FH, FW * 0.8, M.web, L / 2, RB + FH / 2, s * G);
    const tw = box(L, WBH, WBW, M.web, L / 2, RB + FH + WBH / 2, s * (G - 0.02));
    const sh = new THREE.Shape();
    const zi = s * (G - HW / 2), zo = s * (G + HW / 2), zp = s * (G - HW / 2 + 0.012);
    sh.moveTo(0, -zi);
    sh.lineTo(L, -zi);
    sh.lineTo(L, -zp);
    sh.lineTo(0, -zo);
    sh.closePath();
    const hg = new THREE.ExtrudeGeometry(sh, { depth: HH, bevelEnabled: false });
    hg.rotateX(-Math.PI / 2);
    hg.translate(0, RB + FH + WBH, 0);
    const head = mesh(hg, tongueHead);
    mov.add(tf, tw, head);
    // Fixed side: a stock rail running alongside the tongue (outside it), then bending back in line.
    const so = s * (G + HW);
    const sr = makeRail(1.95);
    sr.position.set(-0.35, 0, so);
    scene.add(sr);
    const bend = makeRail(0.42);
    bend.position.set(1.6, 0, so);
    bend.rotation.y = s * Math.atan2(HW, 0.4);
    scene.add(bend);
    const fixed = makeRail(0.5);
    fixed.position.set(2.0, 0, s * G);
    scene.add(fixed);
  }
  scene.children.forEach((c) => (c.position.x -= 0.75));
  const out = group(null, scene);
  return { group: out, tongue: mov };
}

export function trainBogie() {
  const out = group(), g = group(out), b = bogie(g);
  g.position.y = 0.04 - RT;
  g.rotation.y = -Math.PI / 2;
  return { group: out, bogie: b.group, frame: b.frame, axles: b.axles, spins: b.spins, place: b.place };
}
