/** Pressure cooker (whole and cut open), its whistle, gauge and the gas stove: from Short 19 (why the cooker whistles). */
import { THREE, clamp01, lerp, hash } from "/core.js";
import { V2, V3, std, mesh, box, cyl, group, dots, setDot, canvasTex, shell, band, caps, lathe, BACK } from "/kit/shapes-a.js";

const Y0 = 0.24; // where the stove holds a pot
const POT_H = 0.66; // pot height
const LID0 = 0.675; // lid base (pot local)
const WATER = 0.33; // water level (pot local)
const PIPE_TOP = 0.2; // vent pipe top (lid local)
const VALVE = [-0.27, -0.12]; // safety valve x, z on the lid
const GAUGE = [0.27, -0.1]; // diagram gauge x, z on the lid
const WIN_A = 0.55; // gasket window: angle round the lid rim, from +z towards +x
/** Lid top height (lid local) at radius r: a low dome. */
function domeY(r) {
  if (r <= 0.25) return 0.105 - 0.005 * (r / 0.25);
  if (r <= 0.45) return 0.1 - (0.025 * (r - 0.25)) / 0.2;
  return 0.075 - (0.025 * (r - 0.45)) / 0.085;
}
const VALVE_Y = domeY(Math.hypot(VALVE[0], VALVE[1]));
const GAUGE_Y = domeY(Math.hypot(GAUGE[0], GAUGE[1]));
const W_SINK = 0.075; // the whistle's skirt slips down over the pipe by this much

/** The diagram gauge face: ticks, a green "right pressure" band and a red "danger" band. */
const gaugeTex = () =>
  canvasTex(256, (g) => {
    const cx = 128, cy = 128, R = 122;
    g.fillStyle = "#ffffff";
    g.beginPath();
    g.arc(cx, cy, R, 0, 7);
    g.fill();
    const ang = (v) => ((225 - 270 * v) * Math.PI) / 180;
    const zone = (v0, v1, col) => {
      g.strokeStyle = col;
      g.lineWidth = 24;
      g.beginPath();
      g.arc(cx, cy, R - 30, -ang(v0), -ang(v1));
      g.stroke();
    };
    zone(0.5, 0.75, "#22b04b");
    zone(0.8, 1.0, "#e5262b");
    g.strokeStyle = "#14213d";
    for (let i = 0; i <= 10; i++) {
      const a = ang(i / 10), r1 = R - 6, r0 = R - (i % 5 === 0 ? 44 : 26);
      g.lineWidth = i % 5 === 0 ? 7 : 4;
      g.beginPath();
      g.moveTo(cx + Math.cos(a) * r0, cy - Math.sin(a) * r0);
      g.lineTo(cx + Math.cos(a) * r1, cy - Math.sin(a) * r1);
      g.stroke();
    }
  });

/** Spun aluminium: fine lathe rings (constant v on a lathe = rings round the pot), soft light/dark bands. */
const brushedTex = (base = 214, seed = 1) =>
  canvasTex(512, (g, s) => {
    g.fillStyle = `rgb(${base},${base + 4},${base + 10})`;
    g.fillRect(0, 0, s, s);
    for (let y = 0; y < s; y++) {
      const v = (hash(y, seed) - 0.5) * 2;
      g.fillStyle = v > 0 ? `rgba(255,255,255,${(v * 0.16).toFixed(3)})` : `rgba(60,70,90,${(-v * 0.07).toFixed(3)})`;
      g.fillRect(0, y, s, 1);
    }
  });
