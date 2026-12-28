/**
 * Real-look things of the remade Shorts 26 (zigzag wire), 32 (Konark), 34 (stepwell) and 36 (Harappan drains). Same entries
 * as in models.js. The shapes are in js/kit/r26.js, r32.js, r34.js and r36.js, copied by tools/sync-shorts.mjs;
 * js/kit/webstone.js makes them fit for a GLB. The older, simpler versions keep their own pages.
 */
import { THREE, hash, win } from "/core.js";

const { sin, cos, abs, PI, max } = Math, HP = PI / 2;
const act = (en, dur, pose) => ({ en, dur, pose });
const hold = (p, a = 0.08, b = 0.92, f = 0.24) => win(p, a, b, f, f);
const kits = { r26: () => import("/kit/r26.js"), r32: () => import("/kit/r32.js"), r34: () => import("/kit/r34.js"), r36: () => import("/kit/r36.js") };
/** make(kit) builds the model; it is then prepared for the web, stood at height y and scaled. */
const from = (kit, make, { y = 0, scale = 1, x = 0, z = 0 } = {}) => async () => {
  const [K, { fit }] = await Promise.all([kits[kit](), import("/kit/webstone.js")]), m = fit(await make(K)), g = new THREE.Group();
  m.group.position.add(new THREE.Vector3(x, y, z));
  g.add(m.group); g.scale.setScalar(scale);
  return { ...m, group: g, inner: m.group };
};
const turn = act("Turn", 6, (m, P) => { m.group.rotation.y = P; });
const slowTurn = act("Turn", 12, (m, P) => { m.group.rotation.y = P; });
const hop = act("Hop", 1.4, (m, P) => { m.group.position.y = max(0, sin(P)) * 0.08; });
const rise = act("Rise", 4, (m, P, p) => { m.group.scale.y *= 0.05 + 0.95 * hold(p); });
const e = (video, group, id, en, about, make, actions, view, thumb, extra = {}) => ({ id, group, en, about, video, make, actions, view, thumb: { action: thumb[0], p: thumb[1] }, ...extra });

