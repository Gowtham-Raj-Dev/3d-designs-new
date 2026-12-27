/**
 * New Year 2027, crackers and numbers. Same entries as in models.js.
 * Sparks are small glowing beads that really move (no shader), so the GLB shows the same fireworks as the page.
 * The first moment of an action (p = 0) is a full one, because the camera is placed by it: `from` shifts the loop.
 */
import { THREE, clamp01, ease, hash, lerp } from "/core.js";
import { ball, gold, kid, tube } from "/kit/critters.js";

const { sin, cos, abs, exp, PI, max, min, floor, sqrt } = Math;
const act = (en, dur, pose, from = 0) => ({ en, dur, pose: (m, P, p) => { const q = (p + from) % 1; pose(m, q * PI * 2, q); } });
/** 0 → 1 while p goes from a to b. */
const part = (p, a, b) => clamp01((p - a) / (b - a));

// ───────────── materials ─────────────
const MATS = new Map(), keep = (k, make) => (MATS.has(k) || MATS.set(k, make()), MATS.get(k));
const foil = (c) => keep(`f${c}`, () => new THREE.MeshPhysicalMaterial({ color: c, metalness: 0.82, roughness: 0.2, clearcoat: 1 }));
const shiny = (c) => keep(`s${c}`, () => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.08 }));
const plain = (c, r = 0.75) => keep(`p${c}${r}`, () => new THREE.MeshStandardMaterial({ color: c, roughness: r }));
const glow = (c) => keep(`g${c}`, () => new THREE.MeshStandardMaterial({ color: 0x000000, emissive: c, emissiveIntensity: 1.25, roughness: 1 }));
const GOLD = 0xffc14a, RED = 0xff3040, BLUE = 0x2f7bff, GREEN = 0x1fc46a, PINK = 0xff5fa8, PURPLE = 0x9a4dff, ORANGE = 0xff8a1f, AQUA = 0x18c7d8, YELLOW = 0xffd23c, SILVER = 0xdfe6f2;

const mesh = (geo, mat, parent, p = [0, 0, 0]) => {
  const o = new THREE.Mesh(geo, mat);
  o.position.set(...p);
  o.castShadow = o.receiveShadow = true;
  parent?.add(o);
  return o;
};
const cyl = (r1, r2, h, mat, parent, p, seg = 40) => mesh(new THREE.CylinderGeometry(r1, r2, h, seg), mat, parent, p);

// ───────────── digits and letters: strokes in a box about 0.6 wide and 1 high ─────────────
const O = true; // a closed stroke
const SIX = [[0.2, 0.93], [-0.05, 0.82], [-0.24, 0.52], [-0.26, 0.24], [-0.06, 0.05], [0.2, 0.1], [0.27, 0.32], [0.1, 0.5], [-0.12, 0.45], [-0.24, 0.3]];
const GLYPH = {
  0: [[O, [0, 0.95], [0.26, 0.8], [0.3, 0.5], [0.26, 0.2], [0, 0.05], [-0.26, 0.2], [-0.3, 0.5], [-0.26, 0.8]]],
  1: [[[-0.2, 0.74], [-0.06, 0.84], [0.05, 0.95]], [[0.05, 0.95], [0.05, 0.05]], [[-0.16, 0.05], [0.26, 0.05]]],
  2: [[[-0.27, 0.74], [-0.14, 0.93], [0.12, 0.93], [0.27, 0.72], [0.14, 0.46], [-0.1, 0.24], [-0.27, 0.06]], [[-0.27, 0.05], [0.28, 0.05]]],
  3: [[[-0.24, 0.84], [-0.02, 0.96], [0.23, 0.82], [0.2, 0.6], [-0.04, 0.52]], [[-0.04, 0.52], [0.22, 0.45], [0.28, 0.24], [0.05, 0.04], [-0.26, 0.14]]],
  4: [[[0.13, 0.95], [-0.28, 0.33]], [[-0.28, 0.32], [0.31, 0.32]], [[0.13, 0.95], [0.13, 0.04]]],
  5: [[[0.25, 0.95], [-0.2, 0.95]], [[-0.2, 0.95], [-0.24, 0.55]], [[-0.24, 0.55], [0.02, 0.64], [0.25, 0.5], [0.26, 0.22], [0.02, 0.04], [-0.26, 0.13]]],
  6: [SIX],
  7: [[[-0.27, 0.95], [0.28, 0.95]], [[0.28, 0.95], [0.09, 0.52], [-0.04, 0.05]]],
  8: [[O, [0, 0.96], [-0.2, 0.87], [-0.2, 0.65], [0, 0.54], [0.2, 0.65], [0.2, 0.87]], [O, [0, 0.54], [-0.27, 0.4], [-0.27, 0.16], [0, 0.04], [0.27, 0.16], [0.27, 0.4]]],
  9: [SIX.map(([x, y]) => [-x, 0.99 - y])],
  A: [[[-0.28, 0.05], [0, 0.95]], [[0, 0.95], [0.28, 0.05]], [[-0.18, 0.34], [0.18, 0.34]]],
  E: [[[-0.2, 0.95], [-0.2, 0.05]], [[-0.2, 0.95], [0.24, 0.95]], [[-0.2, 0.52], [0.16, 0.52]], [[-0.2, 0.05], [0.24, 0.05]]],
  H: [[[-0.24, 0.95], [-0.24, 0.05]], [[0.24, 0.95], [0.24, 0.05]], [[-0.24, 0.5], [0.24, 0.5]]],
  N: [[[-0.24, 0.05], [-0.24, 0.95]], [[-0.24, 0.95], [0.24, 0.05]], [[0.24, 0.05], [0.24, 0.95]]],
  P: [[[-0.2, 0.95], [-0.2, 0.05]], [[-0.2, 0.95], [0.12, 0.94], [0.26, 0.74], [0.12, 0.52], [-0.2, 0.5]]],
  R: [[[-0.2, 0.95], [-0.2, 0.05]], [[-0.2, 0.95], [0.12, 0.94], [0.26, 0.74], [0.12, 0.52], [-0.2, 0.5]], [[0.02, 0.5], [0.26, 0.05]]],
  W: [[[-0.32, 0.95], [-0.17, 0.05]], [[-0.17, 0.05], [0, 0.7]], [[0, 0.7], [0.17, 0.05]], [[0.17, 0.05], [0.32, 0.95]]],
  Y: [[[-0.26, 0.95], [0, 0.48]], [[0.26, 0.95], [0, 0.48]], [[0, 0.48], [0, 0.05]]],
};
const strokes = (c) => GLYPH[c].map((s) => ({ closed: s[0] === O, pts: s[0] === O ? s.slice(1) : s }));
function glyph(c, mat, r = 0.115) {
  const g = new THREE.Group();
  for (const { closed, pts } of strokes(c)) tube(pts.map(([x, y]) => [x, y, 0]), r, mat, g, closed);
  return g;
}
/** A row of characters round x = 0. mats: one for each, or a shorter list that repeats. */
function row(text, mats, { r = 0.115, gap = 0.86, size = 1, y = 0, z = 0, parent } = {}) {
  const chars = [...text], list = [];
  chars.forEach((c, i) => {
    if (c === " ") return;
    const o = glyph(c, mats[list.length % mats.length], r);
    o.position.set((i - (chars.length - 1) / 2) * gap * size, y, z);
    o.scale.setScalar(size);
    parent.add(o);
    list.push(o);
  });
  return list;
}

