/**
 * EVERY MODEL OF THE SITE (those of Shorts 16 to 49 are in models-a.js, models-b.js and models-c.js, where `kind`
 * gives the group). To add one: add an entry to MODELS (see README.md), then run
 *   node tools/build.mjs <id>
 * which makes its picture (public/thumbs/), its GLB (public/models/) and its line in public/models/manifest.json.
 *
 *   id       file name and web address (/model/<id>/), a-z 0-9 and -
 *   group    one of GROUPS
 *   en       name;  about = one plain sentence;  video = key of VIDEOS
 *   make     () => { group, …parts }: builds the object. Feet at y = 0, facing +z.
 *   actions  { key: act("Name", seconds, (m, P, p) => …) }: sets the parts of m for one moment.
 *            P goes 0 → 2π and p 0 → 1 over the loop, so use whole multiples of P and the loop has no jump.
 *            Everything starts from the rest pose each frame: set only what moves.
 *   view     [yaw, pitch] of the first camera, in radians;  thumb = { action, p } for the picture
 *   note     (optional) one more line under the download button;  glbTexture = biggest picture in the GLB (px)
 */
import { THREE, clamp01, ease, lerp, win } from "/core.js";
import { penguin, monkey, dog, sitDog, raccoon, lionBoss, kid, fruit, flames, digits } from "/kit/critters.js";
import { pbr } from "/kit/real.js";
import { trimFur, tufts } from "./rig.js";
import { MODELS_A, VIDEOS_A } from "./models-a.js";
import { MODELS_B, VIDEOS_B } from "./models-b.js";
import { MODELS_C, VIDEOS_C } from "./models-c.js";

const { sin, cos, abs, exp, PI, max } = Math;
const act = (en, dur, pose) => ({ en, dur, pose });

/** The kinds, in the order of the page. Their colours are in src/app/globals.css ([data-group]). */
export const GROUPS = [
  { id: "animals", en: "Animals" },
  { id: "characters", en: "Characters" },
  { id: "fruits", en: "Fruits" },
  { id: "transport", en: "Transport" },
  { id: "home", en: "Home" },
  { id: "buildings", en: "Buildings" },
  { id: "history", en: "History" },
  { id: "nature", en: "Nature" },
  { id: "science", en: "Science" },
];

export const VIDEOS = {
  ...VIDEOS_A,
  ...VIDEOS_B,
  ...VIDEOS_C,
  24: "Why do trains go clickety-clack?",
  31: "Why pour water on sand to build a pyramid?",
  33: "Can the stone pillars of Nellaiappar temple sing?",
  35: "Why did the world want our wootz steel?",
  38: "Why does a kattumaram never sink?",
  39: "Why is there a stone box under the lake?",
  42: "Why does a Toda hut have such a tiny door?",
  45: "The book written without ink",
  46: "Why do they put Swamimalai statues in fire?",
  50: "Who broke the internet in 2026?",
};

const breathe = (g, P, a = 0.012) => { g.scale.y = 1 + sin(P) * a; };

// ───────────── animals ─────────────
/** Clears the hair round the eyes: the small balls sitting on a furry head. */
const clearEyes = (m, grow = 2.5) => {
  const pts = [];
  m.group.updateMatrixWorld(true);
  m.group.traverse((o) => { if (o.isMesh && o.geometry.type === "SphereGeometry" && o.scale.x > 0.018 && o.scale.x < 0.06) pts.push([o.getWorldPosition(new THREE.Vector3()), o.scale.x * grow]); });
  trimFur(m.group, pts);
  return m;
};

/** The kit gives the penguin's walk only; its flippers are the two groups after the body. */
const makePenguin = () => {
  const m = penguin();
  m.flippers = m.group.children.filter((o, i) => i && o.isGroup);
  return m;
};
const flip = (m, l, r) => { m.flippers[0].rotation.z = -l; m.flippers[1].rotation.z = r; };