let MAT = null;
function mats() {
  if (MAT) return MAT;
  MAT = {
    body: std(0xffffff, { roughness: 0.3, metalness: 0.42, map: brushedTex(206, 1) }),
    lid: std(0xffffff, { roughness: 0.26, metalness: 0.42, map: brushedTex(222, 2) }),
    bakelite: std(0x1a1c21, { roughness: 0.32 }),
    inside: std(0x97a3b4, { roughness: 0.5, side: THREE.DoubleSide }),
    cut: std(0xff9a3c, { roughness: 0.6, side: THREE.DoubleSide }),
    handle: std(0x24272e, { roughness: 0.5 }),
    weight: std(0x1b2233, { roughness: 0.3 }),
    steel: std(0xc4ccd6, { roughness: 0.24, metalness: 0.55 }),
    yellow: std(0xffd23c, { roughness: 0.4 }),
    gasket: std(0x2a2c31, { roughness: 0.55 }),
    bore: new THREE.MeshBasicMaterial({ color: 0x141922 }),
    water: std(0x3fa9f5, { roughness: 0.1, transparent: true, opacity: 0.5, depthWrite: false, side: THREE.DoubleSide }),
    rice: std(0xfffaf0, { roughness: 0.6 }),
    bubble: std(0xffffff, { roughness: 0.1, transparent: true, opacity: 0.8 }),
    red: std(0xe5262b, { roughness: 0.4 }),
    glass: std(0xffffff, { roughness: 0.05, transparent: true, opacity: 0.4, depthWrite: false }),
    tickM: std(0x14213d),
    stove: std(0x2f3542, { roughness: 0.6 }),
    stoveTop: std(0xc3c9d2, { roughness: 0.3, metalness: 0.3 }),
    grate: std(0x1b1e24, { roughness: 0.7 }),
    brass: std(0xc9962e, { roughness: 0.4, metalness: 0.3 }),
    flame: new THREE.MeshBasicMaterial({ color: 0x2f7dff }),
    flameIn: new THREE.MeshBasicMaterial({ color: 0x9fe3ff }),
    gaugeFace: new THREE.MeshBasicMaterial({ map: gaugeTex() }),
    steam: std(0xffffff, { roughness: 1, transparent: true, opacity: 0.75 }),
  };
  return MAT;
}

// ───────────── the cooker ─────────────
/**
 * An aluminium pressure cooker on the stove. `cut`: the front half is cut away (orange cut faces) so we
 * see the water, rice, steam and thermometer inside. Parts can be shown or hidden (lid, pipe, weight …).
 */