// ───────────── balloons, stars ─────────────
function balloon(mat, r = 0.2, string = 0) {
  const g = new THREE.Group();
  ball(r, mat, [0, r * 1.12, 0], [1, 1.14, 1], g);
  mesh(new THREE.ConeGeometry(r * 0.16, r * 0.2, 14), mat, g, [0, -r * 0.08, 0]);
  if (string) tube([[0, -r * 0.1, 0], [0.02, -string * 0.5, 0.01], [0, -string, 0]], 0.005, plain(0xd9d4c8), g);
  return g;
}
const STARS = new Map();
function star(mat, R = 0.2, parent, p) {
  if (!STARS.has(R)) {
    const s = new THREE.Shape();
    for (let i = 0; i < 10; i++) { const a = PI / 2 + (i * PI) / 5, q = i % 2 ? R * 0.52 : R; s[i ? "lineTo" : "moveTo"](cos(a) * q, sin(a) * q); }
    s.closePath();
    STARS.set(R, new THREE.ExtrudeGeometry(s, { depth: R * 0.1, bevelEnabled: true, bevelThickness: R * 0.24, bevelSize: R * 0.2, bevelSegments: 5 }).center());
  }
  return mesh(STARS.get(R), mat, parent, p);
}

// ───────────── sparks ─────────────
const BEAD = new THREE.SphereGeometry(1, 8, 6), UP = new THREE.Vector3(0, 1, 0), NONE = 0.0005;
/** n evenly spread directions. flat: only round the z axis. */
const spread = (n, seed = 0) => Array.from({ length: n }, (_, i) => { const y = 1 - (2 * i + 1) / n, a = i * 2.39996 + seed, q = sqrt(1 - y * y); return new THREE.Vector3(cos(a) * q, y, sin(a) * q); });
function beads(n, mats, parent) {
  return Array.from({ length: n }, (_, i) => { const o = new THREE.Mesh(BEAD, mats[i % mats.length]); parent.add(o); return o; });
}
/** One firework flower: beads fly out from c to radius R and sink a little. */
function flower(parent, { n = 60, c = [0, 0, 0], R = 1, size = 0.03, mats, seed = 0 }) {
  const b = { list: beads(n, mats, parent), dirs: spread(n, seed), c, R, size };
  b.list.forEach((o, i) => o.quaternion.setFromUnitVectors(UP, b.dirs[i]));
  open(b, 0.45);
  return b;
}
function open(b, u) {
  b.list.forEach((o, i) => {
    if (u <= 0 || u >= 1) { o.scale.setScalar(NONE); return; }
    const d = b.dirs[i], q = b.R * (1 - (1 - u) ** 3) * (0.72 + 0.28 * ((i * 7) % 3) / 2), s = b.size * min(1, u * 14) * sqrt(1 - u) * (0.8 + 0.2 * sin(u * 46 + i * 2));
    o.position.set(b.c[0] + d.x * q, b.c[1] + d.y * q - b.R * 0.4 * u * u, b.c[2] + d.z * q);
    o.scale.set(s, s * lerp(5.5, 1.5, u), s);
  });
}
/** Sparks that shoot up from a mouth and fall back: p 0 → 1 is one loop, power opens and closes the fountain. */
function fountain(list, p, { y = 0, h = 1.6, w = 0.85, size = 0.024, turns = 3, power = 1 }) {
  list.forEach((o, i) => {
    const u = ((p * turns + hash(i, 1)) % 1) ** 1.5, a = i * 2.4, q = w * (0.35 + 0.65 * hash(i, 2)) * u, top = h * power * (0.65 + 0.35 * hash(i, 3));
    o.position.set(cos(a) * q, y + max(0, top * 4 * u * (1 - u * 0.86) * 0.62), sin(a) * q);
    const s = max(NONE, size * power * min(1, (1 - u) * 3) * (0.75 + 0.5 * hash(i, 4))); o.scale.set(s, s * lerp(3.4, 1.2, min(1, u * 1.6)), s);
  });
}
const HOT = [glow(0xffd76a), glow(0xffb02e), glow(0xfff3c4)];

// ───────────── 2027 ─────────────
const year = (mats, more) => () => {
  const g = new THREE.Group(), digit = row("2027", mats, { y: 0.14, parent: g });
  return { group: g, digit, ...more?.(g) };
};
const bob = (list, P, a = 0.05) => list.forEach((d, i) => { d.position.y += a + sin(P + i * 1.3) * a; d.rotation.y = sin(P + i) * 0.16; });
const yearActions = {
  float: act("Float", 4, (m, P) => { bob(m.digit, P); m.extra?.forEach((s, i) => { s.position.y += sin(P + i * 2) * 0.05; s.rotation.y = sin(P + i) * 0.5; }); }),
  bounce: act("Bounce", 1.7, (m, P) => { m.digit.forEach((d, i) => { const s = sin(P * 2) * (i % 2 ? -1 : 1); d.position.y += 0.13 + s * 0.13; d.rotation.y = s * 0.15; }); m.extra?.forEach((s, i) => { s.rotation.z = sin(P * 2 + i) * 0.3; }); }),
  blowup: act("Blow up", 4, (m, P, p) => {
    const one = (o, i, n) => { const a = part(p, 0.05 + i * 0.1, 0.2 + i * 0.1), pop = a < 1 ? ease(a) : 1 + exp(-(p - 0.2 - i * 0.1) * 30) * 0.12 * sin((p - 0.2 - i * 0.1) * 130), end = 1 - ease(part(p, 0.94, 1)); o.scale.multiplyScalar(max(0.01, pop * end)); };
    m.digit.forEach((d, i) => one(d, i));
    m.extra?.forEach((d, i) => one(d, 3 + (i % 3)));
  }, 0.7),
};
const NYV = [0.26, 0.06];

/** Lit digits: the bulbs of three groups come out of the letter and go back in, one group after the other. */
function marquee() {
  const g = new THREE.Group(), body = plain(0xc3122c, 0.45), lit = [0, 1, 2].map(() => new THREE.Group()), off = plain(0x6b3a16, 0.4), on = glow(0xffe08a);
  let n = 0;
  const digit = row("2027", [body], { r: 0.15, gap: 0.98, y: 0.36, parent: g });
  [..."2027"].forEach((c, i) => {
    for (const { closed, pts } of strokes(c)) {
      const line = new THREE.CatmullRomCurve3(pts.map(([x, y]) => new THREE.Vector3(x, y, 0)), closed), many = max(2, Math.round(line.getLength() / 0.115));
      for (let k = 0; k < (closed ? many : many + 1); k++) {
        const v = line.getPointAt(k / many), at = [digit[i].position.x + v.x, 0.36 + v.y, 0.15];
        ball(0.026, off, at, [1, 1, 0.7], g);
        ball(0.036, on, at, [1, 1, 0.9], lit[n++ % 3]);
      }
    }
  });
  g.add(...lit);
  const base = mesh(new THREE.BoxGeometry(4.2, 0.12, 0.6), plain(0x2a1a14, 0.6), g, [0, 0.06, 0]);
  base.receiveShadow = true;
  for (const x of digit.map((d) => d.position.x)) cyl(0.035, 0.035, 0.24, gold(), g, [x, 0.22, 0]);
  return { group: g, lit };
}

/** A garland of balloons over the year. */
function arch() {
  const g = new THREE.Group(), C = [GOLD, 0xf4efe6, PINK, GOLD, PURPLE, 0xf4efe6, AQUA], b = [];
  for (let i = 0; i < 54; i++) {
    const a = PI * (0.0 + (i / 53)), rr = 1.72 + (hash(i, 1) - 0.5) * 0.24, o = balloon(shiny(C[i % C.length]), 0.13 + hash(i, 2) * 0.11);
    o.position.set(cos(a) * rr * 1.08, 0.12 + sin(a) * rr * 1.08, (hash(i, 3) - 0.5) * 0.3);
    o.rotation.set((hash(i, 4) - 0.5) * 1.5, 0, a - PI / 2 + (hash(i, 5) - 0.5) * 1.6);
    g.add(o); b.push(o);
  }
  const digit = row("2027", [gold()], { size: 0.62, y: 0.5, r: 0.12, parent: g });
  cyl(1.25, 1.32, 0.16, shiny(0xf4efe6), g, [0, 0.08, 0.02], 60);
  cyl(1.05, 1.1, 0.14, gold(), g, [0, 0.23, 0.02], 60);
  return { group: g, balloon: b, digit };
}

