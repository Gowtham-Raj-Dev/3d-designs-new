/** How wootz steel was made and sold: crucible, furnace with bellows, steel cake, tools, ship: from Short 35. */
import { THREE, V3, lerp, hash, clamp01, fract } from "/core.js";
import { pbr, metal, worldUV } from "/kit/real.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { std, mesh, group, lat, FRONT, BACK, capGeo, Batch, org, cylUV, coals, flame, paint } from "./b-kit.js";

let MAT = null;
const mats = () => (MAT ??= {
  clay: pbr("clay_plaster", { tile: 0.14, color: 0xc88058 }),
  cut: std(0x9a5636, { roughness: 1 }),
  iron: pbr("rust_coarse_01", { tile: 0.16, color: 0xa39a94, metalness: 0.7, roughness: 0.8 }),
  leaf: std(0x8a7a34, { roughness: 0.9, side: THREE.DoubleSide }),
  leaf2: std(0xa8803c, { roughness: 0.9, side: THREE.DoubleSide }),
  twig: std(0x6a4a2e, { roughness: 1 }),
  furnace: pbr("brown_mud_dry", { tile: 0.7, color: 0xe0a07a }),
  soot: std(0x2a1812, { roughness: 1, emissive: 0xff4208, emissiveIntensity: 0.35, side: THREE.DoubleSide }),
  hotPot: std(0x6a3018, { roughness: 0.9, emissive: 0xff3a08, emissiveIntensity: 0.55 }),
  wood: pbr("raw_wooden_floor_01", { tile: 0.9, color: 0xb8946e }),
  handle: pbr("raw_wooden_floor_01", { tile: 0.25, color: 0xc8a272, normalScale: 0.4 }),
  leather: pbr("clay_plaster", { tile: 0.5, color: 0x8a5634, roughness: 0.75, side: THREE.DoubleSide }),
  log: pbr("bark_brown_02", { tile: 0.4, color: 0xc49a74 }),
  darkWood: pbr("raw_wooden_floor_01", { tile: 0.9, color: 0x7a583e }),
  jute: std(0xc8a878, { roughness: 1 }),
  bale: pbr("hessian_230", { tile: 0.5, color: 0xd8b884 }),
});
const dense = (pts, n = 3) => new THREE.CatmullRomCurve3(pts.map(([x, y]) => new V3(x, y, 0)), false, "centripetal").getPoints((pts.length - 1) * (n + 1)).map((p) => [Math.max(0, p.x), p.y]);
const CRU = [[0, 0], [0.028, 0.001], [0.045, 0.016], [0.055, 0.045], [0.058, 0.08], [0.055, 0.112], [0.053, 0.127], [0.048, 0.131], [0.044, 0.127], [0.045, 0.112], [0.047, 0.08], [0.044, 0.05], [0.034, 0.028], [0.018, 0.02], [0, 0.018]];
const LID = [[0, 0.112], [0.03, 0.112], [0.043, 0.118], [0.05, 0.13], [0.052, 0.138], [0.04, 0.148], [0.018, 0.155], [0, 0.157]];
const CAKE = [[0, 0], [0.018, 0.0012], [0.031, 0.007], [0.039, 0.016], [0.0415, 0.023], [0.0395, 0.029], [0.034, 0.0315], [0.02, 0.0325], [0, 0.033]];
const potGeo = (seg = 56) => org(lat(dense(CRU, 3), seg), 0.0009, 50, 2, 0.055);
const lidGeo = (seg = 40) => org(lat(dense(LID, 2), seg), 0.0009, 60, 8, 0.05);