function cooker(scene, { cut = false, gauge = false, thermo = false, window: hasWin = false } = {}) {
  const M = mats();
  const range = cut ? BACK : [0, Math.PI * 2];
  const g = new THREE.Group();
  g.position.y = Y0;
  scene.add(g);
  // Body: a lathe shell, a darker liner inside, handles.
  const sh = shell([[0, 0], [0.44, 0], [0.5, 0.05], [0.5, 0.6], [0.5, POT_H]], 0.022);
  g.add(lathe(sh.section, M.body, range));
  const lin = sh.inner.map((p) => new V2(Math.max(0.0005, p.x - 0.002), p.y + 0.002));
  g.add(mesh(new THREE.LatheGeometry(lin, 72, range[0], range[1]), M.inside, false));
  if (cut) g.add(caps(sh.section, M.cut));
  // Long bakelite handle on a steel bracket, a short helper handle opposite (rounded grips).
  const grip = (r, len, x, y) => {
    const o = mesh(new THREE.CapsuleGeometry(r, len, 6, 20), M.bakelite);
    o.rotation.z = Math.PI / 2;
    o.position.set(x, y, 0);
    return o;
  };
  g.add(grip(0.03, 0.27, -0.72, 0.6));
  g.add(box(0.07, 0.075, 0.07, M.steel, -0.535, 0.6, 0));
  g.add(grip(0.026, 0.07, 0.58, 0.52));
  g.add(box(0.04, 0.06, 0.06, M.steel, 0.515, 0.52, 0));
  // Rolled steel rim at the mouth and a darker base band (a real cooker's shape cues).
  const lip = mesh(new THREE.TorusGeometry(0.5, 0.011, 10, 96, cut ? Math.PI : Math.PI * 2), M.steel, false);
  lip.rotation.x = -Math.PI / 2;
  lip.position.y = POT_H - 0.004;
  g.add(lip);
  // Water, rice, bubbles (only seen in the cut view).
  const parts = { group: g };
  if (cut) {
    const prof = band(sh.inner, 0, WATER);
    const water = lathe(prof, M.water, range, 48);
    water.castShadow = water.receiveShadow = false;
    const wc = caps(prof, M.water);
    g.add(water, wc);
    parts.water = [water, wc];
    const rice = dots(scene, 60, M.rice, 0.016, 8);
    rice.castShadow = false;
    g.add(rice);
    const rot = [];
    for (let i = 0; i < 60; i++) rot.push(new THREE.Euler(hash(i, 4) * 3, hash(i, 5) * 3, hash(i, 6) * 3));
    parts.rice = (t, boil = 0, swell = 0, show = 1) => {
      for (let i = 0; i < 60; i++) {
        if (show < 0.01) {
          setDot(rice, i, 0, -99, 0, 0.0001);
          continue;
        }
        const ph = Math.PI / 2 + 0.12 + hash(i, 1) * (Math.PI - 0.24);
        const r = Math.sqrt(hash(i, 2)) * 0.42;
        const x = Math.sin(ph) * r, z = Math.min(-0.03, Math.cos(ph) * r);
        const y = 0.04 + hash(i, 3) * 0.07 + boil * 0.07 * (0.5 + 0.5 * Math.sin(t * 3.1 + i * 1.3));
        const s = (1 + swell * 0.35) * show;
        setDot(rice, i, x, y, z, s, s * 0.42 * (1 + swell * 0.5), s * 0.42 * (1 + swell * 0.5), rot[i]);
      }
      rice.instanceMatrix.needsUpdate = true;
    };
    const bub = dots(scene, 22, M.bubble, 0.012, 8);
    bub.castShadow = false;
    bub.removeFromParent();
    parts.bubbles = (t, amt) => {
      for (let i = 0; i < 22; i++) {
        if (hash(i, 9) > amt) {
          setDot(bub, i, 0, -99, 0, 0.0001);
          continue;
        }
        const u = fract(t * 0.8 + hash(i, 10));
        const ph = Math.PI / 2 + 0.2 + hash(i, 11) * (Math.PI - 0.4);
        const r = 0.08 + hash(i, 12) * 0.34;
        setDot(bub, i, Math.sin(ph) * r + Math.sin(t * 4 + i) * 0.01, 0.05 + u * (WATER - 0.07), Math.min(-0.03, Math.cos(ph) * r), 0.6 + u * 0.8);
      }
      bub.instanceMatrix.needsUpdate = true;
    };
  }
  // Thermometer standing in the water (cut view).
  if (thermo) {
    const th = new THREE.Group();
    th.position.set(-0.3, 0.035, -0.2);
    const tube = mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.52, 16), M.glass, false);
    tube.position.y = 0.27;
    const bulb = mesh(new THREE.SphereGeometry(0.032, 20, 14), M.red, false);
    const col = mesh(new THREE.CylinderGeometry(0.0095, 0.0095, 1, 10), M.red, false);
    th.add(tube, bulb, col);
    for (let i = 0; i < 7; i++) th.add(box(0.026, 0.005, 0.005, M.tickM, 0.026, 0.1 + i * 0.065, 0.0));
    g.add(th);
    parts.thermo = th;
    /** Column height for a temperature (°C): 30 → low, 120 → near the top. */
    parts.setTemp = (T) => {
      const h = 0.05 + (clamp01((T - 20) / 105)) * 0.43;
      col.scale.y = h;
      col.position.y = 0.01 + h / 2;
    };
    parts.setTemp(30);
  }
  // Rubber gasket on the rim.
  const gasket = mesh(new THREE.TorusGeometry(0.5, 0.017, 12, 96, cut ? Math.PI : Math.PI * 2), M.gasket, false);
  gasket.rotation.x = -Math.PI / 2;
  gasket.position.y = POT_H + 0.008;
  g.add(gasket);
  parts.gasket = gasket;
  // The lid (a low dome), its handle, the pipe, the weight, the safety valve, an optional gauge.
  const lidG = new THREE.Group();
  lidG.position.y = LID0;
  g.add(lidG);
  parts.lidG = lidG;
  const L = [[0.0005, 0], [0.535, 0], [0.54, 0.05], [0.45, 0.075], [0.25, 0.1], [0.0005, 0.105]].map(([x, y]) => new V2(x, y));
  const lidMesh = lathe(L, M.lid, range);
  if (cut) lidMesh.add(caps(L, M.cut));
  lidG.add(lidMesh);
  parts.lidMesh = lidMesh;
  {
    const lg = mesh(new THREE.CapsuleGeometry(0.026, 0.27, 6, 20), M.bakelite);
    lg.rotation.z = Math.PI / 2;
    lg.position.set(-0.735, 0.03, 0);
    lidG.add(lg, box(0.08, 0.045, 0.07, M.steel, -0.565, 0.035, 0));
    // A riveted steel boss in the lid's centre, round the pipe.
    const boss = mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.018, 40, 1, false, cut ? Math.PI / 2 : 0, cut ? Math.PI : Math.PI * 2), M.steel);
    boss.position.y = 0.105;
    lidG.add(boss);
  }
  // Vent pipe (half in the cut view, with its dark bore down through the lid).
  const pipeG = new THREE.Group();
  pipeG.position.y = 0.09;
  lidG.add(pipeG);
  const PH = PIPE_TOP - 0.09;
  if (cut) {
    const p = mesh(new THREE.CylinderGeometry(0.026, 0.026, PH, 24, 1, false, Math.PI / 2, Math.PI), M.steel, false);
    p.position.y = PH / 2;
    pipeG.add(p, box(0.052, PH, 0.002, M.cut, 0, PH / 2, 0.001), box(0.018, PH + 0.001, 0.003, M.bore, 0, PH / 2, 0.0025));
    parts.channel = box(0.018, 0.1, 0.003, M.bore, 0, 0.05, 0.0025);
    lidG.add(parts.channel);
  } else {
    const p = mesh(new THREE.CylinderGeometry(0.026, 0.026, PH, 24), M.steel, false);
    p.position.y = PH / 2;
    const hole = mesh(new THREE.CircleGeometry(0.012, 20), M.bore, false);
    hole.rotation.x = -Math.PI / 2;
    hole.position.y = PH + 0.001;
    pipeG.add(p, hole);
  }
  parts.pipeG = pipeG;
  // The weight (whistle): steel foot, navy body with a yellow band, round knob.
  const wG = new THREE.Group();
  wG.position.y = PIPE_TOP - W_SINK;
  // A real whistle: a heavy turned-steel skirt, a black bakelite cap with grip ribs, a rounded knob.
  const wProf = [[0.0005, 0], [0.066, 0], [0.071, 0.006], [0.071, 0.03], [0.06, 0.04], [0.0005, 0.04]].map(([x, y]) => new V2(x, y));
  const foot = lathe(wProf, M.steel, [0, Math.PI * 2], 40);
  const capProf = [[0.0005, 0.04], [0.056, 0.04], [0.058, 0.05], [0.05, 0.115], [0.034, 0.13], [0.0005, 0.13]].map(([x, y]) => new V2(x, y));
  const wBody = lathe(capProf, M.weight, [0, Math.PI * 2], 40);
  const band1 = mesh(new THREE.TorusGeometry(0.057, 0.0045, 8, 40), M.steel, false);
  band1.rotation.x = Math.PI / 2;
  band1.position.y = 0.047;
  const knob = mesh(new THREE.SphereGeometry(0.032, 20, 14), M.weight);
  knob.position.y = 0.142;
  knob.scale.y = 0.8;
  wG.add(foot, wBody, band1, knob);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const rib = box(0.008, 0.05, 0.012, M.weight, Math.sin(a) * 0.053, 0.082, Math.cos(a) * 0.053);
    rib.rotation.y = a;
    rib.castShadow = false;
    wG.add(rib);
  }
  lidG.add(wG);
  parts.wG = wG;
  // Safety valve: a steel housing with a yellow low-melting plug on top.
  const vG = new THREE.Group();
  vG.position.set(VALVE[0], VALVE_Y - 0.005, VALVE[1]);
  const hous = mesh(new THREE.CylinderGeometry(0.038, 0.046, 0.05, 24), M.steel);
  hous.position.y = 0.025;
  const plugM = std(0xf2b705, { roughness: 0.35 });
  const plug = mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.03, 24), plugM, false);
  plug.position.y = 0.065;
  vG.add(hous, plug);
  lidG.add(vG);
  Object.assign(parts, { vG, plug, plugM });
  /** Melt the plug: m 0 → 1 (yellow → red, then it slumps flat). */
  parts.melt = (heat, m) => {
    plugM.color.setRGB(lerp(0.95, 0.92, heat), lerp(0.72, 0.16, heat), lerp(0.02, 0.1, heat));
    const sy = 1 - 0.8 * m;
    plug.scale.set(1 + 0.35 * m, sy, 1 + 0.35 * m);
    plug.position.y = 0.05 + 0.015 * sy;
  };
  // Gasket window in the lid rim + the gasket bulging out of it (whole cooker only).
  if (hasWin) {
    // A steel frame round a dark slot, standing proud of the rim so it reads on screen.
    const fr = box(0.13, 0.042, 0.02, M.steel, Math.sin(WIN_A) * 0.542, 0.025, Math.cos(WIN_A) * 0.542);
    fr.castShadow = false;
    fr.rotation.y = WIN_A;
    const wn = box(0.1, 0.022, 0.02, M.bore, Math.sin(WIN_A) * 0.546, 0.025, Math.cos(WIN_A) * 0.546);
    wn.castShadow = false;
    wn.rotation.y = WIN_A;
    lidG.add(fr, wn);
    const blob = mesh(new THREE.SphereGeometry(0.05, 24, 16), M.gasket, false);
    blob.rotation.y = WIN_A;
    lidG.add(blob);
    parts.bulgeGasket = (s) => {
      blob.visible = s > 0.01;
      const r = 0.548 + s * 0.03;
      blob.position.set(Math.sin(WIN_A) * r, 0.025, Math.cos(WIN_A) * r);
      blob.scale.set(1.0, 0.42, Math.max(0.01, s * 1.1));
    };
    parts.bulgeGasket(0);
  }
  // Diagram gauge on a stalk.
  if (gauge) {
    const gG = new THREE.Group();
    gG.position.set(GAUGE[0], GAUGE_Y - 0.01, GAUGE[1]);
    const stalk = mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.26, 12), M.weight);
    stalk.position.y = 0.13;
    const dial = new THREE.Group();
    dial.position.y = 0.36;
    const hs = mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.04, 48), M.weight);
    hs.rotation.x = Math.PI / 2;
    const face = mesh(new THREE.CircleGeometry(0.112, 48), M.gaugeFace, false);
    face.position.z = 0.0205;
    const rim = mesh(new THREE.TorusGeometry(0.12, 0.011, 10, 48), M.yellow, false);
    rim.position.z = 0.02;
    const needle = new THREE.Group();
    needle.position.z = 0.026;
    const nd = mesh(new THREE.BoxGeometry(0.095, 0.012, 0.004), M.red, false);
    nd.position.x = 0.035;
    const hub = mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.01, 16), M.weight, false);
    hub.rotation.x = Math.PI / 2;
    needle.add(nd, hub);
    dial.add(hs, face, rim, needle);
    gG.add(stalk, dial);
    lidG.add(gG);
    parts.gauge = gG;
    parts.setGauge = (v) => (needle.rotation.z = ((225 - 270 * clamp01(v)) * Math.PI) / 180);
    parts.setGauge(0);
  }
  /** The weight sitting on the pipe, lifted by `lift` (0-1), rocking a little. */
  parts.lift = (t, lift) => {
    wG.position.y = PIPE_TOP - W_SINK + lift * 0.05;
    wG.rotation.z = lift * 0.1 * Math.sin(t * 38);
  };
  return parts;
}

