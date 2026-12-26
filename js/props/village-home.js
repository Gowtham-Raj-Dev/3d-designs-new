/** Clay pot, pot-in-pot cooler, uri, kudhir, courtyard house, brass sombu and palm: from Short 16 (grandma's house design). */
import { THREE, lerp } from "/core.js";
import { V2, V3, mesh, box, group, dots, setDot, tex, blotch, rng, splinePts, radiusAt, shell, caps, lathe, vessel, BACK, FRONT } from "/kit/shapes-a.js";

// ───────────────────────── profiles (metres) ─────────────────────────
const POT = [[0, 0], [0.11, 0.012], [0.2, 0.05], [0.258, 0.12], [0.275, 0.2], [0.262, 0.28], [0.215, 0.35], [0.15, 0.405], [0.112, 0.435], [0.106, 0.458], [0.118, 0.478], [0.132, 0.49]];
const SOMBU = [[0, 0], [0.05, 0.004], [0.075, 0.03], [0.08, 0.07], [0.07, 0.1], [0.04, 0.125], [0.034, 0.14], [0.042, 0.16], [0.05, 0.168]];
const ZEER_OUT = [[0, 0], [0.18, 0.01], [0.33, 0.05], [0.4, 0.14], [0.42, 0.25], [0.44, 0.33], [0.46, 0.35]];
const ZEER_IN = [[0, 0], [0.12, 0.01], [0.22, 0.045], [0.27, 0.12], [0.285, 0.22], [0.3, 0.28], [0.315, 0.3]];
const KUDHIR = [[0, 0], [0.3, 0.006], [0.43, 0.05], [0.47, 0.25], [0.5, 0.75], [0.49, 1.25], [0.45, 1.55], [0.34, 1.72], [0.27, 1.78], [0.27, 1.84], [0.3, 1.87]];