/** The clay pot: the front half turns to the back and shows iron, leaves and twigs inside. */
export function crucible() {
  const M = mats(), g = group(), prof = dense(CRU, 3), halves = [BACK, FRONT].map(([a, len], f) => {
    const h = group(g), b = new Batch(), c = capGeo(prof);
    b.geo(M.clay, cylUV(lat(prof, 32, a, len), 0.055), { keepUV: true }).geo(M.cut, f ? c.rotateY(Math.PI) : c);
    b.into(h);
    return h;
  });
  const lumps = [], bits = [];
  for (let i = 0; i < 22; i++) {
    const lay = i / 22, r = 0.006 + 0.022 * hash(i, 71), a = i * 2.4, q = group(g, Math.cos(a) * r, 0.03 + lay * 0.05, Math.sin(a) * r);
    mesh(org(new RoundedBoxGeometry(0.022 + hash(i, 1) * 0.012, 0.011 + hash(i, 2) * 0.006, 0.013 + hash(i, 3) * 0.005, 2, 0.003), 0.0014, 150, i), M.iron, q);
    q.rotation.set(hash(i, 72) - 0.5, hash(i, 73) * 6, hash(i, 74) - 0.5);
    lumps.push(q);
  }
  for (let i = 0; i < 13; i++) {
    const twig = i % 4 === 3, a = i * 2.1, r = 0.006 + 0.012 * hash(i, 75), q = group(g, Math.cos(a) * r, 0.088 + 0.002 * i, Math.sin(a) * r);
    if (twig) mesh(new THREE.CylinderGeometry(0.0018, 0.0028, 0.062, 7).rotateZ(1.35), M.twig, q);
    else {
      const p = new THREE.PlaneGeometry(1, 1, 4, 8), at = p.attributes.position, L = 0.044 + hash(i, 5) * 0.012;
      for (let j = 0; j < at.count; j++) { const x = at.getX(j) * 2, v = at.getY(j) + 0.5, w = 0.012 * Math.sin(Math.PI * v ** 0.8) ** 0.8 + 0.0004; at.setXYZ(j, x * w, x * x * w * 0.5 + 0.006 * Math.sin(v * 2.6 + i), (v - 0.5) * L); }
      p.computeVertexNormals();
      mesh(p, i % 2 ? M.leaf : M.leaf2, q);
    }
    q.rotation.set((hash(i, 76) - 0.5) * 0.6, hash(i, 77) * 6, (hash(i, 78) - 0.5) * 0.6);
    bits.push(q);
  }
  const lid = group(g);
  mesh(lidGeo(), M.clay, lid);
  return { group: g, front: halves[1], lid, lumps, bits };
}

// The watered-steel pattern (tileable noise → pale lines on dark steel).
const vn = (x, y, px, py, s) => { const xi = Math.floor(x), yi = Math.floor(y), f = (t) => t * t * (3 - 2 * t), u = f(x - xi), v = f(y - yi), g = (a, b) => hash(((a % px) + px) % px, (((b % py) + py) % py) * 1.7 + s); const a = g(xi, yi), b = g(xi + 1, yi), c = g(xi, yi + 1), d = g(xi + 1, yi + 1); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
const fbm = (u, v, px, py, s) => (vn(u * px, v * py, px, py, s) * 4 + vn(u * px * 2, v * py * 2, px * 2, py * 2, s + 3) * 2 + vn(u * px * 4, v * py * 4, px * 4, py * 4, s + 6)) / 7;
const watered = () => paint(512, 512, (g, W, H) => {
  const im = g.createImageData(W, H), st = (a, b, x) => { const f = clamp01((x - a) / (b - a)); return f * f * (3 - 2 * f); };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const u = x / W, v = y / H, w1 = fbm(u, v, 3, 3, 1), w2 = fbm(u, v, 12, 18, 21), w3 = fbm(u, v, 5, 7, 33), h = v * 9 + 5 * w1 + 2.2 * w3 + 0.8 * w2;
    let l = (0.7 * st(0.4, 1, 0.5 + 0.5 * Math.sin(h * 6.283)) + 0.36 * st(0.45, 1, 0.5 + 0.5 * Math.sin((h * 2.6 + 2.4 * w2) * 6.283))) * (0.6 + 0.8 * st(0.3, 0.7, w3));
    l = clamp01(l * (0.7 + 0.5 * hash(x, y)));
    const i = (y * W + x) * 4;
    im.data[i] = lerp(70, 235, l); im.data[i + 1] = lerp(74, 238, l); im.data[i + 2] = lerp(82, 242, l); im.data[i + 3] = 255;
  }
  g.putImageData(im, 0, 0);
}, [13, 13]);
/** The steel cake as it came out of the pot, and one polished half that shows the pattern. */
export function wootzIngot() {
  const M = mats(), g = group(), steel = new THREE.MeshStandardMaterial({ map: watered(), metalness: 0.75, roughness: 0.34 }), prof = dense(CAKE, 4), halves = [];
  [[0, Math.PI], [Math.PI, Math.PI]].forEach(([a, len], i) => { // halves split along x = 0
    const h = group(g), s = i ? -1 : 1, q = cylUV(lat(prof, 40, a, len), 0.04);
    mesh(new Batch().geo(M.iron, q, { keepUV: true }).map.get(M.iron)[0], M.iron, h);
    const face = capGeo(prof.map(([r, y]) => [Math.max(0, r - 0.0004), y])).rotateY((s * -Math.PI) / 2);
    mesh(new Batch().geo(steel, face).map.get(steel)[0], steel, h);
    halves.push(h);
  });
  return { group: g, halves };
}

