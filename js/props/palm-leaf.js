/** ஓலைச்சுவடி: a palm leaf, the iron stylus, soot, lamp and a tied bundle: from Short 45. Metres. */
import { THREE, V3, hash, fract } from "/core.js";
import { pbr, metal, METAL, rbox, worldUV } from "/kit/real.js";
const TOP = 0; // table height in the video; here everything sits on the board
const LL = 0.42, LW = 0.045; // palm leaf length, width
const sprites = () => []; // no lamp smoke here
const setSprite = () => {};

function mesh(g, m, shadow = true) {
  const o = new THREE.Mesh(g, m);
  o.castShadow = o.receiveShadow = shadow;
  return o;
}
function canvasTex(w, h, draw, { color = true, repeat = [1, 1] } = {}) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat[0], repeat[1]);
  t.colorSpace = color ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.anisotropy = 8;
  return t;
}

const TONES = {
  green: { base: "#7d9640", edge: "#56702a", fib: ["#9fb85a", "#5f7a2c"] },
  dry: { base: "#c8bb7c", edge: "#9b8e55", fib: ["#ddd09a", "#a89a60"] },
  ready: { base: "#dcc898", edge: "#a88d5a", fib: ["#efe0b6", "#b89e6a"] },
  old: { base: "#a8844f", edge: "#6e5230", fib: ["#c09c62", "#7c5c34"] },
};
const TEXC = new Map();
/** The leaf colour picture: fibres along its length, darker edges, rounded corners, the cord hole (alpha). */
function leafTex(tone = "ready", w = 4096, old = false) {
  const key = `${tone}${w}${old}`;
  if (TEXC.has(key)) return TEXC.get(key);
  const h = Math.round((w * LW) / LL);
  const T0 = TONES[tone];
  const t = canvasTex(w, h, (g) => {
    const s = w / 4096;
    g.save();
    g.beginPath();
    g.roundRect(2, 2, w - 4, h - 4, 46 * s);
    g.clip();
    g.fillStyle = T0.base;
    g.fillRect(0, 0, w, h);
    // slow tone changes along the leaf
    for (let i = 0; i < 26; i++) {
      g.globalAlpha = 0.12 + hash(i, 4) * 0.14;
      g.fillStyle = T0.fib[i % 2];
      g.beginPath();
      g.ellipse(hash(i, 1) * w, hash(i, 2) * h, (180 + hash(i, 3) * 500) * s, (30 + hash(i, 5) * 90) * s, 0, 0, 7);
      g.fill();
    }
    // fibres
    for (let i = 0; i < 1400; i++) {
      const y = hash(i, 11) * h, x = hash(i, 12) * w, len = (200 + hash(i, 13) * 1800) * s;
      g.globalAlpha = 0.07 + hash(i, 14) * 0.22;
      g.strokeStyle = T0.fib[i % 2];
      g.lineWidth = (0.8 + hash(i, 15) * 2.4) * s;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + len, y + (hash(i, 16) - 0.5) * 4 * s);
      g.stroke();
    }
    // two veins along the leaf (the palmyra leaflet's ribs)
    for (const yv of [0.08, 0.93]) {
      g.globalAlpha = 0.35;
      g.strokeStyle = T0.edge;
      g.lineWidth = 3 * s;
      g.beginPath();
      g.moveTo(0, yv * h);
      g.lineTo(w, yv * h + 2);
      g.stroke();
    }
    // speckles
    for (let i = 0; i < (old ? 900 : 160); i++) {
      g.globalAlpha = old ? 0.25 + hash(i, 21) * 0.4 : 0.12 + hash(i, 21) * 0.2;
      g.fillStyle = old ? (i % 3 ? "#4a3218" : "#2e1e0e") : "#8a6a3a";
      g.beginPath();
      g.ellipse(hash(i, 22) * w, hash(i, 23) * h, (2 + hash(i, 24) * (old ? 14 : 5)) * s, (1.5 + hash(i, 25) * (old ? 8 : 3)) * s, 0, 0, 7);
      g.fill();
    }
    g.globalAlpha = 1;
    // darker edges
    const eg = g.createLinearGradient(0, 0, 0, h);
    eg.addColorStop(0, "rgba(80,55,20,0.35)");
    eg.addColorStop(0.12, "rgba(80,55,20,0)");
    eg.addColorStop(0.88, "rgba(80,55,20,0)");
    eg.addColorStop(1, "rgba(80,55,20,0.35)");
    g.fillStyle = eg;
    g.fillRect(0, 0, w, h);
    g.strokeStyle = T0.edge;
    g.globalAlpha = 0.7;
    g.lineWidth = 6 * s;
    g.beginPath();
    g.roundRect(2, 2, w - 4, h - 4, 46 * s);
    g.stroke();
    g.globalAlpha = 1;
    g.restore();
    // the cord hole in the middle, with a brown worn ring
    const hx = w * 0.5, hy = h * 0.5, hr = (0.0032 / LW) * h;
    g.fillStyle = "rgba(90,60,25,0.8)";
    g.beginPath();
    g.arc(hx, hy, hr * 1.45, 0, 7);
    g.fill();
    g.globalCompositeOperation = "destination-out";
    g.beginPath();
    g.arc(hx, hy, hr, 0, 7);
    g.fill();
    if (old) {
      // eaten edges, a broken corner
      for (let i = 0; i < 40; i++) {
        const top = hash(i, 31) < 0.5;
        g.beginPath();
        g.ellipse(hash(i, 32) * w, top ? 0 : h, (10 + hash(i, 33) * 60) * s, (6 + hash(i, 34) * 34) * s, 0, 0, 7);
        g.fill();
      }
      g.beginPath();
      g.moveTo(w, 0);
      g.lineTo(w - 260 * s, 0);
      g.lineTo(w - 150 * s, h * 0.45);
      g.lineTo(w - 210 * s, h);
      g.lineTo(w, h);
      g.fill();
    }
    g.globalCompositeOperation = "source-over";
  });
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  TEXC.set(key, t);
  return t;
}

