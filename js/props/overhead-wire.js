/** Electric engine, pantograph, contact strip, mast and zigzag wire: from Short 26 (why the wire goes zigzag). */
import { THREE, clamp01, ease, lerp } from "/core.js";
import { V3, std, mesh, box, group, tex } from "/kit/shapes-a.js";

const SPAN = 3.4; // pole spacing (shorter than in the video)
const PZ = -2.6; // pole line
const WY = 4.3; // contact wire height
const WR = 0.03; // contact wire radius (toy, thick)
const MY = 5.3; // messenger at the bracket
const SAG = 0.32;
const STG = 0.5; // stagger (toy scale: 0.5 ↔ 200 mm)
const STRIP = 0.8; // contact strip half-width
const NS = 64; // strip slices
const SH = 0.09; // strip height (new)
const SB = 0.045; // strip bottom above the head's crossbar centre
const HEADY = WY - WR - SB - SH; // crossbar centre when raised (strip top touches the wire)
const PANX = -1.5; // pantograph head along the loco (local x)
const sgn = (i) => ((((i % 2) + 2) % 2) === 0 ? -1 : 1); // even poles pull left (-z), odd right
let MAT = null;
function mats() {
  if (MAT) return MAT;
  const slats = tex(64, (g, s) => {
    g.fillStyle = "#3b4a63";
    g.fillRect(0, 0, s, s);
    for (let y = 2; y < s; y += 8) {
      g.fillStyle = "#1f2838";
      g.fillRect(0, y, s, 4);
      g.fillStyle = "#6f7f99";
      g.fillRect(0, y + 4, s, 1);
    }
  }, { seed: 7 });
  MAT = {
    louvre: std(0xffffff, { map: slats, roughness: 0.5, metalness: 0.2 }),
    coach: std(0x2a63c9, { roughness: 0.42 }),
    sleeper: std(0xd8d2c6, { roughness: 0.85 }),
    rail: std(0x8a94a1, { roughness: 0.32, metalness: 0.55 }),
    concrete: std(0xdcd7cc, { roughness: 0.9 }),
    pole: std(0xc6cfd9, { roughness: 0.42, metalness: 0.25 }),
    steel: std(0x8c99a9, { roughness: 0.4, metalness: 0.35 }),
    insul: std(0xb4532a, { roughness: 0.3 }),
    wire: std(0xe08a2e, { roughness: 0.3, metalness: 0.35 }),
    msg: std(0x7f8b99, { roughness: 0.4, metalness: 0.3 }),
    arm: std(0x5d6b7c, { roughness: 0.4, metalness: 0.3 }),
    body: std(0x2f6fe0, { roughness: 0.42 }),
    roof: std(0xe8ecf2, { roughness: 0.5 }),
    dark: std(0x2a303b, { roughness: 0.6 }),
    yellow: std(0xffc928, { roughness: 0.45 }),
    white: std(0xffffff, { roughness: 0.45 }),
    glass: std(0x15264d, { roughness: 0.12, metalness: 0.2 }),
    lamp: std(0xfff4c8, { emissive: 0xffe08a, emissiveIntensity: 0.7 }),
    pan: std(0xaab3bd, { roughness: 0.35, metalness: 0.35 }),
    panBase: std(0x3b4252, { roughness: 0.5 }),
    strip: std(0x3a3f48, { roughness: 0.6 }),
    dot: std(0xffe14a, { emissive: 0xffa800, emissiveIntensity: 0.9, roughness: 0.3 }),
  };
  return MAT;
}
// ── rods: a unit cylinder stretched between two points (wires, arms) ──
const GEO = new Map();
const rodGeo = (seg) => {
  if (!GEO.has(seg)) GEO.set(seg, new THREE.CylinderGeometry(1, 1, 1, seg, 1));
  return GEO.get(seg);
};
function rod(mat, r, seg = 8, shadow = false) {
  const m = new THREE.Mesh(rodGeo(seg), mat);
  m.userData.r = r;
  m.castShadow = shadow;
  m.receiveShadow = false;
  return m;
}
const UP = new V3(0, 1, 0), _a = new V3(), _b = new V3(), _d = new V3(), _q = new THREE.Quaternion();
function place(m, ax, ay, az, bx, by, bz) {
  _a.set(ax, ay, az);
  _b.set(bx, by, bz);
  _d.subVectors(_b, _a);
  const len = _d.length();
  if (len < 1e-5) {
    m.visible = false;
    return;
  }
  m.position.copy(_a).add(_b).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(UP, _d.multiplyScalar(1 / len));
  m.scale.set(m.userData.r, len, m.userData.r);
}