/** A village well: a stone ring, two forked posts, an iron wheel, a coir rope and a bucket. */
async function villageWell({ bucket }) {
  const [{ pbr, rope, worldUV }, { surf }, { RoundedBoxGeometry }] = await Promise.all([import("/kit/real.js"), import("/kit/webstone.js"), import("three/addons/geometries/RoundedBoxGeometry.js")]);
  const g = new THREE.Group(), put = (geo, mat, x, y, z, p = g) => { const m = new THREE.Mesh(geo, mat); m.castShadow = m.receiveShadow = true; m.position.set(x, y, z); p.add(m); return m; };
  const R = 1.12, stone = surf("rock_boulder_dry", { tile: 1.1, color: 0xe6c49c, normalScale: 1.3 }), block = new RoundedBoxGeometry(0.31, 0.25, 0.34, 2, 0.035), top = new RoundedBoxGeometry(0.62, 0.12, 0.52, 2, 0.03);
  for (let r = 0; r < 3; r++) for (let j = 0; j < 24; j++) { const k = r * 40 + j, a = ((j + (r % 2) * 0.5) / 24) * PI * 2, q = R + 0.17 + (hash(k, 1) - 0.5) * 0.035; put(block, stone, cos(a) * q, 0.13 + r * 0.27, sin(a) * q).rotation.set((hash(k, 2) - 0.5) * 0.05, -a + HP, (hash(k, 4) - 0.5) * 0.04); }
  for (let i = 0; i < 15; i++) { const a = ((i + 0.5) / 15) * PI * 2, m = put(top, stone, cos(a) * (R + 0.2), 0.87, sin(a) * (R + 0.2)); m.rotation.y = -a + HP; m.scale.x = 0.94; }
  put(new THREE.CircleGeometry(R + 0.1, 40).rotateX(-HP), new THREE.MeshPhysicalMaterial({ color: 0x0c1f1c, roughness: 0.08, clearcoat: 1 }), 0, 0.1, 0);
  const wood = pbr("bark_brown_02", { repeat: [1, 3], color: 0xc8a888 }), iron = pbr("rust_coarse_01", { tile: 0.3, metalness: 0.6, roughness: 0.8, color: 0xb0a49a }), Y = 2.25, Z = -0.25;
  for (const s of [-1, 1]) { put(new THREE.CylinderGeometry(0.06, 0.08, 2.75, 16), wood, s * (R + 0.55), 1.37, Z).rotation.z = s * 0.03; for (const q of [-1, 1]) put(new THREE.CylinderGeometry(0.035, 0.05, 0.42, 12), wood, s * (R + 0.52), 2.75, Z + q * 0.09).rotation.x = q * 0.45; }
  put(new THREE.CylinderGeometry(0.065, 0.075, 3.9, 18).rotateZ(HP), wood, 0, 2.71, Z);
  const hub = new THREE.Group(); hub.position.set(0, Y, Z); g.add(hub);
  const rim = worldUV(new THREE.LatheGeometry([[0.15, -0.03], [0.2, -0.035], [0.205, -0.03], [0.178, -0.012], [0.178, 0.012], [0.205, 0.03], [0.2, 0.035], [0.15, 0.03], [0.15, -0.03]].map((q) => new THREE.Vector2(...q)), 48)).rotateX(HP);
  put(rim, iron, 0, 0, 0, hub); put(new THREE.CylinderGeometry(0.035, 0.035, 0.08, 20).rotateX(HP), iron, 0, 0, 0, hub);
  for (let i = 0; i < 5; i++) { const a = (i / 5) * PI * 2; put(new RoundedBoxGeometry(0.03, 0.15, 0.022, 2, 0.006), iron, sin(a) * 0.09, cos(a) * 0.09, 0, hub).rotation.z = -a; }
  for (const s of [-1, 1]) put(new RoundedBoxGeometry(0.045, 0.62, 0.012, 2, 0.004), iron, 0, Y + 0.24, Z + s * 0.06);
  put(new THREE.CylinderGeometry(0.014, 0.014, 0.2, 14).rotateX(HP), iron, 0, Y, Z);
  // The rope over the wheel and tied to a post; the hanging part is 1 m long and gets stretched with the bucket.
  const V = (x, y, z) => new THREE.Vector3(x, y, z), over = []; for (let i = 0; i <= 12; i++) { const a = PI - (i / 12) * PI * 0.72; over.push(V(cos(a) * 0.19, Y + sin(a) * 0.19, Z)); } over.push(V(0.95, 1.75, Z - 0.02), V(R + 0.5, 1.2, Z + 0.09));
  g.add(rope(new THREE.CatmullRomCurve3(over), { radius: 0.019, pitch: 0.085, color: 0xd0a468 }));
  const line = new THREE.Group(); line.position.set(-0.19, Y, Z); line.add(rope(new THREE.LineCurve3(V(0, 0, 0), V(0, -1, 0)), { radius: 0.019, pitch: 0.085, color: 0xd0a468 })); g.add(line);
  const pail = bucket().group; pail.scale.setScalar(1.25); g.add(pail);
  const reach = (l) => { pail.position.set(-0.19, Y - l - 0.23, Z); line.scale.y = l; hub.rotation.z = (l - 0.55) / 0.19; };
  reach(0.55);
  return { group: g, hub, line, pail, reach };
}