/** The year hangs from a bunch of balloons. */
function lift() {
  const g = new THREE.Group(), all = new THREE.Group(), C = [RED, YELLOW, BLUE, GREEN, PINK, ORANGE, PURPLE, AQUA], b = [];
  const digit = row("2027", [gold()], { size: 0.8, y: 0.1, parent: all });
  for (let i = 0; i < 16; i++) {
    const k = i % 4, x = (k - 1.5) * 0.52 + (hash(i, 1) - 0.5) * 0.25, y = 2.0 + floor(i / 4) * 0.27 + hash(i, 2) * 0.12, z = (hash(i, 3) - 0.5) * 0.7, o = balloon(shiny(C[(i * 3) % 8]), 0.23 + hash(i, 4) * 0.05);
    o.position.set(x, y, z);
    o.rotation.z = -x * 0.2;
    all.add(o); b.push(o);
    tube([[x, y - 0.03, z], [lerp(x, digit[k].position.x, 0.6), 1.35, z * 0.4], [digit[k].position.x, 0.92, 0]], 0.0055, plain(0xe9e4d8), all);
  }
  g.add(all);
  return { group: g, all, balloon: b, digit };
}

function sign() {
  const g = new THREE.Group(), party = [RED, YELLOW, AQUA, PINK, GREEN, ORANGE, PURPLE].map(shiny);
  const top = row("HAPPY", party, { size: 0.62, gap: 0.84, r: 0.12, y: 2.0, parent: g }), mid = row("NEW YEAR", party.slice().reverse(), { size: 0.5, gap: 0.8, r: 0.12, y: 1.32, parent: g });
  const digit = row("2027", [gold()], { gap: 0.9, r: 0.13, y: 0.13, parent: g });
  const extra = [[-1.75, 2.25, 0.26, GOLD], [1.75, 2.25, 0.26, GOLD], [-2.0, 1.0, 0.16, PINK], [2.0, 1.0, 0.16, AQUA]].map(([x, y, r, c]) => star(foil(c), r, g, [x, y, 0]));
  return { group: g, letter: [...top, ...mid], digit, extra };
}

function cake() {
  const g = new THREE.Group(), cream = shiny(0xfff4e6), pink = shiny(0xff8fb8), choco = shiny(0x5a2c18), flame = [];
  cyl(1.0, 1.0, 0.05, shiny(0xe8edf5), g, [0, 0.025, 0], 64);
  [[0.82, 0.42, 0.26, pink], [0.6, 0.38, 0.66, cream], [0.4, 0.3, 1.0, pink]].forEach(([r, h, y, mat], t) => {
    cyl(r, r, h, mat, g, [0, y, 0], 64);
    const ice = t === 1 ? choco : cream, n = [22, 18, 14][t];
    cyl(r + 0.02, r + 0.02, 0.07, ice, g, [0, y + h / 2 - 0.01, 0], 64);
    for (let i = 0; i < n; i++) { const a = (i / n) * PI * 2, d = 0.05 + hash(i, t) * 0.13; tube([[cos(a) * (r + 0.012), y + h / 2, sin(a) * (r + 0.012)], [cos(a) * (r + 0.02), y + h / 2 - d, sin(a) * (r + 0.02)]], 0.028, ice, g); }
    for (let i = 0; i < n; i++) { const a = (i / n) * PI * 2; ball(0.045, t === 1 ? gold() : shiny([RED, YELLOW, AQUA][i % 3]), [cos(a) * (r + 0.02), y - h / 2 + 0.05, sin(a) * (r + 0.02)], [1, 1, 1], g); }
  });
  row("2027", [gold()], { size: 0.34, gap: 0.76, r: 0.12, y: 1.22, parent: g });
  [-0.39, -0.13, 0.13, 0.39].forEach((x) => {
    tube([[x, 1.55, 0], [x, 1.61, 0]], 0.006, plain(0x2b1a12), g);
    const f = new THREE.Group();
    f.position.set(x, 1.6, 0);
    ball(0.032, glow(0xffa21f), [0, 0.055, 0], [1, 1.9, 1], f);
    ball(0.016, glow(0xfff2b0), [0, 0.04, 0.02], [1, 1.9, 1], f);
    g.add(f); flame.push(f);
  });
  return { group: g, flame };
}

/** The lid flies up and the year comes out. */
function gift() {
  const g = new THREE.Group(), lid = new THREE.Group(), red = shiny(0xd3172f), rise = new THREE.Group();
  mesh(new THREE.BoxGeometry(1.5, 0.95, 1.1), red, g, [0, 0.475, 0]);
  for (const [w, d] of [[0.2, 1.13], [1.53, 0.2]]) mesh(new THREE.BoxGeometry(w, 0.96, d), gold(), g, [0, 0.482, 0]);
  mesh(new THREE.BoxGeometry(1.62, 0.2, 1.22), red, lid, [0, 0.1, 0]);
  for (const [w, d] of [[0.22, 1.25], [1.65, 0.22]]) mesh(new THREE.BoxGeometry(w, 0.21, d), gold(), lid, [0, 0.102, 0]);
  for (const s of [-1, 1]) tube([[0, 0.2, 0], [s * 0.2, 0.44, 0.03], [s * 0.38, 0.36, 0], [s * 0.2, 0.23, 0], [0, 0.21, 0]], 0.042, gold(), lid);
  ball(0.075, gold(), [0, 0.24, 0], [1, 1, 1], lid);
  lid.position.set(0, 1.9, -0.35); lid.rotation.x = -0.5; // open, as it rests
  const digit = row("2027", [YELLOW, AQUA, PINK, GREEN].map(foil), { size: 0.4, gap: 0.84, r: 0.13, parent: rise });
  rise.position.y = 1.05;
  const bits = beads(34, [RED, YELLOW, AQUA, PINK, GREEN].map(shiny), g);
  bits.forEach((o, i) => { const a = i * 2.4, q = 0.35 + hash(i, 1) * 0.65; o.position.set(cos(a) * q, 1.25 + hash(i, 2) * 0.9, sin(a) * q * 0.7); o.scale.set(0.035, 0.008, 0.025); o.rotation.set(i, i * 2, 0); });
  g.add(lid, rise);
  return { group: g, lid, rise, digit, bits };
}

function clock() {
  const g = new THREE.Group(), face = shiny(0xfbf6ea), dark = plain(0x1b2140, 0.4), hour = new THREE.Group(), minute = new THREE.Group(), Y = 1.12;
  const disc = cyl(0.86, 0.86, 0.12, face, g, [0, Y, 0], 72); disc.rotation.x = PI / 2;
  mesh(new THREE.TorusGeometry(0.9, 0.09, 20, 80), gold(), g, [0, Y, 0]);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * PI * 2, big = i % 3 === 0, o = mesh(new THREE.BoxGeometry(big ? 0.06 : 0.03, big ? 0.16 : 0.09, 0.02), dark, g, [sin(a) * 0.7, Y + cos(a) * 0.7, 0.07]); o.rotation.z = -a; }
  tube([[0, -0.06, 0], [0, 0.4, 0]], 0.032, dark, hour);
  tube([[0, -0.08, 0], [0, 0.6, 0]], 0.022, plain(RED, 0.4), minute);
  hour.position.set(0, Y, 0.095); minute.position.set(0, Y, 0.135);
  ball(0.055, gold(), [0, Y, 0.15], [1, 1, 0.6], g);
  for (const s of [-1, 1]) { const b = mesh(new THREE.SphereGeometry(0.25, 28, 14, 0, PI * 2, 0, PI / 2), gold(), g, [s * 0.52, Y + 0.84, 0]); b.rotation.z = -s * 0.52; tube([[s * 0.45, Y - 0.78, 0], [s * 0.62, 0.05, 0.05]], 0.05, gold(), g); }
  g.add(hour, minute);
  const digit = row("2027", [gold()], { size: 0.3, gap: 0.8, r: 0.13, y: Y - 0.52, z: 0.09, parent: g });
  const b = flower(g, { n: 50, c: [0, Y, -0.1], R: 1.75, size: 0.03, mats: [glow(GOLD), glow(PINK), glow(AQUA)] });
  return { group: g, hour, minute, digit, spark: b.list, b };
}