const TEXT = [
  ["அகர முதல", "எழுத்தெல்லாம்"],
  ["ஆதி பகவன்", "முதற்றே உலகு"],
];
const LINE_V = [0.3, 0.72]; // canvas y (0 = top = far edge)
const SEG = [[0.04, 0.44], [0.56, 0.96]];

const leafLocal = (u, v, y = 0.003) => new V3((u - 0.5) * LL, y, -(v - 0.5) * LW);

const GEO = new Map();
/** A leaf plane, bent a little (cupped across, wavy along, ends lifted). flat = for stacks. */
function leafGeo(seed = 1, flat = false) {
  const key = `${seed}${flat}`;
  if (GEO.has(key)) return GEO.get(key);
  const g = new THREE.PlaneGeometry(LL, LW, flat ? 1 : 140, flat ? 1 : 6);
  g.rotateX(-Math.PI / 2);
  if (!flat) {
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i);
      const y = 0.0011 * (1 - (2 * z / LW) ** 2) + 0.0012 * (1 + Math.sin(x * 13 + seed)) + 0.004 * (2 * x / LL) ** 4;
      p.setY(i, y);
    }
    g.computeVertexNormals();
  }
  GEO.set(key, g);
  return g;
}
/** Height of the bent leaf surface at local x, z (matches leafGeo). */
const leafY = (x, z, seed = 1) => 0.0011 * (1 - (2 * z / LW) ** 2) + 0.0012 * (1 + Math.sin(x * 13 + seed)) + 0.004 * (2 * x / LL) ** 4;

