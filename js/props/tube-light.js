/** Tube light, starter, choke and switch: from Short 21 (why a tube light blinks before it lights). */
import { THREE, clamp01, lerp } from "/core.js";
import { V3, std, mesh, box, group, tex } from "/kit/shapes-a.js";

const basic = (color, o = {}) => new THREE.MeshBasicMaterial({ color, ...o });
let MAT = null;
function mats() {
  if (MAT) return MAT;
  MAT = {
    board: std(0x3f73c4, { roughness: 0.85 }),
    frame: std(0xf4f7fb, { roughness: 0.6 }),
    wire: std(0xf2f5f9, { roughness: 0.45 }),
    cap: std(0xd5dbe3, { metalness: 0.7, roughness: 0.3 }),
    pin: std(0xe0b14a, { metalness: 0.7, roughness: 0.3 }),
    filWire: std(0x8c96a3, { metalness: 0.5, roughness: 0.4 }),
    iron: std(0x3b4252, { metalness: 0.5, roughness: 0.45 }),
    copper: std(0xd9822b, { metalness: 0.55, roughness: 0.32 }),
    plate: std(0x59657a, { metalness: 0.4, roughness: 0.5 }),
    white: std(0xffffff, { roughness: 0.35 }),
    rocker: std(0xe9edf2, { roughness: 0.35 }),
    red: std(0xff3b30, { roughness: 0.4 }),
    base: std(0x1f2a3a, { roughness: 0.6 }),
    steel: std(0xc0c7d0, { metalness: 0.6, roughness: 0.3 }),
    elec: std(0xffd23c, { roughness: 0.3, emissive: 0xffa000, emissiveIntensity: 0.7 }),
    gas: std(0xeaf6ff, { roughness: 0.3 }),
    hg: std(0xa98cf0, { roughness: 0.3, metalness: 0.2 }),
    wall: std(0xcbe8d6, { roughness: 0.95 }),
    batten: std(0xf7f7f5, { roughness: 0.4, metalness: 0.1 }),
    navy: std(0x1b2a41, { roughness: 0.5 }),
    uv: std(0x8a4dff, { roughness: 0.3, emissive: 0x6a2cff, emissiveIntensity: 0.9 }),
    ray: std(0xfff3b0, { roughness: 0.3, emissive: 0xffe080, emissiveIntensity: 1 }),
    bulb: std(0xeaf6ff, { roughness: 0.1, transparent: true, opacity: 0.35, depthWrite: false }),
  };
  return MAT;
}
const glassMat = (opacity = 0.36) =>
  new THREE.MeshPhysicalMaterial({ color: 0xe8f7ff, roughness: 0.05, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.05, transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide });
const TZ = 0.09, TR = 0.065, YB = 0.4, YT = 2.0, FB = 0.5, FT = 1.9, YC = 1.2;
class HelixX extends THREE.Curve {
  getPoint(u, out = new V3()) {
    const a = u * Math.PI * 2 * 9;
    return out.set(-0.032 + 0.064 * u, 0.008 * Math.cos(a), 0.008 * Math.sin(a));
  }
}
class HelixY extends THREE.Curve {
  constructor(r, h, turns) {
    super();
    Object.assign(this, { r, h, turns });
  }
  getPoint(u, out = new V3()) {
    const a = u * Math.PI * 2 * this.turns;
    return out.set(this.r * Math.cos(a), -this.h / 2 + this.h * u, this.r * Math.sin(a));
  }
}
/** The home fitting: tube, end caps, filaments, starter and its white batten. */
function rig(scene, o = {}) {
  const M = mats();
  const real = true;
  const R = { real };
  const g = new THREE.Group();
  scene.add(g);
  // ── the tube (its own group, centred, so it can pop in) ──
  const tube = new THREE.Group();
  tube.position.set(0, YC, TZ);
  g.add(tube);
  R.tube = tube;
  const ty = (m, y) => (m.position.set(0, y - YC, 0), tube.add(m), m);
  R.glassM = glassMat();
  const glass = ty(new THREE.Mesh(new THREE.CylinderGeometry(TR, TR, YT - YB, 48, 1, true), R.glassM), YC);
  glass.renderOrder = 3;
  R.coatM = std(0xa3acb8, { roughness: 0.75, emissive: 0xffffff, emissiveIntensity: 0, side: THREE.DoubleSide });
  R.coat = ty(new THREE.Mesh(new THREE.CylinderGeometry(TR - 0.006, TR - 0.006, YT - YB - 0.02, 40, 1, true), R.coatM), YC);
  R.coat.visible = !!o.coat;
  R.plasmaM = basic(0x8f8cff, { transparent: true, opacity: 0, depthWrite: false });
  R.plasma = ty(new THREE.Mesh(new THREE.CylinderGeometry(TR - 0.014, TR - 0.014, FT - FB - 0.04, 32), R.plasmaM), (FB + FT) / 2);
  R.endM = basic(0xff8a3a, { transparent: true, opacity: 0, depthWrite: false });
  for (const y of [FB, FT]) ty(new THREE.Mesh(new THREE.CylinderGeometry(TR - 0.004, TR - 0.004, 0.09, 32, 1, true), R.endM), y);
  for (const [cy, py] of [[0.425, 0.375], [1.975, 2.025]]) {
    const cap = ty(new THREE.Mesh(new THREE.CylinderGeometry(TR + 0.006, TR + 0.006, 0.07, 40), M.cap), cy);
    cap.castShadow = true;
    for (const px of [-0.025, 0.025]) {
      const p = ty(new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.03, 10), M.pin), py);
      p.position.x = px;
    }
  }
  R.filM = std(0x8c96a3, { metalness: 0.4, roughness: 0.4, emissive: 0xff5a00, emissiveIntensity: 0 });
  const coilG = new THREE.TubeGeometry(new HelixX(), 160, 0.0024, 6);
  R.fils = [FB, FT].map((y) => {
    const fg = new THREE.Group();
    fg.add(new THREE.Mesh(coilG, R.filM));
    for (const s of [-1, 1]) {
      const sup = new THREE.Mesh(new THREE.CylinderGeometry(0.0018, 0.0018, 0.06, 6), M.filWire);
      sup.position.set(s * 0.032, y < YC ? -0.03 : 0.03, 0);
      fg.add(sup);
    }
    return ty(fg, y);
  });
  // ── the starter: a can with a glass bulb, a fixed contact and a two-metal strip that bends ──
  const sp = real ? [0.17, 1.15] : ST;
  const st = new THREE.Group();
  st.position.set(sp[0], sp[1], TZ);
  g.add(st);
  R.starter = st;
  R.canM = std(0xff8a1f, { roughness: 0.4, transparent: true, opacity: 1 });
  const can = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.15, 40), R.canM);
  can.position.y = -0.005;
  can.castShadow = true;
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.06, 32, 10, 0, Math.PI * 2, 0, Math.PI / 2), R.canM);
  dome.scale.y = 0.35;
  dome.position.y = 0.07;
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.066, 0.066, 0.022, 40), M.base);
  base.position.y = -0.089;
  const term = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.016, 10), M.pin);
  term.position.y = 0.092;
  st.add(can, dome, base, term);
  const bulb = new THREE.Mesh(new THREE.CylinderGeometry(0.027, 0.027, 0.085, 24, 1, true), M.bulb);
  bulb.position.y = -0.02;
  const bulbTop = new THREE.Mesh(new THREE.SphereGeometry(0.027, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), M.bulb);
  bulbTop.position.y = 0.0225;
  const fixed = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.1, 8), M.filWire);
  fixed.position.set(0.013, -0.03, 0);
  st.add(bulb, bulbTop, fixed);
  const pivot = new THREE.Group();
  pivot.position.set(-0.014, -0.07, 0);
  const sa = new THREE.Mesh(new THREE.BoxGeometry(0.0035, 0.09, 0.014), M.steel);
  sa.position.set(-0.002, 0.045, 0);
  const sb = new THREE.Mesh(new THREE.BoxGeometry(0.0035, 0.09, 0.014), M.copper);
  sb.position.set(0.002, 0.045, 0);
  const tip = new THREE.Object3D();
  tip.position.set(0.004, 0.088, 0);
  pivot.add(sa, sb, tip);
  st.add(pivot);
  R.strip = pivot;
  R.tip = tip;
  R.bend = (x) => (pivot.rotation.z = -0.25 * clamp01(x));
  R.canOpacity = (x) => {
    R.canM.opacity = x;
    R.canM.depthWrite = x > 0.95;
  };

    box(0.34, 1.62, 0.04, M.batten, 0.08, 1.2, 0.0, g);
    box(0.16, 0.09, 0.15, M.batten, 0, 0.375, 0.075, g);
    box(0.16, 0.09, 0.15, M.batten, 0, 2.025, 0.075, g);
  return R;
}