/** Steam balls that rise from y; puff(p) places them for one loop. */
function steam(parent, n, y, r = 0.05) {
  const balls = Array.from({ length: n }, (_, i) => { const b = mesh(new THREE.SphereGeometry(r, 16, 12), mats().steam, false); b.position.set(0, y, 0); b.scale.setScalar(0.01); parent.add(b); return b; });
  return {
    balls,
    puff(p, amt, h = 0.4) {
      balls.forEach((b, i) => {
        const u = (p + i / n) % 1, a = i * 2.4, s = Math.sin(u * Math.PI) * amt;
        b.position.set(Math.cos(a) * u * 0.1, y + u * h, Math.sin(a) * u * 0.1);
        b.scale.setScalar(Math.max(0.01, s * (0.5 + u)));
      });
    },
  };
}

export function pressureCooker() {
  const out = group(), c = cooker(out, { window: true });
  c.group.position.y = 0;
  c.bulgeGasket(0.02);
  const s = steam(c.lidG, 6, PIPE_TOP + 0.05);
  return { group: out, lid: c.lidG, whistle: c.wG, steamBalls: s.balls, puff: s.puff, lift: c.lift, bulge: (u) => c.bulgeGasket(Math.max(0.02, u)) };
}

export function pressureCookerCut() {
  const out = group(), c = cooker(out, { cut: true, gauge: true, thermo: true }), g = c.group;
  g.position.y = 0;
  c.rice(0, 0.3, 0.6, 1);
  const bubbles = Array.from({ length: 12 }, (_, i) => { const b = mesh(new THREE.SphereGeometry(0.013, 12, 8), mats().bubble, false); g.add(b); return b; });
  const boil = (p, amt) => bubbles.forEach((b, i) => {
    const u = (p + hash(i, 10)) % 1, ph = Math.PI / 2 + 0.3 + hash(i, 11) * (Math.PI - 0.6), r = 0.08 + hash(i, 12) * 0.32;
    b.position.set(Math.sin(ph) * r, 0.05 + u * (WATER - 0.07), Math.min(-0.03, Math.cos(ph) * r));
    b.scale.setScalar(Math.max(0.01, amt * Math.sin(Math.min(1, u * 1.1) * Math.PI) * 1.4));
  });
  boil(0.3, 1);
  const s = steam(c.lidG, 5, PIPE_TOP + 0.05);
  const [col, needle] = [c.thermo.children[2], c.gauge.children[1].children[3]];
  c.setTemp(118);
  c.setGauge(0.62);
  return { group: out, whistle: c.wG, bubbles, column: col, needle, steamBalls: s.balls, boil, puff: s.puff, lift: c.lift, setTemp: c.setTemp, setGauge: c.setGauge };
}