// ───────────── materials: each one is painted only when a model needs it ─────────────
const T = {};
const PAINT = {
  clay(M) {
  T.clay = tex(1024, (g, s, r) => {
    blotch(g, s, r, "#a4522c", [[90, 60, ["#8e4222", "#b8643a", "#c27048", "#7d3a1e"], 0.45]], [[9000, 1.6, ["#5e2a12", "#d08a5c", "#7a3818"], 0.35]]);
    // Wheel rings (rings run around the pot: horizontal in the lathe's UVs).
    for (let i = 0; i < 70; i++) {
      g.globalAlpha = 0.05 + r() * 0.08;
      g.fillStyle = r() < 0.5 ? "#5a2810" : "#d7956a";
      g.fillRect(0, r() * s, s, 1 + r() * 3);
    }
    g.globalAlpha = 1;
  }, { repeat: [3, 1], seed: 11 });
  M.clay = new THREE.MeshStandardMaterial({ map: T.clay,  roughness: 0.86, envMapIntensity: 0.55, side: THREE.DoubleSide });
  },
  cut(M) {
  // The cut face of a clay wall, full of tiny pores.
  T.cut = tex(512, (g, s, r) => {
    blotch(g, s, r, "#8a3c1e", [[40, 30, ["#7a3216", "#9c4826"], 0.5]], [[260, 2.6, ["#2a0f04"], 0.9], [500, 1.3, ["#3a1608"], 0.8]]);
  }, { repeat: [14, 14], seed: 13 });
  M.cut = new THREE.MeshStandardMaterial({ map: T.cut, roughness: 0.95, side: THREE.DoubleSide, envMapIntensity: 0.4, polygonOffset: true, polygonOffsetFactor: -1 });
  },
  mud(M) {
  // Unbaked mud (the kudhir): paler, greyer, with straw flecks.
  T.mud = tex(1024, (g, s, r) => {
    blotch(g, s, r, "#9c7a58", [[80, 70, ["#8a6a4a", "#b08e68", "#7e6044"], 0.5]], [[6000, 1.8, ["#5e4630", "#c4a47c"], 0.4], [500, 1, ["#d8c088"], 0.6]]);
    g.strokeStyle = "#d9c38f";
    for (let i = 0; i < 220; i++) {
      g.globalAlpha = 0.25 + r() * 0.3;
      g.lineWidth = 1 + r();
      const x = r() * s, y = r() * s, a = r() * Math.PI, l = 6 + r() * 16;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
      g.stroke();
    }
    g.globalAlpha = 1;
  }, { repeat: [2, 2], seed: 14 });
  M.mud = new THREE.MeshStandardMaterial({ map: T.mud,  roughness: 0.95, envMapIntensity: 0.45, side: THREE.DoubleSide });
  },
  mudCut(M) {
    M.mud;
  M.mudCut = new THREE.MeshStandardMaterial({ map: T.mud, color: 0xb09070, roughness: 1, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1 });
  },
  wall(M) {
  // Lime-washed wall with a red ochre (kaavi) band at the foot.
  T.wall = tex(1024, (g, s, r) => {
    blotch(g, s, r, "#ece3d2", [[90, 90, ["#e0d4bf", "#f4ecdc", "#d8cbb2", "#e6dcc8"], 0.55]], [[3000, 1.4, ["#cbbca0", "#fffaf0"], 0.4]]);
  }, { repeat: [3, 2], seed: 16 });
  M.wall = new THREE.MeshStandardMaterial({ map: T.wall, roughness: 0.95, envMapIntensity: 0.5 });
  },
  ochre(M) {
  T.ochre = tex(512, (g, s, r) => {
    blotch(g, s, r, "#8e3320", [[60, 50, ["#7e2a18", "#a03c26", "#86301c"], 0.5]], [[2500, 1.4, ["#5a1a0c", "#b8583c"], 0.35]]);
  }, { repeat: [4, 1], seed: 17 });
  M.ochre = new THREE.MeshStandardMaterial({ map: T.ochre, roughness: 0.92 });
  },
  wood(M) {
  T.wood = tex(512, (g, s, r) => {
    g.fillStyle = "#5c3a1e";
    g.fillRect(0, 0, s, s);
    for (let i = 0; i < 140; i++) {
      g.globalAlpha = 0.12 + r() * 0.2;
      g.fillStyle = r() < 0.5 ? "#3c2410" : "#7a5230";
      const y = r() * s;
      g.fillRect(0, y, s, 1 + r() * 4);
    }
    g.globalAlpha = 1;
  }, { repeat: [1, 2], seed: 18 });
  M.wood = new THREE.MeshStandardMaterial({ map: T.wood, roughness: 0.7, envMapIntensity: 0.5 });
  },
  rope(M) {
  T.rope = tex(256, (g, s, r) => {
    g.fillStyle = "#a07a48";
    g.fillRect(0, 0, s, s);
    g.strokeStyle = "#5c4022";
    g.lineWidth = 7;
    for (let i = -4; i < 8; i++) {
      g.beginPath();
      g.moveTo(i * 40, 0);
      g.lineTo(i * 40 + s * 0.7, s);
      g.stroke();
    }
    for (let i = 0; i < 400; i++) {
      g.fillStyle = r() < 0.5 ? "#c49a62" : "#6e5030";
      g.fillRect(r() * s, r() * s, 2, 2);
    }
  }, { repeat: [1, 40], seed: 19 });
  M.rope = new THREE.MeshStandardMaterial({ map: T.rope, roughness: 1, envMapIntensity: 0.3 });
  },
  brass(M) {
  M.brass = new THREE.MeshStandardMaterial({ color: 0xc99a3e, metalness: 1, roughness: 0.28, envMapIntensity: 1.1 });
  },
  water(M) {
  M.water = new THREE.MeshPhysicalMaterial({ color: 0x4f9fc4, roughness: 0.08, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 1.3, side: THREE.DoubleSide });
  },
  cloth(M) {
  M.cloth = new THREE.MeshStandardMaterial({ color: 0xf2ede2, roughness: 0.95 });
  },
  white(M) {
  M.white = new THREE.MeshStandardMaterial({ color: 0xf6f1e6, roughness: 0.6 });
  },
  grainNew(M) {
  // Paddy: two layers — old grain darker, new grain bright gold.
  const grain = (base, cols, seed) => tex(512, (g, s, r) => {
    g.fillStyle = base;
    g.fillRect(0, 0, s, s);
    for (let i = 0; i < 1700; i++) {
      const x = r() * s, y = r() * s, a = r() * Math.PI;
      g.save();
      g.translate(x, y);
      g.rotate(a);
      g.fillStyle = cols[Math.floor(r() * cols.length)];
      g.strokeStyle = "rgba(60,36,8,.55)";
      g.lineWidth = 1.5;
      g.beginPath();
      g.ellipse(0, 0, 13, 5, 0, 0, 7);
      g.fill();
      g.stroke();
      g.fillStyle = "rgba(255,240,190,.35)";
      g.beginPath();
      g.ellipse(-2, -1.5, 7, 1.6, 0, 0, 7);
      g.fill();
      g.restore();
    }
  }, { repeat: [5, 5], seed });
  T.grainNew = grain("#b88a32", ["#e2b552", "#d6a640", "#efc664", "#c99a3c"], 22);
  M.grainNew = new THREE.MeshStandardMaterial({ map: T.grainNew, roughness: 0.8, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 });
  },
  sand(M) {
  T.sand = tex(512, (g, s, r) => {
    blotch(g, s, r, "#6e5434", [[50, 40, ["#5e4628", "#7a5e3c"], 0.5]], [[9000, 1.2, ["#3e2c18", "#9a7c54", "#b0946a"], 0.6]]);
  }, { repeat: [6, 6], seed: 23 });
  M.sand = new THREE.MeshStandardMaterial({ map: T.sand, roughness: 0.55, envMapIntensity: 0.8, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1 });
  },
  tiles(M) {
  T.tiles = tex(512, (g, s, r) => {
    g.fillStyle = "#7a3018";
    g.fillRect(0, 0, s, s);
    const rows = 8, cols = 10;
    for (let y = 0; y < rows; y++)
      for (let x = 0; x < cols; x++) {
        const w = s / cols, h = s / rows;
        const gr = g.createLinearGradient(x * w, 0, (x + 1) * w, 0);
        const base = ["#b0502a", "#a4482a", "#b85a32", "#9a4224"][Math.floor(r() * 4)];
        gr.addColorStop(0, "#5a200c");
        gr.addColorStop(0.35, base);
        gr.addColorStop(0.6, base);
        gr.addColorStop(1, "#4a1a08");
        g.fillStyle = gr;
        g.fillRect(x * w + 1, y * h, w - 2, h - 3);
        g.fillStyle = "rgba(0,0,0,.35)";
        g.fillRect(x * w, y * h + h - 4, w, 4);
      }
    for (let i = 0; i < 1500; i++) {
      g.fillStyle = r() < 0.5 ? "rgba(40,20,10,.25)" : "rgba(220,160,120,.15)";
      g.fillRect(r() * s, r() * s, 3, 3);
    }
  }, { repeat: [1, 1], seed: 24 });
  M.tiles = new THREE.MeshStandardMaterial({ map: T.tiles, roughness: 0.8, envMapIntensity: 0.5, side: THREE.FrontSide });
  },
  rafter(M) {
    M.wood;
  M.rafter = new THREE.MeshStandardMaterial({ map: T.wood, roughness: 0.8, side: THREE.DoubleSide });
  },
  redOxide(M) {
  M.redOxide = new THREE.MeshStandardMaterial({ color: 0x7c2a1e, roughness: 0.32, envMapIntensity: 0.9 });
  },
  granite(M) {
  T.granite = tex(512, (g, s, r) => {
    blotch(g, s, r, "#8a8378", [[40, 40, ["#7a746a", "#9a948a"], 0.5]], [[8000, 1.6, ["#3a3630", "#c8c2b6", "#5a5048"], 0.6]]);
  }, { repeat: [3, 3], seed: 25 });
  M.granite = new THREE.MeshStandardMaterial({ map: T.granite, roughness: 0.6 });
  },
  plant(M) {
  M.plant = new THREE.MeshStandardMaterial({ color: 0x3d7a2c, roughness: 0.7, side: THREE.DoubleSide });
  },
  trunk(M) {
  M.trunk = new THREE.MeshStandardMaterial({ color: 0x6a5238, roughness: 0.9 });
  },
  kolam(M) {
  T.kolam = tex(1024, (g, s) => {
    g.clearRect(0, 0, s, s);
    g.strokeStyle = "rgba(250,248,240,.92)";
    g.fillStyle = "rgba(250,248,240,.95)";
    g.lineWidth = 7;
    const n = 7, step = s / (n + 1);
    for (let y = 1; y <= n; y++)
      for (let x = 1; x <= n; x++) {
        if (Math.abs(x - 4) + Math.abs(y - 4) > 3) continue;
        g.beginPath();
        g.arc(x * step, y * step, 7, 0, 7);
        g.fill();
        g.beginPath();
        g.arc(x * step, y * step, step * 0.42, 0, 7);
        g.stroke();
      }
    g.beginPath();
    g.arc(s / 2, s / 2, step * 3.6, 0, 7);
    g.stroke();
  }, { seed: 27, png: true });
  M.kolam = new THREE.MeshStandardMaterial({ map: T.kolam, transparent: true, roughness: 0.9, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 });
  },
  marigold(M) {
  M.marigold = new THREE.MeshStandardMaterial({ color: 0xff8c1a, roughness: 0.8 });
  },
  tomato(M) {
  M.tomato = new THREE.MeshStandardMaterial({ color: 0xc8261a, roughness: 0.35, envMapIntensity: 1 });
  },
  brinjal(M) {
  M.brinjal = new THREE.MeshStandardMaterial({ color: 0x3e1650, roughness: 0.25, envMapIntensity: 1.2 });
  },
  chilli(M) {
  M.chilli = new THREE.MeshStandardMaterial({ color: 0x2f8a1e, roughness: 0.35 });
  },
};
const M = new Proxy({}, { get(o, key, me) { if (!(key in o)) PAINT[key]?.(me); return o[key]; } });
const clayPot = (o = {}) => vessel(POT, 0.02, { mat: M.clay, cutMat: M.cut, ...o });