/** Light on the wall: strongest along the tube, gone at the edges. */
const glowMap = () => tex(256, (c, s) => {
  const d = c.createImageData(s, s);
  for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) {
    const u = (x / s) * 0.98 - 0.35, v = Math.max(0, Math.abs((y / s) * 2.08 - 1.04) - 0.72), e = clamp01(Math.min(x, s - 1 - x, y, s - 1 - y) / 24), i = (y * s + x) * 4;
    d.data[i] = 225; d.data[i + 1] = 242; d.data[i + 2] = 255;
    d.data[i + 3] = 235 * Math.exp(-Math.hypot(u, v) * 3.6) * e;
  }
  c.putImageData(d, 0, 0);
}, { png: true });
/** The fitting as it hangs on a wall, lengthwise. lit = the bright tube, ends = the hot ends. */
export function tubeLight() {
  const out = group(), g = group(out), R = rig(g, { coat: true }), M = mats();
  g.rotation.z = Math.PI / 2;
  g.position.set(YC, 0.39, 0.07);
  R.coatM.color.set(0x8f9aa8);
  // A piece of wall behind it. The glow on the wall is a picture that only shows while the tube is lit.
  box(1.0, 2.1, 0.04, std(0x24476b, { roughness: 0.9 }), 0.14, 1.2, -0.04, g);
  box(1.06, 2.16, 0.03, M.frame, 0.14, 1.2, -0.05, g);
  const halo = mesh(new THREE.PlaneGeometry(0.98, 2.08), basic(0xffffff, { map: glowMap(), transparent: true, depthWrite: false }), false);
  halo.position.set(0.14, 1.2, -0.016);
  g.add(halo);
  const light = mesh(new THREE.CylinderGeometry(TR - 0.003, TR - 0.003, YT - YB - 0.03, 40, 1, true), basic(0xffffff), false);
  R.tube.add(light);
  R.plasma.visible = false;
  const ends = [FB, FT].map((y) => {
    const e = mesh(new THREE.CylinderGeometry(TR - 0.0022, TR - 0.0022, 0.1, 40, 1, true), basic(0xffb27a), false);
    e.position.y = y - YC;
    R.tube.add(e);
    return e;
  });
  /** on, hot: 0 or 1. The bright skins hide inside the white tube when off. */
  const set = (on, hot) => { halo.scale.setScalar(on ? 1 : 0.0001); light.scale.set(on ? 1 : 0.6, 1, on ? 1 : 0.6); ends.forEach((e) => e.scale.set(hot ? 1 : 0.55, 1, hot ? 1 : 0.55)); };
  set(1, 0);
  return { group: out, light, ends, set };
}

export function tubeStarter() {
  const out = group(), R = rig(group()), st = R.starter;
  const [can, dome, base, term] = st.children;
  const cover = group(st, can, dome, term);
  R.canM.transparent = false;
  st.position.set(0, 0.125, 0);
  for (const x of [-0.03, 0.03]) { // the two pins that twist into the holder
    const p = mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.025, 14), mats().pin), k = mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.008, 14), mats().pin);
    p.position.set(x, -0.108, 0);
    k.position.set(x, -0.121, 0);
    st.add(p, k);
  }
  out.add(st);
  return { group: out, cover, strip: R.strip, bend: R.bend };
}

export function tubeChoke() {
  const g = group(), M = mats(), R = {}, ch = group(g);
  ch.position.y = 0.215;
  R.casingM = std(0x9fb3c8, { roughness: 0.35, transparent: true, opacity: 0.3, depthWrite: false });
  const casing = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.4, 0.16), R.casingM);
  ch.add(casing);
  box(0.05, 0.36, 0.05, M.iron, 0, 0, 0, ch);
  box(0.18, 0.022, 0.13, M.plate, 0, 0.165, 0, ch);
  box(0.18, 0.022, 0.13, M.plate, 0, -0.165, 0, ch);
  const coil = new THREE.Mesh(new THREE.TubeGeometry(new HelixY(0.064, 0.27, 11), 420, 0.0105, 8), M.copper);
  coil.castShadow = true;
  ch.add(coil);
  for (const y of [-0.2, 0.2]) {
    const tm = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.03, 10), M.pin);
    tm.position.y = y;
    ch.add(tm);
  }
  // Bright balls show the current going round the coil.
  const curve = new HelixY(0.064, 0.27, 11), balls = Array.from({ length: 9 }, () => { const b = mesh(new THREE.SphereGeometry(0.016, 14, 10), M.elec, false); ch.add(b); return b; });
  const flow = (p) => balls.forEach((b, i) => { const u = (p + i / 9) % 1; curve.getPoint(u, b.position); b.position.x *= 1.12; b.position.z *= 1.12; b.scale.setScalar(Math.max(0.05, Math.min(1, Math.sin(u * Math.PI) * 6))); });
  flow(0);
  // A solid foot and edges, so the glassy case is easy to see.
  for (const x of [-0.108, 0.108]) for (const z of [-0.078, 0.078]) box(0.008, 0.4, 0.008, M.navy, x, 0, z, casing);
  for (const y of [-0.198, 0.198]) { for (const z of [-0.078, 0.078]) box(0.22, 0.008, 0.008, M.navy, 0, y, z, casing); for (const x of [-0.108, 0.108]) box(0.008, 0.008, 0.16, M.navy, x, y, 0, casing); }
  return { group: g, casing, balls, flow };
}

export function wallSwitch() {
  const out = group(), g = group(out), M = mats(), R = {}, SW = [0, 0.115], TZ = 0.055;
  const sw = new THREE.Group();
  sw.position.set(SW[0], SW[1], TZ - 0.03);
  g.add(sw);
  box(0.17, 0.23, 0.05, M.white, 0, 0, 0, sw);
  const rk = new THREE.Group();
  rk.position.z = 0.03;
  box(0.07, 0.12, 0.03, M.rocker, 0, 0, 0, rk);
  box(0.024, 0.024, 0.006, M.red, 0, 0.035, 0.016, rk);
  sw.add(rk);
  R.sw = sw;
  R.switchOn = (x) => (rk.rotation.x = lerp(0.3, -0.3, clamp01(x)));
  return { group: out, rocker: rk, switchOn: R.switchOn };
}