/** The pan head: crossbar, horns, holder and the carbon strip. */
function makeHead() {
  const M = mats();
  const head = new THREE.Group();
  const bar = box(0.07, 0.06, 1.84, M.pan, 0, 0, 0);
  bar.castShadow = false;
  head.add(bar);
  for (const s of [-1, 1]) {
    const horn = box(0.06, 0.05, 0.34, M.pan, 0, -0.07, s * 1.05);
    horn.rotation.x = s * 0.55;
    horn.castShadow = false;
    head.add(horn);
    const hold = box(0.12, 0.08, 0.05, M.panBase, 0, -0.01, s * 0.86);
    hold.castShadow = false;
    head.add(hold);
  }
  const holder = box(0.2, 0.03, 1.66, M.panBase, 0, 0.03, 0);
  holder.castShadow = false;
  head.add(holder);
  const strip = box(0.17, SH, 2 * STRIP, M.strip, 0, SB + SH / 2, 0, head);
  return { head, strip };
}

/** Base, lower arm, upper arm and head; raise(f) lifts it from 0 (folded) to 1 (at the wire). */
function pantographOn(g) {
  const M = mats();
  // Pantograph: base on insulators, lower arm (two rails), upper arm, head.
  box(1.6, 0.06, 1.0, M.panBase, PANX + 0.25, 3.28, 0, g);
  for (const dx of [-0.6, 0.6])
    for (const z of [-0.4, 0.4]) {
      const ins = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.14, 14), M.insul);
      ins.position.set(PANX + 0.25 + dx, 3.19, z);
      g.add(ins);
    }
  const low = [rod(M.pan, 0.032, 10, true), rod(M.pan, 0.032, 10, true)];
  const up = rod(M.pan, 0.026, 10, true);
  const tie = rod(M.pan, 0.011, 6);
  const cross1 = rod(M.pan, 0.02, 8);
  g.add(...low, up, tie, cross1);
  const { head, strip } = makeHead();
  g.add(head);
  const Bx = PANX + 0.95, By = 3.34;
  return {
    head, arms: [...low, up, tie, cross1],
    raise(f) {
      const py = lerp(3.55, HEADY, f);
      const kx = PANX - 0.85, ky = lerp(3.42, 3.86, f);
      place(low[0], Bx, By, -0.24, kx, ky, -0.08);
      place(low[1], Bx, By, 0.24, kx, ky, 0.08);
      place(cross1, kx, ky, -0.1, kx, ky, 0.1);
      place(up, kx, ky, 0, PANX, py - 0.02, 0);
      place(tie, Bx - 0.1, By + 0.05, 0, kx + 0.1, ky + 0.02, 0);
      head.position.set(PANX, py, 0);
    },
  };
}