/** A clay furnace with an arched mouth, leather bellows blowing into its side, pots glowing inside. */
function bellowsParts(parent) {
  const M = mats(), g = group(parent), L = 0.56, K = 40, F = 14, out = [];
  for (let i = 0; i <= K; i++) { const a = (i / K) * Math.PI * 2, x = -L / 2 + (Math.cos(a) * L) / 2, s = clamp01(-x / L); out.push([x, Math.sin(a) * (0.035 + 0.16 * Math.sin(Math.min(1, s * 1.25) * Math.PI * 0.62))]); }
  const shape = new THREE.Shape(out.map(([x, z]) => new THREE.Vector2(x, z))), board = () => new THREE.ExtrudeGeometry(shape, { depth: 0.022, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 1 }).rotateX(Math.PI / 2);
  const b = new Batch();
  b.geo(M.wood, board(), { p: [0, 0.1, 0] }).rod(M.clay, [-0.03, 0.1, 0], [0.2, 0.075, 0], 0.032, 0.022, 16);
  for (const x of [-0.42, -0.1]) b.geo(M.log, new THREE.CylinderGeometry(0.036, 0.036, 0.34, 14).rotateX(Math.PI / 2), { p: [x, 0.036, 0] });
  b.into(g);
  const up = group(g, 0, 0.108, 0);
  new Batch().geo(M.wood, board(), { p: [0, 0.022, 0] }).box(M.handle, 0.16, 0.03, 0.05, -L - 0.05, 0.012, 0, { bevel: 0.01 }).into(up);
  // The leather between the boards: shut, with an "open" shape.
  const skin = new THREE.BufferGeometry(), uv = [], idx = [], ang = (o) => 0.05 + 0.36 * o;
  const at = (o) => { const pos = []; for (let f = 0; f <= F; f++) { const q = f / F, fold = f % 2 ? 0.91 : 1; for (const [x, z] of out) { const th = ang(o) * q; pos.push(-L / 2 + (x * Math.cos(th) + L / 2) * fold, 0.1 + 0.012 * q - x * Math.sin(th), z * fold); } } return pos; };
  for (let f = 0; f <= F; f++) for (let i = 0; i <= K; i++) uv.push(i * 0.04, f * 0.03);
  for (let f = 0; f < F; f++) for (let i = 0; i < K; i++) { const a = f * (K + 1) + i, c = a + K + 1; idx.push(a, c, a + 1, c, c + 1, a + 1); }
  const p0 = at(0), p1 = at(1);
  skin.setAttribute("position", new THREE.Float32BufferAttribute(p0, 3));
  skin.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  skin.setIndex(idx);
  skin.setAttribute("position", new THREE.Float32BufferAttribute(p1, 3));
  skin.computeVertexNormals(); // folds are lit as when open
  skin.setAttribute("position", new THREE.Float32BufferAttribute(p0, 3));
  skin.morphAttributes.position = [new THREE.Float32BufferAttribute(p1.map((v, i) => v - p0[i]), 3)];
  skin.morphTargetsRelative = true;
  const leather = mesh(skin, M.leather, g);
  leather.frustumCulled = false;
  const blow = (o) => { up.rotation.z = -ang(o); leather.morphTargetInfluences[0] = o; };
  blow(0.45);
  return { g, up, leather, blow };
}
export function skinBellows() {
  const g = group(), b = bellowsParts(g);
  b.g.position.x = 0.2;
  return { group: g, up: b.up, leather: b.leather, blow: b.blow };
}
export function crucibleFurnace() {
  const M = mats(), g = group(), F = group(g, 0.17, 0, -0.1), b = new Batch(), R = (y) => 0.37 - 0.05 * y - 0.1 * y * y, GAP = 0.5, YA = 0.36;
  const prof = (a, c, th = 0.075) => { const o = [], n = 8; for (let i = 0; i <= n; i++) o.push([R(lerp(a, c, i / n)), lerp(a, c, i / n)]); for (let i = n; i >= 0; i--) o.push([R(lerp(a, c, i / n)) - th, lerp(a, c, i / n)]); o.push(o[0]); return o; };
  const skin = (q) => org(q, 0.007, 9, 1, 0.35);
  b.geo(M.furnace, skin(lat(prof(0, YA), 48, GAP, Math.PI * 2 - GAP * 2)), { keepUV: true }).geo(M.furnace, skin(lat(prof(YA, 1.0), 56)), { keepUV: true });
  const rim = [];
  for (let i = 0; i <= 24; i++) { const a = lerp(-1, 1, i / 24), an = a * GAP * 0.98, y = YA * Math.sqrt(1 - Math.abs(a) ** 4); rim.push(new V3(Math.sin(an) * (R(y) - 0.02), y, Math.cos(an) * (R(y) - 0.02))); }
  b.geo(M.furnace, org(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rim), 40, 0.048, 10), 0.004, 16, 4, 0.35), { keepUV: true });
  b.geo(M.soot, lat([[0, 0.012], [0.27, 0.012], [0.27, 0.5], [0.2, 0.96]], 32, GAP, Math.PI * 2 - GAP * 2)).cyl(M.furnace, 0.46, 0.42, 0.02, 0, 0.01, 0, { seg: 40 });
  coals(b, 60, (i) => { const a = (hash(i, 61) - 0.5) * 2.4, r = 0.05 + 0.24 * Math.sqrt(hash(i, 62)); return [Math.sin(a) * r, 0.04 + hash(i, 63) * 0.05, Math.cos(a) * r]; }, 0.03);
  const pg = potGeo(28), lg = lidGeo(24);
  for (const [x, z, y] of [[-0.085, 0.13, 0.07], [0.075, 0.14, 0.07], [0.0, 0.02, 0.09]]) b.geo(M.hotPot, pg, { p: [x, y, z] }).geo(M.hotPot, lg, { p: [x, y, z] });
  b.into(F);
  const fires = [flame(F, -0.16, 0.05, 0.16, 0.045, 0.24), flame(F, 0.0, 0.05, 0.2, 0.05, 0.2), flame(F, 0.16, 0.05, 0.17, 0.045, 0.23), flame(F, 0, 0.9, 0, 0.15, 0.46), flame(F, 0.08, 0.9, 0.06, 0.09, 0.32), flame(F, -0.09, 0.9, 0.03, 0.08, 0.28)];
  const bl = bellowsParts(g);
  bl.g.position.set(-0.2, 0, 0.27);
  bl.g.rotation.y = 0.95;
  // Firewood and pots that wait their turn.
  const w = new Batch();
  for (let i = 0; i < 9; i++) { const row = i < 5 ? 0 : i < 8 ? 1 : 2; w.geo(M.log, new THREE.CylinderGeometry(0.035, 0.04, 0.5, 12).rotateZ(Math.PI / 2), { p: [0.78, 0.04 + row * 0.068, -0.42 + [0, 1, 2, 3, 4, 0.5, 1.5, 2.5, 1][i] * 0.082] }); }
  for (let i = 0; i < 4; i++) w.geo(M.clay, pg, { p: [0.52 + (i % 2) * 0.13, 0, 0.42 + Math.floor(i / 2) * 0.13] });
  w.into(g);
  return { group: g, fires, up: bl.up, leather: bl.leather, blow: bl.blow };
}