/** Slides the front half out and to the side, so that the cut faces show. */
const opener = (parts) => (u) => parts.forEach((p) => p.position.set(-u * 0.42, 0, u * 0.52));

export function waterPot() {
  const out = group(), v = clayPot({ water: { level: 0.3, mat: M.water } });
  v.group.position.y = 0.045;
  const ring = mesh(new THREE.TorusGeometry(0.12, 0.034, 14, 48), M.rope);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.034;
  out.add(v.group, ring);
  return { group: out, pot: v.group, front: v.front, open: opener([v.front]) };
}

export function potInPot() {
  const scene = group(), back = group(scene);
  const outer = vessel(ZEER_OUT, 0.025, { seg: 32, mat: M.clay, cutMat: M.cut }), innerV = vessel(ZEER_IN, 0.02, { seg: 32, mat: M.clay, cutMat: M.cut });
  innerV.group.position.y = 0.05;
  back.add(outer.group, innerV.group);
  // Wet sand between the two pots.
  const oi = outer.shell.inner;
  const io = innerV.shell.outer.map((p) => new V2(p.x, p.y + 0.05));
  const topY = 0.31;
  const sandProf = [];
  for (const p of oi) if (p.y <= topY) sandProf.push(p.clone());
  sandProf.push(new V2(radiusAt(oi, topY), topY), new V2(radiusAt(io, topY) + 0.002, topY));
  for (let i = io.length - 1; i >= 0; i--) if (io[i].y < topY) sandProf.push(io[i].clone());
  const sandBack = lathe(sandProf, M.sand, BACK, 64);
  const sandCap = caps(sandProf, M.sand), sandCapF = caps(sandProf, M.sand, -1), front = group(scene);
  sandCap.position.z = 0.0006;
  sandCapF.position.z = -0.0006;
  back.add(sandBack, sandCap);
  // Both front halves and their sand move as one.
  const inF = group(front, innerV.front);
  inF.position.y = 0.05;
  front.add(outer.front, lathe(sandProf, M.sand, FRONT, 32), sandCapF);
  // Vegetables in the back half of the inner pot.
  const veg = new THREE.Group();
  const rr = rng(8);
  for (let i = 0; i < 7; i++) {
    const tm = new THREE.Mesh(new THREE.SphereGeometry(0.05, 20, 14), M.tomato);
    tm.scale.y = 0.82;
    tm.position.set((rr() - 0.5) * 0.36, 0.13 + rr() * 0.12, -0.05 - rr() * 0.17);
    tm.castShadow = true;
    veg.add(tm);
    const stem = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.012, 5), M.chilli);
    stem.position.copy(tm.position).add(new V3(0, 0.04, 0));
    veg.add(stem);
  }
  for (let i = 0; i < 3; i++) {
    const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.04, 0.12, 6, 16), M.brinjal);
    b.rotation.set(rr() * 0.6, rr() * 3, 1.2 + rr() * 0.4);
    b.position.set(-0.12 + i * 0.12, 0.22 + rr() * 0.05, -0.12 - rr() * 0.08);
    b.castShadow = true;
    veg.add(b);
  }
  for (let i = 0; i < 6; i++) {
    const ch = new THREE.Mesh(new THREE.CapsuleGeometry(0.009, 0.09, 4, 8), M.chilli);
    ch.rotation.set(rr() * 3, rr() * 3, rr() * 3);
    ch.position.set((rr() - 0.5) * 0.3, 0.27 + rr() * 0.04, -0.04 - rr() * 0.12);
    veg.add(ch);
  }
  scene.add(veg);
  return { group: scene, front, vegetables: veg, open: opener([front]) };
}

