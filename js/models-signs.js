/**
 * Real-looking animals, bronzes and brass things of Shorts 50 to 54 (New Year). Same entries as in models.js.
 * The shapes are in js/kit/zodiac.js, temple.js, ny50.js, ny51.js, ny53.js and ny54.js, copied from the video project by tools/sync-shorts.mjs.
 */
import { THREE, clamp01, ease, win } from "/core.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

const { sin, cos, abs, PI, max } = Math;
const act = (en, dur, pose) => ({ en, dur, pose });
const hold = (p, a = 0.08, b = 0.92, f = 0.24) => win(p, a, b, f, f);

/** Makes a video model fit for a GLB: no sprites, lamps or hidden parts, coloured copies become one mesh, bronze gets one metal colour. */
function web(m) {
  if (!m.group) m = { group: m };
  const drop = [];
  m.group.traverse((o) => { // every normal must have length 1 in a GLB; a pole can have none: point it up
    const n = o.isMesh && o.geometry.attributes.normal;
    if (!n) return;
    for (let i = 0; i < n.count; i++) if (!(Math.hypot(n.getX(i), n.getY(i), n.getZ(i)) > 1e-6)) n.setXYZ(i, 0, 1, 0);
    o.geometry.normalizeNormals();
  });
  m.group.traverse((o) => {
    if (o.isSprite || o.isLight || !o.visible) drop.push([o]);
    else if (o.isInstancedMesh && o.instanceColor) drop.push([o, solid(o)]);
    else if (o.isMesh && o.material.vertexColors && o.material.metalness > 0.5) { o.material.vertexColors = false; o.material.color.set(0xc08a3c); }
    else if (o.isMesh && o.material.vertexColors && o.geometry.attributes.color) { // glb.js keeps only the colours of the points: put the paint into them
      const c = o.material.color, a = o.geometry.attributes.color.clone();
      for (let i = 0; i < a.count; i++) a.setXYZ(i, a.getX(i) * c.r, a.getY(i) * c.g, a.getZ(i) * c.b);
      o.geometry = o.geometry.clone(); o.geometry.setAttribute("color", a);
      o.material = o.material.clone(); o.material.color.set(0xffffff);
    }
  });
  for (const [o, n] of drop) { if (n) o.parent.add(n); o.parent.remove(o); }
  return m;
}
function solid(o) {
  const M = new THREE.Matrix4(), c = new THREE.Color(), list = [];
  for (let i = 0; i < o.count; i++) {
    o.getMatrixAt(i, M); o.getColorAt(i, c);
    const g = o.geometry.clone().applyMatrix4(M), n = g.attributes.position.count, col = new Float32Array(n * 3);
    for (let j = 0; j < n; j++) col.set([c.r, c.g, c.b], j * 3);
    g.deleteAttribute("uv"); g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    list.push(g);
  }
  const r = new THREE.Mesh(mergeGeometries(list), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: o.material.roughness, side: o.material.side }));
  r.position.copy(o.position); r.quaternion.copy(o.quaternion); r.scale.copy(o.scale); r.castShadow = r.receiveShadow = true;
  return r;
}
const from = (kit, fn, ...a) => async () => web((kit === "zodiac" ? await import("/kit/zodiac.js") : kit === "temple" ? await import("/kit/temple.js") : kit === "ny51" ? await import("/kit/ny51.js") : kit === "ny53" ? await import("/kit/ny53.js") : kit === "ny54" ? await import("/kit/ny54.js") : await import("/kit/ny50.js"))[fn](...a));
/** Raises a model so that its lowest point stands on the floor. */
const lift = (make, y) => async () => { const m = await make(), g = new THREE.Group(); g.add(m.group); m.group.position.y = y; return { ...m, group: g, inner: m.group }; };