export function electricEngine() {
  const out = group(), turn = group(out), g = group(turn), M = mats();
  turn.rotation.y = -Math.PI / 2;
  turn.position.y = -0.32;
  box(8, 2.1, 2.2, M.body, 0, 1.95, 0, g);
  box(7.8, 0.14, 2.0, M.roof, 0, 3.07, 0, g);
  box(8.04, 0.3, 2.1, M.dark, 0, 0.78, 0, g);
  box(8.03, 0.2, 2.23, M.yellow, 0, 1.42, 0, g);
  box(8.03, 0.06, 2.23, M.white, 0, 1.6, 0, g);
  for (const s of [-1, 1]) {
    box(0.04, 0.62, 1.8, M.glass, s * 4.01, 2.42, 0, g);
    for (const z of [-0.72, 0.72]) {
      const l = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.05, 20), M.lamp);
      l.rotation.z = Math.PI / 2;
      l.position.set(s * 4.03, 1.12, z);
      g.add(l);
    }
    for (const z of [-1.11, 1.11]) box(0.7, 0.5, 0.02, M.glass, s * 3.25, 2.42, z, g);
    box(2.8, 0.45, 1.7, M.dark, s * 2.6, 0.55, 0, g);
    for (const dx of [-0.85, 0.85])
      for (const z of [-0.72, 0.72]) {
        const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.12, 24), M.dark);
        wh.rotation.x = Math.PI / 2;
        wh.position.set(s * 2.6 + dx, 0.66, z);
        g.add(wh);
      }
  }
  // More real detail: side louvres, bogie frames, buffers, handrails, roof gear.
  for (const z of [-1.108, 1.108])
    for (const x of [-2.2, -1.45, -0.7, 0.05, 0.8, 1.55]) {
      const lv = box(0.6, 0.62, 0.02, M.louvre, x, 2.38, z, g);
      lv.castShadow = false;
    }
  for (const s of [-1, 1]) {
    for (const z of [-0.86, 0.86]) {
      const fr = box(2.5, 0.26, 0.06, M.dark, s * 2.6, 0.62, z, g);
      fr.castShadow = false;
      const bf = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.3, 16), M.steel);
      bf.rotation.z = Math.PI / 2;
      bf.position.set(s * 4.17, 0.98, z * 0.85);
      g.add(bf);
      const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.04, 20), M.dark);
      plate.rotation.z = Math.PI / 2;
      plate.position.set(s * 4.33, 0.98, z * 0.85);
      g.add(plate);
    }
    const hr = rod(M.yellow, 0.02, 6);
    place(hr, s * 4.06, 1.3, -0.95, s * 4.06, 1.3, 0.95);
    g.add(hr);
  }
  box(1.2, 0.22, 0.9, M.roof, 2.2, 3.2, 0, g);
  box(0.9, 0.16, 0.7, M.steel, -3.0, 3.18, 0, g);
  const p = pantographOn(g);
  p.raise(1);
  return { group: out, body: g, head: p.head, arms: p.arms, raise: p.raise };
}

export function pantograph() {
  const out = group(), turn = group(out), g = group(turn), M = mats();
  turn.rotation.y = -Math.PI / 2;
  turn.position.set(0, -3.04, 0);
  g.position.x = -PANX - 0.25;
  box(1.9, 0.08, 1.3, M.roof, PANX + 0.25, 3.08, 0, g); // a piece of the roof
  const p = pantographOn(g);
  p.raise(1);
  return { group: out, head: p.head, arms: p.arms, raise: p.raise };
}