const makeDog = (kind) => () => {
  const m = clearEyes(dog(kind));
  [m.body, ...m.legs] = m.group.children[0].children;
  return m;
};
/** Legs: 0 = front left (−x), 1 = front right, 2, 3 = back. */
const dogActions = {
  walk: act("Walk", 2, (m, P) => m.walk(P * 2)),
  idle: act("Idle", 3, (m, P) => { m.body.scale.y = 1 + sin(P) * 0.01; m.body.rotation.y = sin(P) * 0.035; }),
  run: act("Run", 1.2, (m, P) => { m.walk(P * 2, 1.45); m.group.position.y = max(0, sin(P * 4)) * 0.07; m.group.rotation.x = sin(P * 4) * 0.05; }),
  paw: act("Give paw", 2.4, (m, P, p) => { const u = win(p, 0.08, 0.92, 0.18, 0.18); m.legs[1].rotation.x = -u * (1.25 + sin(P * 4) * 0.16); m.body.rotation.z = u * 0.05; }),
};
const dogEntry = (kind, en, about) => ({ id: `dog-${kind}`, group: "animals", en, about, video: 50, make: makeDog(kind), actions: dogActions, view: [0.62, 0.14], thumb: { action: "walk", p: 0.1 } });

const animals = [
  {
    id: "penguin", group: "animals", en: "Lonely Penguin", about: "Every other penguin walked to the sea. This one turned and headed for the mountains.", video: 50,
    make: makePenguin,
    actions: {
      walk: act("Walk", 1.8, (m, P) => m.walk(P * 2)),
      idle: act("Idle", 3, (m, P) => { breathe(m.group, P); flip(m, 0.2 + sin(P) * 0.04, 0.2 + sin(P) * 0.04); }),
      wave: act("Wave", 2, (m, P) => { flip(m, 0.2, 2.1 + sin(P * 4) * 0.32); m.group.rotation.z = 0.05; }),
      dance: act("Dance", 2, (m, P) => { m.walk(P * 2, 1.5); flip(m, 0.9 + sin(P * 4) * 0.5, 0.9 - sin(P * 4) * 0.5); m.group.rotation.y = sin(P) * 0.5; m.group.position.y = abs(sin(P * 2)) * 0.05; }),
    },
    view: [0.45, 0.1], thumb: { action: "wave", p: 0.05 },
  },
  {
    id: "monkey", group: "animals", en: "Punch the Baby Monkey", about: "The baby monkey who hugged a soft toy like a mother.", video: 50,
    make: () => clearEyes(monkey(), 1.9),
    actions: {
      idle: act("Idle", 3, (m, P) => { m.head.rotation.set(0.1, sin(P) * 0.14, 0); m.toy.rotation.z = sin(P + 0.5) * 0.04; m.body.scale.y = 1 + sin(P * 2) * 0.008; }),
      hug: act("Hug", 3, (m, P, p) => { const u = win(p, 0.05, 0.95, 0.25, 0.25); m.head.rotation.set(0.1 + u * 0.32, 0, u * 0.17); m.head.position.z = 0.02 + u * 0.045; m.head.position.y = 0.68 - u * 0.02; m.toy.position.z = 0.215 - u * 0.02; m.group.rotation.z = u * sin(P * 2) * 0.03; }),
      look: act("Look around", 4, (m, P) => { m.head.rotation.set(0.04 + sin(P * 2) * 0.05, sin(P) * 0.6, sin(P * 2) * 0.07); }),
      rock: act("Rock", 2, (m, P) => { m.group.rotation.z = sin(P) * 0.09; m.head.rotation.z = -sin(P) * 0.13; m.toy.rotation.z = sin(P + 0.8) * 0.16; }),
    },
    view: [0.3, 0.08], thumb: { action: "hug", p: 0.5 },
  },
  dogEntry("corgi", "Corgi", "Short legs, big speed."),
  dogEntry("golden", "Golden Dog", "One of the seven friends who walked down the road together."),
  dogEntry("shepherd", "Shepherd", "Upright ears and a black back."),
  dogEntry("husky", "Husky", "Grey back, white belly."),
  dogEntry("white", "White Dog", "Floppy ears and white fur."),
  dogEntry("black", "Black Dog", "Black all over, with shiny eyes."),
  dogEntry("brown", "Brown Dog", "Chocolate brown, with floppy ears."),
  {
    id: "cool-dog", group: "animals", en: "Sitting Cool Dog", about: "The dog who sat perfectly still while a fire burned behind it.", video: 50,
    make: () => clearEyes(sitDog()),
    actions: {
      idle: act("Idle", 3, (m, P) => { breathe(m.group, P, 0.014); m.group.rotation.z = sin(P) * 0.012; }),
      sway: act("Sway", 2, (m, P) => { m.group.rotation.z = sin(P) * 0.1; m.group.rotation.y = sin(P) * 0.18; }),
      hop: act("Hop", 1.4, (m, P) => { const u = max(0, sin(P * 2)); m.group.position.y = u * 0.16; m.group.scale.set(1 - u * 0.03, 1 + u * 0.05 - max(0, -sin(P * 2)) * 0.05, 1 - u * 0.03); }),
    },
    view: [0.4, 0.1], thumb: { action: "idle", p: 0 },
  },
  {
    id: "raccoon", group: "animals", en: "Jimothy the Raccoon", about: "A raccoon as round as a ball. Famous just for walking!", video: 50,
    make: () => { const m = clearEyes(raccoon(), 1.8); m.up = m.group.children[0]; [, m.tail, ...m.legs] = m.up.children; return m; },
    actions: {
      walk: act("Walk", 1.6, (m, P) => m.walk(P * 2)),
      idle: act("Idle", 3, (m, P) => { m.up.scale.set(1 + sin(P) * 0.008, 1 + sin(P) * 0.014, 1); m.tail.rotation.y = sin(P) * 0.3; }),
      roll: act("Roll", 2.4, (m, P, p) => { const a = ease(clamp01((p - 0.08) / 0.84)) * PI * 2; m.up.rotation.x = a; m.up.position.set(0, 0.47 - cos(a) * 0.47, -sin(a) * 0.47); }),
      dance: act("Dance", 2, (m, P) => { m.walk(P * 2, 1.2); m.up.rotation.z = sin(P * 2) * 0.16; m.group.rotation.y = sin(P) * 0.45; }),
    },
    view: [0.5, 0.1], thumb: { action: "walk", p: 0.08 },
  },
];