let MAT = null;
function mats() {
  if (MAT) return MAT;
  const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.6, metalness: 0, ...o });
  MAT = {
    legs: pbr("raw_wooden_floor_01", { tile: 0.6, color: 0x9c7650 }),
    board: pbr("raw_wooden_floor_01", { tile: 0.35, color: 0x7a4a2a }),
    clay: pbr("clay_plaster", { tile: 0.25, color: 0xc87a52 }),
    clayDark: pbr("clay_plaster", { tile: 0.25, color: 0x8a4a2e }),
    cloth: pbr("hessian_230", { tile: 0.06, color: 0xe4dccb }),
    redCloth: pbr("hessian_230", { tile: 0.08, color: 0x8e2c1e }),
    iron: metal(0x8a8580, { roughness: 0.48, scratches: "rust_coarse_01", tile: 0.04 }),
    brass: metal(METAL.brass, { roughness: 0.3 }),
    soot: std(0x0d0c0b, { roughness: 0.55 }),
    sootPaste: std(0x080706, { roughness: 0.62 }),
    oil: new THREE.MeshPhysicalMaterial({ color: 0x6a4a10, roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.85 }),
    flame: new THREE.MeshBasicMaterial({ color: 0xffa640, transparent: true, opacity: 0.92, depthWrite: false }),
    core: new THREE.MeshBasicMaterial({ color: 0xfff1c4, transparent: true, opacity: 0.95, depthWrite: false }),
    wick: std(0xe8e0d0, { roughness: 0.9 }),
  };
  // stacked leaf edges (bundles): thin cream/brown layers
  const edges = canvasTex(256, 256, (g, w, h) => {
    for (let y = 0; y < h; y += 4) {
      const v = hash(y, 3);
      g.fillStyle = `rgb(${190 + v * 40},${160 + v * 35},${100 + v * 30})`;
      g.fillRect(0, y, w, 3);
      g.fillStyle = `rgb(${110 + v * 20},${80 + v * 15},${45})`;
      g.fillRect(0, y + 3, w, 1);
    }
  });
  MAT.edges = new THREE.MeshStandardMaterial({ map: edges, roughness: 0.8 });
  MAT.edges.map.repeat.set(1 / 0.05, 1 / 0.012);
  return MAT;
}

function stylus() {
  const M = mats();
  const prof = [[0, 0], [0.0005, 0.003], [0.0018, 0.016], [0.0026, 0.04], [0.0027, 0.14], [0.0042, 0.146], [0.0046, 0.156], [0.003, 0.162], [0.0036, 0.174], [0.0022, 0.186], [0.0008, 0.19], [0, 0.191]];
  const geo = worldUV(new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y)), 28));
  const g = new THREE.Group();
  g.add(mesh(geo, M.iron));
  // brass rings near the knob
  for (const y of [0.141, 0.168]) {
    const r = mesh(new THREE.TorusGeometry(0.0034, 0.0009, 8, 28), M.brass);
    r.rotation.x = Math.PI / 2;
    r.position.y = y;
    g.add(r);
  }
  return g;
}

function clothGeo(r, seed = 1) {
  const g = new THREE.SphereGeometry(r, 36, 20);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const n = 1 + 0.16 * Math.sin(x * 140 + seed) * Math.sin(z * 120 + seed * 2) + 0.1 * Math.sin(y * 200 + x * 90);
    p.setXYZ(i, x * n * 1.15, y * n * 0.42, z * n);
  }
  g.computeVertexNormals();
  return worldUV(g);
}