/** The strip in 40 slices, so that it can wear down, with the wire that rubs on it. */
export function contactStrip() {
  const out = group(), M = mats(), N = 40, sw = (2 * STRIP) / N, slices = [];
  box(2 * STRIP + 0.04, 0.05, 0.22, M.panBase, 0, 0.145, 0, out);
  for (const s of [-1, 1]) {
    box(0.07, 0.12, 0.26, M.pan, s * 0.6, 0.06, 0, out);
    const h = box(0.3, 0.05, 0.1, M.pan, s * (STRIP + 0.13), 0.115, 0, out);
    h.rotation.z = -s * 0.4;
  }
  for (let i = 0; i < N; i++) {
    const m = mesh(new THREE.BoxGeometry(sw, SH * 1.4, 0.17).translate(0, SH * 0.7, 0), M.strip);
    m.position.set(-STRIP + (i + 0.5) * sw, 0.17, 0);
    out.add(m);
    slices.push(m);
  }
  const wire = mesh(new THREE.CylinderGeometry(WR, WR, 0.9, 20).rotateX(Math.PI / 2), M.wire);
  out.add(wire);
  /** wear(x) → 0..1 worn away; the wire rests on the strip at x. */
  const set = (wear, x) => {
    slices.forEach((m) => (m.scale.y = 1 - 0.8 * wear(m.position.x)));
    wire.position.set(x, 0.17 + SH * 1.4 * (1 - 0.8 * wear(x)) + WR, 0);
  };
  const groove = (a) => (x) => a * Math.exp(-((x / 0.09) ** 2)), even = (a) => (x) => a * clamp01((STG + 0.12 - Math.abs(x)) / 0.1);
  set(() => 0, 0);
  return { group: out, slices, wire, set, groove, even };
}

/** Masts from..to with their wires; setPole(i → sideways pull) then apply(). */
function line(scene, from, to) {
  const M = mats();
  // Poles: mast, foundation, bracket out over the track, a diagonal stay, insulators.
  const poles = [];
  const mastGeo = new THREE.CylinderGeometry(0.12, 0.14, 6.1, 20);
  const discGeo = new THREE.CylinderGeometry(0.1, 0.1, 0.04, 16);
  for (let i = from; i <= to; i++) {
    const x = i * SPAN;
    const g = new THREE.Group();
    g.position.set(x, 0, PZ);
    box(0.6, 0.36, 0.6, M.concrete, 0, 0.18, 0, g);
    const mast = new THREE.Mesh(mastGeo, M.pole);
    mast.position.y = 3.05;
    mast.castShadow = true;
    g.add(mast);
    const br = box(0.08, 0.08, 3.7, M.steel, 0, MY + 0.05, 1.85, g);
    br.castShadow = true;
    const stay = rod(M.steel, 0.03, 8, true);
    place(stay, 0, 5.98, 0, 0, MY + 0.08, 2.9);
    g.add(stay);
    for (let j = 0; j < 4; j++) {
      const d = new THREE.Mesh(discGeo, M.insul);
      d.rotation.x = Math.PI / 2;
      d.position.set(0, MY + 0.05, 0.38 + j * 0.07);
      g.add(d);
    }
    scene.add(g);
    // Steady arm (hidden until shown): a drop tube from the bracket and an arm out to the wire.
    const drop = rod(M.arm, 0.03, 8, true);
    const arm = rod(M.arm, 0.028, 8, true);
    const clamp = new THREE.Mesh(new THREE.SphereGeometry(0.06, 14, 10), M.arm);
    scene.add(drop, arm, clamp);
    poles.push({ i, x, g, drop, arm, clamp, z: 0 });
  }
  const pole = (i) => poles[Math.max(0, Math.min(poles.length - 1, i - from))];
  // Wires per span: messenger (6 pieces, sagging), 4 droppers, 1 contact wire.
  const spans = [];
  for (let i = from; i < to; i++) {
    const msg = Array.from({ length: 6 }, () => rod(M.msg, 0.022, 6));
    const drops = Array.from({ length: 4 }, () => rod(M.msg, 0.009, 5));
    const cw = rod(M.wire, WR, 10, true);
    scene.add(...msg, ...drops, cw);
    spans.push({ i, msg, drops, cw });
  }
  const zAt = (x) => {
    const i = Math.floor(x / SPAN), u = x / SPAN - i;
    return lerp(pole(i).z, pole(i + 1).z, u);
  };
  const msgY = (u) => MY - SAG * 4 * u * (1 - u);
  return {
    poles, spans,
    setPole(fn) { for (const p of poles) p.z = fn(p.i); },
    /** Update every wire and steady arm; `reveal` hides wire spans past x, `armA` pops the arms. */
    apply(reveal = Infinity, armA = 0) {
      for (const s of spans) {
        const xa = s.i * SPAN, za = pole(s.i).z, zb = pole(s.i + 1).z;
        const vis = xa + SPAN <= reveal + 1e-6 ? 1 : clamp01((reveal - xa) / SPAN);
        const show = vis > 0.001;
        for (let j = 0; j < 6; j++) {
          const u0 = (j / 6) * vis, u1 = ((j + 1) / 6) * vis;
          s.msg[j].visible = show;
          if (show) place(s.msg[j], xa + u0 * SPAN, msgY(u0), lerp(za, zb, u0), xa + u1 * SPAN, msgY(u1), lerp(za, zb, u1));
        }
        s.cw.visible = show;
        if (show) place(s.cw, xa, WY, za, xa + vis * SPAN, WY, lerp(za, zb, vis));
        for (let j = 0; j < 4; j++) {
          const u = (j + 1) / 5;
          s.drops[j].visible = u < vis;
          if (u < vis) place(s.drops[j], xa + u * SPAN, msgY(u), lerp(za, zb, u), xa + u * SPAN, WY, lerp(za, zb, u));
        }
      }
      for (const p of poles) {
        const a = typeof armA === "function" ? armA(p.i) : armA;
        const on = a > 0.003 && p.x <= reveal + 0.01;
        p.drop.visible = p.arm.visible = p.clamp.visible = on;
        if (!on) continue;
        const zd = sgn(p.i) * STG - 0.7;
        const yb = lerp(MY + 0.05, 4.62, ease(a));
        place(p.drop, p.x, MY + 0.05, zd, p.x, yb, zd);
        place(p.arm, p.x, yb, zd, p.x, lerp(yb, WY + 0.03, a), lerp(zd, p.z, a));
        p.clamp.position.set(p.x, WY + 0.03, p.z);
        p.clamp.scale.setScalar(Math.max(0.001, a));
      }
    },
  };
}
const partsOf = (l) => ({ arms: l.poles.map((p) => ({ drop: p.drop, arm: p.arm, clamp: p.clamp })), wires: l.spans.map((s) => ({ msg: s.msg, drops: s.drops, cw: s.cw })) });