// ───────────── party things ─────────────
function bunch() {
  const g = new THREE.Group(), C = [RED, YELLOW, BLUE, PINK, GREEN, PURPLE, ORANGE, AQUA, GOLD], b = [];
  C.forEach((c, i) => {
    const a = i * 2.4, q = i ? 0.2 + 0.09 * sqrt(i) : 0, o = new THREE.Group(), x = cos(a) * q * 1.3, z = sin(a) * q, y = 1.75 + (i % 3) * 0.26, d = balloon(c === GOLD ? gold() : shiny(c), 0.25);
    d.position.set(x, y - 0.18, z); d.rotation.z = -x * 0.45;
    o.add(d);
    tube([[0, 0.18, 0], [x * 0.35, 0.95, z * 0.35], [x, y - 0.2, z]], 0.0055, plain(0xf1ece0), o);
    g.add(o); b.push(o);
  });
  star(gold(), 0.17, g, [0, 0.19, 0]);
  return { group: g, balloon: b };
}
function popper() {
  const g = new THREE.Group(), tubeG = new THREE.Group(), C = [RED, YELLOW, AQUA, PINK, GREEN, PURPLE];
  const cone = cyl(0.27, 0.045, 0.85, shiny(0x7a35e0), tubeG, [0, 0.42, 0]); cone.receiveShadow = false;
  for (let i = 0; i < 5; i++) mesh(new THREE.TorusGeometry(0.075 + i * 0.044, 0.014, 10, 40).rotateX(PI / 2), gold(), tubeG, [0, 0.13 + i * 0.165, 0]);
  tubeG.rotation.z = -0.55; tubeG.position.y = 0.05;
  g.add(tubeG);
  const bits = beads(60, C.map(shiny), g), curl = [];
  for (let k = 0; k < 5; k++) { const o = new THREE.Group(); tube(Array.from({ length: 16 }, (_, i) => [cos(i * 0.9) * 0.05, i * 0.055, sin(i * 0.9) * 0.05]), 0.012, shiny(C[k]), o); o.position.set(0.46, 0.76, 0); o.rotation.z = -0.55 + (k - 2) * 0.3; o.rotation.x = (k % 2 ? 1 : -1) * 0.25; g.add(o); curl.push(o); }
  const m = { group: g, cone: tubeG, bits, curl };
  confetti(m, 0.4);
  return m;
}
function confetti(m, u) {
  m.bits.forEach((o, i) => {
    const a = -0.55 + (hash(i, 1) - 0.5) * 1.15, v = 1.5 + hash(i, 2) * 1.1, z = (hash(i, 3) - 0.5) * 1.2, q = 1 - (1 - u) ** 2, s = u <= 0 || u >= 1 ? NONE : min(1, u * 10) * min(1, (1 - u) * 5);
    o.position.set(0.46 - sin(a) * v * q * 0.85, max(0.02, 0.76 + cos(a) * v * q - 1.9 * u * u), z * q);
    o.scale.set(0.034 * s, 0.007 * s, 0.024 * s).clampScalar(NONE, 1);
    o.rotation.set(u * 14 + i, u * 9 + i * 2, u * 5);
  });
}
function disco() {
  const g = new THREE.Group(), spin = new THREE.Group(), geo = new THREE.SphereGeometry(0.62, 30, 20).toNonIndexed(), tile = new THREE.MeshStandardMaterial({ color: 0xe6ecf8, metalness: 1, roughness: 0.12, flatShading: true });
  geo.computeVertexNormals();
  mesh(geo, tile, spin);
  cyl(0.09, 0.09, 0.09, gold(), spin, [0, 0.64, 0]);
  spin.position.y = 0.95;
  tube([[0, 1.62, 0], [0, 2.3, 0]], 0.012, plain(0x9aa3b8), g);
  const spots = [RED, YELLOW, AQUA, PINK, GREEN, PURPLE, ORANGE, BLUE].map((c, i) => { const a = (i / 8) * PI * 2, o = mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.006, 28), glow(c), g, [cos(a) * 1.0, 0.005, sin(a) * 1.0]); o.castShadow = false; return o; });
  g.add(spin);
  return { group: g, spin, spots };
}