const headMoves = (x = 0.1) => ({
  look: act("Look around", 5, (m, P) => m.head.rotation.set(x + sin(P * 2) * 0.03, sin(P) * 0.42, sin(P + 1) * 0.04)),
  nod: act("Nod", 2.4, (m, P) => m.head.rotation.set(x + 0.13 - cos(P) * 0.17, 0, 0)),
  shake: act("Shake the head", 1.6, (m, P, p) => m.head.rotation.set(x, sin(P * 3) * 0.2 * sin(p * PI), sin(P * 3 + 1) * 0.1 * sin(p * PI))),
});
const turn = act("Turn", 6, (m, P) => { (m.inner ?? m.group).rotation.y = P; });
const burn = act("Burn", 2, (m, P) => { let n = 0; m.group.traverse((o) => { if (o.isMesh && o.material.isMeshBasicMaterial) { n++; o.scale.x *= 1 - sin(P * 3 + n) * 0.06; o.scale.y *= 1 + sin(P * 3 + n) * 0.14; } }); });
const hop = act("Hop", 1.4, (m, P) => { m.group.position.y += max(0, sin(P)) * 0.08; });
const e = (video, group, id, en, about, make, actions, view, thumb, extra = {}) => ({ id, group, en, about, video, make, actions, view, thumb: { action: thumb[0], p: thumb[1] }, ...extra });