/** One mast with its arm and a piece of wire. */
export function wireMast() {
  const out = group(), g = group(out), l = line(g, 0, 0), M = mats(), wire = rod(M.wire, WR, 12, true), msg = rod(M.msg, 0.022, 8);
  g.add(wire, msg);
  g.position.z = 1.3;
  place(msg, -0.8, MY, 0, 0.8, MY, 0);
  /** z = where the arm holds the wire, sideways from the middle of the track. */
  const pull = (z) => {
    l.poles[0].z = z;
    l.apply(Infinity, 1);
    place(wire, -0.8, WY, z * 0.75, 0.8, WY, z * 0.75);
    wire.position.z = z;
  };
  pull(-STG);
  return { group: out, ...partsOf(l), wire, pull };
}

/** Four masts over a short track: the wire goes left, right, left. */
export function zigzagWire() {
  const out = group(), g = group(out), M = mats(), l = line(g, 0, 3), LEN = 3 * SPAN + 1.2, XC = 1.5 * SPAN;
  g.position.set(-XC, 0, 0.6);
  for (const z of [-0.72, 0.72]) box(LEN, 0.12, 0.09, M.rail, XC, 0.14, z, g);
  for (let i = 0; i <= 18; i++) box(0.26, 0.08, 2.5, M.sleeper, XC - LEN / 2 + 0.2 + (i * (LEN - 0.4)) / 18, 0.04, 0, g);
  const zigzag = (f) => { l.setPole((i) => sgn(i) * STG * 1.5 * f); l.apply(Infinity, 1); };
  zigzag(1);
  return { group: out, ...partsOf(l), zigzag };
}