/** A piece of Harappan street drain: brick floor and sides, stone and brick covers, a clay pipe from a house. */
async function brickDrain({ many, mtx, nearG, bigG, slabG, slabM, brickM, mudM, tone, mesh, sheet, pipe, terraM }) {
  const { flowM } = await import("/kit/webstone.js");
  const g = new THREE.Group(), L = 1.74, B = [], covers = [];
  for (let j = 0; j < 12; j++) for (const [a, b] of j % 2 ? [[-0.31, -0.17], [-0.16, 0.12], [0.13, 0.31]] : [[-0.31, -0.03], [-0.02, 0.26], [0.27, 0.31]]) B.push({ m: mtx([(a + b) / 2, 0.036, -L / 2 + 0.075 + j * 0.1445], [0, 0, 0], [(b - a) / 0.28, 1, 1]), c: tone(j * 7 + (a > 0 ? 3 : a < -0.2 ? 1 : 2), 7) });
  for (let c = 0; c < 6; c++) for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { const a = max(-L / 2, -L / 2 + i * 0.29 - (c % 2) * 0.145), b = Math.min(L / 2, -L / 2 + i * 0.29 - (c % 2) * 0.145 + 0.28); if (b - a < 0.05 || (s > 0 && (c === 3 || c === 4) && a < 0.05 && b > -0.05)) continue; const id = 900 + c * 70 + (s + 1) * 20 + i; B.push({ m: mtx([s * 0.24 + (hash(id, 2) - 0.5) * 0.008, 0.116 + c * 0.08, (a + b) / 2], [0, HP + (hash(id, 3) - 0.5) * 0.02, 0], [(b - a) / 0.28, 1, 1]), c: tone(id, 1) }); }
  many(B, nearG(), brickM({ up: 0.2 }), g);
  const mud = mudM(); for (const s of [-1, 1]) mesh(new THREE.BoxGeometry(0.1, 0.46, L - 0.03, 2, 4, 14), mud, g, [s * 0.245, 0.31, 0]);
  mesh(new THREE.BoxGeometry(0.6, 0.05, L - 0.03, 6, 1, 14), mud, g, [0, 0.032, 0]);
  const water = sheet(0.335, L - 0.02, flowM({ a: 0x3f3a26, opacity: 0.88 }), g, [0, 0.2, 0]);
  pipe(g, [1.0, 0.44, -0.0], [0.13, 0.395, -0.0], { r: 0.056, piece: 0.3, mat: terraM() });
  // Covers from the back to the front; the front third stays open.
  let z = -L / 2; const stone = slabM(), brick = brickM({ up: 0.4 }); brick.color.set(0xa9603c); stone.color.set(0xe6d3b4);
  "SBBSS".split("").forEach((k, i) => { const l = k === "B" ? 0.226 : 0.31 + hash(i, 6) * 0.04, h = new THREE.Group(); h.position.set((hash(i, 2) - 0.5) * 0.03, 0.606, z + l / 2); h.rotation.y = (hash(i, 4) - 0.5) * 0.05; const o = mesh(k === "B" ? bigG()[i % 3] : slabG()[i % 4], k === "B" ? brick : stone, h); o.scale.set(k === "B" ? 1.25 : 0.86, 1, k === "B" ? 1 : l / 0.5); g.add(h); covers.push(h); z += l + 0.012; });
  return { group: g, covers, water };
}

/** The Indus country with the four towns marked. */
function indusMap({ relief, marker }) {
  const m = relief(), towns = [[72.87, 30.63], [68.14, 27.33], [70.21, 23.89], [72.25, 22.52]].map(([lon, lat]) => { const t = marker(); t.position.set(...m.pos(lon, lat)); m.group.add(t); return t; });
  return { group: m.group, towns };
}
function wholeEngine({ loco, pantograph }) {
  const E = loco(), front = pantograph(); front.pose(5.35); E.group.add(front.group); E.lamps[0].material.emissiveIntensity = 0.8;
  const wheels = []; E.group.traverse((o) => { if (o.isMesh && o.geometry.type === "LatheGeometry" && abs(o.position.y - 0.546) < 1e-6) wheels.push(o); });
  return { group: E.group, wheels, front };
}
function zigzagLine({ railway, zig, carbon }) {
  const r = railway(); r.set({ f: zig(0.42), rw: 0.022, wrap: false });
  const strip = carbon(1); strip.wear(() => 0, () => 0.3, "new"); r.group.add(strip.group);
  return { group: r.group, strip: strip.group };
}
const chipped = (v) => (v < 0.5 ? v * 2 : 2 - v * 2);