/** The uri: a rope sling from a hook, a pot in it with a cloth tied over its mouth. */
function makeUri(scene, { hook = [0, 2.3, 0], potScale = 0.75, garland = false } = {}) {
  const g = new THREE.Group();
  g.position.set(...hook);
  scene.add(g);
  const s = potScale;
  const base = -(2.3 - 1.2); // the pot's foot below the hook
  const pot = clayPot();
  pot.group.scale.setScalar(s);
  pot.group.position.y = base;
  g.add(pot.group);
  const top = base + 0.49 * s;
  const cloth = new THREE.Mesh(new THREE.SphereGeometry(0.12 * s / 0.75, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), M.cloth);
  cloth.scale.y = 0.45;
  cloth.position.y = top - 0.005;
  cloth.castShadow = true;
  g.add(cloth);
  const tie = new THREE.Mesh(new THREE.TorusGeometry(0.083 * s / 0.75, 0.008, 8, 32), M.rope);
  tie.rotation.x = Math.PI / 2;
  tie.position.y = base + 0.455 * s;
  g.add(tie);
  const belly = 0.282 * s, bellyY = base + 0.2 * s;
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const P = (r, y) => new V3(Math.cos(a) * r, y, Math.sin(a) * r);
    const curve = new THREE.CatmullRomCurve3([P(0.0, 0), P(0.06, -0.3), P(0.16 * s / 0.75, top + 0.12), P(belly * 0.82, base + 0.36 * s), P(belly + 0.012, bellyY), P(belly * 0.8, base + 0.06 * s), P(0.04, base - 0.012), P(0, base - 0.016)]);
    const rope = new THREE.Mesh(new THREE.TubeGeometry(curve, 90, 0.009, 6, false), M.rope);
    rope.castShadow = true;
    g.add(rope);
  }
  for (const [r, y] of [[belly + 0.014, bellyY]]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.01, 8, 48), M.rope);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = y;
    ring.castShadow = true;
    g.add(ring);
  }
  // Short rope from the hook up to the beam.
  const up = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.12, 6), M.rope);
  up.position.y = 0.06;
  g.add(up);
  let flowers = null;
  if (garland) {
    flowers = dots(scene, 60, M.marigold, 0.022, 8);
    g.attach(flowers);
    flowers.position.set(0, 0, 0);
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * Math.PI * 2;
      const sag = Math.abs(Math.sin(a * 2)) * 0.05;
      setDot(flowers, i, Math.cos(a) * (belly + 0.04), bellyY + 0.05 - sag, Math.sin(a) * (belly + 0.04));
    }
    flowers.instanceMatrix.needsUpdate = true;
  }
  return { group: g, pot, flowers, base };
}