// ───────────── crackers ─────────────
function rocketBody(parent) {
  const r = new THREE.Group(), red = shiny(0xe2203a);
  cyl(0.09, 0.09, 0.42, red, r, [0, 0.62, 0]);
  for (const y of [0.46, 0.62, 0.78]) cyl(0.093, 0.093, 0.045, gold(), r, [0, y, 0]);
  mesh(new THREE.ConeGeometry(0.12, 0.2, 32), shiny(BLUE), r, [0, 0.93, 0]);
  tube([[0.085, 0.7, 0], [0.085, -0.32, 0]], 0.013, plain(0xc79a5c), r);
  tube([[0, 0.41, 0], [0.02, 0.35, 0.02], [-0.01, 0.3, 0.02]], 0.008, plain(0x3b3b3b), r);
  parent.add(r);
  return r;
}
function rocket() {
  const g = new THREE.Group(), body = rocketBody(g), glass = shiny(0x2c7d4f);
  for (const x of [-0.62, 0, 0.62]) { cyl(0.17, 0.17, 0.34, glass, g, [x, 0.17, 0]); cyl(0.065, 0.17, 0.12, glass, g, [x, 0.4, 0]); cyl(0.065, 0.065, 0.14, glass, g, [x, 0.52, 0]); if (x) rocketBody(g).position.set(x - 0.085, 0.44, 0); }
  body.position.set(-0.085, 0.44, 0);
  const trail = beads(16, HOT, g), b = flower(g, { n: 84, c: [0, 2.75, 0], R: 1.05, size: 0.036, mats: [glow(RED), glow(YELLOW), glow(PINK)] });
  trail.forEach((o, i) => { o.position.set(0, 1.2 + i * 0.09, 0); o.scale.setScalar(0.02); });
  return { group: g, body, trail, spark: b.list, b };
}
/** Rocket: stands in its bottle, flies, bursts. */
function flyRocket(m, p) {
  const up = part(p, 0.16, 0.42), y = up * up * 1.75;
  m.body.position.y += y;
  m.body.position.x += p < 0.16 ? sin(p * 260) * 0.008 * part(p, 0.05, 0.1) : 0;
  const gone = p > 0.42 && p < 0.97 ? NONE : p >= 0.97 ? part(p, 0.97, 1) : 1;
  m.body.scale.setScalar(max(NONE, gone));
  m.trail.forEach((o, i) => { const lit = p > 0.08 && p < 0.44, u = (p * 14 + i / 16) % 1; o.position.set((hash(i, 1) - 0.5) * 0.14 * u, 0.72 + y - u * 0.55, (hash(i, 2) - 0.5) * 0.14 * u); o.scale.setScalar(lit ? 0.028 * (1 - u) + NONE : NONE); });
  open(m.b, part(p, 0.42, 0.96));
}
function show() {
  const g = new THREE.Group(), box = shiny(0x1d2a6b);
  mesh(new THREE.BoxGeometry(1.2, 0.42, 0.8), box, g, [0, 0.21, 0]);
  mesh(new THREE.BoxGeometry(1.22, 0.07, 0.82), gold(), g, [0, 0.06, 0]);
  for (let i = 0; i < 12; i++) cyl(0.075, 0.075, 0.12, shiny([RED, YELLOW, AQUA, PINK][i % 4]), g, [((i % 4) - 1.5) * 0.27, 0.46, (floor(i / 4) - 1) * 0.23]);
  star(gold(), 0.13, g, [0, 0.25, 0.42]);
  const b = [[[-1.05, 2.4, 0], 0.85, [RED, ORANGE]], [[1.05, 2.65, -0.1], 0.9, [0x20b4ff, 0x7df3ff]], [[0.05, 3.35, 0.1], 1.0, [0xffb020, 0xff4fa0]], [[0, 1.85, 0.2], 0.62, [0x25e070, 0xd9ff3c]]].map(([c, R, mats], i) => flower(g, { n: 74, c, R: R * 1.12, size: 0.036, mats: mats.map(glow), seed: i }));
  const shot = beads(4, HOT, g);
  shot.forEach((o, i) => { o.position.set(b[i].c[0] * 0.6, 1.2, 0); o.scale.setScalar(0.03); });
  return { group: g, b, shot, spark: b.flatMap((x) => x.list) };
}
const showAt = (m, p, step) => m.b.forEach((b, i) => {
  const q = (p + 1 - i * step) % 1, u = part(q, 0, 0.14), o = m.shot[i];
  o.position.set(lerp(0, b.c[0], u), lerp(0.5, b.c[1], 1 - (1 - u) ** 2), lerp(0, b.c[2], u));
  o.scale.set(0.028, 0.11, 0.028).multiplyScalar(u > 0 && u < 1 ? 1 : NONE * 10);
  open(b, part(q, 0.14, 0.96));
});
function anar() {
  const g = new THREE.Group();
  mesh(new THREE.ConeGeometry(0.3, 0.62, 48), shiny(0xe2203a), g, [0, 0.33, 0]);
  for (let i = 0; i < 4; i++) { const y = 0.1 + i * 0.13, r = 0.3 * (1 - (y - 0.02) / 0.62); mesh(new THREE.TorusGeometry(r + 0.004, 0.017, 10, 48).rotateX(PI / 2), gold(), g, [0, y, 0]); }
  for (let i = 0; i < 6; i++) { const a = (i / 6) * PI * 2; star(shiny(YELLOW), 0.05, g, [sin(a) * 0.232, 0.17, cos(a) * 0.232]).rotation.set(-0.42, a, 0, "YXZ"); }
  cyl(0.34, 0.34, 0.03, plain(0x54412f), g, [0, 0.015, 0]);
  const spark = beads(130, [...HOT, glow(0xff8a3c)], g), m = { group: g, spark };
  fountain(spark, 0.3, { y: 0.63 });
  return m;
}
function chakra() {
  const g = new THREE.Group(), wheel = new THREE.Group(), ring = Array.from({ length: 90 }, (_, i) => { const a = i * 0.42, r = 0.06 + i * 0.0036; return [cos(a) * r, 0, sin(a) * r]; });
  tube(ring, 0.024, shiny(0xd8243c), wheel);
  cyl(0.07, 0.07, 0.07, gold(), wheel, [0, 0.01, 0]);
  wheel.position.y = 0.06;
  g.add(wheel);
  const spark = beads(110, [...HOT, glow(0xff6a3c), glow(0x7dffb0)], g), m = { group: g, wheel, spark };
  whirl(m, 0.2, 1);
  return m;
}
/** Sparks leave the rim of the wheel and curl away. */
function whirl(m, p, power) {
  m.spark.forEach((o, i) => { const u = (p * 4 + hash(i, 1)) % 1, a = -p * PI * 2 * 5 + (i % 5) * (PI * 2 / 5) + u * 2.1 + (hash(i, 2) - 0.5) * 0.4, q = 0.38 + u * 1.15 * power * (0.6 + 0.4 * hash(i, 3)); o.position.set(cos(a) * q, 0.07 + sin(u * PI) * 0.16 * hash(i, 4), sin(a) * q); o.scale.setScalar(max(NONE, 0.026 * power * sin(PI * u) ** 0.6)); });
}
/** A crackling ball of light round one point. */
function crackle(list, p, c, R, size = 0.013) {
  list.forEach((o, i) => {
    const d = list.dirs[i], u = (p * 5 + hash(i, 1)) % 1, q = R * u * (0.55 + 0.45 * hash(i, 2));
    o.position.set(c[0] + d.x * q, c[1] + d.y * q - 0.1 * u * u, c[2] + d.z * q);
    const s = max(NONE, size * sin(PI * u) ** 0.5);
    o.scale.set(s, s * 4, s);
  });
}
function crackler(parent, n, c, R, size) {
  const list = beads(n, HOT, parent);
  list.dirs = spread(n);
  list.forEach((o, i) => o.quaternion.setFromUnitVectors(UP, list.dirs[i]));
  crackle(list, 0.1, c, R, size);
  return list;
}
function sparkler() {
  const g = new THREE.Group(), stick = new THREE.Group();
  tube([[0, 0, 0], [0, 0.75, 0]], 0.012, plain(0xb8bcc8, 0.35), stick);
  tube([[0, 0.7, 0], [0, 1.45, 0]], 0.026, plain(0x7e8088, 0.9), stick);
  ball(0.045, glow(0xfff2c0), [0, 1.47, 0], [1, 1.2, 1], stick);
  const spark = crackler(stick, 90, [0, 1.47, 0], 0.62, 0.012);
  g.add(stick);
  return { group: g, stick, spark };
}
function kidSparkler() {
  const k = kid(0xd3172f), fore = k.group.children.at(-1).children[1], stick = new THREE.Group();
  tube([[0, -0.04, 0], [0, 0.2, 0]], 0.007, plain(0xb8bcc8, 0.35), stick);
  tube([[0, 0.18, 0], [0, 0.42, 0]], 0.012, plain(0x7e8088, 0.9), stick);
  ball(0.024, glow(0xfff2c0), [0, 0.43, 0], [1, 1.2, 1], stick);
  const spark = crackler(stick, 60, [0, 0.43, 0], 0.27, 0.007);
  stick.position.set(0, 0.01, 0.22); stick.rotation.x = 0.55;
  fore.add(stick);
  return { ...k, fore, stick, spark };
}
/** A string of red crackers on a stand: they go off from the bottom up. */
function garland() {
  const g = new THREE.Group(), red = shiny(0xd91f36), flash = [], pair = [], wood = plain(0x8a5a34);
  tube([[-0.55, 0, 0], [-0.55, 2.5, 0]], 0.035, wood, g); tube([[-0.55, 2.5, 0], [0.12, 2.5, 0]], 0.03, wood, g);
  cyl(0.34, 0.38, 0.07, wood, g, [-0.55, 0.035, 0]);
  tube([[0, 2.5, 0], [0.012, 1.5, 0], [0, 0.42, 0]], 0.012, plain(0xe7d9b0), g);
  for (let i = 0; i < 15; i++) {
    const y = 0.5 + i * 0.13, o = new THREE.Group();
    for (const s of [-1, 1]) { const c = new THREE.Group(); cyl(0.034, 0.034, 0.2, red, c, [s * 0.11, -0.05, 0], 18); cyl(0.035, 0.035, 0.022, gold(), c, [s * 0.11, 0.03, 0], 18); c.rotation.set(0, i * 0.9, s * 0.5); o.add(c); }
    o.position.y = y; g.add(o); pair.push(o);
    const f = new THREE.Group(); star(glow(0xfff0b0), 0.13, f, [0, 0, 0.06]); star(glow(0xffa62b), 0.2, f, [0, 0, 0]).rotation.z = 0.6; f.position.set(0, y, 0.12); g.add(f); flash.push(f);
  }
  const bits = beads(40, [red, plain(0xf3dcb8), gold()], g);
  bits.forEach((o, i) => { const a = i * 2.4, q = 0.12 + hash(i, 1) * 0.55; o.position.set(cos(a) * q, 0.012, sin(a) * q); o.scale.set(0.03, 0.006, 0.02); });
  return { group: g, pair, flash, bits };
}
function bomb() {
  const g = new THREE.Group(), body = new THREE.Group(), geo = new THREE.SphereGeometry(0.42, 40, 28), green = plain(0x1f8a3d, 0.85);
  mesh(geo, green, body, [0, 0.42, 0]);
  for (let i = 0; i < 9; i++) { const o = mesh(new THREE.TorusGeometry(0.424, 0.017, 8, 48), plain(i % 2 ? 0x2bb053 : 0x176b30, 0.9), body, [0, 0.42, 0]); o.rotation.set(i * 0.7, i * 1.1, 0); }
  for (const s of [-1, 1]) { ball(0.095, shiny(0xffffff), [s * 0.14, 0.5, 0.375], [1, 1.12, 0.55], body); ball(0.052, shiny(0x1c1410), [s * 0.13, 0.5, 0.425], [1, 1.1, 0.5], body); }
  tube([[-0.11, 0.31, 0.41], [0, 0.26, 0.425], [0.11, 0.31, 0.41]], 0.019, plain(0x0f2c17), body);
  tube([[0, 0.83, 0], [0.02, 0.98, 0], [0.13, 1.08, 0.02]], 0.022, plain(0xe7d9b0, 0.95), body);
  g.add(body);
  const fuse = crackler(g, 30, [0.14, 1.1, 0.02], 0.24, 0.009), b = flower(g, { n: 80, c: [0, 0.5, 0], R: 1.25, size: 0.035, mats: [glow(ORANGE), glow(YELLOW), glow(RED)] });
  return { group: g, body, fuse, spark: b.list, b };
}