/** The whistle weight on its pipe, with a round piece of the lid. */
export function cookerWhistle() {
  const M = mats(), out = group(), c = cooker(group()), g = group(out);
  const lid = lathe([[0.0005, 0], [0.2, 0], [0.2, 0.012], [0.12, 0.022], [0.0005, 0.024]].map(([x, y]) => new V2(x, y)), M.lid);
  const boss = cyl(0.075, 0.085, 0.018, M.steel, 40);
  boss.position.y = 0.033;
  g.add(lid, boss, c.pipeG, c.wG);
  c.pipeG.position.y = 0.03;
  const rest = 0.03 + (PIPE_TOP - 0.09) - W_SINK;
  c.wG.position.y = rest;
  const s = steam(g, 6, 0.17, 0.03);
  return { group: out, whistle: c.wG, steamBalls: s.balls, puff: s.puff, rest };
}

export function pressureGauge() {
  const M = mats(), out = group(), c = cooker(group(), { gauge: true }), g = c.gauge;
  g.position.set(0, 0.03, 0);
  out.add(g, lathe([[0.0005, 0], [0.1, 0], [0.1, 0.02], [0.05, 0.035], [0.0005, 0.035]].map(([x, y]) => new V2(x, y)), M.weight));
  c.setGauge(0.62);
  return { group: out, dial: g.children[1], needle: g.children[1].children[3], setGauge: c.setGauge };
}