/** The smith's hammer and tongs on a wood block, with a hot bar. */
export function hammerTongs() {
  const M = mats(), g = group(), b = new Batch(), hot = std(0x7a2408, { emissive: 0xff5a10, emissiveIntensity: 0.9, roughness: 0.6 }), H = 0.3;
  b.cyl(M.log, 0.24, 0.22, H - 0.01, 0, H / 2 - 0.005, 0, { seg: 40 }).cyl(M.handle, 0.212, 0.212, 0.012, 0, H - 0.005, 0, { seg: 40 }).box(M.iron, 0.2, 0.05, 0.13, 0, H + 0.025, 0, { bevel: 0.01, seg: 2 });
  b.into(g);
  const work = group(g, 0, H + 0.0585, 0);
  new Batch().box(hot, 0.2, 0.016, 0.03, -0.03, 0, 0, { bevel: 0.004 }).into(work);
  // Tongs: two arms crossing at a rivet, holding the bar's left end.
  const arms = [-1, 1].map((s) => { const a = group(g, -0.21, H + 0.058, 0), c = [[0.09, 0.008], [0.055, 0.014], [0.025, 0.018], [0, 0], [-0.05, -0.016], [-0.16, -0.026], [-0.29, -0.03]].map(([x, y]) => new V3(x, s * y, s * 0.006)); new Batch().geo(M.iron, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(c), 26, 0.0068, 8)).into(a); return a; });
  new Batch().geo(M.iron, new THREE.CylinderGeometry(0.009, 0.009, 0.034, 12).rotateX(Math.PI / 2), { p: [-0.21, H + 0.058, 0] }).into(g);
  const hammer = group(g, 0.38, H + 0.122, 0), h = new Batch();
  h.box(M.iron, 0.05, 0.12, 0.05, -0.38, 0.005, 0, { bevel: 0.009, seg: 2 }).rod(M.handle, [-0.415, 0.01, 0], [0.04, 0.01, 0], 0.0115, 0.0145, 14);
  h.into(hammer);
  return { group: g, hammer, arms, work, H };
}