// ───────────── characters ─────────────
const makeKid = (shirt, hair) => () => {
  const m = kid(shirt, hair);
  // Keep the fringe off the eyes.
  m.group.updateMatrixWorld(true);
  trimFur(m.head, [-0.13, -0.08, 0, 0.08, 0.13].map((x) => [m.head.localToWorld(new THREE.Vector3(x, 0.03, 0.18)), 0.14]));
  m.arms = m.group.children.slice(2, 4);
  m.hands = m.arms.map((a) => a.children[1]);
  return m;
};
const kidActions = {
  sixseven: act("Six Seven", 1.7, (m, P) => { const s = sin(P * 2); m.swing(0.5 + 0.5 * s, 0.5 - 0.5 * s); m.head.rotation.z = s * 0.1; m.group.position.y = abs(s) * 0.02; }),
  idle: act("Idle", 3, (m, P) => { m.swing(-0.35, -0.35); m.head.rotation.y = sin(P) * 0.16; m.head.position.y = 1 + sin(P * 2) * 0.004; }),
  wave: act("Wave", 2, (m, P) => { m.swing(-0.35, 0); m.hands[1].rotation.set(-1.45, sin(P * 4) * 0.4, 0); m.head.rotation.z = -0.08; }),
  dance: act("Dance", 2, (m, P) => { const s = sin(P * 2); m.swing(0.6 + s * 0.4, 0.6 + s * 0.4); m.group.rotation.set(0, sin(P) * 0.5, s * 0.06); m.group.position.y = abs(sin(P * 4)) * 0.045; m.head.rotation.z = -s * 0.14; }),
};
const kidEntry = (id, en, shirt, hair) => ({ id, group: "characters", en, about: "A kid doing the Six Seven hand move.", video: 50, make: makeKid(shirt, hair), actions: kidActions, view: [0.28, 0.06], thumb: { action: "sixseven", p: 0.12 } });

