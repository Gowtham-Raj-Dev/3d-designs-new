/**
 * EVERY MODEL OF THE SITE. To add one: add an entry to MODELS (see README.md), then run
 *   node tools/build.mjs <id>
 * which makes its picture (thumbs/), its GLB (models/) and its line in models/manifest.json.
 *
 *   id       file name and web address (#/model/<id>), a-z 0-9 and -
 *   group    one of GROUPS
 *   ta, en   Tamil and English name;  about = one plain Tamil sentence;  video = key of VIDEOS
 *   make     () => { group, …parts }: builds the object. Feet at y = 0, facing +z.
 *   actions  { key: act("தமிழ்", "English", seconds, (m, P, p) => …) }: sets the parts of m for one moment.
 *            P goes 0 → 2π and p 0 → 1 over the loop, so use whole multiples of P and the loop has no jump.
 *            Everything starts from the rest pose each frame: set only what moves.
 *   view     [yaw, pitch] of the first camera, in radians;  thumb = { action, p } for the picture
 *   note     (optional) one more line under the download button;  glbTexture = biggest picture in the GLB (px)
 */
import { THREE, clamp01, ease, lerp, win } from "/core.js";
import { penguin, monkey, dog, sitDog, raccoon, lionBoss, kid, fruit, flames, digits } from "/kit/critters.js";
import { pbr } from "/kit/real.js";
import { trimFur, tufts } from "./rig.js";

const { sin, cos, abs, exp, PI, max } = Math;
const act = (ta, en, dur, pose) => ({ ta, en, dur, pose });

export const GROUPS = [
  { id: "animals", ta: "மிருகங்கள்", en: "Animals" },
  { id: "characters", ta: "கேரக்டர்கள்", en: "Characters" },
  { id: "fruits", ta: "பழங்கள்", en: "Fruits" },
  { id: "props", ta: "பொருட்கள்", en: "Props" },
];

export const VIDEOS = {
  24: "ரயில் ஏன் 'தடக் தடக்' சத்தம்?",
  31: "பிரமிடு கட்டும்போது ஏன் மணல்ல தண்ணி?",
  33: "நெல்லையப்பர் கோயில் கல் தூண் பாடுமா?",
  35: "உலகமே ஏன் தேடுச்சு நம்ம ஊரு Steel-ஐ?",
  38: "கட்டுமரம் மட்டும் ஏன் தண்ணில மூழ்காது?",
  39: "ஏரிக்கு அடியில ஏன் இந்த கல் பெட்டி?",
  42: "தோடர் குடிசைக்கு ஏன் இவ்ளோ சின்ன கதவு?",
  45: "மை இல்லாம எழுதின புத்தகம்!",
  46: "சுவாமிமலை சிலையை ஏன் நெருப்புல போடுறாங்க?",
  50: "2026-ல Internet-ஐ கலக்கினது யார்?",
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
  walk: act("நடக்குது", "Walk", 2, (m, P) => m.walk(P * 2)),
  idle: act("சும்மா நிக்குது", "Idle", 3, (m, P) => { m.body.scale.y = 1 + sin(P) * 0.01; m.body.rotation.y = sin(P) * 0.035; }),
  run: act("ஓடுது", "Run", 1.2, (m, P) => { m.walk(P * 2, 1.45); m.group.position.y = max(0, sin(P * 4)) * 0.07; m.group.rotation.x = sin(P * 4) * 0.05; }),
  paw: act("கை குடுக்குது", "Give paw", 2.4, (m, P, p) => { const u = win(p, 0.08, 0.92, 0.18, 0.18); m.legs[1].rotation.x = -u * (1.25 + sin(P * 4) * 0.16); m.body.rotation.z = u * 0.05; }),
};
const dogEntry = (kind, ta, en, about) => ({ id: `dog-${kind}`, group: "animals", ta, en, about, video: 50, make: makeDog(kind), actions: dogActions, view: [0.62, 0.14], thumb: { action: "walk", p: 0.1 } });

