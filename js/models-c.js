/** The models from Shorts 38 to 49. Same entry shape as models.js (explained at its top), plus `kind`. */
import { clamp01, ease, lerp, win } from "/core.js";

const { sin, cos, abs, PI, max, sqrt } = Math;
const act = (en, dur, pose) => ({ en, dur, pose });
const TAU = PI * 2;

export const VIDEOS_C = {
  38: "Why does a kattumaram never sink?",
  39: "Why is there a stone box under the lake?",
  40: "Why are there palmyra trees on every lake bank?",
  41: "Why did one village need two ponds?",
  42: "Why does a Toda hut have such a tiny door?",
  43: "Why did pearl divers jump with a heavy stone?",
  44: "The temple that was carved from top to bottom",
  45: "The book written without ink",
  46: "Why do they put Swamimalai statues in fire?",
  47: "How was the big temple of Thanjavur built without a crane?",
  48: "How was the Sabarimala temple built on a forest hill?",
  49: "Will a lift fall if its rope breaks?",
};

/** One entry: file = the prop file, fn = its builder. */
const prop = (video, kind, id, en, about, file, fn, actions, view, thumb, more = {}) => ({
  id, group: "props", kind, light: 1.5, en, about, video, make: async () => (await FILES[file]())[fn](), actions, view, thumb: { action: thumb[0], p: thumb[1] }, ...more,
});
const FILES = {
  boats: () => import("./props/wooden-boats.js"),
  trees: () => import("./props/trees.js"),
  village: () => import("./props/village.js"),
  toda: () => import("./props/toda-frame.js"),
  pearl: () => import("./props/pearl-diving.js"),
  rathas: () => import("./props/rathas.js"),
  book: () => import("./props/palm-book.js"),
  wax: () => import("./props/lost-wax.js"),
  thanjavur: () => import("./props/thanjavur.js"),
  sabarimala: () => import("./props/sabarimala.js"),
  lift: () => import("./props/lift.js"),
};

const turn = (part, dur = 8) => act("Turn", dur, (m, P) => { m[part].rotation.y += P; });
/** Up and back down again: 0 → 1 → 0, with a pause at the top. */
const there = (p, a = 0.06, b = 0.94, f = 0.28) => win(p, a, b, f, f);
/** Flames flicker: whole multiples of P, a different beat for each. */
const flicker = (list, P) => list.forEach((f, i) => {
  const s = 1 + 0.1 * sin(P * (4 + (i % 3)) + i * 1.9) + 0.05 * sin(P * 9 + i);
  f.scale.set(f.scale.x / sqrt(s), f.scale.y * s, f.scale.z / sqrt(s));
});

const float = act("Float", 4, (m, P) => { m.boat.position.y += 0.05 + sin(P) * 0.05; m.boat.rotation.set(sin(P + 1) * 0.04, 0, sin(P) * 0.03); });
const wave = act("Ride a wave", 4, (m, P) => { m.boat.position.y += 0.4 - cos(P) * 0.4; m.boat.rotation.set(sin(P * 2) * 0.05, 0, sin(P) * 0.2); });

/** The rock is cut away from the top down, then closes up again for the next round. */
const carve = act("Carve it from the rock", 9, (m, P, p) => { m.rock.scale.y = lerp(1, 0.02, ease(clamp01((p - 0.06) / 0.6)) * (1 - ease(clamp01((p - 0.92) / 0.08)))); });
const ratha = (id, en, about, fn, view = [0.5, 0.16]) => prop(44, "history", id, en, about, "rathas", fn, { turn: turn("all", 10), carve }, view, ["turn", 0]);

/** Lift: one bounce that dies out. */
const settle = (t) => (t < 0 ? 0 : Math.exp(-5 * t) * cos(t * 26));