/** The hanging pot on a wooden frame. */
export function hangingPot() {
  const out = group();
  for (const x of [-0.42, 0.42]) { box(0.07, 1.86, 0.07, M.wood, x, 0.93, 0, out); box(0.08, 0.07, 0.6, M.wood, x, 0.035, 0, out); }
  box(1.02, 0.08, 0.08, M.wood, 0, 1.86, 0, out);
  const u = makeUri(out, { hook: [0, 1.72, 0], garland: true });
  return { group: out, sling: u.group };
}

export function grainBin() {
  const scene = group(), plinth = 0.24;
  const v = vessel(KUDHIR, 0.055, { mat: M.mud, cutMat: M.mudCut, water: { level: 1.35, mat: M.grainNew } });
  box(1.25, plinth, 1.25, M.ochre, 0, plinth / 2, 0, scene);
  v.group.position.y = plinth;
  scene.add(v.group);
  // Raised bands round it, in two halves.
  for (const y of [0.42, 0.95, 1.45]) for (const [parent, s] of [[v.group, -1], [v.front, 1]]) {
    const ring = mesh(new THREE.TorusGeometry(radiusAt(v.shell.outer, y), 0.022, 10, 40, Math.PI), M.mud);
    ring.rotation.x = (s * Math.PI) / 2;
    ring.position.y = y;
    parent.add(ring);
  }
  // Lid: a shallow clay dome on the mouth.
  const lid = lathe(splinePts([[0, 0.1], [0.12, 0.09], [0.25, 0.05], [0.33, 0.0], [0.33, -0.02]], 24), M.mud, [0, Math.PI * 2], 48);
  lid.position.y = 1.87;
  v.group.add(lid);
  // The outlet at the foot (on the +x side, seen in the cut) with its wooden stopper.
  const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.16, 20, 1, true), M.mud);
  spout.rotation.z = Math.PI / 2;
  spout.position.set(0.48, 0.14, -0.02);
  spout.castShadow = true;
  v.group.add(spout);
  const stopper = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.1, 16), M.wood);
  stopper.rotation.z = Math.PI / 2;
  stopper.position.set(0.58, 0.14, -0.02);
  stopper.castShadow = true;
  v.group.add(stopper);
  return { group: scene, lid, stopper, front: v.front, open: opener([v.front]) };
}