export function gasStove() {
  const scene = group(), M = mats(), knobs = [];
  // Stove body, steel top, knobs.
  box(1.5, 0.1, 0.85, M.stove, 0, 0.05, 0.02, scene);
  box(1.5, 0.012, 0.85, M.stoveTop, 0, 0.106, 0.02, scene);
  for (const x of [-0.55, 0.55]) {
    const kn = mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.04, 20), M.grate);
    kn.rotation.x = Math.PI / 2;
    kn.position.set(x, 0.05, 0.46);
    kn.add(box(0.012, 0.05, 0.05, M.stoveTop, 0, 0, 0)); scene.add(kn); knobs.push(kn);
  }
  // Burner, cap, grate arms and legs (the pot sits on the arms at Y0).
  const burner = mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.03, 40), M.grate);
  burner.position.y = 0.125;
  scene.add(burner);
  const capB = mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.025, 32), M.brass);
  capB.position.y = 0.15;
  scene.add(capB);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const arm = box(0.26, 0.022, 0.03, M.grate, Math.cos(a) * 0.3, Y0 - 0.011, Math.sin(a) * 0.3, scene);
    arm.rotation.y = -a;
    box(0.03, Y0 - 0.11, 0.03, M.grate, Math.cos(a) * 0.42, (Y0 + 0.11) / 2, Math.sin(a) * 0.42, scene);
  }
  // Blue flames round the burner.
  const flames = [];
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    const f = new THREE.Group();
    const o = mesh(new THREE.ConeGeometry(0.024, 0.08, 10), M.flame, false);
    const n = mesh(new THREE.ConeGeometry(0.012, 0.045, 8), M.flameIn, false);
    o.position.y = 0.04;
    n.position.y = 0.025;
    f.add(o, n);
    f.position.set(Math.cos(a) * 0.15, 0.14, Math.sin(a) * 0.15);
    f.rotation.z = Math.cos(a) * -0.35;
    f.rotation.x = Math.sin(a) * 0.35;
    scene.add(f);
    flames.push(f);
  }
  return { group: scene, flames, knobs };
}