const characters = [
  {
    id: "sheru-bhai", group: "characters", en: "Sheru Bhai", about: "White coat, sunglasses, gold chains. One loud voice at the auction!", video: 50,
    make: () => {
      const m = lionBoss(), mane = m.head.children[0];
      // Sheru Bhai's hair is all white, and none of it falls over the glasses.
      mane.children[0].geometry.attributes.color.array.fill(1);
      m.group.updateMatrixWorld(true);
      trimFur(m.head, [-1, 0, 1].map((s) => [m.head.localToWorld(new THREE.Vector3(s * 0.1, 0.03, 0.24)), 0.17]));
      tufts(mane);
      return m;
    },
    actions: {
      idle: act("Idle", 4, (m, P) => { m.arm(0); m.head.rotation.y = sin(P) * 0.16; breathe(m.group, P * 2, 0.004); }),
      bid: act("Raise hand", 3, (m, P, p) => { const u = win(p, 0.08, 0.9, 0.13, 0.16); m.arm(u); m.head.rotation.set(-0.05 * u, sin(P) * 0.1, 0); }),
      wave: act("Wave", 2, (m, P) => { m.arm(0.92); m.R.sh.rotation.z = -0.42 + sin(P * 3) * 0.16; m.head.rotation.z = -0.06; }),
      dance: act("Dance", 2, (m, P) => { const s = sin(P * 2); m.arm(0.42 + s * 0.12); m.L.sh.rotation.x = -0.9 + s * 0.35; m.L.el.rotation.x = -0.7; m.group.rotation.set(0, sin(P) * 0.35, s * 0.045); m.group.position.y = abs(sin(P * 2)) * 0.03; m.head.rotation.z = -s * 0.1; }),
    },
    view: [0.3, 0.05], thumb: { action: "bid", p: 0.5 },
  },
  kidEntry("kid-yellow", "Yellow Shirt Kid", 0xf5c542, 0x1d130d),
  kidEntry("kid-green", "Green Shirt Kid", 0x3fae6a, 0x120c0a),
  kidEntry("kid-red", "Red Shirt Kid", 0xe25555, 0x2a1a12),
];

// ───────────── fruits ─────────────
/** arms[0] is on −x: raising it is −z. up(m, l, r): 0 = down, 2 = straight up. */
const up = (m, l, r) => { m.arms[0].rotation.z = -l; m.arms[1].rotation.z = r; };
const fruitActions = {
  idle: act("Idle", 3, (m, P) => { m.body.scale.y = 1 + sin(P) * 0.012; up(m, 0.12 + sin(P) * 0.05, 0.12 + sin(P) * 0.05); }),
  walk: act("Walk", 1.8, (m, P) => { const s = sin(P * 2); m.legs[0].rotation.x = s * 0.55; m.legs[1].rotation.x = -s * 0.55; m.arms[0].rotation.x = -s * 0.5; m.arms[1].rotation.x = s * 0.5; m.body.rotation.z = s * 0.06; m.group.position.y = abs(cos(P * 2)) * 0.025; }),
  wave: act("Wave", 2, (m, P) => { up(m, 0.1, 2.05 + sin(P * 4) * 0.3); m.body.rotation.z = -0.05; }),
  dance: act("Dance", 2, (m, P) => { const s = sin(P * 2); m.group.rotation.y = s * 0.3; m.body.rotation.z = s * 0.15; up(m, 1.6 + sin(P * 4) * 0.35, 1.6 - sin(P * 4) * 0.35); m.group.position.y = abs(s) * 0.03; }),
};
const fight = act("Angry", 1.4, (m, P) => { m.group.position.y = abs(sin(P * 2)) * 0.05; up(m, 0.5, 1.75 + sin(P * 3) * 0.35); m.body.rotation.z = sin(P * 2) * 0.05; });
const fruitEntry = (kind, en, about, opts = {}, extra = {}) => ({ id: kind, group: "fruits", en, about, video: 50, make: () => fruit(kind, opts), actions: { ...fruitActions, ...extra }, view: [0.25, 0.06], thumb: { action: "dance", p: 0.1 } });
const angry = { mouth: "shout", brow: 1 };
const fruits = [
  fruitEntry("tomato", "Tomato Star", "The heroine of the fruit serial, with earrings and a chain."),
  fruitEntry("banana", "Banana Hero", "The hero with a moustache, in love with the tomato."),
  { ...fruitEntry("strawberry", "Angry Strawberry", "The strawberry who found out about the betrayal, and shouted.", angry, { fight }), thumb: { action: "fight", p: 0.1 } },
  { ...fruitEntry("mango", "Angry Mango", "The mango who walks into the middle of the family fight.", angry, { fight }), thumb: { action: "fight", p: 0.12 } },
];