const list = [
  // ───────────── 38 ─────────────
  prop(38, "transport", "wooden-boat", "Hollow Wooden Boat", "A boat like this floats because it is hollow. If a big wave fills it with water, it sinks.", "boats", "woodenBoat", { float, wave }, [0.6, 0.38], ["float", 0]),
  prop(38, "transport", "sailing-catamaran", "Sailing Catamaran", "The English word catamaran comes from the Tamil word kattumaram, which means tied wood.", "boats", "catamaran", {
    sail: act("Sail", 4, (m, P) => { m.boat.position.y += 0.1 + sin(P) * 0.08; m.boat.rotation.set(0.05 + sin(P + 1) * 0.03, 0, sin(P) * 0.025); m.main.rotation.y = 0.16 + sin(P) * 0.04; }),
    turn: turn("boat"),
  }, [0.75, 0.12], ["sail", 0], { light: 1.1 }),
  // ───────────── 39 ─────────────
  prop(39, "nature", "coconut-tree", "Coconut Tree", "A tall palm with a bent trunk and long leaves like feathers. It grows beside lakes and fields.", "trees", "coconutTree", {
    sway: act("Sway", 4, (m, P) => { m.tree.rotation.z = sin(P) * 0.02; m.fronds.forEach((f, i) => { f.rotation.z += sin(P + i * 1.7) * 0.05; f.rotation.x += sin(P * 2 + i) * 0.03; }); }),
    storm: act("Strong wind", 3, (m, P) => { m.tree.rotation.z = -0.07 + sin(P) * 0.04; m.fronds.forEach((f, i) => { f.rotation.z += sin(P * 2 + i * 1.7) * 0.12; f.rotation.x += sin(P * 3 + i * 2.3) * 0.12; }); }),
    drop: act("Drop a coconut", 4, (m, P, p) => {
      const n = m.nuts[0], x0 = n.position.x, y0 = n.position.y, t = clamp01((p - 0.12) / 0.2), b = clamp01((p - 0.32) / 0.16), roll = clamp01((p - 0.32) / 0.4);
      if (p > 0.86) { n.scale.setScalar(max(0.0001, clamp01((p - 0.88) / 0.09))); return; } // a new one grows
      n.position.set(x0 + roll * 0.9, lerp(y0, 0.24, t * t) + (b > 0 && b < 1 ? sin(b * PI) * 0.8 : 0), n.position.z);
      n.rotation.z = -roll * 4;
      n.scale.setScalar(max(0.0001, 1 - clamp01((p - 0.8) / 0.05)));
    }),
  }, [0.3, 0.1], ["sway", 0], { light: 2 }),
  // ───────────── 40 ─────────────
  prop(40, "nature", "palmyra-tree", "Palmyra Tree", "Rows of palmyra trees were planted on lake banks. People say their many roots hold the soil like a net.", "trees", "palmyraTree", {
    sway: act("Sway", 4, (m, P) => { m.tree.rotation.z = sin(P) * 0.012; m.crown.rotation.set(sin(P + 1) * 0.03, sin(P) * 0.04, sin(P) * 0.04); }),
    storm: act("Strong wind", 2.4, (m, P) => { m.tree.rotation.z = -0.03 + sin(P) * 0.02; m.crown.rotation.set(sin(P * 2) * 0.05, sin(P) * 0.12, -0.08 + sin(P * 2 + 1) * 0.07); }),
  }, [0.3, 0.1], ["sway", 0], { light: 2 }),
  prop(40, "nature", "mango-tree", "Mango Tree", "A wide shade tree with a thick round crown. Lake banks got palmyra trees instead.", "trees", "mangoTree", {
    sway: act("Sway", 4, (m, P) => { m.crown.rotation.set(sin(P + 1) * 0.012, 0, sin(P) * 0.02); m.fruits.forEach((f, i) => { f.rotation.z = sin(P + i) * 0.12; }); }),
    shake: act("Shake the tree", 2, (m, P) => { m.tree.rotation.z = sin(P * 4) * 0.008; m.crown.rotation.z = sin(P * 4) * 0.022; m.fruits.forEach((f, i) => { f.rotation.set(sin(P * 4 + i * 2) * 0.2, 0, sin(P * 4 + i) * 0.3); }); }),
  }, [0.3, 0.1], ["sway", 0], { light: 2 }),
  // ───────────── 41 ─────────────
  prop(41, "history", "ooruni-pond", "Ooruni Drinking Pond", "A pond only for drinking water. A fence keeps the cattle out, and nobody bathes or washes in it.", "village", "ooruni", {
    fill: act("Fill with rain", 6, (m, P, p) => { m.water.position.y = lerp(-1.25, -0.18, there(p, 0.04, 0.98, 0.45)); }),
    fence: act("Put up the fence", 5, (m, P, p) => { m.fence.scale.y = max(0.01, there(p, 0.05, 0.97, 0.3)); }),
  }, [0.55, 0.62], ["fill", 0.5]),
  prop(41, "home", "village-house", "Village House", "A small house with mud walls and a thick grass roof.", "village", "villageHouse", {
    door: act("Open the door", 4, (m, P, p) => { m.door.rotation.y = -1.75 * there(p); }),
    roof: act("Lift the roof", 5, (m, P, p) => { m.roof.position.y += 1.3 * there(p); }),
  }, [0.5, 0.16], ["door", 0]),
  prop(41, "history", "lever-well", "Lever Pole Well", "The etram: a heavy stone on one end of the pole helps you lift the full water pot on the other end.", "village", "leverWell", {
    draw: act("Draw water", 5, (m, P, p) => { const u = there(p, 0.05, 0.95, 0.3); m.pose(lerp(0.26, -0.22, u)); m.hang.rotation.z = sin(P * 3) * 0.03 * (1 - u); }),
    swing: act("Swing", 3, (m, P) => { m.pose(0.2 + sin(P) * 0.05); m.hang.rotation.z = sin(P) * 0.09; }),
  }, [0.35, 0.16], ["swing", 0]),
  prop(41, "home", "washing-stone", "Washing Stone", "Clothes were washed on a slanted stone at the old pond, never at the drinking pond.", "village", "washingStone", {
    beat: act("Beat the cloth", 2, (m, P, p) => { const u = max(0, sin(P * 2)); const c = m.clothes[3]; c.position.y += u * 0.45; c.position.z += u * 0.1; c.rotation.x -= u * 0.9; }),
    stack: act("Lift the clothes", 5, (m, P, p) => { m.clothes.forEach((c, i) => { c.position.y += there(p, 0.05 + (3 - i) * 0.05, 0.95 - (3 - i) * 0.05, 0.2) * (0.12 + i * 0.13); }); }),
  }, [0.45, 0.35], ["stack", 0]),
  prop(41, "home", "towel-and-brass-pot", "Towel and Brass Pot", "Folded towels and a small brass pot, left on the pond step while bathing.", "village", "bathingThings", {
    pour: act("Pour", 4, (m, P, p) => { const u = there(p); m.chombu.position.y += u * 0.16; m.chombu.rotation.z = -1.7 * ease(clamp01(u * 1.4 - 0.4)); }),
    lift: act("Lift the towels", 4, (m, P, p) => { const u = there(p); m.cloth.position.y += u * 0.18; m.cloth.rotation.y = u * 0.5; m.towel.position.y += u * 0.07; }),
  }, [0.35, 0.4], ["pour", 0]),
  prop(41, "history", "ox-yoke", "Ox Yoke", "A wooden bar that rests on the necks of two bulls, so that they can pull together.", "village", "oxYoke", {
    lift: act("Lift", 4, (m, P, p) => { const u = there(p); m.yoke.position.y += u * 0.35; m.yoke.rotation.y = u * 0.5; }),
    pull: act("Pull", 3, (m, P) => { m.yoke.position.y += 0.06; m.yoke.position.z = sin(P) * 0.05; m.yoke.rotation.set(sin(P) * 0.12, sin(P * 2) * 0.05, sin(P * 2) * 0.04); }),
  }, [0.45, 0.25], ["lift", 0]),
  // ───────────── 42 ─────────────
  prop(42, "buildings", "toda-hut-frame", "Toda Hut Bamboo Frame", "Thick bamboo is bent like a bow, thin bamboo is tied over it with cane, and then the grass goes on.", "toda", "todaFrame", {
    build: act("Build the frame", 7, (m, P, p) => {
      const out = 1 - ease(clamp01((p - 0.9) / 0.1)), at = (a, b) => max(0.002, ease(clamp01((p - a) / (b - a))) * out);
      m.arches.forEach((o, i) => { o.scale.y = at(0.02 + i * 0.05, 0.2 + i * 0.05); });
      m.canes.forEach((o, i) => { o.scale.setScalar(at(0.3 + i * 0.012, 0.42 + i * 0.012)); });
      m.hoops.forEach((o, i) => { o.scale.setScalar(at(0.52 + i * 0.009, 0.62 + i * 0.009)); });
      m.ties.forEach((o) => { o.scale.setScalar(at(0.7, 0.78)); });
    }),
    apart: act("Take it apart", 5, (m, P, p) => { const u = there(p); m.hoops.forEach((o) => { o.position.y += u * 1.3; }); m.canes.forEach((o, i) => { o.position.y += u * 0.55; }); m.ties.forEach((o) => { o.position.y += u * 0.25; }); }),
  }, [0.65, 0.2], ["apart", 0]),
  // ───────────── 43 ─────────────
  prop(43, "transport", "pearl-diving-boat", "Pearl Diving Boat", "Men in the boat held the ropes. They pulled up the stone, then the diver and the basket of oysters.", "pearl", "pearlBoat", {
    haul: act("Haul the ropes", 6, (m, P, p) => { m.set(0, 0.2 - 0.32 * there(p, 0.02, 0.6, 0.22) + 0.16 * there(p, 0.55, 0.98, 0.15)); m.set(1, 0.02 + 0.26 * there(p, 0.4, 0.95, 0.22)); }),
    float: act("Float", 4, (m, P) => { m.boat.position.y += 0.05 + sin(P) * 0.05; m.boat.rotation.set(sin(P + 1) * 0.035, 0, sin(P) * 0.025); }),
  }, [0.45, 0.26], ["float", 0]),
  prop(43, "history", "pearl-diver-stone", "Pearl Diver's Stone", "A granite stone of about 8 to 10 kg. The diver stood on it, and it pulled him down to the sea floor in seconds.", "pearl", "divingStone", {
    sink: act("Sink", 4, (m, P, p) => { m.swing.position.y += 0.55 * (1 - ease(clamp01(p / 0.4))) + 0.55 * ease(clamp01((p - 0.62) / 0.38)); m.swing.rotation.y = sin(P) * 0.4; }),
    swing: act("Swing", 2.6, (m, P) => { m.swing.position.y += 0.05; m.swing.rotation.z = sin(P) * 0.22; }),
  }, [0.35, 0.18], ["swing", 0]),
  prop(43, "history", "oyster-basket", "Basket of Oysters", "The diver had about one minute on the sea floor to fill a basket with pearl oysters.", "pearl", "pearlBasket", {
    fill: act("Fill it", 6, (m, P, p) => { m.oysters.forEach((o, i) => { const a = 0.04 + i * 0.045, u = ease(clamp01((p - a) / 0.1)), out = ease(clamp01((p - 0.93) / 0.07)); o.position.y += (1 - u) * 0.3; o.scale.multiplyScalar(max(0.001, clamp01((p - a) / 0.02) * (1 - out))); }); }),
    swing: act("Swing", 3, (m, P) => { m.basket.position.y += 0.06; m.basket.rotation.set(sin(P + 1) * 0.06, 0, sin(P) * 0.13); }),
  }, [0.4, 0.5], ["swing", 0]),
  prop(43, "nature", "pearl-oyster", "Oyster and Pearl", "A pearl grows inside an oyster, layer over layer.", "pearl", "pearlOyster", {
    open: act("Open the shell", 5, (m, P, p) => { m.lid.rotation.x = -1.15 * there(p, 0.05, 0.97, 0.22); }),
    pearl: act("Show the pearl", 5, (m, P, p) => { const u = there(p); m.pearl.position.y += u * 0.035; m.pearl.rotation.y = P * 2; m.pearl.scale.setScalar(1 + u * 0.4); }),
  }, [0.3, 0.5], ["pearl", 0], { light: 1.3 }),
  // ───────────── 44 ─────────────
  ratha("dharmaraja-ratha", "Dharmaraja Ratha", "A temple at Mamallapuram cut from one single rock, from the top down. It is about 11 metres tall.", "dharmaraja"),
  ratha("bhima-ratha", "Bhima Ratha", "A long temple at Mamallapuram with a roof like a covered wagon, cut from one rock.", "bhimaRatha", [0.45, 0.2]),
  ratha("draupadi-ratha", "Draupadi Ratha", "A small square shrine at Mamallapuram. Its stone roof is shaped like the roof of a grass hut.", "draupadiRatha"),
  ratha("nakula-sahadeva-ratha", "Nakula Sahadeva Ratha", "This Mamallapuram temple is round at the back, like the back of an elephant.", "nakulaRatha", [0.7, 0.2]),
  ratha("mamallapuram-stone-elephant", "Mamallapuram Stone Elephant", "A life-size elephant cut from one rock. It stands beside the rathas.", "stoneElephant", [0.85, 0.12]),
  ratha("mamallapuram-stone-lion", "Mamallapuram Stone Lion", "A stone lion that sits near the rathas, cut from the rock like the temples.", "stoneLion", [0.6, 0.1]),
  // ───────────── 45 ─────────────
  prop(45, "history", "palm-leaf-bundle", "Tied Palm Leaf Book", "Holes in the leaves, a cord through them and a wooden board on each side make a book.", "book", "palmLeafBook", {
    open: act("Fan out the leaves", 6, (m, P, p) => { const u = there(p, 0.1, 0.92, 0.3), b = there(p, 0.02, 0.99, 0.1), n = m.leaves.length; m.band.scale.setScalar(max(0.001, 1 - b)); m.leaves.forEach((l, i) => { l.rotation.y = -u * 1.15 * ((i + 1) / n); l.position.y += u * i * 0.0006; }); m.top.position.y += u * 0.012; m.top.rotation.y = -u * 1.45; }),
    lift: act("Lift the board", 4, (m, P, p) => { const u = there(p, 0.12, 0.9, 0.25), b = there(p, 0.02, 0.99, 0.1); m.band.scale.setScalar(max(0.001, 1 - b)); m.top.position.y += u * 0.05; m.top.position.z -= u * 0.06; m.top.rotation.x = -u * 0.5; }),
  }, [0.35, 0.6], ["open", 0.5], { glbTexture: 768 }),
  prop(45, "history", "iron-stylus", "Iron Stylus", "The ezhuthani. Its sharp iron tip cut thin letters into a palm leaf, without any ink.", "book", "ironStylus", {
    show: act("Lift and turn", 5, (m, P, p) => { const u = there(p, 0.04, 0.96, 0.2); m.lie.position.y += u * 0.06; m.pen.rotation.y = TAU * 2 * ease(clamp01((p - 0.2) / 0.6)); }),
    write: act("Write", 4, (m, P, p) => { const u = there(p, 0.03, 0.97, 0.14); m.lie.position.x += u * (0.05 + (p - 0.5) * 0.09 + sin(P * 10) * 0.004); m.lie.position.z += u * (0.05 + cos(P * 10) * 0.003); m.lie.rotation.z += u * 0.75; m.lie.position.y -= u * 0.013; }),
  }, [0.25, 0.4], ["show", 0], { light: 1.7 }),
  prop(45, "history", "soot-lamp", "Lamp for Making Soot", "The flame blackens the clay plate above it. That soot, mixed with oil, made the letters black.", "book", "sootLamp", {
    burn: act("Burn", 2, (m, P) => flicker([m.flame, m.core], P)),
    plate: act("Lift the plate", 5, (m, P, p) => { const u = there(p); m.plate.position.y += u * 0.07; m.plate.rotation.x = -1.0 * ease(clamp01(u * 1.3 - 0.3)); flicker([m.flame, m.core], P * 2); }),
  }, [0.3, 0.16], ["burn", 0]),
  prop(45, "history", "soot-bowl", "Bowl of Soot and Oil", "Soot is mixed with oil and rubbed over the leaf. It stays only in the scratched letters.", "book", "sootBowlSet", {
    dab: act("Dip the cloth", 3, (m, P) => { const u = 0.5 - 0.5 * cos(P); m.pad.position.y += 0.05 * u - 0.004 * (1 - u); m.pad.rotation.y = sin(P) * 0.4; }),
    wipe: act("Wipe", 4, (m, P, p) => { const u = there(p, 0.03, 0.97, 0.2); m.pad.position.x += u * (0.075 + sin(P * 4) * 0.018); m.pad.position.y += sin(clamp01(u) * PI) * 0.03 - u * 0.027; }),
  }, [0.35, 0.45], ["dab", 0.06]),
  // ───────────── 46 ─────────────
  prop(46, "history", "wax-figure", "Wax Lamp Lady", "Every statue starts as a wax figure. The wax funnel under it is the way out for the melted wax.", "wax", "waxFigure", {
    turn: act("Turn", 8, (m, P) => { m.figure.rotation.y = P; m.tool.position.x += 0.06; }),
    carve: act("Carve", 4, (m, P) => { m.tool.position.y += sin(P) * 0.09; m.tool.position.x += 0.012 + abs(sin(P * 6)) * 0.01; m.tool.position.z += sin(P * 6) * 0.004; m.tool.rotation.z += sin(P * 6) * 0.1; }),
  }, [0.25, 0.1], ["carve", 0], { light: 2 }),
  prop(46, "history", "wax-melting-pot", "Wax Melting Pot", "Beeswax, a tree resin and a little oil are melted together to make the wax for a statue.", "wax", "waxPot", {
    mix: act("Drop in the wax", 6, (m, P, p) => {
      const go = (o, a) => { const u = ease(clamp01((p - a) / 0.22)), back = ease(clamp01((p - 0.88) / 0.1)), s = 1 - clamp01((u - 0.8) / 0.2), at = m.pot.position; o.position.set(lerp(o.position.x, at.x, u * (1 - back)), lerp(o.position.y, at.y + 0.08, u * (1 - back)) + sin(u * PI) * 0.14, lerp(o.position.z, at.z, u * (1 - back))); o.scale.setScalar(max(0.001, max(s, back))); };
      go(m.cake, 0.05); m.lumps.forEach((l, i) => go(l, 0.32 + i * 0.03));
      const c = there(p, 0.05, 0.97, 0.2); m.melt.position.y += c * 0.012;
    }),
    oil: act("Pour the oil", 4, (m, P, p) => { const u = there(p, 0.04, 0.96, 0.24); m.cup.position.x += u * 0.13; m.cup.position.y += u * 0.24; m.cup.position.z += u * 0.08; m.cup.rotation.z = -1.3 * ease(clamp01(u * 1.6 - 0.6)); }),
  }, [0.2, 0.5], ["mix", 0]),
  prop(46, "history", "clay-mould-on-fire", "Clay Mould on the Fire", "The heat melts the wax inside the clay. It runs out and leaves an empty space shaped like the statue.", "wax", "mouldOnFire", {
    drip: act("Melt the wax", 3, (m, P, p) => { flicker(m.flames, P); m.drops.forEach((d, i) => { const u = (p * 2 + i / m.drops.length) % 1; d.position.y = lerp(m.fall[0], m.fall[1], u * u); d.scale.setScalar(max(0.001, sin(u * PI) ** 0.4)); }); }),
    turn: act("Turn the mould", 5, (m, P) => { m.lump.rotation.y = P; flicker(m.flames, P * 2); }),
  }, [0.25, 0.14], ["drip", 0.2]),
  prop(46, "history", "bronze-pouring", "Pouring the Bronze", "Copper, zinc and lead, melted at over 1,000 degrees, are poured into the empty clay mould.", "wax", "crucible", {
    pour: act("Pour", 7, (m, P, p) => { const u = there(p, 0.03, 0.97, 0.18), t = there(p, 0.2, 0.8, 0.12), f = there(p, 0.3, 0.76, 0.03); m.move(u, 1.25 * t, f * (1 + sin(P * 8) * 0.06)); }),
    lift: act("Lift the pot", 4, (m, P, p) => { const u = there(p); m.crucible.position.y += u * 0.3; m.crucible.rotation.z = sin(P * 2) * 0.06 * u; }),
  }, [0.2, 0.2], ["pour", 0.5]),
  // ───────────── 47 ─────────────
  prop(47, "buildings", "thanjavur-big-temple", "Thanjavur Big Temple", "Built by Raja Raja Chola and finished in 1010. The tower has 13 storeys and is almost 200 feet tall.", "thanjavur", "bigTemple", {
    apart: act("Lift the storeys", 8, (m, P, p) => { const u = there(p, 0.05, 0.95, 0.35); m.tiers.forEach((t, i) => { t.position.y = u * (i + 1) * 1.7; }); m.crown.position.y = u * 14 * 1.7; }),
    build: act("Build the tower", 9, (m, P, p) => { const out = ease(clamp01((p - 0.94) / 0.06)); const put = (o, i) => { const u = ease(clamp01((p - 0.02 - i * 0.052) / 0.09)) * (1 - out); o.position.y = (1 - u) * 14; o.scale.setScalar(max(0.001, clamp01(u * 3))); }; m.tiers.forEach(put); put(m.crown, 13); }),
  }, [0.62, 0.12], ["apart", 0]),
  prop(47, "history", "thanjavur-nandi", "Thanjavur Nandi", "The big stone bull that sits in front of the Thanjavur temple.", "thanjavur", "bigNandi", {
    turn: turn("spin", 10),
    place: act("Place it on the base", 6, (m, P, p) => { m.bull.position.y = 2.2 * (0.5 + 0.5 * cos(P)) ** 2; }),
  }, [0.55, 0.14], ["turn", 0], { light: 2.2 }),
  { ...prop(47, "nature", "working-elephant", "Working Elephant", "Elephants may have pulled the heavy stones for the Thanjavur temple.", "thanjavur", "elephant", {
    walk: act("Walk", 2.4, (m, P) => { [0, PI, PI * 1.5, PI * 0.5].forEach((f, i) => { m.legs[i].rotation.z = sin(P + f) * 0.26; }); m.body.position.y = abs(sin(P)) * 0.03; m.head.rotation.z = sin(P * 2) * 0.03; m.trunk.rotation.z = sin(P) * 0.1; m.tail.rotation.x = sin(P) * 0.25; m.ears.forEach((e, i) => { e.rotation.y = (i ? -1 : 1) * (0.05 + sin(P) * 0.08); }); }),
    idle: act("Idle", 4, (m, P) => { m.ears.forEach((e, i) => { e.rotation.y = (i ? -1 : 1) * (0.12 + sin(P * 2) * 0.16); }); m.trunk.rotation.set(sin(P) * 0.12, 0, sin(P * 2) * 0.05); m.tail.rotation.x = sin(P * 2) * 0.3; m.head.rotation.z = sin(P) * 0.03; }),
    trunk: act("Raise the trunk", 4, (m, P, p) => { const u = there(p, 0.05, 0.95, 0.25); m.trunk.rotation.z = u * 1.75; m.head.rotation.z = u * 0.22; m.ears.forEach((e, i) => { e.rotation.y = (i ? -1 : 1) * 0.25 * u; }); }),
  }, [0.75, 0.1], ["walk", 0.1]), group: "animals" },
  prop(47, "history", "stone-block-sled", "Stone Block on Log Rollers", "Huge granite blocks were rolled over logs from far away, people say from about 50 km.", "thanjavur", "stoneSled", {
    roll: act("Roll", 5, (m, P) => { m.move(0.35 * (1 - cos(P))); }),
    jerk: act("Heavy pull", 4, (m, P, p) => { m.move(0.5 * there(p, 0.05, 0.95, 0.35)); m.load.rotation.z = sin(P * 8) * 0.004 * there(p, 0.05, 0.6, 0.1); }),
  }, [0.7, 0.24], ["roll", 0]),
  // ───────────── 48 ─────────────
  prop(48, "buildings", "sabarimala-temple", "Sabarimala Temple", "The hill temple in the Periyar forest of Kerala, with its 18 holy steps. This is a simplified model.", "sabarimala", "sabarimala", {
    lamps: act("Light the lamps", 3, (m, P) => flicker(m.flames, P)),
    roof: act("Show the roof layers", 8, (m, P, p) => { m.gold.forEach((r, j) => { r.position.y += 2.6 * there(p, 0.03 + (6 - j) * 0.02, 0.97 - (6 - j) * 0.02, 0.22); }); m.crown.position.y += 2.6 * there(p, 0.03, 0.97, 0.22); m.copper.forEach((r, j) => { r.position.y += 1.2 * there(p, 0.2 + (6 - j) * 0.015, 0.8 - (6 - j) * 0.015, 0.18); }); }),
  }, [0.45, 0.2], ["lamps", 0]),
  prop(48, "history", "temple-flag-post", "Temple Flag Post", "The tall gold-covered post with a flag in front of the Sabarimala shrine.", "sabarimala", "flagPost", {
    wave: act("Wave the flag", 3, (m, P) => { m.flag.forEach((f, i) => { f.rotation.y = sin(P * 2 - i * 1.1) * (0.18 + i * 0.12); f.rotation.z = sin(P - i) * 0.05; }); }),
    wind: act("Strong wind", 2, (m, P) => { m.flag.forEach((f, i) => { f.rotation.y = sin(P * 3 - i * 1.3) * (0.3 + i * 0.16); }); }),
  }, [0.35, 0.05], ["wave", 0.1]),
  prop(48, "home", "brass-oil-lamp", "Brass Oil Lamp", "A standing lamp with five wicks, like the ones that light the temple steps.", "sabarimala", "brassLamp", {
    burn: act("Burn", 2, (m, P) => flicker(m.flames, P)),
    turn: act("Turn", 8, (m, P) => { m.lamp.rotation.y = P; flicker(m.flames, P * 4); }),
  }, [0.3, 0.14], ["burn", 0], { light: 1.3 }),
  // ───────────── 49 ─────────────
  prop(49, "science", "whole-lift", "How a Lift Works", "The cabin and a heavy weight hang on the two ends of the ropes, so the motor only lifts the difference.", "lift", "wholeLift", {
    ride: act("Go up and down", 8, (m, P) => { m.go(0.55 + 0.85 * (1 - cos(P))); }),
    turn: turn("group", 10),
  }, [0.5, 0.1], ["ride", 0.25], { light: 1.4 }),
  prop(49, "science", "lift-cabin", "Lift Cabin with Safety Brake", "If the lift goes too fast, the orange wedges under the floor grip the steel rails and stop it.", "lift", "liftCabin", {
    brake: act("Fall and stop", 5, (m, P, p) => {
      // Up at the top, a short fall, the wedges bite, a rest, then slowly up again.
      const f = clamp01((p - 0.14) / 0.14), y = p < 0.28 ? 1.1 - 0.75 * f * f : 0.35 + 0.02 * settle((p - 0.28) * 5) - 0.02 * settle(0), back = ease(clamp01((p - 0.68) / 0.3));
      m.cabin.position.y = 0.52 + lerp(y, 1.1, back);
      m.grab(ease(clamp01((p - 0.22) / 0.06)) * (1 - ease(clamp01((p - 0.62) / 0.05))));
    }),
    ride: act("Go up and down", 6, (m, P) => { m.cabin.position.y = 0.52 + 0.5 * (1 - cos(P)); }),
  }, [0.45, 0.08], ["ride", 0.1], { light: 1.4 }),
  prop(49, "science", "lift-motor", "Lift Motor and Brake", "A spring always holds the brake shut. Only electric power opens it, so in a power cut the lift stops by itself.", "lift", "liftMotor", {
    run: act("Run", 4, (m, P) => { m.open(1); m.wheel.rotation.z = m.drum.rotation.z = -P; }),
    brake: act("Power cut", 5, (m, P, p) => { const a = -TAU * (p < 0.4 ? p / 0.4 * 0.8 : 0.8 + 0.2 * (1 - (1 - clamp01((p - 0.4) / 0.12)) ** 2)); m.wheel.rotation.z = m.drum.rotation.z = a; m.open(1 - ease(clamp01((p - 0.4) / 0.05)) + ease(clamp01((p - 0.93) / 0.06))); }),
  }, [0.5, 0.2], ["run", 0], { light: 1.4 }),
  prop(49, "science", "lift-governor", "Lift Speed Governor", "It watches the speed of the lift all the time. Too fast, and its weights fly out and it locks.", "lift", "governor", {
    spin: act("Spin", 3, (m, P) => { m.wheel.rotation.z = P; m.fly(0.15); }),
    catch: act("Too fast!", 5, (m, P, p) => { const u = clamp01(p / 0.42); m.wheel.rotation.z = p < 0.42 ? TAU * 2 * u * u : 0; m.fly(ease(clamp01((p - 0.16) / 0.2)) * (1 - ease(clamp01((p - 0.85) / 0.12)))); m.lock(ease(clamp01((p - 0.36) / 0.06)) * (1 - ease(clamp01((p - 0.82) / 0.1)))); }),
  }, [0.35, 0.12], ["spin", 0], { light: 1.4 }),
  prop(49, "science", "lift-buffer", "Lift Spring Buffer", "A big spring at the bottom of the lift shaft. If the lift comes down too far, it lands softly.", "lift", "liftBuffer", {
    press: act("Press", 3, (m, P) => { m.press(0.19 * (1 - cos(P))); }),
    bounce: act("Bounce", 3, (m, P, p) => { const t = p * 3; m.press(max(-0.12, t < 0.25 ? 0.4 * sin((t / 0.25) * PI / 2) : 0.4 * settle(t - 0.25))); }),
  }, [0.35, 0.14], ["press", 0], { light: 1.4 }),
  prop(49, "science", "lift-door-lock", "Lift Door with Lock", "The yellow lock opens the door only when the lift is at that floor. While the door is open, the lift can't move.", "lift", "liftDoor", {
    open: act("Open the doors", 6, (m, P, p) => { m.hook(1 - there(p, 0.04, 0.98, 0.08)); m.slide(there(p, 0.14, 0.88, 0.22)); }),
    lock: act("Lock and unlock", 3, (m, P, p) => { m.hook(1 - there(p, 0.1, 0.9, 0.2)); }),
  }, [0.35, 0.1], ["open", 0.32], { light: 1.4 }),
  prop(49, "history", "otis-safety-hoist-1854", "Otis Safety Hoist, 1854", "In 1854 Elisha Otis had the rope of his lift cut in front of a crowd. Iron catches held it, and it did not fall.", "lift", "otisLift", {
    cut: act("Cut the rope", 6, (m, P, p) => { const c = ease(clamp01((p - 0.3) / 0.05)) * (1 - ease(clamp01((p - 0.72) / 0.08))), y = 2.6 - 0.2 * ease(clamp01((p - 0.32) / 0.05)) * (1 - ease(clamp01((p - 0.8) / 0.15))); m.set(y, c); }),
    lift: act("Lift", 6, (m, P) => { m.set(2.0 - 1.1 * cos(P)); }),
  }, [0.45, 0.1], ["lift", 0.22]),
];

export const MODELS_C = list;