export const MODELS_REMAKES = [
  e(26, "transport", "indian-electric-locomotive", "Indian Electric Locomotive (Real Look)", "A white and red Indian electric engine at true size, with six axles, twin head lamps, buffers and two pantographs.", from("r26", wholeEngine, { z: 6.2, scale: 0.2 }), {
    run: act("Run", 2, (m, P) => { m.wheels.forEach((w) => { w.rotation.x += P * 2; }); m.group.position.y = abs(sin(P * 2)) * 0.003; }), turn: slowTurn,
  }, [0.7, 0.16], ["turn", 0], { glbTexture: 1024 }),
  e(26, "transport", "single-arm-pantograph", "Single-Arm Train Pantograph (Real Look)", "The folding arm on the roof of an electric train, with springs, insulators and two carbon strips. It goes up and down.", from("r26", (K) => { const p = K.pantograph(); p.pose(5.6); return p; }, { y: -3.68 }), {
    raise: act("Go up and down", 4, (m, P) => { m.pose(5.2 - cos(P) * 0.62); }), ride: act("Follow the wire", 2, (m, P) => { m.pose(5.6 + sin(P) * 0.04 + sin(P * 3) * 0.015, sin(P * 2) * 0.03); }), turn,
  }, [0.75, 0.15], ["ride", 0]),
  e(26, "transport", "electric-railway-zigzag-line", "Electric Railway Line with Zigzag Wire (Real Look)", "Track, five masts and the power wire that swings left and right. The masts stand closer than in real life, so the zigzag is easy to see.", from("r26", zigzagLine, { y: 0.9, scale: 0.2 }), {
    slide: act("Wire moves over the strip", 6, (m, P) => { m.strip.position.set(0, 5.6, -sin(P) * 16); }), turn: slowTurn,
  }, [0.5, 0.4], ["slide", 0], { light: 1.15 }),
  e(26, "transport", "railway-track-with-ballast", "Railway Track on Stones (Real Look)", "A piece of broad-gauge track: worn steel rails, concrete sleepers, clips and broken stone.", from("r26", (K) => K.railway({ piece: true, Z0: -1.8, Z1: 1.8 }), { y: 0.9 }), { turn, hop }, [0.6, 0.35], ["turn", 0]),
  e(26, "transport", "railway-porcelain-insulator", "Railway Porcelain Insulator", "The brown ribbed porcelain rod that holds a 25,000 volt wire away from its mast.", from("r26", (K) => { const g = new THREE.Group(), m = new THREE.Mesh(K.insG(), K.mats().porc); m.scale.setScalar(0.55); m.castShadow = m.receiveShadow = true; g.add(m); return { group: g }; }), { turn, hop }, [0.3, 0.15], ["turn", 0], { light: 1.4 }),
  e(32, "history", "konark-sun-wheel-carved", "Carved Konark Sun Wheel (Real Look)", "The stone wheel of the Konark Sun Temple with eight broad spokes, eight thin ones, bead rows, leaf scrolls and lotus discs.", from("r32", (K) => ({ group: K.wheel(true).group }), { y: 1.5 }), {
    swing: act("Swing", 5, (m, P) => { m.inner.rotation.y = sin(P) * 0.55; }), roll: act("Roll round", 12, (m, P) => { m.inner.rotation.z = -P; }),
  }, [0.35, 0.05], ["swing", 0], { glbTexture: 1024 }),
  e(32, "buildings", "konark-sun-temple-hall", "Konark Sun Temple Hall (Real Look)", "The standing hall of the Konark Sun Temple: stepped roof, ribbed crown, a platform with 24 wheels, seven stone horses and the broken tower.", from("r32", (K) => { const t = K.temple(); t.set(); return { group: t.group, crown: t.parts }; }, { scale: 0.05 }), {
    turn: slowTurn, build: act("Build up", 6, (m, P, p) => { m.crown.forEach((h, i) => { h.position.y += 30 * (1 - win(p, 0.02 + (i / m.crown.length) * 0.45, 0.98, 0.12, 0.06)); }); }),
  }, [0.55, 0.22], ["turn", 0]),
  e(32, "history", "konark-stone-war-horse", "Konark Stone Horse (Real Look)", "One of the seven horses that pull the sun's chariot at Konark, cut from weathered stone with bands and a mane.", from("r32", async (K) => { const { surf } = await import("/kit/webstone.js"), g = new THREE.Group(), stone = surf("old_sandstone_02", { tile: 1.6, color: 0xe4d2dc }), h = new THREE.Mesh(K.horseGeo(), stone), b = new THREE.Mesh(new THREE.BoxGeometry(3, 0.34, 1), stone); h.position.y = 0.32; b.position.set(0.1, 0.17, 0); for (const o of [h, b]) { o.castShadow = o.receiveShadow = true; g.add(o); } g.rotation.y = -HP; return { group: g }; }, { scale: 0.5 }), { turn, sway: act("Look at both sides", 6, (m, P) => { m.group.rotation.y = sin(P) * 0.9; }) }, [0.9, 0.08], ["turn", 0]),
  e(34, "buildings", "chand-baori-stepwell-palace", "Chand Baori Stepwell (Real Look)", "The deep stepwell of Abhaneri in Rajasthan: 13 floors of zigzag steps on three sides and a pillared palace on the fourth.", from("r34", (K) => well(K, true), { y: 30, scale: 0.08 }), { turn: slowTurn, water: act("Water goes up and down", 6, (m, P) => { m.water.position.y += (1 - cos(P)) * 5.5; }) }, [2.75, 0.85], ["turn", 0], { light: 1.1 }),
  e(34, "buildings", "stepwell-zigzag-steps", "Stepwell with Zigzag Steps, Open Side", "The same kind of stepwell without its palace side, so the zigzag steps can be seen right down to the green water.", from("r34", (K) => well(K, false), { y: 30, scale: 0.08 }), { turn: slowTurn, look: act("Look inside", 6, (m, P) => { m.group.rotation.y = sin(P) * 0.5; }) }, [0.45, 0.55], ["turn", 0], { light: 1.1 }),
  e(34, "home", "village-well-with-pulley", "Village Well with Pulley and Bucket", "A round stone well with wooden posts, an iron wheel, a coir rope and a bucket that goes down and comes up.", from("r34", villageWell), { draw: act("Draw water", 5, (m, P) => { m.reach(0.95 - cos(P) * 0.4); }), turn }, [0.5, 0.3], ["draw", 0.05]),
  e(34, "home", "iron-water-bucket", "Old Iron Water Bucket", "A round galvanised iron bucket with a wire handle, full of water.", from("r34", (K) => ({ group: K.bucket().group }), { y: 0.31 }), { swing: act("Swing", 2, (m, P) => { m.inner.rotation.z = sin(P) * 0.18; }), turn }, [0.5, 0.4], ["turn", 0], { light: 1.15 }),
  e(34, "home", "brass-kudam", "Brass Kudam (Water Pot)", "The shining brass water pot of Tamil homes, carried on the hip from the well.", from("r34", (K) => K.kudam()), { turn, tilt: act("Pour", 3, (m, P) => { m.inner.rotation.z = -(1 - cos(P)) * 0.4; m.inner.position.y = (1 - cos(P)) * 0.05; }) }, [0.35, 0.25], ["turn", 0], { light: 1.1 }),
  e(34, "home", "leather-toe-loop-sandals", "Leather Toe-Loop Sandals", "A pair of brown Indian leather sandals with a toe loop and a brass stud.", from("r34", (K) => { const g = new THREE.Group(), pair = [1, -1].map((s) => { const q = new THREE.Group(), o = K.sandal(s).group; o.rotation.y = -HP; q.position.x = -s * 0.075; q.add(o); g.add(q); return q; }); return { group: g, pair }; }), { walk: act("Walk", 1.2, (m, P) => { m.pair.forEach((q, i) => { const a = P + i * PI; q.position.z = -cos(a) * 0.09; q.position.y = max(0, sin(a)) * 0.06; q.rotation.x = max(0, sin(a)) * 0.35; }); }), turn }, [0.5, 0.6], ["turn", 0], { light: 1.15 }),
  e(34, "science", "wooden-wall-thermometer", "Wooden Wall Thermometer", "A wooden thermometer with a glass tube. The red line goes up in the heat and down in the cold.", from("r34", (K) => { const t = K.thermometer(); t.set(0.5); return t; }, { y: 0.33 }), { heat: act("Hot and cold", 5, (m, P) => { m.set(0.5 - cos(P) * 0.36); }), turn }, [0.25, 0.05], ["heat", 0.3]),
  e(34, "buildings", "ten-storey-apartment", "Ten-Storey Apartment Building", "A plain block of flats, ten floors and 30 metres high, with balconies, glass doors and a water tank on the roof.", from("r34", (K) => ({ group: K.tower10() }), { scale: 0.1 }), { turn: slowTurn, rise }, [0.55, 0.15], ["turn", 0]),
  e(36, "insects", "striped-mosquito", "Striped Mosquito (Real Look)", "A mosquito with white bands on its legs, feathery feelers, green eyes and clear wings, many times bigger than in life.", from("r36", (K) => K.mosquito()), {
    buzz: act("Buzz the wings", 1, (m, P) => { m.wings.forEach(([w, s]) => { w.rotation.set(-s * sin(P * 5) * 0.8, -s * 1.15, 0.06); }); m.body.position.y += sin(P * 2) * 0.02; }),
    rest: act("Rest", 3, (m, P) => { m.wings.forEach(([w, s]) => { w.rotation.set(s * 0.62, -s * 0.2, -0.06); }); m.body.rotation.z = sin(P) * 0.03; m.body.position.y += sin(P) * 0.012; }), turn,
  }, [-0.75, 0.2], ["rest", 0], { light: 1.3 }),
  e(36, "history", "harappan-painted-jar", "Harappan Painted Jar", "A red clay jar with black bands and a leaf pattern, in the style of the Indus Valley towns.", from("r36", (K) => ({ group: K.jar() }), { y: 0.2 }), { turn, pour: act("Pour", 4, (m, P, p) => { m.inner.rotation.z = -hold(p) * 1.5; m.inner.position.y += hold(p) * 0.12; }) }, [0.3, 0.12], ["turn", 0], { glbTexture: 1024 }),
  e(36, "history", "terracotta-drain-pipes", "Terracotta Drain Pipes", "Clay drain pipes of the Indus Valley kind: each piece has a wide collar and fits into the next.", from("r36", (K) => { const g = new THREE.Group(), p = K.pipe(g, [0, 0, 0], [0, 1.08, 0]); return { group: g, pieces: [...p.children] }; }, { y: 0.02 }), { fit: act("Fit together", 4, (m, P, p) => { m.pieces.forEach((o, i) => { o.position.y += i * 0.13 * hold(p); }); }), turn }, [0.35, 0.18], ["fit", 0.5]),
  e(36, "history", "harappan-brick-street-drain", "Harappan Brick Drain with Covers (Real Look)", "A street drain of baked bricks, 4,500 years old in design, with stone and brick covers and a clay pipe from a house. A cover lifts off.", from("r36", brickDrain), {
    open: act("Lift a cover", 4, (m, P, p) => { const h = hold(p), c = m.covers.at(-1); c.position.y += h * 0.34; c.rotation.x = -h * 0.35; }),
    all: act("Lift all covers", 6, (m, P, p) => { m.covers.forEach((c, i) => { const h = win(p, 0.04 + i * 0.07, 0.96 - i * 0.04, 0.16, 0.16); c.position.y += h * 0.4; }); }), turn,
  }, [0.55, 0.4], ["open", 0.5], { light: 1.1 }),
  e(36, "history", "indus-valley-relief-map", "Indus Valley Relief Map", "A carved map of the Indus Valley country in a wooden frame, with red pins at Harappa, Mohenjo-daro, Dholavira and Lothal.", from("r36", indusMap, { y: 0.1 }), {
    towns: act("Show the towns", 5, (m, P, p) => { m.towns.forEach((t, i) => { t.scale.setScalar(1 + 0.7 * chipped(Math.min(1, max(0, p * 5 - i - 0.3)))); }); }), turn,
  }, [0.25, 0.85], ["towns", 0], { light: 1.1 }),
];
/** The well at rest, with a plain sheet of water. */
function well(K, palace) {
  const m = K.stepwell(palace), w = new THREE.Mesh(new THREE.PlaneGeometry(11, palace ? 26 : 13.1).rotateX(-HP), new THREE.MeshPhysicalMaterial({ color: 0x33471c, roughness: 0.12, clearcoat: 1 })), water = new THREE.Group();
  w.position.set(0, -27.4, palace ? -3 : 1.0); w.scale.set(3.2, 1, 1); w.receiveShadow = true; water.add(w); m.group.add(water);
  return { group: m.group, water };
}