export const VIDEOS_SIGNS = { 51: "Why do we make New Year resolutions?", 52: "Which zodiac sign is in danger in 2027?", 53: "Why does the year start on January 1?", 54: "Where does the New Year come last?" };
export const MODELS_SIGNS = [
  e(52, "animals", "curly-horn-ram", "Curly Horn Ram", "A ram with a thick curly fleece, a dark face and two heavy horns rolled round its ears.", from("zodiac", "ram"), headMoves(0.12), [0.65, 0.08], ["look", 0]),
  e(52, "animals", "black-bull", "Black Bull with Long Horns", "A heavy dark bull with a hump, neck folds and wide pale horns with black tips.", from("zodiac", "bull"), headMoves(0.16), [0.6, 0.08], ["look", 0], { light: 1.5 }),
  e(52, "animals", "mountain-goat", "Long-Haired Mountain Goat", "A white mountain goat with a beard, long body hair and ridged horns that sweep back.", from("zodiac", "ibex"), headMoves(0.05), [0.6, 0.08], ["look", 0]),
  e(52, "animals", "maned-lion", "Lion with a Full Mane", "A standing lion with whiskers, amber eyes and a deep mane, light at the face and dark at the chest.", from("zodiac", "lion"), headMoves(0.05), [0.45, 0.06], ["look", 0.05]),
  e(52, "animals", "black-scorpion", "Black Emperor Scorpion", "A shiny black scorpion with eight legs, big claws and a tail of five joints with a sting.", from("zodiac", "emperor"), {
    sting: act("Sting", 2.4, (m, P, p) => { m.sting(max(0, sin(p * PI)) ** 3); m.claws.forEach(({ j }, i) => { j.rotation.y = -0.2 + 0.2 * cos(P * 2 + i); }); }),
    claws: act("Snap the claws", 1.4, (m, P) => { m.sting(0); m.claws.forEach(({ w, j }, i) => { j.rotation.y = -0.2 + 0.2 * cos(P * 2 + i * 2); w.rotation.y = sin(P + i) * 0.08; }); }),
  }, [0.6, 0.35], ["sting", 0], { light: 1.7 }),
  e(52, "sea", "red-rock-crab", "Red Rock Crab", "A red crab with bumpy claws, dark claw tips, eight legs and eyes on stalks.", from("zodiac", "rockCrab"), {
    snap: act("Snap the claws", 1.6, (m, P) => m.claws.forEach(({ w, j }, i) => { j.rotation.z = -0.28 + 0.28 * cos(P * 2 + i * 2); w.rotation.set(sin(P + i * 2) * 0.1, 0, 0); })),
    dance: act("Dance", 2, (m, P) => { m.group.position.y = abs(sin(P * 2)) * 0.08; m.group.rotation.z = sin(P * 2) * 0.08; m.claws.forEach(({ w }, i) => { w.rotation.x = -0.15 + sin(P * 2 + i * PI) * 0.18; }); }),
  }, [0.3, 0.3], ["snap", 0]),
  ...[[1, "orange-koi", "Orange Koi Fish", "A white and orange koi with see-through fins and small barbels."], [2, "three-colour-koi", "Three-Colour Koi Fish", "A white koi with orange and black patches, the kind kept in garden ponds."]].map(([n, id, en, about]) => e(52, "sea", id, en, about, lift(from("zodiac", "koi", n), 0.32), {
    swim: act("Swim", 2, (m, P) => { m.inner.rotation.y = sin(P * 2) * 0.09; m.tail.rotation.y = sin(P * 2 - 1.4) * 0.5; m.pec.forEach((h, i) => { h.rotation.z = (i ? 1 : -1) * (0.15 + 0.3 * sin(P * 2 + i)); }); m.inner.position.y = 0.32 + sin(P) * 0.02; }),
    rest: act("Rest", 4, (m, P) => { m.tail.rotation.y = sin(P) * 0.18; m.pec.forEach((h, i) => { h.rotation.z = (i ? 1 : -1) * (0.15 + 0.2 * sin(P * 2)); }); m.inner.position.y = 0.32 + sin(P) * 0.03; }),
  }, [0.95, 0.4], ["swim", 0.1])),
  e(52, "history", "bronze-twins", "Bronze Twin Statues", "Two bronze figures in the style of old South Indian statues, hand in hand on lotus bases.", from("zodiac", "twins"), { turn, wave: act("Turn to each other", 4, (m, P) => m.both.forEach((q, i) => { q.rotation.y = (i ? -1 : 1) * (0.5 - 0.5 * cos(P)) * 0.7; })) }, [0.2, 0.05], ["turn", 0], { light: 1.2 }),
  e(52, "history", "bronze-lamp-maiden", "Bronze Maiden with a Lamp", "A bronze lady in a pleated dress who holds a lit oil lamp, on a lotus base.", from("zodiac", "maiden"), { turn: act("Turn", 6, (m, P) => { m.group.rotation.y = P; m.flame(P); }), flame: act("Lamp only", 2, (m, P) => m.flame(P)) }, [0.35, 0.05], ["flame", 0], { light: 1.2 }),
  e(52, "history", "bronze-centaur-archer", "Bronze Centaur Archer", "Half man, half horse: a bronze archer with a crown, a drawn bow and an arrow that flies.", from("zodiac", "centaur"), {
    shoot: act("Shoot", 2.6, (m, P, p) => { const u = ease(clamp01((p - 0.35) / 0.2)), back = p > 0.8 ? 0 : 1, d = new THREE.Vector3(0, 1, 0).applyQuaternion(m.arrow.quaternion); m.arrow.position.addScaledVector(d, u * back * 1.6 - 0.05 * sin(clamp01(p / 0.35) * PI)); m.arrow.scale.setScalar(p > 0.55 && p < 0.8 ? 0.001 : p >= 0.8 ? max(0.001, ease((p - 0.8) / 0.2)) : 1); }),
    turn,
  }, [-0.85, 0.06], ["shoot", 0], { light: 1.2 }),
  e(52, "home", "brass-balance-scale", "Brass Balance Scale", "A tall brass weighing scale with two pans on chains. The pans stay level when the beam tips.", from("zodiac", "brassBalance"), { weigh: act("Weigh", 4, (m, P) => m.tilt(sin(P) * 0.24)), settle: act("Settle", 3, (m, P, p) => m.tilt(sin(P * 4) * 0.2 * (1 - p) * clamp01(p * 8))) }, [0.25, 0.08], ["weigh", 0.1], { light: 1.15 }),
  e(52, "home", "copper-kalasam", "Copper Kalasam with Coconut", "A hammered copper pot with mango leaves and a coconut, set out for a good start.", from("zodiac", "kalasam"), { lift: act("Lift the coconut", 3, (m, P, p) => { m.top.position.y = hold(p) * 0.35; }), turn }, [0.3, 0.15], ["turn", 0], { light: 1.2 }),
  e(52, "home", "kuthuvilakku-lamp", "Brass Oil Lamp (Kuthuvilakku)", "A tall brass lamp of South Indian homes and temples with five small flames.", from("temple", "lampStand"), { burn, turn }, [0.3, 0.1], ["burn", 0], { light: 1.15 }),
  e(52, "home", "biryani-handi", "Biryani in a Brass Pot", "A brass pot of chicken biryani with egg, mint and fried onion under a lid that opens.", from("temple", "handi"), { open: act("Open the lid", 4, (m, P, p) => m.open(hold(p) * 0.95, 0)), turn: act("Turn, lid closed", 6, (m, P) => { m.open(0, 0); m.group.rotation.y = P; }) }, [0.25, 0.5], ["open", 0.5], { light: 1.15 }),
  e(52, "home", "coconut-broom", "Coconut Stick Broom", "The stiff broom of Tamil homes, tied from the thin ribs of coconut leaves.", lift(from("temple", "broom"), 1.12), { sweep: act("Sweep", 1.2, (m, P) => { m.inner.rotation.z = sin(P) * 0.3; }), turn }, [0.3, 0.05], ["sweep", 0.1]),
  e(52, "home", "gift-parcel", "Gift Parcel with Ribbon", "A brown card parcel with a red ribbon and bow. The lid lifts off.", from("temple", "parcel"), { open: act("Open", 4, (m, P, p) => m.lid(hold(p))), turn }, [0.5, 0.3], ["turn", 0]),
  e(52, "home", "leather-suitcase", "Old Leather Suitcase", "A brown travel case with dark straps, brass buckles and worn corners.", from("temple", "leatherCase"), { hop: act("Hop", 1.4, (m, P) => { m.group.position.y = max(0, sin(P)) * 0.18; m.group.rotation.z = sin(P * 2) * 0.05; }), turn }, [0.45, 0.2], ["turn", 0], { light: 1.15 }),
  e(52, "home", "news-microphone", "News Reporter Microphone", "A black microphone with a foam ball and a red NEWS box, as held out by reporters.", from("temple", "mic"), { talk: act("Hold out", 2, (m, P) => { m.group.rotation.x = 0.2 + sin(P) * 0.12; m.group.rotation.z = sin(P) * 0.08; }), turn }, [0.35, 0.1], ["turn", 0], { light: 1.4 }),
  e(52, "fantasy", "king-crown", "King's Gold Crown", "A gold crown with red and green stones and dark red velvet inside.", from("temple", "kingCrown"), { turn, float: act("Float", 3, (m, P) => { m.group.position.y = 0.06 + sin(P) * 0.05; }) }, [0.3, 0.2], ["turn", 0]),
  e(52, "science", "saturn-rings", "Saturn with Rings", "The planet Saturn with its cloud bands and wide rings. Not to scale with other planets.", lift(from("temple", "ringed"), 0.5), { spin: act("Spin", 6, (m, P) => { m.body.rotation.y = P; m.inner.rotation.z = 0.35 + sin(P) * 0.03; }), tilt: act("Tilt", 5, (m, P) => { m.inner.rotation.x = 0.35 + sin(P) * 0.35; }) }, [0.2, 0.12], ["spin", 0]),
  e(52, "history", "zodiac-disc", "Bronze Zodiac Disc", "A bronze wheel with a sun in the middle and the twelve zodiac signs around it.", lift(from("temple", "disc", 1), 1.08), { spin: act("Spin", 12, (m, P) => { m.inner.rotation.z = -P; }), swing: act("Swing", 4, (m, P) => { m.inner.rotation.y = sin(P) * 0.5; }) }, [0.15, 0.03], ["spin", 0], { glbTexture: 1024, light: 1.2 }),
  e(50, "animals", "water-buffalo", "Indian Water Buffalo", "A dark water buffalo with ridged horns swept back, a nose rope and a brass bell. It gallops.", from("ny50", "buffalo"), { gallop: act("Gallop", 1.08, (m, P, p) => m.gallop(p * m.period * 2)), look: act("Look around", 4, (m, P) => { m.head.rotation.y = sin(P) * 0.35; m.neck.rotation.y = sin(P) * 0.12; }) }, [0.85, 0.08], ["look", 0], { light: 1.5 }),
  e(50, "characters", "sack-thief", "Running Thief with a Sack", "A barefoot thief in a striped shirt with a cloth over his face and a gunny sack on his back.", from("ny50", "sackThief"), { run: act("Run", 0.985, (m, P, p) => m.run(p * 0.98495 * 1, 0)), look: act("Run and look back", 1.97, (m, P, p) => m.run(p * 0.98495 * 2, sin(P) * 0.6)) }, [0.85, 0.05], ["run", 0.1]),
  e(53, "history", "janus-bust", "Two-Faced Janus Bust", "The Roman god of beginnings and doors in marble: one bearded face looks back, the other ahead.", from("ny53", "janusBust"), { turn, sides: act("Show both faces", 5, (m, P) => { m.group.rotation.y = (0.5 - 0.5 * cos(P)) * PI * 0.5; }) }, [0.3, 0.05], ["turn", 0]),
  e(53, "history", "julius-caesar-bust", "Julius Caesar Bust", "A marble bust of Julius Caesar with a gilded laurel wreath and a toga over the shoulder.", from("ny53", "caesarBust"), { turn, wreath: act("Lift the wreath", 4, (m, P, p) => { m.wreath.position.y += hold(p) * 0.4; }) }, [0.3, 0.05], ["turn", 0]),
  e(53, "history", "gold-laurel-wreath", "Gold Laurel Wreath", "The wreath of a Roman winner: gilded laurel leaves and berries on a ring open at the front.", lift(from("ny53", "laurel"), 0.12), { turn, tilt: act("Tilt", 4, (m, P) => { m.inner.rotation.x = 0.35 - 0.35 * cos(P); }) }, [0.2, 0.55], ["turn", 0]),
  e(53, "history", "roman-consul-chair", "Roman Consul's Chair", "The curule chair: an ivory folding seat with curved legs, gold rosettes and a red cushion.", from("ny53", "curuleChair"), { turn, hop: act("Hop", 1.4, (m, P) => { m.group.position.y = max(0, sin(P)) * 0.14; }) }, [0.5, 0.2], ["turn", 0]),
  e(53, "history", "roman-toga-stand", "Roman Toga on a Stand", "A white toga with a purple edge, laid in deep folds over a wooden stand.", from("ny53", "togaStand"), { turn, sway: act("Sway", 3, (m, P) => { m.group.rotation.z = sin(P) * 0.02; m.group.rotation.y = sin(P) * 0.2; }) }, [0.35, 0.08], ["turn", 0]),
  e(53, "history", "bronze-fire-bowl", "Bronze Fire Bowl on Legs", "A Roman brazier: a bronze bowl of fire on three curved legs.", from("ny53", "brazier"), { burn, turn }, [0.3, 0.15], ["burn", 0], { light: 1.2 }),
  e(53, "history", "corinthian-column", "Corinthian Marble Column", "A fluted marble column with two rows of leaves at the top, as in Roman temples.", from("ny53", "column"), { turn, rise: act("Rise", 4, (m, P, p) => { m.group.position.y = -0.4 * (1 - hold(p)); }) }, [0.3, 0.05], ["turn", 0]),
  e(53, "home", "goose-quill-pen", "Goose Quill Pen", "A white goose feather cut to a nib, the pen of old letters and books.", from("ny53", "quill"), { write: act("Write", 2, (m, P) => { m.group.rotation.set(sin(P * 2) * 0.05, 0, -0.35 + sin(P * 4) * 0.05); m.group.position.x = -cos(P) * 0.06; }), turn }, [0.3, 0.1], ["write", 0.1]),
  e(53, "home", "old-inkwell", "Old Pewter Inkwell", "A small round pewter pot of black ink, for a quill pen.", from("ny53", "inkwell"), { turn, slide: act("Slide", 3, (m, P) => { m.group.position.x = sin(P) * 0.05; }) }, [0.3, 0.4], ["turn", 0], { light: 1.3 }),
  e(53, "home", "beeswax-candle", "Beeswax Candle", "A pale yellow candle with wax drips and a small flame that flickers.", from("ny53", "candle"), { burn, turn }, [0.3, 0.12], ["burn", 0]),
  e(53, "home", "old-leather-book", "Old Leather Book", "A thick brown book with a worn leather cover and yellowed pages.", from("ny53", "oldBook"), { turn, hop: act("Hop", 1.4, (m, P) => { m.group.position.y = max(0, sin(P)) * 0.08; }) }, [0.6, 0.4], ["turn", 0], { light: 1.2 }),
  e(53, "party", "cherry-cream-cake", "Chocolate Drip Cherry Cake", "A cream cake with dark chocolate running down, cherries on top and lit candles.", from("ny53", "cake"), { burn, turn }, [0.3, 0.25], ["burn", 0]),
  e(53, "buildings", "english-stone-church", "Old English Stone Church", "A stone church with a square tower, a tall spire and lit pointed windows.", from("ny53", "church"), { turn, rise: act("Rise", 4, (m, P, p) => { m.group.scale.y = 0.1 + 0.9 * hold(p); }) }, [0.6, 0.15], ["turn", 0], { light: 1.2 }),
  e(54, "birds", "masked-booby", "Masked Booby Seabird", "A white seabird of the Pacific islands with a black mask, dark wing tips and a yellow bill.", from("ny54", "booby"), {
    look: act("Look around", 5, (m, P) => { m.head.rotation.set(0.05 + sin(P * 2) * 0.06, sin(P) * 0.6, sin(P + 1) * 0.1); }),
    wings: act("Shake the wings", 2, (m, P, p) => { const u = sin(p * PI); m.wings.forEach((w, i) => { w.rotation.z = (i ? 1 : -1) * u * (0.3 + 0.12 * sin(P * 5)); }); m.head.rotation.x = 0.1 * u; }),
  }, [0.6, 0.05], ["look", 0]),
  ...[[false, "outrigger-canoe", "Pacific Outrigger Canoe", "A dugout canoe of the Pacific islands with a side float, two seats, paddles and a lantern."], [true, "sailing-outrigger-canoe", "Sailing Outrigger Canoe", "An island canoe with a side float and a woven three-cornered sail."]].map(([sail, id, en, about]) => e(54, "transport", id, en, about, from("ny54", "canoe", { sail }), {
    rock: act("Rock on the waves", 4, (m, P) => { m.group.position.y = 0.05 + sin(P) * 0.05; m.group.rotation.z = sin(P) * 0.04; m.group.rotation.x = sin(P + 1) * 0.03; }), turn,
  }, [0.8, 0.25], ["rock", 0])),
  e(51, "home", "gym-treadmill", "Gym Treadmill", "A running machine with a black belt, hand rails and a console.", from("ny51", "treadmill"), { turn, hop }, [0.6, 0.2], ["turn", 0], { light: 1.3 }),
  e(51, "home", "hex-dumbbell", "Rubber Hex Dumbbell", "A 10 kg gym dumbbell with rubber heads and a knurled steel grip.", lift(from("ny51", "dumbbell"), 0.06), { turn, hop }, [0.5, 0.3], ["turn", 0], { light: 1.6 }),
  e(51, "home", "loaded-barbell", "Loaded Gym Barbell", "A steel bar with heavy round plates on both sides.", lift(from("ny51", "barbell"), 0.225), { lift: act("Lift", 3, (m, P, p) => { m.group.position.y += hold(p) * 0.5; }), turn }, [0.5, 0.15], ["turn", 0], { light: 1.6 }),
  e(51, "home", "iron-kettlebell", "Cast-Iron Kettlebell", "A round black iron weight with a thick handle.", from("ny51", "kettlebell"), { swing: act("Swing", 2, (m, P) => { m.group.rotation.x = sin(P) * 0.35; m.group.position.y += 0.06; }), turn }, [0.5, 0.15], ["turn", 0], { light: 1.6 }),
  e(51, "home", "red-running-shoe", "Red Running Shoe", "A red running shoe with laces and a thick white sole.", from("ny51", "shoe"), { turn, hop }, [1.1, 0.25], ["turn", 0]),
  e(51, "home", "steel-water-bottle", "Blue Steel Water Bottle", "A steel bottle with a blue coat and a black cap with a loop.", from("ny51", "bottle"), { turn, hop }, [0.4, 0.15], ["turn", 0]),
  e(51, "home", "canvas-gym-bag", "Canvas Gym Bag", "A dark blue gym bag with straps and a zip on top.", from("ny51", "gymBag"), { turn, hop }, [0.5, 0.25], ["turn", 0], { light: 1.4 }),
  e(51, "home", "brass-alarm-clock", "Brass Twin-Bell Alarm Clock", "An old brass alarm clock with two bells and a hammer between them.", from("ny51", "brassClock"), { ring: act("Ring", 1.2, (m, P) => { m.ring(sin(P * 9)); m.group.rotation.z = sin(P * 9) * 0.02; }), day: act("Hands go round", 6, (m, P, p) => { m.hands(5 + p * 12); }), turn }, [0.35, 0.08], ["turn", 0]),
  e(51, "home", "chilli-bajji", "Chilli Bajji", "A long green chilli fried in golden batter, the tea-shop snack.", lift(from("ny51", "bajji", 0), 0.06), { turn, hop }, [0.5, 0.45], ["turn", 0]),
  e(51, "home", "iron-kadai-stove", "Iron Kadai on a Gas Flame", "A black iron pan full of hot oil on a blue gas ring.", async () => { const m = (await import("/kit/ny51.js")).kadai(), g = m.group; g.traverse((o) => { if (o.isInstancedMesh) o.visible = false; }); return web({ group: g }); }, { turn, hop }, [0.5, 0.45], ["turn", 0], { light: 1.4 }),
  e(51, "home", "clay-money-box", "Clay Money Box (Undiyal)", "The round clay undiyal of Tamil homes, with white kolam lines and a slot for coins.", async () => { const m = await (await import("/kit/ny51.js")).undiyal(); m.smash(-1); return web({ group: m.group }); }, { shake: act("Shake", 1.6, (m, P, p) => { m.group.rotation.z = sin(P * 4) * 0.12 * sin(p * PI); }), turn }, [0.3, 0.2], ["turn", 0]),
  e(51, "home", "brass-padlock", "Brass Padlock", "A heavy brass padlock with a steel shackle that opens.", lift(from("ny51", "padlock"), 0.29), { unlock: act("Unlock", 3, (m, P, p) => { m.open(hold(p)); }), turn }, [0.4, 0.1], ["turn", 0]),
  e(51, "home", "milk-packet", "Milk Packet", "A half-litre plastic milk packet with a blue print, as sold every morning in Tamil Nadu.", from("ny51", "milkPacket"), { turn, hop }, [0.25, 0.08], ["turn", 0]),
  e(51, "home", "steel-milk-tumbler", "Steel Tumbler of Milk", "A shining steel tumbler full of milk.", from("ny51", "tumbler"), { turn, hop }, [0.3, 0.4], ["turn", 0]),
  e(51, "buildings", "babylon-ziggurat", "Babylon Ziggurat", "A stepped mud-brick temple of old Babylon with a long stair to the shrine on top.", from("ny51", "brickZiggurat"), { turn, rise: act("Rise", 4, (m, P, p) => { m.group.scale.y = 0.05 + 0.95 * hold(p); }) }, [0.6, 0.3], ["turn", 0], { light: 1.2 }),
  e(51, "history", "barley-sack", "Open Sack of Barley", "A hessian sack rolled open at the top and full of barley.", from("ny51", "sack", true), { turn, hop }, [0.4, 0.4], ["turn", 0]),
  e(51, "history", "clay-storage-jar", "Clay Storage Jar", "A clay jar with two handles and dark bands, for oil or grain.", from("ny51", "clayJar"), { turn, hop }, [0.35, 0.15], ["turn", 0]),
  e(51, "history", "babylon-sun-disc", "Golden Sun Disc of Shamash", "The sign of the Babylonian sun god: a gold disc with four points and four wavy rays.", lift(from("ny51", "sunDisc"), 0.5), { turn, spin: act("Spin", 5, (m, P) => { m.inner.rotation.z = P; }) }, [0.25, 0.05], ["turn", 0]),
];