/** A traditional house around an open courtyard (muttram), roofs sloping inward. */
function makeHouse(scene, { A = 4.5, B = 1.55, hO = 3.3, hI = 2.65 } = {}) {
  const g = new THREE.Group(), roofs = [];
  scene.add(g);
  const add = (m) => (g.add(m), m);
  // Plinth (red oxide) around a sunken granite courtyard.
  const slab = 0.32;
  add(box(2 * A, slab, A - B, M.redOxide, 0, slab / 2, -(A + B) / 2));
  add(box(2 * A, slab, A - B, M.redOxide, 0, slab / 2, (A + B) / 2));
  add(box(A - B, slab, 2 * B, M.redOxide, -(A + B) / 2, slab / 2, 0));
  add(box(A - B, slab, 2 * B, M.redOxide, (A + B) / 2, slab / 2, 0));
  add(box(2 * B, 0.12, 2 * B, M.granite, 0, 0.06, 0));
  const kolam = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.4), M.kolam);
  kolam.rotation.x = -Math.PI / 2;
  kolam.position.set(0, 0.125, 0.62);
  kolam.receiveShadow = true;
  add(kolam);
  // Outer walls; the front one has a door.
  const wt = 0.24, wh = hO - slab;
  add(box(2 * A, wh, wt, M.wall, 0, slab + wh / 2, -A + wt / 2));
  add(box(wt, wh, 2 * A, M.wall, -A + wt / 2, slab + wh / 2, 0));
  add(box(wt, wh, 2 * A, M.wall, A - wt / 2, slab + wh / 2, 0));
  add(box(A - 0.6, wh, wt, M.wall, -(A + 0.6) / 2, slab + wh / 2, A - wt / 2));
  add(box(A - 0.6, wh, wt, M.wall, (A + 0.6) / 2, slab + wh / 2, A - wt / 2));
  add(box(1.2, wh - 2.1, wt, M.wall, 0, slab + 2.1 + (wh - 2.1) / 2, A - wt / 2));
  add(box(1.2, 2.1, 0.08, M.wood, 0.0, slab + 1.05, A - 0.05));
  // Ochre band outside.
  for (const [w, d, x, z] of [[2 * A + 0.02, wt + 0.02, 0, -A + wt / 2], [wt + 0.02, 2 * A, -A + wt / 2, 0], [wt + 0.02, 2 * A, A - wt / 2, 0]]) add(box(w, 0.4, d, M.ochre, x, slab + 0.2, z));
  // Wooden pillars on stone feet round the courtyard.
  for (const [px, pz] of [[-B, -B], [B, -B], [-B, B], [B, B], [0, -B], [0, B], [-B, 0], [B, 0]]) {
    add(box(0.26, 0.22, 0.26, M.granite, px, slab + 0.11, pz));
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.1, hI - slab - 0.22, 14), M.wood);
    col.position.set(px, slab + 0.22 + (hI - slab - 0.22) / 2, pz);
    col.castShadow = col.receiveShadow = true;
    add(col);
  }
  // Beams over the pillars.
  for (const s of [-1, 1]) {
    add(box(2 * B + 0.3, 0.16, 0.18, M.wood, 0, hI + 0.02, s * B));
    add(box(0.18, 0.16, 2 * B + 0.3, M.wood, s * B, hI + 0.02, 0));
  }
  // Four roof slopes, high at the outer wall, low over the courtyard.
  const Ao = A + 0.4, Bi = B - 0.3, hIn = hI + 0.08, hOut = hO + 0.35;
  for (let side = 0; side < 4; side++) {
    const pts = [new V3(-Ao, hOut, -Ao), new V3(Ao, hOut, -Ao), new V3(Bi, hIn, -Bi), new V3(-Bi, hIn, -Bi)];
    const geo = new THREE.BufferGeometry();
    // Top faces up: the order (0,2,1)(0,3,2) gives an upward normal for this side.
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pts.flatMap((p) => [p.x, p.y, p.z]), 3));
    const L = 2 * Ao, D = Math.hypot(Ao - Bi, hOut - hIn);
    geo.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, L / 0.9, 0, (Ao + Bi) / 0.9, D / 0.9, (Ao - Bi) / 0.9, D / 0.9], 2));
    geo.setIndex([0, 2, 1, 0, 3, 2]);
    geo.computeVertexNormals();
    const top = new THREE.Mesh(geo, M.tiles);
    const under = new THREE.Mesh(geo, M.rafter); under.position.y = -0.03;
    top.castShadow = true;
    top.receiveShadow = true;
    const grp = new THREE.Group();
    grp.add(top, under);
    grp.rotation.y = (side * Math.PI) / 2;
    add(grp); roofs.push(grp);
  }
  // Tulasi madam in the courtyard.
  add(box(0.5, 0.75, 0.5, M.white, 0, 0.12 + 0.375, -0.2));
  add(box(0.58, 0.1, 0.58, M.ochre, 0, 0.12 + 0.8, -0.2));
  const r = rng(5);
  for (let i = 0; i < 14; i++) {
    const leaf = new THREE.Mesh(new THREE.IcosahedronGeometry(0.07 + r() * 0.05, 0), M.plant);
    leaf.position.set((r() - 0.5) * 0.3, 0.95 + r() * 0.35, -0.2 + (r() - 0.5) * 0.3);
    leaf.castShadow = true;
    add(leaf);
  }
  return { group: g, roofs, A, B, hI, hO };
}
export function courtyardHouse() {
  const out = group(), h = makeHouse(out);
  return { group: out, roofs: h.roofs };
}