const animals = [
  {
    id: "penguin", group: "animals", ta: "தனியா போன Penguin", en: "Lonely Penguin", about: "எல்லாரும் கடலுக்கு போக, இந்த பென்குவின் மட்டும் மலையை பாத்து நடந்துச்சு.", video: 50,
    make: makePenguin,
    actions: {
      walk: act("நடக்குது", "Walk", 1.8, (m, P) => m.walk(P * 2)),
      idle: act("சும்மா நிக்குது", "Idle", 3, (m, P) => { breathe(m.group, P); flip(m, 0.2 + sin(P) * 0.04, 0.2 + sin(P) * 0.04); }),
      wave: act("கை அசைக்குது", "Wave", 2, (m, P) => { flip(m, 0.2, 2.1 + sin(P * 4) * 0.32); m.group.rotation.z = 0.05; }),
      dance: act("ஆடுது", "Dance", 2, (m, P) => { m.walk(P * 2, 1.5); flip(m, 0.9 + sin(P * 4) * 0.5, 0.9 - sin(P * 4) * 0.5); m.group.rotation.y = sin(P) * 0.5; m.group.position.y = abs(sin(P * 2)) * 0.05; }),
    },
    view: [0.45, 0.1], thumb: { action: "wave", p: 0.05 },
  },
  {
    id: "monkey", group: "animals", ta: "குட்டி குரங்கு Punch", en: "Baby Monkey with Toy", about: "ஒரு பொம்மையையே அம்மாவா கட்டிப்பிடிச்ச குட்டி.", video: 50,
    make: () => clearEyes(monkey(), 1.9),
    actions: {
      idle: act("சும்மா உக்காந்திருக்கு", "Idle", 3, (m, P) => { m.head.rotation.set(0.1, sin(P) * 0.14, 0); m.toy.rotation.z = sin(P + 0.5) * 0.04; m.body.scale.y = 1 + sin(P * 2) * 0.008; }),
      hug: act("பொம்மையை கட்டிப்பிடிக்குது", "Hug", 3, (m, P, p) => { const u = win(p, 0.05, 0.95, 0.25, 0.25); m.head.rotation.set(0.1 + u * 0.32, 0, u * 0.17); m.head.position.z = 0.02 + u * 0.045; m.head.position.y = 0.68 - u * 0.02; m.toy.position.z = 0.215 - u * 0.02; m.group.rotation.z = u * sin(P * 2) * 0.03; }),
      look: act("சுத்தி பாக்குது", "Look around", 4, (m, P) => { m.head.rotation.set(0.04 + sin(P * 2) * 0.05, sin(P) * 0.6, sin(P * 2) * 0.07); }),
      rock: act("ஆடுது", "Rock", 2, (m, P) => { m.group.rotation.z = sin(P) * 0.09; m.head.rotation.z = -sin(P) * 0.13; m.toy.rotation.z = sin(P + 0.8) * 0.16; }),
    },
    view: [0.3, 0.08], thumb: { action: "hug", p: 0.5 },
  },
  dogEntry("corgi", "குட்டை கால் நாய்", "Corgi", "கால் சின்னது, வேகம் பெருசு."),
  dogEntry("golden", "தங்க நிற நாய்", "Golden Dog", "ரோட்டுல சேர்ந்து நடந்த ஏழு ஃப்ரெண்ட்ஸ்ல ஒருத்தர்."),
  dogEntry("shepherd", "ஷெப்பர்ட்", "Shepherd", "நேரா நிக்கிற காது, கருப்பு முதுகு."),
  dogEntry("husky", "ஹஸ்கி", "Husky", "சாம்பல் முதுகு, வெள்ளை வயிறு."),
  dogEntry("white", "வெள்ளை நாய்", "White Dog", "தொங்குற காது, வெள்ளை முடி."),
  dogEntry("black", "கருப்பு நாய்", "Black Dog", "முழுக்க கருப்பு, மின்னுற கண்ணு."),
  dogEntry("brown", "பிரவுன் நாய்", "Brown Dog", "சாக்லேட் நிறம், தொங்குற காது."),
  {
    id: "cool-dog", group: "animals", ta: "கூல் நாய்", en: "Sitting Cool Dog", about: "பின்னால தீ எரிஞ்சாலும் அசையாம உக்காந்திருக்கிற நாய்.", video: 50,
    make: () => clearEyes(sitDog()),
    actions: {
      idle: act("சும்மா உக்காந்திருக்கு", "Idle", 3, (m, P) => { breathe(m.group, P, 0.014); m.group.rotation.z = sin(P) * 0.012; }),
      sway: act("ஆடுது", "Sway", 2, (m, P) => { m.group.rotation.z = sin(P) * 0.1; m.group.rotation.y = sin(P) * 0.18; }),
      hop: act("குதிக்குது", "Hop", 1.4, (m, P) => { const u = max(0, sin(P * 2)); m.group.position.y = u * 0.16; m.group.scale.set(1 - u * 0.03, 1 + u * 0.05 - max(0, -sin(P * 2)) * 0.05, 1 - u * 0.03); }),
    },
    view: [0.4, 0.1], thumb: { action: "idle", p: 0 },
  },
  {
    id: "raccoon", group: "animals", ta: "உருண்டை Jimothy", en: "Round Raccoon", about: "பந்து மாதிரி உருண்டையான ரக்கூன். நடந்தாலே ஃபேமஸ்!", video: 50,
    make: () => { const m = clearEyes(raccoon(), 1.8); m.up = m.group.children[0]; [, m.tail, ...m.legs] = m.up.children; return m; },
    actions: {
      walk: act("நடக்குது", "Walk", 1.6, (m, P) => m.walk(P * 2)),
      idle: act("சும்மா நிக்குது", "Idle", 3, (m, P) => { m.up.scale.set(1 + sin(P) * 0.008, 1 + sin(P) * 0.014, 1); m.tail.rotation.y = sin(P) * 0.3; }),
      roll: act("உருளுது", "Roll", 2.4, (m, P, p) => { const a = ease(clamp01((p - 0.08) / 0.84)) * PI * 2; m.up.rotation.x = a; m.up.position.set(0, 0.47 - cos(a) * 0.47, -sin(a) * 0.47); }),
      dance: act("ஆடுது", "Dance", 2, (m, P) => { m.walk(P * 2, 1.2); m.up.rotation.z = sin(P * 2) * 0.16; m.group.rotation.y = sin(P) * 0.45; }),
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
  sixseven: act("Six Seven!", "Six Seven", 1.7, (m, P) => { const s = sin(P * 2); m.swing(0.5 + 0.5 * s, 0.5 - 0.5 * s); m.head.rotation.z = s * 0.1; m.group.position.y = abs(s) * 0.02; }),
  idle: act("சும்மா நிக்குறான்", "Idle", 3, (m, P) => { m.swing(-0.35, -0.35); m.head.rotation.y = sin(P) * 0.16; m.head.position.y = 1 + sin(P * 2) * 0.004; }),
  wave: act("கை அசைக்குறான்", "Wave", 2, (m, P) => { m.swing(-0.35, 0); m.hands[1].rotation.set(-1.45, sin(P * 4) * 0.4, 0); m.head.rotation.z = -0.08; }),
  dance: act("ஆடுறான்", "Dance", 2, (m, P) => { const s = sin(P * 2); m.swing(0.6 + s * 0.4, 0.6 + s * 0.4); m.group.rotation.set(0, sin(P) * 0.5, s * 0.06); m.group.position.y = abs(sin(P * 4)) * 0.045; m.head.rotation.z = -s * 0.14; }),
};
const kidEntry = (id, ta, en, shirt, hair) => ({ id, group: "characters", ta, en, about: "'Six Seven' கை ஆட்டம் ஆடுற பையன்.", video: 50, make: makeKid(shirt, hair), actions: kidActions, view: [0.28, 0.06], thumb: { action: "sixseven", p: 0.12 } });

const characters = [
  {
    id: "sheru-bhai", group: "characters", ta: "Sheru Bhai", en: "Lion Boss", about: "வெள்ளை கோட்டு, கூலிங் கிளாஸ், தங்க செயின். ஏலத்துல ஒரே குரல்!", video: 50,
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
      idle: act("ஸ்டைலா நிக்குறார்", "Idle", 4, (m, P) => { m.arm(0); m.head.rotation.y = sin(P) * 0.16; breathe(m.group, P * 2, 0.004); }),
      bid: act("ஏலம் கேக்குறார்", "Raise hand", 3, (m, P, p) => { const u = win(p, 0.08, 0.9, 0.13, 0.16); m.arm(u); m.head.rotation.set(-0.05 * u, sin(P) * 0.1, 0); }),
      wave: act("கை அசைக்குறார்", "Wave", 2, (m, P) => { m.arm(0.92); m.R.sh.rotation.z = -0.42 + sin(P * 3) * 0.16; m.head.rotation.z = -0.06; }),
      dance: act("ஆடுறார்", "Dance", 2, (m, P) => { const s = sin(P * 2); m.arm(0.42 + s * 0.12); m.L.sh.rotation.x = -0.9 + s * 0.35; m.L.el.rotation.x = -0.7; m.group.rotation.set(0, sin(P) * 0.35, s * 0.045); m.group.position.y = abs(sin(P * 2)) * 0.03; m.head.rotation.z = -s * 0.1; }),
    },
    view: [0.3, 0.05], thumb: { action: "bid", p: 0.5 },
  },
  kidEntry("kid-yellow", "மஞ்சள் சட்டை பையன்", "Yellow Shirt Kid", 0xf5c542, 0x1d130d),
  kidEntry("kid-green", "பச்சை சட்டை பையன்", "Green Shirt Kid", 0x3fae6a, 0x120c0a),
  kidEntry("kid-red", "சிவப்பு சட்டை பையன்", "Red Shirt Kid", 0xe25555, 0x2a1a12),
];

// ───────────── fruits ─────────────
/** arms[0] is on −x: raising it is −z. up(m, l, r): 0 = down, 2 = straight up. */
const up = (m, l, r) => { m.arms[0].rotation.z = -l; m.arms[1].rotation.z = r; };
const fruitActions = {
  idle: act("சும்மா நிக்குது", "Idle", 3, (m, P) => { m.body.scale.y = 1 + sin(P) * 0.012; up(m, 0.12 + sin(P) * 0.05, 0.12 + sin(P) * 0.05); }),
  walk: act("நடக்குது", "Walk", 1.8, (m, P) => { const s = sin(P * 2); m.legs[0].rotation.x = s * 0.55; m.legs[1].rotation.x = -s * 0.55; m.arms[0].rotation.x = -s * 0.5; m.arms[1].rotation.x = s * 0.5; m.body.rotation.z = s * 0.06; m.group.position.y = abs(cos(P * 2)) * 0.025; }),
  wave: act("கை அசைக்குது", "Wave", 2, (m, P) => { up(m, 0.1, 2.05 + sin(P * 4) * 0.3); m.body.rotation.z = -0.05; }),
  dance: act("தளுக்கு புளுக்கு ஆட்டம்", "Dance", 2, (m, P) => { const s = sin(P * 2); m.group.rotation.y = s * 0.3; m.body.rotation.z = s * 0.15; up(m, 1.6 + sin(P * 4) * 0.35, 1.6 - sin(P * 4) * 0.35); m.group.position.y = abs(s) * 0.03; }),
};
const fight = act("கோவமா கத்துது", "Angry", 1.4, (m, P) => { m.group.position.y = abs(sin(P * 2)) * 0.05; up(m, 0.5, 1.75 + sin(P * 3) * 0.35); m.body.rotation.z = sin(P * 2) * 0.05; });
const fruitEntry = (kind, ta, en, about, opts = {}, extra = {}) => ({ id: kind, group: "fruits", ta, en, about, video: 50, make: () => fruit(kind, opts), actions: { ...fruitActions, ...extra }, view: [0.25, 0.06], thumb: { action: "dance", p: 0.1 } });
const angry = { mouth: "shout", brow: 1 };
const fruits = [
  fruitEntry("tomato", "தளுக்கு தக்காளி", "Tomato Star", "பழங்களோட சீரியல்ல கதாநாயகி. கம்மல், செயின் எல்லாம் உண்டு."),
  fruitEntry("banana", "வாழைப்பழ ஹீரோ", "Banana Hero", "தக்காளியை காதலிக்கிற மீசைக்கார ஹீரோ."),
  { ...fruitEntry("strawberry", "ஸ்ட்ராபெர்ரி", "Angry Strawberry", "துரோகத்தை கண்டுபிடிச்சு கத்துற ஸ்ட்ராபெர்ரி.", angry, { fight }), thumb: { action: "fight", p: 0.1 } },
  { ...fruitEntry("mango", "மாம்பழம்", "Angry Mango", "குடும்ப சண்டைக்கு நடுவுல வர்ற மாம்பழம்.", angry, { fight }), thumb: { action: "fight", p: 0.12 } },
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
  float: act("மிதக்குது", "Float", 4, (m, P) => m.digit.forEach((d, i) => { d.position.y += 0.05 + sin(P + i * 1.3) * 0.05; d.rotation.y = sin(P + i) * 0.16; })),
  bounce: act("குதிக்குது", "Bounce", 1.7, (m, P) => m.digit.forEach((d, i) => { const s = sin(P * 2) * (i % 2 ? -1 : 1); d.position.y += 0.13 + s * 0.13; d.rotation.y = s * 0.15; })),
};

/** One pluck of a stone column, t seconds after the tap: slow enough to see. */
const pluck = (t) => (t < 0 ? 0 : exp(-t * 1.9) * sin(t * PI * 2 * 5));

const props = [
  {
    id: "campfire", group: "props", light: 1.3, ta: "நெருப்பு", en: "Fire", about: "கூல் நாய்க்கு பின்னால எரிஞ்ச அதே தீ, விறகோட.", video: 50, make: campfire,
    actions: {
      burn: act("எரியுது", "Burn", 2, (m, P) => licks(m, P, 0.1)),
      big: act("பெருசா எரியுது", "Big fire", 2, (m, P) => { licks(m, P, 0.17); m.fire.scale.set(1.12, 1.4 + sin(P) * 0.08, 1.12); }),
    },
    view: [0.2, 0.12], thumb: { action: "burn", p: 0.2 },
    note: "GLB-ல ஒவ்வொரு தீ நாக்கும் ஒரு அசையாத படம்; அது நீண்டு சுருங்கும். இங்க பாக்குற ஓடுற தீ web-ல மட்டும் தான்.",
  },
  {
    id: "balloon-2026", group: "props", light: 1.2, ta: "2026 தங்க பலூன்", en: "2026 Gold Balloons", about: "வீடியோ ஆரம்பத்துல பின்னால மிதந்த தங்க பலூன்.", video: 50,
    make: () => balloons([["2", -1.23], ["0", -0.41], ["2", 0.41], ["6", 1.23]]), actions: balloonActions, view: [0.3, 0.05], thumb: { action: "float", p: 0 },
  },
  {
    id: "balloon-67", group: "props", light: 1.2, ta: "6 7 பலூன்", en: "Six Seven Balloons", about: "Six Seven பசங்களுக்கு மேல ஆடின பலூன்.", video: 50,
    make: () => balloons([["6", -0.42, foil(0xff3b4e)], ["7", 0.42, foil(0x2f7bff)]]), actions: balloonActions, view: [0.3, 0.05], thumb: { action: "float", p: 0 },
  },
  {
    id: "train-wheel", group: "props", light: 1.9, ta: "ரயில் சக்கரம்", en: "Train Wheel on Rail", about: "ரெண்டு தண்டவாளத்துக்கு நடுவுல இருக்குற குட்டி gap-ஐ தாண்டுற சக்கரம்.", video: 24,
    make: async () => (await import("./props/train-wheel.js")).trainWheel(),
    actions: {
      roll: act("உருளுது", "Roll", 5, (m, P) => { const x = -cos(P) * 0.75; m.wheel.position.set(x, m.rest - 0.007 * exp(-((x / 0.05) ** 2)), 0); m.wheel.rotation.z = -x / m.R; }),
      spin: act("அங்கேயே சுத்துது", "Spin", 2.4, (m, P) => { m.wheel.rotation.z = -P; }),
    },
    view: [0.55, 0.16], thumb: { action: "roll", p: 0.25 },
  },
  {
    id: "musical-pillar", group: "props", light: 1.9, ta: "பாடும் கல் தூண்", en: "Singing Stone Pillar", about: "ஒரே கல்லுல செதுக்கின 48 மெல்லிசு தூண். தட்டினா சத்தம் வரும்.", video: 33,
    make: async () => (await import("./props/musical-pillar.js")).musicalPillar(),
    actions: {
      tap: act("ஒரு தூணை தட்டுனா", "Tap one", 3, (m, P, p) => { m.outer[0].morphTargetInfluences[0] = pluck(p * 3 - 0.1); }),
      tune: act("வரிசையா தட்டுனா", "Play a tune", 4, (m, P, p) => { [21, 22, 23, 0, 1, 2, 3].forEach((c, i) => { m.outer[c].morphTargetInfluences[0] = pluck(p * 4 - 0.1 - i * 0.32); }); }),
    },
    view: [0.4, 0.08], thumb: { action: "tap", p: 0 },
    note: "தூண் அதிர்றது கண்ணுக்கு தெரியணும்னு மெதுவாவும் பெருசாவும் காட்டிருக்கோம்.",
  },
  {
    id: "wootz-sword", group: "props", light: 1.5, ta: "உருக்கு வாள்", en: "Wootz Steel Sword", about: "கொடுமணல் உருக்குல வர்ற அலை அலையான கோடு, வாள் முழுக்க.", video: 35,
    make: async () => (await import("./props/wootz-sword.js")).wootzSword(),
    actions: {
      show: act("தூக்கி காட்டுது", "Lift and turn", 5, (m, P, p) => { const u = win(p, 0.04, 0.96, 0.18, 0.18); m.sword.position.y += u * 0.16; m.sword.rotation.x = ease(clamp01((p - 0.2) / 0.6)) * PI * 2; }),
      swing: act("வீசுது", "Swing", 2.4, (m, P, p) => { const u = win(p, 0.05, 0.95, 0.2, 0.2); m.sword.position.y += u * 0.2; m.sword.rotation.z = u * (0.45 + sin(P * 2) * 0.5); }),
    },
    view: [0.25, 0.2], thumb: { action: "show", p: 0 },
  },
  {
    id: "kattumaram", group: "props", light: 1.5, ta: "கட்டுமரம்", en: "Kattumaram Raft", about: "அஞ்சு மரத்தை கயிறால கட்டினா போதும். ஓட்டை இல்ல, அதனால மூழ்காது.", video: 38,
    make: async () => (await import("./props/kattumaram.js")).kattumaram(),
    actions: {
      float: act("மிதக்குது", "Float", 4, (m, P) => { m.boat.position.y += sin(P) * 0.05; m.boat.rotation.set(sin(P + 1) * 0.035, 0, sin(P) * 0.03); }),
      wave: act("அலை மேல ஏறுது", "Ride a wave", 4, (m, P) => { m.boat.position.y += 0.35 - cos(P) * 0.35; m.boat.rotation.z = sin(P) * 0.24; m.boat.rotation.x = sin(P * 2) * 0.05; m.sail.rotation.y = sin(P) * 0.1; }),
    },
    view: [0.55, 0.2], thumb: { action: "float", p: 0 },
  },
  {
    id: "kumizhi-sluice", group: "props", light: 1.9, ta: "குமிழி தூம்பு", en: "Kumizhi Tank Sluice", about: "ஏரிக்கு அடியில இருக்குற கல் பெட்டி. கல் மூடியை தூக்கினா தண்ணியும் சேறும் வெளிய போகும்.", video: 39,
    make: async () => (await import("./props/kumizhi-sluice.js")).kumizhiSluice(),
    actions: {
      open: act("மூடி திறக்குது", "Open the plug", 4, (m, P, p) => { m.plug.position.y = m.down + m.lift * win(p, 0.08, 0.92, 0.25, 0.25); }),
    },
    view: [0.5, 0.28], thumb: { action: "open", p: 0.5 },
  },
  {
    id: "toda-hut", group: "props", light: 1.9, ta: "தோடர் குடிசை", en: "Toda Hut", about: "நீலகிரி தோடர் மக்களோட வளைஞ்ச புல் குடிசை. கதவு 3 அடி கூட இல்ல!", video: 42,
    make: async () => (await import("./props/toda-hut.js")).todaHut(),
    actions: {
      door: act("கதவு திறக்குது", "Open the door", 4, (m, P, p) => { m.plank.position.x = 0.72 * win(p, 0.08, 0.92, 0.22, 0.22); }),
      roof: act("கூரை பிரிஞ்சு சேருது", "Take the roof apart", 6, (m, P, p) => { for (const s of [-1, 1]) m.rows[s].forEach((r, j) => { const u = win(p, 0.04 + (6 - j) * 0.03, 0.96 - j * 0.03 * 0.6, 0.16, 0.16); r.position.set(s * u * (1.5 - j * 0.16), u * (0.25 + j * 0.3), 0); }); }),
    },
    view: [0.6, 0.2], thumb: { action: "door", p: 0 },
  },
  {
    id: "palm-leaf", group: "props", light: 1.5, ta: "ஓலைச்சுவடி", en: "Palm Leaf Book", about: "எழுத்தாணியால கீறி, கரியை தடவி எழுதின திருக்குறள் ஓலை.", video: 45, glbTexture: 2048,
    make: async () => (await import("./props/palm-leaf.js")).palmLeaf(),
    actions: {
      write: act("எழுதுது", "Write", 6, (m, P, p) => {
        // Line 1, over to line 2, line 2, back to the start.
        const [line, u0, u1, a, b, lift] = p < 0.43 ? [0, 0.04, 0.96, 0, 0.43, 0] : p < 0.5 ? [0, 0.96, 0.04, 0.43, 0.5, 1] : p < 0.93 ? [1, 0.04, 0.96, 0.5, 0.93, 0] : [1, 0.96, 0.04, 0.93, 1, 1];
        const q = (p - a) / (b - a), up = 0.014 * lift * sin(q * PI), at = m.stylus.position;
        m.nib(line, lerp(u0, u1, lift ? ease(q) : q), up + 0.001 * abs(sin(P * 24)) * (1 - lift));
        if (lift) { const z = at.z; m.nib(1 - line, 0.04); const z1 = at.z; m.nib(line, lerp(u0, u1, ease(q)), up); at.z = lerp(z, z1, ease(q)); }
        flicker(m, P);
      }),
      lamp: act("விளக்கு எரியுது", "Lamp only", 2, (m, P) => flicker(m, P)),
    },
    view: [0.12, 0.62], thumb: { action: "write", p: 0.28 },
  },
  {
    id: "bronze-lady", group: "props", light: 1.9, ta: "பாவை விளக்கு சிலை", en: "Bronze Lamp Lady", about: "சுவாமிமலை முறைப்படி, மண் அச்சுக்குள்ள பிறந்த வெண்கல சிலை.", video: 46,
    make: async () => { const m = (await import("./props/bronze-lady.js")).bronzeLady(); m.halves.forEach((h, i) => { h.position.x = (i ? 1 : -1) * 0.25; }); return m; },
    actions: {
      open: act("அச்சு திறக்குது", "Open the mould", 5, (m, P, p) => { const u = win(p, 0.1, 0.95, 0.25, 0.15); m.halves.forEach((h, i) => { h.position.x = (i ? 1 : -1) * 0.25 * u; }); }),
      turn: act("சுத்தி காட்டுது", "Turn", 6, (m, P) => { m.lady.rotation.y = P; m.flame.position.set(sin(P) * 0.085, 0.525, cos(P) * 0.085); m.flame.scale.y = 1 + sin(P * 9) * 0.12; }),
    },
    view: [0.15, 0.12], thumb: { action: "turn", p: 0 },
  },
  {
    id: "pyramid-sled", group: "props", light: 1.5, ta: "பிரமிடு கல் வண்டி", en: "Pyramid Stone Sled", about: "பெரிய கல்லை மணல்ல இழுக்க, முன்னாடி தண்ணி ஊத்தின மர வண்டி.", video: 31,
    make: async () => (await import("./props/pyramid-sled.js")).pyramidSled(),
    actions: {
      pour: act("தண்ணி ஊத்துது", "Tip the jar", 4, (m, P, p) => { m.jar.rotation.z = -1.85 * win(p, 0.08, 0.92, 0.25, 0.25); }),
      pull: act("இழுக்குது", "Pull", 3, (m, P) => { m.sled.position.x = -cos(P) * 0.35; m.sled.rotation.z = sin(P * 6) * 0.004; }),
    },
    view: [0.6, 0.2], thumb: { action: "pour", p: 0 },
  },
];
function flicker(m, P) {
  const f = 1 + 0.09 * sin(P * 5) + 0.05 * sin(P * 9 + 1);
  m.flame.scale.set(1 / f, f, 1 / f);
  m.core.scale.set(0.5 / f, 0.5 * f, 0.5 / f);
}

export const MODELS = [...animals, ...characters, ...fruits, ...props];