/** A clay oil lamp (agal) with a flame, a clay plate on two bricks above it collecting soot. */
function lamp(scene, x, z) {
  const M = mats();
  const g = new THREE.Group();
  const bowl = worldUV(new THREE.LatheGeometry([[0, 0], [0.022, 0.001], [0.034, 0.008], [0.04, 0.02], [0.037, 0.021], [0.03, 0.011], [0, 0.009]].map(([r, y]) => new THREE.Vector2(r, y)), 40));
  g.add(mesh(bowl, M.clay));
  const oil = mesh(new THREE.CircleGeometry(0.031, 32), M.oil, false);
  oil.rotation.x = -Math.PI / 2;
  oil.position.y = 0.016;
  g.add(oil);
  const wick = mesh(new THREE.CylinderGeometry(0.0018, 0.0022, 0.02, 8), M.wick);
  wick.rotation.z = 0.7;
  wick.position.set(0.026, 0.021, 0);
  g.add(wick);
  const flameGeo = new THREE.LatheGeometry([[0, 0], [0.004, 0.003], [0.0052, 0.009], [0.0035, 0.017], [0.0012, 0.024], [0, 0.027]].map(([r, y]) => new THREE.Vector2(r, y)), 20);
  const flame = new THREE.Mesh(flameGeo, M.flame);
  const core = new THREE.Mesh(flameGeo, M.core);
  core.scale.setScalar(0.5);
  flame.position.set(0.032, 0.026, 0);
  core.position.set(0.032, 0.026, 0);
  g.add(flame, core);
  // bricks + a plate with a black underside
  for (const sx of [-1, 1]) g.add(rbox(0.035, 0.075, 0.07, M.clayDark, 0.032 + sx * 0.055, 0.0375, 0, null, { bevel: 0.004 }));
  const plate = worldUV(new THREE.LatheGeometry([[0, 0.008], [0.04, 0.004], [0.065, 0], [0.068, 0.004], [0.042, 0.01], [0, 0.013]].map(([r, y]) => new THREE.Vector2(r, y)), 40));
  const pm = mesh(plate, M.clay);
  pm.position.set(0.032, 0.075, 0);
  g.add(pm);
  const under = mesh(new THREE.CircleGeometry(0.05, 32), M.soot, false);
  under.rotation.x = Math.PI / 2;
  under.position.set(0.032, 0.0748, 0);
  g.add(under);
  g.position.set(x, TOP, z);
  scene.add(g);
  const smoke = sprites(scene, 5, { color: 0x2a2622 });
  const fw = new V3();
  return {
    group: g,
    plateUnder: () => g.localToWorld(new V3(0.032, 0.072, 0.03)),
    update(t) {
      const f = 1 + 0.08 * Math.sin(t * 23) + 0.05 * Math.sin(t * 37 + 1);
      flame.scale.set(1 / f, f, 1 / f);
      core.scale.set(0.5 / f, 0.5 * f, 0.5 / f);
      flame.getWorldPosition(fw);
      smoke.forEach((s, i) => {
        const u = fract(t * 0.6 + hash(i, 7));
        setSprite(s, fw.x + (hash(i, 8) - 0.5) * 0.01, fw.y + 0.025 + u * 0.02, fw.z, 0.012 + u * 0.02, 0.25 * Math.sin(u * Math.PI));
      });
    },
  };
}
/** A small clay bowl of soot paste (lamp black in oil). */
function sootBowl(scene, x, z) {
  const M = mats();
  const g = new THREE.Group();
  g.add(mesh(worldUV(new THREE.LatheGeometry([[0, 0], [0.026, 0.001], [0.038, 0.014], [0.042, 0.03], [0.038, 0.031], [0.033, 0.016], [0, 0.006]].map(([r, y]) => new THREE.Vector2(r, y)), 40)), M.clay));
  const paste = mesh(new THREE.CircleGeometry(0.035, 32), M.sootPaste, false);
  paste.rotation.x = -Math.PI / 2;
  paste.position.y = 0.022;
  g.add(paste);
  g.position.set(x, TOP, z);
  scene.add(g);
  return g;
}