export function brassSombu() {
  const out = group();
  const sombu = lathe(splinePts([...SOMBU, [0.047, 0.17], [0.036, 0.155], [0.028, 0.14], [0.034, 0.125]], 44), M.brass, undefined, 56);
  const tumbler = lathe(splinePts([[0, 0], [0.035, 0.002], [0.04, 0.01], [0.046, 0.11], [0.049, 0.115], [0.045, 0.112], [0.038, 0.012], [0, 0.008]], 30), M.brass, undefined, 48);
  sombu.material.side = THREE.DoubleSide;
  const pivot = group(out, sombu), cup = group(out, tumbler);
  pivot.position.x = -0.07;
  cup.position.set(0.09, 0, 0.03);
  return { group: out, sombu: pivot, tumbler: cup };
}

function palm(scene, x, z, h = 6, lean = 0.4, seed = 1) {
  const r = rng(seed);
  const crown = new THREE.Group(); scene.add(crown); const top = new V3(x + lean, h, z + lean * 0.3);
  const curve = new THREE.CatmullRomCurve3([new V3(x, 0, z), new V3(x + lean * 0.2, h * 0.4, z), new V3(x + lean * 0.6, h * 0.75, z + lean * 0.1), top]);
  const trunk = new THREE.Mesh(new THREE.TubeGeometry(curve, 30, 0.13, 8), M.trunk);
  trunk.castShadow = true;
  scene.add(trunk);
  const leafShape = new THREE.Shape();
  leafShape.moveTo(0, 0);
  leafShape.quadraticCurveTo(0.9, 0.28, 2.3, 0);
  leafShape.quadraticCurveTo(0.9, -0.28, 0, 0);
  const geo = palmLeaf(leafShape);
  for (let i = 0; i < 18; i++) {
    const f = new THREE.Mesh(geo, M.plant);
    crown.position.copy(top);
    f.rotation.set(-Math.PI / 2 + 0.1, (i / 18) * Math.PI * 2 + r(), -0.45 - r() * 0.35, "YZX");
    f.castShadow = true;
    crown.add(f);
  }
}
/** The flat leaf cut into fingers, folded along its rib and hanging at the tip. */
function palmLeaf() {
  const pos = [], N = 26, at = (x, z) => [x, -0.1 * x * x - Math.abs(z) * 0.45, z];
  for (let i = 0; i < N; i++) for (const s of [1, -1]) {
    const x = 0.15 + (i / N) * 2.1, w = 0.55 * Math.sin(Math.PI * Math.min(1, 0.18 + (i / N) * 0.8)), tip = at(x + 0.2, s * w), a = at(x, 0), b = at(x + 0.07, 0);
    pos.push(...a, ...b, ...tip);
  }
  for (const s of [1, -1]) for (let i = 0; i < 12; i++) { const a = (i / 12) * 2.3, b = ((i + 1) / 12) * 2.3; pos.push(...at(a, 0), ...at(b, 0), ...at((a + b) / 2, s * 0.03)); }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return g;
}
export function palmTree() {
  const out = group();
  palm(out, 0, 0, 5, 0.5, 4);
  return { group: out, crown: out.children[0] };
}