// ───────────── props ─────────────
/** The kit's flames are drawn by a shader. A GLB can't hold one, so each flame also brings one frozen picture. */
function campfire() {
  const f = flames(1.0, 1.25, 7), g = new THREE.Group();
  for (const c of f.group.children) {
    const m = c.material;
    m.blending = THREE.NormalBlending;
    m.fragmentShader = m.fragmentShader.replace("gl_FragColor = vec4(c*f*0.42, f);", "gl_FragColor = vec4(c, clamp(f * 0.9, 0.0, 1.0));");
    c.userData.glbMaterial = () => flamePicture(m.uniforms.uS.value);
  }
  f.group.position.y = 0.08;
  const bark = pbr("bark_brown_02", { repeat: [2, 1], color: 0xc09a78 }), end = pbr("raw_wooden_floor_01", { repeat: [0.3, 0.3], color: 0xd2b088 });
  const log = new THREE.CylinderGeometry(0.07, 0.08, 1.05, 18).rotateZ(PI / 2);
  for (let i = 0; i < 5; i++) {
    const o = new THREE.Mesh(log, [bark, end, end]);
    o.rotation.y = (i * PI) / 5 + 0.2;
    o.position.y = 0.075 + (i % 2) * 0.085 + (i > 3 ? 0.08 : 0);
    o.castShadow = o.receiveShadow = true;
    g.add(o);
  }
  g.add(f.group);
  return { group: g, fire: f.group, tongues: [...f.group.children], update: f.update };
}
/** The same picture as the flame shader at one moment, as an image with see-through edges. */
function flamePicture(uS) {
  const W = 128, H = 192, c = document.createElement("canvas"), fr = (x) => x - Math.floor(x), sm = (a, b, x) => { const u = clamp01((x - a) / (b - a)); return u * u * (3 - 2 * u); };
  const h = (x, y) => fr(sin(x * 127.1 + y * 311.7) * 43758.5);
  const n = (x, y) => { const i = Math.floor(x), j = Math.floor(y), a = fr(x), b = fr(y), u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b); return lerp(lerp(h(i, j), h(i + 1, j), u), lerp(h(i, j + 1), h(i + 1, j + 1), u), v); };
  c.width = W; c.height = H;
  const g = c.getContext("2d"), img = g.createImageData(W, H);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const px = i / (W - 1), y = 1 - j / (H - 1), t = 1.7;
    const a = n(px * 3 + uS, y * 2.4 - t * 2.1) * 0.6 + n(px * 7 - uS, y * 5 - t * 3.6) * 0.4, x = abs(px - 0.5 + (a - 0.5) * 0.38 * y) * 2;
    const f = sm(0, 0.5, (1 - y) * 1.25 * (1 - x * x) - a * 0.75 * y - x * 0.25) * sm(0, 0.05, y), q = sm(0.2, 0.8, f), r = sm(0.75, 1, f) * (1 - y), k = (j * W + i) * 4;
    img.data[k] = 255; img.data[k + 1] = 255 * lerp(lerp(0.16, 0.62, q), 0.93, r); img.data[k + 2] = 255 * lerp(lerp(0.01, 0.1, q), 0.6, r); img.data[k + 3] = 255 * clamp01(f * 0.9);
  }
  g.putImageData(img, 0, 0);
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, side: THREE.DoubleSide });
}
const licks = (m, P, a) => m.tongues.forEach((c, i) => { c.scale.set(1 - a * 0.4 * sin(P * (1 + (i % 2)) + i * 2), 1 + a * sin(P * (2 + (i % 3)) + i * 1.7), 1); });