// ───────────── numbers ─────────────
const NAMES = ["Zero", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine"], TINT = [ORANGE, RED, BLUE, GREEN, PURPLE, PINK, AQUA, YELLOW, 0xff6b4a, 0x4d6bff];
const numberBalloon = (n) => () => { const g = new THREE.Group(), digit = row(String(n), [foil(TINT[n])], { r: 0.13, y: 0.14, parent: g }); return { group: g, digit }; };
const oneActions = {
  float: act("Float", 4, (m, P) => bob(m.digit, P, 0.045)),
  spin: act("Spin", 3, (m, P) => m.digit.forEach((d) => { d.rotation.y = P; d.position.y += 0.04 + sin(P * 2) * 0.03; })),
  blowup: act("Blow up", 3, yearActions.blowup.pose, 0),
};
/** Where the face sits on each digit: x, y, size. */
const FACE = [[0, 0.93, 0.95], [0.03, 0.74, 0.85], [0.03, 0.91, 0.9], [0.03, 0.88, 0.9], [0.1, 0.72, 0.8], [0.0, 0.88, 0.9], [-0.17, 0.66, 0.85], [0.03, 0.92, 0.95], [0, 0.57, 0.95], [0.0, 0.88, 0.9]];
function numberFriend(n) {
  const g = new THREE.Group(), body = new THREE.Group(), face = new THREE.Group(), r = 0.155, [fx, fy, fs] = FACE[n], white = shiny(0xffffff), dark = shiny(0x1c1410), limb = plain(0x2b2f45, 0.5), shoe = shiny(0xf7f3ea);
  body.add(glyph(String(n), shiny(TINT[n]), r));
  for (const s of [-1, 1]) {
    ball(0.1, white, [s * 0.105, 0.03, 0], [1, 1.14, 0.6], face);
    ball(0.057, dark, [s * 0.098, 0.028, 0.045], [1, 1.12, 0.5], face);
    ball(0.018, glow(0xffffff), [s * 0.098 + 0.02, 0.056, 0.072], [1, 1, 0.5], face);
  }
  tube([[-0.075, -0.115, 0.01], [0, -0.155, 0.025], [0.075, -0.115, 0.01]], 0.017, dark, face);
  face.position.set(fx, fy, r * 0.95); face.scale.setScalar(fs);
  body.add(face);
  const at = { 1: [-0.11, 0.21], 2: [0.02, 0.3], 3: [-0.02, 0.34], 5: [-0.28, 0.33], 7: [-0.04, 0.24], 9: [-0.2, 0.33] }[n] ?? [-0.33, 0.33], arms = [-1, 1].map((s) => {
    const a = new THREE.Group(); a.position.set(at[s < 0 ? 0 : 1], 0.46, 0.02);
    tube([[0, 0, 0], [s * 0.13, -0.06, 0.03], [s * 0.2, -0.2, 0.06]], 0.03, limb, a); ball(0.062, shoe, [s * 0.2, -0.23, 0.065], [1, 1, 1], a);
    body.add(a); return a;
  }), legs = [-1, 1].map((s) => {
    const l = new THREE.Group(); l.position.set(n === 4 ? 0.13 + s * 0.085 : n === 7 ? -0.04 + s * 0.085 : s * 0.12, 0.38, 0);
    tube([[0, 0.02, 0], [0, -0.3, 0]], 0.033, limb, l); ball(0.075, shoe, [0, -0.32, 0.04], [0.9, 0.62, 1.5], l);
    g.add(l); return l;
  });
  body.position.y = 0.38;
  g.add(body);
  return { group: g, body, arms, legs };
}
const friendActions = {
  walk: act("Walk", 1.1, (m, P) => { m.legs.forEach((l, i) => { l.rotation.x = sin(P + i * PI) * 0.62; }); m.arms.forEach((a, i) => { a.rotation.x = -sin(P + i * PI) * 0.6; }); m.body.position.y += abs(cos(P)) * 0.03; m.body.rotation.z = sin(P) * 0.05; }),
  wave: act("Wave", 1.8, (m, P) => { m.arms[1].rotation.z = 2.0 + sin(P * 3) * 0.32; m.body.rotation.z = -0.05 + sin(P) * 0.03; m.arms[0].rotation.z = sin(P) * 0.08; }),
  dance: act("Dance", 1.6, (m, P) => { const s = sin(P * 2); m.body.rotation.z = s * 0.16; m.body.position.y += abs(sin(P * 2)) * 0.06; m.arms[0].rotation.z = -1.5 + s * 0.6; m.arms[1].rotation.z = 1.5 + s * 0.6; m.legs.forEach((l, i) => { l.rotation.z = s * 0.12; l.rotation.x = sin(P * 2 + i * PI) * 0.25; }); }),
  jump: act("Jump", 1.4, (m, P, p) => { const u = part(p, 0.2, 0.75), y = u > 0 && u < 1 ? sin(u * PI) * 0.5 : 0, q = p < 0.2 ? sin(part(p, 0, 0.2) * PI) * 0.12 : p > 0.75 ? sin(part(p, 0.75, 1) * PI) * 0.1 : -0.04 * sin(u * PI); m.group.position.y += y; m.group.scale.set(1 + q * 0.6, 1 - q, 1 + q * 0.6); m.arms.forEach((a, i) => { a.rotation.z = (i ? 1 : -1) * sin(u * PI) * 2.0; }); }),
};

const swing = (list, P, a = 0.05) => list.forEach((b, i) => { b.rotation.z += sin(P + i * 1.1) * a; b.rotation.x += cos(P + i * 1.7) * a * 0.6; });
const party = (id, en, about, make, actions, more = {}) => ({ id, group: "party", light: 1.15, en, about, make, actions, view: NYV, thumb: { action: Object.keys(actions)[0], p: 0 }, ...more });

export const MODELS_NY = [
  party("happy-new-year-2027-sign", "Happy New Year 2027 Sign", "Happy New Year in colourful balloon letters over a big gold 2027, with stars.", sign, {
    wave: act("Wave", 3, (m, P) => { m.letter.forEach((l, i) => { l.position.y += sin(P - i * 0.5) * 0.06; l.rotation.z = sin(P - i * 0.5) * 0.08; }); bob(m.digit, P, 0.03); m.extra.forEach((s, i) => { s.rotation.y = sin(P + i) * 0.7; }); }),
    appear: act("Appear", 5, (m, P, p) => { const all = [...m.letter, ...m.digit, ...m.extra], end = 1 - ease(part(p, 0.95, 1)); all.forEach((o, i) => { const u = part(p, 0.02 + i * 0.025, 0.12 + i * 0.025); o.scale.multiplyScalar(max(0.01, (ease(u) + sin(u * PI) * 0.25) * end)); }); }, 0.75),
  }),
  party("2027-gold-balloons", "2027 Gold Balloons", "Shiny gold foil balloons for the year 2027.", year([gold()]), yearActions),
  party("2027-rainbow-balloons", "2027 Rainbow Balloons", "The four digits of 2027 as foil balloons in red, yellow, blue and pink.", year([RED, YELLOW, BLUE, PINK].map(foil)), yearActions),
  party("2027-silver-star-balloons", "2027 Silver Balloons with Stars", "Silver 2027 balloons with blue and gold star balloons round them.", year([foil(SILVER)], (g) => ({ extra: [[-1.85, 1.15, 0.24, BLUE], [1.85, 1.2, 0.24, BLUE], [-1.8, 0.35, 0.15, GOLD], [1.82, 0.4, 0.15, GOLD], [0, 1.55, 0.2, GOLD]].map(([x, y, r, c]) => star(foil(c), r, g, [x, y, 0])) })), yearActions),
  party("2027-balloon-arch", "2027 Balloon Arch", "A party stage: an arch of more than fifty balloons with a gold 2027 under it.", arch, {
    sway: act("Sway", 4, (m, P) => { swing(m.balloon, P, 0.07); bob(m.digit, P, 0.02); }),
    party: act("Party", 1.6, (m, P) => { m.balloon.forEach((b, i) => { b.scale.multiplyScalar(1 + 0.1 * sin(P * 2 + i * 0.9)); }); m.digit.forEach((d, i) => { d.position.y += abs(sin(P * 2 + i * 0.8)) * 0.12; }); }),
  }),
  party("2027-flying-balloons", "2027 Lifted by Balloons", "A bunch of bright balloons carries the gold digits of 2027 into the sky.", lift, {
    float: act("Float", 5, (m, P) => { m.all.position.y += 0.1 + sin(P) * 0.1; m.all.rotation.z = sin(P) * 0.035; swing(m.balloon, P, 0.05); }),
    fly: act("Fly up", 5, (m, P, p) => { const u = part(p, 0.1, 0.9); m.all.position.y += ease(u) * 1.6 * (1 - ease(part(p, 0.9, 1))); m.all.rotation.y = sin(P) * 0.25; swing(m.balloon, P * 2, 0.05); }),
  }),
  party("2027-marquee-lights", "2027 Marquee Lights", "Red 2027 digits full of light bulbs, like the front of an old theatre.", marquee, {
    chase: act("Chase", 1.2, (m, P, p) => m.lit.forEach((l, i) => { l.position.z = abs(((p * 3 - i + 3) % 3) - 1) < 0.55 ? 0 : -0.1; })),
    blink: act("Blink", 1.4, (m, P, p) => m.lit.forEach((l) => { l.position.z = p < 0.45 ? 0 : -0.1; })),
  }),
  party("new-year-cake-2027", "New Year Cake 2027", "A three-layer cake with icing drips and four burning 2027 candles.", cake, {
    burn: act("Candles burn", 2, (m, P) => m.flame.forEach((f, i) => { const s = 1 + 0.16 * sin(P * 3 + i * 2) + 0.07 * sin(P * 5 + i); f.scale.set(1 / sqrt(s), s, 1 / sqrt(s)); f.rotation.z = sin(P * 2 + i) * 0.12; })),
    blow: act("Blow out", 4, (m, P, p) => m.flame.forEach((f, i) => { const a = part(p, 0.35 + i * 0.05, 0.42 + i * 0.05), b = part(p, 0.86, 0.95); f.rotation.z = -a * (1 - b) * 1.1 + sin(P * 9 + i) * 0.08; f.scale.setScalar(max(0.01, 1 - a + b)); })),
  }),
  party("2027-surprise-gift", "2027 Surprise Gift Box", "A red gift box that opens and lets out 2027 and a cloud of confetti.", gift, {
    open: act("Open", 4.5, (m, P, p) => {
      const o = ease(part(p, 0.1, 0.25)) * (1 - ease(part(p, 0.88, 0.98))), r = ease(part(p, 0.16, 0.4)) * (1 - ease(part(p, 0.8, 0.92)));
      m.lid.position.set(0, lerp(0.95, 1.9, o), -0.35 * o); m.lid.rotation.x = -0.5 * o;
      m.rise.position.y = lerp(0.3, 1.05, r); m.rise.scale.setScalar(max(0.02, r));
      m.digit.forEach((d, i) => { d.position.y += sin(P * 3 + i) * 0.03; });
      const u = part(p, 0.18, 0.75); m.bits.forEach((b, i) => { b.position.y = 1 + (b.position.y - 1) * (1 - (1 - u) ** 2) * 1.5 - u * u * 0.8 * hash(i, 5); b.rotation.x += p * PI * 8; b.scale.multiplyScalar(u > 0 && u < 1 ? min(1, (1 - u) * 5) + 0.01 : 0.01); });
    }, 0.55),
    shake: act("Shake", 1.6, (m, P, p) => { m.lid.position.set(0, 0.95 + abs(sin(P * 4)) * 0.05, 0); m.lid.rotation.x = 0; m.rise.scale.setScalar(0.02); m.rise.position.y = 0.4; m.bits.forEach((b) => { b.scale.setScalar(0.0005); b.position.y = 0.4; }); m.group.rotation.z = sin(P * 4) * 0.05; }),
  }),
  party("new-year-countdown-clock", "New Year Countdown Clock", "The last minutes of the year: the hands meet at twelve and the sparks fly.", clock, {
    midnight: act("Midnight", 5, (m, P, p) => { const u = part(p, 0.05, 0.4), back = p > 0.96 ? 1 - part(p, 0.96, 1) : 1; m.minute.rotation.z = (1 - ease(u) * back) * 1.05 + (p < 0.05 ? 0 : 0); m.hour.rotation.z = (1 - ease(u) * back) * 0.09; open(m.b, part(p, 0.4, 0.92)); if (p > 0.4 && p < 0.7) m.group.rotation.z = sin(p * 300) * 0.012; m.digit.forEach((d, i) => { d.scale.multiplyScalar(1 + (p > 0.4 && p < 0.92 ? 0.12 * abs(sin(P * 4 + i)) : 0)); }); }, 0.58),
    tick: act("Tick", 4, (m, P, p) => { open(m.b, 0); const n = floor(p * 4) + ease(clamp01((p * 4 % 1) * 5)); m.minute.rotation.z = -(n / 4) * PI * 2; }),
  }),
  party("new-year-balloon-bunch", "Party Balloon Bunch", "Nine balloons in party colours, tied to a gold star.", bunch, {
    sway: act("Sway", 4, (m, P) => swing(m.balloon, P, 0.045)),
    dance: act("Dance", 1.8, (m, P) => m.balloon.forEach((b, i) => { b.rotation.z += sin(P * 2 + i * 0.7) * 0.11; b.scale.y = 1 + 0.04 * sin(P * 2 + i); })),
  }),
  party("party-popper", "Party Popper", "A purple popper that throws confetti and curly streamers.", popper, {
    pop: act("Pop", 3, (m, P, p) => { confetti(m, part(p, 0.12, 0.92)); const u = part(p, 0.12, 0.3), z = 1 - ease(part(p, 0.7, 0.92)); m.curl.forEach((c) => { c.scale.set(1, 1, 1).multiplyScalar(max(0.01, ease(u) * z)); }); m.cone.scale.set(1 + 0.1 * sin(part(p, 0.04, 0.2) * PI), 1 - 0.14 * sin(part(p, 0.04, 0.2) * PI), 1); }, 0.38),
    shake: act("Shake", 1.2, (m, P) => { confetti(m, 0); m.curl.forEach((c) => c.scale.setScalar(0.01)); m.cone.rotation.z += sin(P * 4) * 0.08; }),
  }),
  party("disco-ball", "Disco Ball", "A mirror ball over a ring of coloured light spots.", disco, {
    spin: act("Spin", 6, (m, P) => { m.spin.rotation.y = P; m.spots.forEach((s, i) => { const a = (i / 8) * PI * 2 + P; s.position.x = cos(a); s.position.z = sin(a); }); }),
    party: act("Party", 2, (m, P) => { m.spin.rotation.y = P; m.spin.position.y += abs(sin(P * 2)) * 0.08; m.spots.forEach((s, i) => { const k = 0.7 + 0.5 * abs(sin(P * 2 + i * 1.3)); s.scale.set(k, 1, k); }); }),
  }),
  party("firework-rocket", "Firework Rocket", "Three cracker rockets in bottles. The middle one shoots up and bursts into a flower of sparks.", rocket, {
    launch: act("Launch", 4, (m, P, p) => flyRocket(m, p), 0.62),
    ready: act("Ready", 1.6, (m, P, p) => { open(m.b, 0); m.trail.forEach((o, i) => { const u = (p * 3 + i / 16) % 1; o.position.set(-0.08 + (hash(i, 1) - 0.5) * 0.2 * u, 0.74 - u * 0.12, 0.03 + (hash(i, 2) - 0.5) * 0.2 * u); o.scale.setScalar(0.013 * (1 - u) + NONE); }); m.body.rotation.z = sin(P * 4) * 0.012; }),
  }),
  party("fireworks-show", "Fireworks Show", "A box of sky shots with red, blue, gold and green fireworks above it.", show, {
    show: act("Show", 5, (m, P, p) => showAt(m, p, 0.25), 0.62),
    finale: act("Finale", 3, (m, P, p) => showAt(m, p, 0.02), 0.4),
  }, { thumb: { action: "finale", p: 0 } }),
  party("flower-pot-cracker", "Flower Pot Cracker", "The cone-shaped anar, or busvanam in Tamil, with a tall fountain of golden sparks.", anar, {
    fountain: act("Fountain", 2.4, (m, P, p) => fountain(m.spark, p, { y: 0.63 })),
    grow: act("Light it", 5, (m, P, p) => fountain(m.spark, p, { y: 0.63, turns: 6, power: max(0.02, ease(part(p, 0.05, 0.4)) * (1 - ease(part(p, 0.82, 0.98)))) }), 0.6),
  }),
  party("ground-chakra", "Ground Chakra Cracker", "The spinning wheel of every Deepavali night, throwing sparks round the floor.", chakra, {
    spin: act("Spin", 2, (m, P, p) => { m.wheel.rotation.y = P * 5; whirl(m, p, 1); }),
    start: act("Light it", 5, (m, P, p) => { const k = ease(part(p, 0.05, 0.4)) * (1 - ease(part(p, 0.8, 0.97))); m.wheel.rotation.y = P * 12; whirl(m, p * 2 % 1, max(0.03, k)); }, 0.55),
  }, { view: [0.4, 0.6] }),
  party("sparkler", "Sparkler", "A hand sparkler with a crackling ball of golden light.", sparkler, {
    burn: act("Burn", 1.6, (m, P, p) => crackle(m.spark, p, [0, 1.47, 0], 0.62, 0.012)),
    wave: act("Wave", 2, (m, P, p) => { crackle(m.spark, p, [0, 1.47, 0], 0.62, 0.012); m.stick.rotation.z = sin(P) * 0.42; }),
  }),
  party("kid-with-sparkler", "Kid with Sparkler", "A smiling boy in a red shirt who holds a burning sparkler.", kidSparkler, {
    play: act("Play", 2, (m, P, p) => { m.swing(0.05 + 0.05 * sin(P), 0.55 + 0.2 * sin(P)); m.head.rotation.y = sin(P) * 0.15; m.head.rotation.z = sin(P) * 0.04; crackle(m.spark, p, [0, 0.43, 0], 0.27, 0.007); }),
    cheer: act("Cheer", 1.2, (m, P, p) => { m.swing(0.75 + 0.25 * sin(P * 2), 0.75 + 0.25 * sin(P * 2)); m.group.position.y += abs(sin(P * 2)) * 0.09; crackle(m.spark, p, [0, 0.43, 0], 0.27, 0.007); }),
  }, { view: [-0.35, 0.06] }),
  party("cracker-garland", "Red Cracker String", "A thousand-wala style string of red crackers that goes off from the bottom up.", garland, {
    burst: act("Burst", 3.2, (m, P, p) => m.flash.forEach((f, i) => { const u = part(p, 0.04 + i * 0.055, 0.13 + i * 0.055), k = u > 0 && u < 1 ? sin(u * PI) * 1.25 : 0; f.scale.setScalar(max(0.002, k)); f.rotation.z = i * 1.3; m.pair[i].rotation.y = sin(P * 10 + i) * 0.1; m.pair[i].scale.setScalar(p > 0.09 + i * 0.055 && p < 0.96 ? 0.55 : 1); }), 0.42),
    hang: act("Hang", 3, (m, P) => { m.flash.forEach((f) => f.scale.setScalar(0.002)); m.pair.forEach((o, i) => { o.rotation.y = sin(P + i * 0.4) * 0.3; }); }),
  }),
  party("cracker-bomb", "Green Cracker Bomb", "A round cracker wrapped in green thread, with a friendly face and a burning fuse.", bomb, {
    fuse: act("Fuse burns", 1.4, (m, P, p) => { open(m.b, 0); crackle(m.fuse, p, [0.14, 1.1, 0.02], 0.24, 0.009); m.body.rotation.z = sin(P * 3) * 0.05; m.body.scale.set(1 + 0.03 * sin(P * 4), 1 - 0.03 * sin(P * 4), 1); }),
    boom: act("Boom", 3, (m, P, p) => { const swell = part(p, 0, 0.3), gone = p > 0.3 && p < 0.9; crackle(m.fuse, p, [0.14, 1.1, 0.02], p < 0.28 || p > 0.93 ? 0.24 : 0.001, p < 0.28 || p > 0.93 ? 0.009 : NONE); m.body.scale.setScalar(gone ? 0.01 : p >= 0.9 ? max(0.01, ease(part(p, 0.9, 1))) : 1 + swell * 0.18 + sin(p * 160) * 0.02); open(m.b, part(p, 0.3, 0.88)); }, 0.55),
  }),
  { id: "numbers-0-to-9", group: "numbers", light: 1.15, en: "Numbers 0 to 9", about: "All ten digits as shiny balloons in two rows, each in its own colour.", view: [0.24, 0.06], thumb: { action: "wave", p: 0.1 },
    make: () => { const g = new THREE.Group(), t = TINT.map(foil); return { group: g, digit: [...row("12345", t.slice(1, 6), { r: 0.13, y: 1.36, parent: g }), ...row("67890", [...t.slice(6), t[0]], { r: 0.13, y: 0.14, parent: g })] }; },
    actions: { wave: act("Wave", 3, (m, P) => m.digit.forEach((d, i) => { d.position.y += sin(P - i * 0.6) * 0.06; d.rotation.y = sin(P - i * 0.6) * 0.2; })), count: act("Count", 6, (m, P, p) => m.digit.forEach((d, i) => { const u = part(p, i * 0.1, i * 0.1 + 0.1), k = sin(u * PI); d.scale.multiplyScalar(1 + k * 0.28); d.position.z += k * 0.25; })) } },
  ...NAMES.map((w, n) => ({ id: `number-${n}-character`, group: "numbers", light: 1.1, en: `Number ${n} Character`, about: `${w} with a face, arms and legs. It walks, waves, dances and jumps.`, make: () => numberFriend(n), actions: friendActions, view: [0.3, 0.05], thumb: { action: n % 2 ? "wave" : "dance", p: n % 2 ? 0.1 : 0.13 } })),
  ...NAMES.map((w, n) => ({ id: `number-${n}-balloon`, group: "numbers", light: 1.15, en: `Number ${n} Balloon`, about: `A shiny foil balloon in the shape of the number ${w.toLowerCase()}, for birthdays and countdowns.`, make: numberBalloon(n), actions: oneActions, view: [0.3, 0.05], thumb: { action: "float", p: 0 } })),
];