/** A two-masted trading ship with bales, jars and a crate of steel cakes on board. */
export function tradeShip() {
  const M = mats(), g = group(), S = group(g, 0, 1.0, 0), LH = 7.5, NU = 60, NQ = 14;
  const hb = (u) => 2.2 * (1 - Math.min(1, Math.abs(u)) ** 2.7) ** 0.72, gun = (u) => 1.55 + 1.55 * Math.abs(u) ** 2.4, keel = (u) => -0.9 + 2.2 * Math.abs(u) ** 5;
  const pt = (u, q) => new V3(u * LH * (0.84 + 0.16 * Math.min(1, q * 1.3)), lerp(keel(u), gun(u), 1 - Math.cos(q * Math.PI * 0.5) * (1 - q * 0.12)), hb(u) * Math.sin(Math.min(1, q * 1.08) * Math.PI * 0.5) ** 0.65);
  const pos = [], uv = [], idx = [];
  for (const s of [1, -1]) {
    const b0 = pos.length / 3;
    for (let i = 0; i <= NU; i++) for (let j = 0; j <= NQ; j++) { const p = pt((i / NU) * 2 - 1, j / NQ); pos.push(p.x, p.y, p.z * s); uv.push((j / NQ) * 1.87, p.x * 0.32); }
    for (let i = 0; i < NU; i++) for (let j = 0; j < NQ; j++) { const a = b0 + i * (NQ + 1) + j, d = a + NQ + 1; s > 0 ? idx.push(a, d, a + 1, d, d + 1, a + 1) : idx.push(a, a + 1, d, d, a + 1, d + 1); }
  }
  const hg = new THREE.BufferGeometry();
  hg.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  hg.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  hg.setIndex(idx);
  hg.computeVertexNormals();
  // Planks sewn together with coir.
  const planks = paint(512, 512, (c, W, H) => {
    const im = c.createImageData(W, H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const u = x / W, v = y / H, r = u * 6, e = Math.min(fract(r), 1 - fract(r)), n = fbm(u, v, 40, 4, 81), st = Math.abs(fract(v * 28) - 0.5) < 0.16 && e < 0.13, l = (0.62 + 0.5 * n) * (e < 0.035 ? 0.35 : 1), i = (y * W + x) * 4; im.data.set(st ? [196, 166, 120, 255] : [158 * l, 106 * l, 68 * l, 255], i); }
    c.putImageData(im, 0, 0);
  });
  mesh(hg, new THREE.MeshStandardMaterial({ map: planks, roughness: 0.75, side: THREE.DoubleSide }), S);
  const b = new Batch(), DY = 1.0;
  for (const s of [1, -1]) b.geo(M.darkWood, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 41 }, (_, i) => pt((i / 40) * 2 - 1, 1).multiply(new V3(1, 1, s)))), 60, 0.09, 7));
  const dk = [];
  for (let i = 0; i <= 40; i++) dk.push(new THREE.Vector2(((i / 40) * 2 - 1) * 6.4, hb(((i / 40) * 2 - 1) * 0.9) * 0.95));
  b.geo(M.wood, new THREE.ShapeGeometry(new THREE.Shape([...dk, ...dk.slice().reverse().map((p) => new THREE.Vector2(p.x, -p.y))])).rotateX(-Math.PI / 2), { p: [0, DY, 0] });
  const cloth = std(0xf2e6c8, { roughness: 0.95, side: THREE.DoubleSide }), stripe = std(0xb8482c, { roughness: 0.95, side: THREE.DoubleSide }), sails = [];
  const sail = (mx, mh, len, dr) => {
    const T = [mx + 0.25, mh, 0];
    b.rod(M.handle, [mx, DY, 0], T, 0.13, 0.08);
    const s = group(S, mx, 0, 0), q = new Batch(), A = new V3(len * 0.5, mh * 0.6, 0.35), B = new V3(-len * 0.52, mh * 1.13, 0.35), C0 = A.clone().add(new V3(0.1, -mh * 0.32, 0.1)), C1 = new V3(B.x - 0.5, DY + 1.4, 0.4);
    q.rod(M.handle, A.toArray(), B.toArray(), 0.075, 0.05);
    for (let k = 0; k < 7; k++) {
      const c = new THREE.PlaneGeometry(1, 1, 5, 18), p = c.attributes.position;
      for (let i = 0; i < p.count; i++) { const u = (k + p.getX(i) + 0.5) / 7, v = 0.5 - p.getY(i), w = A.clone().lerp(B, u).lerp(C0.clone().lerp(C1, u), v), bl = Math.max(0, Math.sin(Math.min(1, u * 1.02) * Math.PI)) ** 0.7 * Math.sin(Math.min(1, v * 0.8 + 0.12) * Math.PI) ** 0.8; p.setXYZ(i, w.x + 0.4 * bl, w.y, w.z + dr * bl); }
      c.computeVertexNormals();
      q.geo(k === 3 ? stripe : cloth, c);
    }
    q.into(s);
    for (const e of [[mx + 5.0, 1.9, 0], [mx - 1.2, 1.7, 1.9], [mx - 1.2, 1.7, -1.9]]) b.rod(M.jute, T, e, 0.02, 0.02, 5);
    sails.push(s);
  };
  sail(1.2, 8.6, 6.8, 1.5);
  sail(-3.9, 6.2, 4.4, 1.0);
  b.rod(M.handle, [-6.6, 3.0, 1.2], [-8.0, -0.7, 1.6], 0.07).box(M.handle, 0.5, 1.3, 0.06, -7.95, -0.4, 1.6, { r: [0, 0, -0.36] });
  b.box(M.wood, 1.7, 0.7, 1.5, 4.0, DY + 0.36, 0, { bevel: 0.03 });
  for (const z of [-0.6, 0.6]) b.box(M.wood, 1.6, 0.22, 0.06, 4.0, DY + 0.82, z);
  for (const x of [3.22, 4.78]) b.box(M.wood, 0.06, 0.22, 1.2, x, DY + 0.82, 0);
  const cake = lat(CAKE, 12).scale(3.2, 3.2, 3.2);
  for (let i = 0; i < 24; i++) b.geo(M.iron, cake, { p: [3.4 + (i % 6) * 0.24, DY + 0.74 + 0.05 * hash(i, 3), -0.4 + Math.floor(i / 6) * 0.27], r: [(hash(i, 5) - 0.5) * 0.5, i, (hash(i, 7) - 0.5) * 0.5] });
  for (const [x, z, s] of [[-1.1, -0.9, 1], [-0.2, -1.0, 1.1], [2.0, -0.8, 0.9], [-1.0, 0.7, 1.05]]) b.box(M.bale, 0.8 * s, 0.6 * s, 0.6 * s, x, DY + 0.3 * s, z, { bevel: 0.14, seg: 3 });
  const jar = lat(dense([[0.001, 0], [0.12, 0.02], [0.24, 0.25], [0.26, 0.42], [0.16, 0.62], [0.09, 0.7], [0.12, 0.78], [0.001, 0.78]], 2), 16);
  for (const [x, z] of [[-2.3, 0.7], [-2.75, 0.3], [-2.4, -0.4], [0.6, 1.1], [1.0, 1.2]]) b.geo(M.clay, jar, { p: [x, DY, z] });
  b.into(S);
  // The cradle it stands in.
  const c = new Batch();
  for (const x of [-3, 0, 3]) { c.box(M.darkWood, 0.3, 0.22, 3.4, x, 0.11, 0); for (const s of [-1, 1]) c.rod(M.darkWood, [x, 0.15, s * 1.6], [x, 1.35, s * 1.72], 0.09, 0.09, 6); }
  c.into(g);
  return { group: g, ship: S, sails };
}