const foil = (h) => new THREE.MeshPhysicalMaterial({ color: h, metalness: 0.85, roughness: 0.2, clearcoat: 1 });
function balloons(parts, y = 0.12) {
  const g = new THREE.Group();
  const list = parts.map(([text, x, mat]) => { const d = digits(text, mat); d.position.set(x, y, 0); g.add(d); return d; });
  return { group: g, digit: list };
}
const balloonActions = {
  float: act("Float", 4, (m, P) => m.digit.forEach((d, i) => { d.position.y += 0.05 + sin(P + i * 1.3) * 0.05; d.rotation.y = sin(P + i) * 0.16; })),
  bounce: act("Bounce", 1.7, (m, P) => m.digit.forEach((d, i) => { const s = sin(P * 2) * (i % 2 ? -1 : 1); d.position.y += 0.13 + s * 0.13; d.rotation.y = s * 0.15; })),
};

/** One pluck of a stone column, t seconds after the tap: slow enough to see. */
const pluck = (t) => (t < 0 ? 0 : exp(-t * 1.9) * sin(t * PI * 2 * 5));

const props = [
  {
    id: "campfire", group: "nature", light: 1.3, en: "Fire", about: "The fire that burned behind the cool dog, with its logs.", video: 50, make: campfire,
    actions: {
      burn: act("Burn", 2, (m, P) => licks(m, P, 0.1)),
      big: act("Big fire", 2, (m, P) => { licks(m, P, 0.17); m.fire.scale.set(1.12, 1.4 + sin(P) * 0.08, 1.12); }),
    },
    view: [0.2, 0.12], thumb: { action: "burn", p: 0.2 },
    note: "In the GLB each flame is a still picture that stretches and shrinks. The moving fire you see here works only on the web.",
  },
  {
    id: "balloon-2026", group: "home", light: 1.2, en: "2026 Gold Balloons", about: "The gold balloons floating behind everyone at the start of the video.", video: 50,
    make: () => balloons([["2", -1.23], ["0", -0.41], ["2", 0.41], ["6", 1.23]]), actions: balloonActions, view: [0.3, 0.05], thumb: { action: "float", p: 0 },
  },
  {
    id: "balloon-67", group: "home", light: 1.2, en: "Six Seven Balloons", about: "The balloons that danced above the Six Seven kids.", video: 50,
    make: () => balloons([["6", -0.42, foil(0xff3b4e)], ["7", 0.42, foil(0x2f7bff)]]), actions: balloonActions, view: [0.3, 0.05], thumb: { action: "float", p: 0 },
  },
  {
    id: "train-wheel", group: "transport", light: 1.9, en: "Train Wheel on Rail", about: "A wheel rolling over the small gap between two rails.", video: 24,
    make: async () => (await import("./props/train-wheel.js")).trainWheel(),
    actions: {
      roll: act("Roll", 5, (m, P) => { const x = -cos(P) * 0.75; m.wheel.position.set(x, m.rest - 0.007 * exp(-((x / 0.05) ** 2)), 0); m.wheel.rotation.z = -x / m.R; }),
      spin: act("Spin", 2.4, (m, P) => { m.wheel.rotation.z = -P; }),
    },
    view: [0.55, 0.16], thumb: { action: "roll", p: 0.25 },
  },
  {
    id: "musical-pillar", group: "history", light: 1.9, en: "Singing Stone Pillar", about: "48 slim columns carved from a single stone. Tap one and it sounds.", video: 33,
    make: async () => (await import("./props/musical-pillar.js")).musicalPillar(),
    actions: {
      tap: act("Tap one", 3, (m, P, p) => { m.outer[0].morphTargetInfluences[0] = pluck(p * 3 - 0.1); }),
      tune: act("Play a tune", 4, (m, P, p) => { [21, 22, 23, 0, 1, 2, 3].forEach((c, i) => { m.outer[c].morphTargetInfluences[0] = pluck(p * 4 - 0.1 - i * 0.32); }); }),
    },
    view: [0.4, 0.08], thumb: { action: "tap", p: 0 },
    note: "The shaking is shown slower and bigger than real life, so that you can see it.",
  },
  {
    id: "wootz-sword", group: "history", light: 1.5, en: "Wootz Steel Sword", about: "The wavy pattern of Kodumanal steel, along the whole blade.", video: 35,
    make: async () => (await import("./props/wootz-sword.js")).wootzSword(),
    actions: {
      show: act("Lift and turn", 5, (m, P, p) => { const u = win(p, 0.04, 0.96, 0.18, 0.18); m.sword.position.y += u * 0.16; m.sword.rotation.x = ease(clamp01((p - 0.2) / 0.6)) * PI * 2; }),
      swing: act("Swing", 2.4, (m, P, p) => { const u = win(p, 0.05, 0.95, 0.2, 0.2); m.sword.position.y += u * 0.2; m.sword.rotation.z = u * (0.45 + sin(P * 2) * 0.5); }),
    },
    view: [0.25, 0.2], thumb: { action: "show", p: 0 },
  },
  {
    id: "kattumaram", group: "transport", light: 1.5, en: "Kattumaram Raft", about: "Five logs tied with rope. There is no hollow to fill with water, so it doesn't sink.", video: 38,
    make: async () => (await import("./props/kattumaram.js")).kattumaram(),
    actions: {
      float: act("Float", 4, (m, P) => { m.boat.position.y += sin(P) * 0.05; m.boat.rotation.set(sin(P + 1) * 0.035, 0, sin(P) * 0.03); }),
      wave: act("Ride a wave", 4, (m, P) => { m.boat.position.y += 0.35 - cos(P) * 0.35; m.boat.rotation.z = sin(P) * 0.24; m.boat.rotation.x = sin(P * 2) * 0.05; m.sail.rotation.y = sin(P) * 0.1; }),
    },
    view: [0.55, 0.2], thumb: { action: "float", p: 0 },
  },
  {
    id: "kumizhi-sluice", group: "buildings", light: 1.9, en: "Kumizhi Tank Sluice", about: "A stone box on the lake bed. Lift the stone plug and water and silt flow out.", video: 39,
    make: async () => (await import("./props/kumizhi-sluice.js")).kumizhiSluice(),
    actions: {
      open: act("Open the plug", 4, (m, P, p) => { m.plug.position.y = m.down + m.lift * win(p, 0.08, 0.92, 0.25, 0.25); }),
    },
    view: [0.5, 0.28], thumb: { action: "open", p: 0.5 },
  },
  {
    id: "toda-hut", group: "buildings", light: 1.9, en: "Toda Hut", about: "The curved grass hut of the Toda people of the Nilgiris. The door is under 3 feet tall!", video: 42,
    make: async () => (await import("./props/toda-hut.js")).todaHut(),
    actions: {
      door: act("Open the door", 4, (m, P, p) => { m.plank.position.x = 0.72 * win(p, 0.08, 0.92, 0.22, 0.22); }),
      roof: act("Take the roof apart", 6, (m, P, p) => { for (const s of [-1, 1]) m.rows[s].forEach((r, j) => { const u = win(p, 0.04 + (6 - j) * 0.03, 0.96 - j * 0.03 * 0.6, 0.16, 0.16); r.position.set(s * u * (1.5 - j * 0.16), u * (0.25 + j * 0.3), 0); }); }),
    },
    view: [0.6, 0.2], thumb: { action: "door", p: 0 },
  },
  {
    id: "palm-leaf", group: "history", light: 1.5, en: "Palm Leaf Book", about: "A Tirukkural verse scratched with an iron stylus, then rubbed with soot.", video: 45, glbTexture: 2048,
    make: async () => (await import("./props/palm-leaf.js")).palmLeaf(),
    actions: {
      write: act("Write", 6, (m, P, p) => {
        // Line 1, over to line 2, line 2, back to the start.
        const [line, u0, u1, a, b, lift] = p < 0.43 ? [0, 0.04, 0.96, 0, 0.43, 0] : p < 0.5 ? [0, 0.96, 0.04, 0.43, 0.5, 1] : p < 0.93 ? [1, 0.04, 0.96, 0.5, 0.93, 0] : [1, 0.96, 0.04, 0.93, 1, 1];
        const q = (p - a) / (b - a), up = 0.014 * lift * sin(q * PI), at = m.stylus.position;
        m.nib(line, lerp(u0, u1, lift ? ease(q) : q), up + 0.001 * abs(sin(P * 24)) * (1 - lift));
        if (lift) { const z = at.z; m.nib(1 - line, 0.04); const z1 = at.z; m.nib(line, lerp(u0, u1, ease(q)), up); at.z = lerp(z, z1, ease(q)); }
        flicker(m, P);
      }),
      lamp: act("Lamp only", 2, (m, P) => flicker(m, P)),
    },
    view: [0.12, 0.62], thumb: { action: "write", p: 0.28 },
  },
  {
    id: "bronze-lady", group: "history", light: 1.9, en: "Bronze Lamp Lady", about: "A bronze statue made the Swamimalai way, inside a clay mould.", video: 46,
    make: async () => { const m = (await import("./props/bronze-lady.js")).bronzeLady(); m.halves.forEach((h, i) => { h.position.x = (i ? 1 : -1) * 0.25; }); return m; },
    actions: {
      open: act("Open the mould", 5, (m, P, p) => { const u = win(p, 0.1, 0.95, 0.25, 0.15); m.halves.forEach((h, i) => { h.position.x = (i ? 1 : -1) * 0.25 * u; }); }),
      turn: act("Turn", 6, (m, P) => { m.lady.rotation.y = P; m.flame.position.set(sin(P) * 0.085, 0.525, cos(P) * 0.085); m.flame.scale.y = 1 + sin(P * 9) * 0.12; }),
    },
    view: [0.15, 0.12], thumb: { action: "turn", p: 0 },
  },
  {
    id: "pyramid-sled", group: "history", light: 1.5, en: "Pyramid Stone Sled", about: "The wooden sled for hauling huge stones, with water poured on the sand in front.", video: 31,
    make: async () => (await import("./props/pyramid-sled.js")).pyramidSled(),
    actions: {
      pour: act("Tip the jar", 4, (m, P, p) => { m.jar.rotation.z = -1.85 * win(p, 0.08, 0.92, 0.25, 0.25); }),
      pull: act("Pull", 3, (m, P) => { m.sled.position.x = -cos(P) * 0.35; m.sled.rotation.z = sin(P * 6) * 0.004; }),
    },
    view: [0.6, 0.2], thumb: { action: "pour", p: 0 },
  },
];
function flicker(m, P) {
  const f = 1 + 0.09 * sin(P * 5) + 0.05 * sin(P * 9 + 1);
  m.flame.scale.set(1 / f, f, 1 / f);
  m.core.scale.set(0.5 / f, 0.5 * f, 0.5 / f);
}

const fromShorts = [...MODELS_A, ...MODELS_B, ...MODELS_C].map(({ kind, ...m }) => ({ ...m, group: m.group !== "props" ? m.group : kind === "people" ? "characters" : kind }));
export const MODELS = [...animals, ...characters, ...fruits, ...props, ...fromShorts];