function bundle(scene, x, y, z, { rot = 0, len = LL, wid = LW, h = 0.022, old = false, wrapped = false } = {}) {
  const M = mats();
  const g = new THREE.Group();
  const bt = 0.009;
  g.add(rbox(len + 0.012, bt, wid + 0.008, M.board, 0, bt / 2, 0, null, { bevel: 0.003 }));
  g.add(rbox(len, h, wid, old ? M.edgesOld : M.edges, 0, bt + h / 2, 0, null, { bevel: 0.002 }));
  g.add(rbox(len + 0.012, bt, wid + 0.008, M.board, 0, bt * 1.5 + h, 0, null, { bevel: 0.003 }));
  const H2 = bt * 2 + h;
  // cord: a flat band round the bundle
  const band = mesh(new THREE.TorusGeometry(1, 0.06, 6, 24), wrapped ? M.redCloth : M.legs);
  band.scale.set(0.004, (H2 / 2) * 1.08, (wid / 2) * 1.12);
  band.rotation.y = Math.PI / 2;
  band.position.set(-len * 0.2, H2 / 2, 0);
  band.scale.set((wid / 2) * 1.12, (H2 / 2) * 1.1, 0.07);
  g.add(band);
  if (wrapped) {
    const cl = rbox(len * 0.55, H2 + 0.006, wid + 0.016, M.redCloth, len * 0.18, H2 / 2, 0, null, { bevel: 0.004 });
    g.add(cl);
  }
  g.position.set(x, y, z);
  g.rotation.y = rot;
  scene.add(g);
  return g;
}


/** The written leaf as one picture: the leaf plus the two soot-black lines (Thirukkural 1). */
function writtenLeaf() {
  const base = leafTex("ready", 2048).image;
  const t = canvasTex(base.width, base.height, (g, w, h) => {
    g.drawImage(base, 0, 0);
    g.textBaseline = "middle";
    g.textAlign = "center";
    g.fillStyle = "#1c130b";
    TEXT.forEach((row, r) => row.forEach((txt, i) => {
      const [a, b] = SEG[i], max = (b - a) * w * 0.94;
      g.font = '600 74px "Nirmala UI", "Noto Sans Tamil", "Tamil Sangam MN", sans-serif';
      const tw = g.measureText(txt).width;
      g.save();
      g.translate(((a + b) / 2) * w, LINE_V[r] * h + 3);
      if (tw > max) g.scale(max / tw, 1);
      g.fillText(txt, 0, 0);
      g.restore();
    }));
  });
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  return t;
}
export function palmLeaf() {
  const M = mats(), g = new THREE.Group();
  M.edges.map.userData.mimeType = "image/jpeg";
  rbox(0.52, 0.02, 0.29, pbr("raw_wooden_floor_01", { tile: 0.5, color: 0xa87c54 }), 0, -0.01, 0, g, { bevel: 0.006 });
  const lf = mesh(leafGeo(1), new THREE.MeshStandardMaterial({ map: writtenLeaf(), roughness: 0.72, alphaTest: 0.5, side: THREE.DoubleSide }));
  lf.position.set(0, 0.001, 0.08);
  g.add(lf);
  const st = stylus();
  g.add(st);
  const L = lamp(g, 0.15, -0.055);
  const [flame, core] = L.group.children.filter((o) => o.material === M.flame || o.material === M.core);
  sootBowl(g, 0.045, -0.06);
  const pad = mesh(clothGeo(0.017, 3), M.cloth);
  pad.position.set(0.045, 0.03, -0.06);
  g.add(pad);
  bundle(g, -0.128, 0, -0.065, { rot: 0.08, len: 0.24, wid: 0.045, h: 0.03 });
  const out = new THREE.Group();
  g.position.y = 0.02;
  out.add(g);
  /** Stylus tip over the leaf: line 0/1, u along it, lift in metres. */
  const nib = (line, u, lift = 0) => {
    const p = leafLocal(u, 1 - LINE_V[line], 0);
    st.position.set(p.x, leafY(p.x, p.z, 1) + 0.002 + lift, p.z + 0.08);
  };
  st.rotation.set(-0.2, 0, -0.75);
  nib(0, 0.04);
  return { group: out, stylus: st, nib, flame, core };
}
