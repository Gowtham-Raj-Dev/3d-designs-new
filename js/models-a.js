/**
 * Objects and people of Shorts 16 to 26. Same entry shape as in models.js, plus
 *   kind   what sort of thing it is: transport, home, buildings, history, nature, science or people
 */
import { THREE, clamp01, ease, lerp, win } from "/core.js";
import { person, SKIN } from "/kit/people.js";

const { sin, cos, abs, exp, PI, max, min, floor } = Math;
const act = (en, dur, pose) => ({ en, dur, pose });
const prop = (video, kind, id, en, about, make, actions, view, thumb, extra = {}) => ({ id, group: "props", kind, en, about, video, make, actions, view, thumb: { action: thumb[0], p: thumb[1] }, ...extra });
const from = (file, fn) => async () => (await import(`./props/${file}.js`))[fn]();
/** 0 → 1, stay, → 0 over the loop. */
const hold = (p, a = 0.06, b = 0.94, f = 0.24) => win(p, a, b, f, f);

export const VIDEOS_A = {
  16: "What clever ideas are hidden in grandma's house?",
  17: "Why is there a tiny hole in a flight window?",
  18: "Why are there so many stones on a railway track?",
  19: "Why does a pressure cooker whistle?",
  20: "Why does ice float on water?",
  21: "Why does a tube light blink before it lights?",
  22: "How does a train turn without steering?",
  23: "Why is the sky blue and not violet?",
  24: "Why is there a gap between rails?",
  25: "Why does a fan stop when its capacitor fails?",
  26: "Why does the electric wire over a train go zigzag?",
};

// ───────────── 16. Grandma's house ─────────────
const v16 = [
  prop(16, "history", "clay-water-pot", "Clay Water Pot", "Water seeps through tiny holes in the clay and dries off, and that keeps the water inside cool.", from("village-home", "waterPot"), {
    open: act("Look inside", 5, (m, P, p) => m.open(hold(p))),
    rock: act("Rock", 2.4, (m, P) => { m.pot.rotation.z = sin(P) * 0.07; m.pot.rotation.x = cos(P) * 0.04 - 0.04; }),
  }, [0.35, 0.3], ["open", 0]),
  prop(16, "history", "pot-in-pot-cooler", "Pot-in-Pot Cooler", "Two clay pots with wet sand between them keep vegetables fresh without a fridge.", from("village-home", "potInPot"), {
    open: act("Look inside", 5, (m, P, p) => m.open(hold(p))),
    hop: act("Vegetables hop", 1.6, (m, P) => { m.vegetables.position.y = max(0, sin(P)) * 0.16; }),
  }, [0.3, 0.42], ["open", 0.5]),
  prop(16, "history", "uri-hanging-pot", "Uri Hanging Pot", "Milk and curd hang from the roof in a rope sling, out of reach of cats and rats.", from("village-home", "hangingPot"), {
    swing: act("Swing", 2.6, (m, P) => { m.sling.rotation.z = sin(P) * 0.16; m.sling.rotation.x = sin(P * 2) * 0.03; }),
    turn: act("Turn", 5, (m, P) => { m.sling.rotation.y = P; }),
  }, [0.4, 0.1], ["swing", 0]),
  prop(16, "history", "kudhir-grain-bin", "Kudhir Grain Bin", "A tall mud bin for paddy: fill it from the top, take the old grain out from the small hole at the foot.", from("village-home", "grainBin"), {
    open: act("Look inside", 5, (m, P, p) => { m.open(hold(p) * 1.9); }),
    lid: act("Lift the lid", 4, (m, P, p) => { const u = hold(p); m.lid.position.y += u * 0.35; m.lid.position.x = -u * 0.15; m.lid.rotation.z = u * 0.35; }),
    stopper: act("Pull the stopper", 3, (m, P, p) => { m.stopper.position.x += 0.3 * hold(p); }),
  }, [0.5, 0.16], ["lid", 0]),
  prop(16, "buildings", "courtyard-house", "Muttram Courtyard House", "An old house built round an open courtyard, so light, air and rain come right inside.", from("village-home", "courtyardHouse"), {
    roof: act("Lift the roof", 5, (m, P, p) => { const u = hold(p); m.roofs.forEach((r, i) => { r.position.y = u * 2.6; }); }),
    parts: act("Open the roof out", 5, (m, P, p) => { const u = hold(p); m.roofs.forEach((r, i) => { const a = (i * PI) / 2; r.position.set(-sin(a) * u * 2.4, u * 1.2, -cos(a) * u * 2.4); }); }),
  }, [0.5, 0.72], ["roof", 0]),
  prop(16, "home", "brass-sombu", "Brass Sombu and Tumbler", "The small brass water pot and cup that stood beside the clay pot.", from("village-home", "brassSombu"), {
    pour: act("Pour", 4, (m, P, p) => { const u = hold(p, 0.05, 0.95, 0.28); m.sombu.position.y = u * 0.21; m.sombu.position.x -= u * 0.03; m.sombu.position.z = u * 0.03; m.sombu.rotation.z = -u * 1.75; }),
    turn: act("Turn", 4, (m, P) => { m.sombu.rotation.y = P; m.sombu.rotation.z = sin(P * 3) * 0.05; m.tumbler.rotation.z = -sin(P * 3) * 0.05; }),
  }, [0.25, 0.28], ["pour", 0], { light: 1.2 }),
  prop(16, "nature", "palm-tree", "Palm Tree", "The tall palm that stood beside the courtyard house.", from("village-home", "palmTree"), {
    sway: act("Sway", 4, (m, P) => { m.crown.rotation.set(sin(P) * 0.05, sin(P) * 0.06, sin(P + 1) * 0.06); }),
    wind: act("Strong wind", 2, (m, P) => { m.crown.rotation.set(sin(P * 2) * 0.05, 0.1 * sin(P), -0.2 + sin(P * 2 + 1) * 0.1); }),
  }, [0.4, 0.06], ["sway", 0], { light: 1.2 }),
];

// ───────────── 17. The flight window ─────────────
const v17 = [
  prop(17, "transport", "passenger-aeroplane", "Passenger Aeroplane", "The plane that climbs to 35,000 feet, where the air outside is very thin.", from("aeroplane", "airliner"), {
    fly: act("Fly", 4, (m, P) => { m.body.position.y += 0.35 + sin(P) * 0.12; m.body.rotation.set(sin(P + 1) * 0.04, 0, sin(P) * 0.14); m.fans.forEach((f) => (f.rotation.x = P * 6)); }),
    takeoff: act("Take off", 5, (m, P, p) => { const u = hold(p, 0.1, 0.96, 0.32); m.body.position.y += u * 1.1; m.body.position.z = u * 0.8; m.body.rotation.x = -0.3 * sin(clamp01((p - 0.06) / 0.4) * PI) ** 2; m.fans.forEach((f) => (f.rotation.x = P * 8)); }),
  }, [0.75, 0.24], ["fly", 0]),
  prop(17, "transport", "aeroplane-window", "Aeroplane Window", "Three clear layers and one tiny hole, which is called the breather hole.", from("aeroplane", "flightWindow"), {
    layers: act("Open the layers", 5, (m, P, p) => { const u = hold(p); m.layers.forEach((l, i) => { l.position.z += u * [-0.34, -0.2, -0.02, 0.16, 0.34][i]; }); }),
    hole: act("Show the tiny hole", 2, (m, P) => { m.hole.scale.setScalar(1.6 + sin(P) * 0.6); }),
  }, [0.55, 0.12], ["hole", 0]),
  prop(17, "science", "aeroplane-window-cutaway", "Aeroplane Window, Cut Open", "Cabin air goes through the tiny hole, so only the outer layer has to hold the pressure.", from("aeroplane", "flightWindowCut"), {
    air: act("Air through the hole", 3, (m, P, p) => { m.spread(0.55); m.air.forEach((a, i) => { const u = (p + i / 6) % 1; m.blow(i, u, 0.05 + 0.2 * ((i * 0.37) % 1)); a.scale.setScalar(max(0.05, min(1, sin(u * PI) * 4))); }); }),
    spread: act("Pull the layers apart", 5, (m, P, p) => m.spread(hold(p))),
  }, [1.0, 0.14], ["air", 0.2]),
  prop(17, "transport", "scissor-lift", "Scissor Lift", "The lift that takes a worker up to the side of the plane.", from("aeroplane", "scissorLift"), {
    raise: act("Go up and down", 5, (m, P, p) => m.raise(0.5 - 0.5 * cos(P))),
    drive: act("Drive", 4, (m, P) => { const z = sin(P) * 0.5; m.raise(0.05); m.lift.position.x = z; m.wheels.forEach((w) => (w.rotation.z = -z / 0.15)); }),
  }, [0.6, 0.16], ["raise", 0.42]),
];

// ───────────── 18. Stones under the rails ─────────────
const v18 = [
  prop(18, "transport", "railway-track-ballast", "Railway Track on Stones", "Sharp stones lock together, hold the track still and let the rain drain away.", from("railway-ballast", "ballastTrack"), {
    lift: act("Lift the track", 5, (m, P, p) => { m.track.position.y = 0.8 * hold(p); }),
    train: act("A train goes by", 2.4, (m, P) => { m.track.position.y = -0.012 * (1 - cos(P * 2)); m.track.rotation.z = sin(P * 2) * 0.012; }),
  }, [0.95, 0.24], ["lift", 0], { light: 1.4 }),
  prop(18, "nature", "crushed-stones", "Crushed Track Stones", "Broken stones with sharp corners fit into each other like a puzzle, so the track can't move.", from("railway-ballast", "crushedStones"), {
    pour: act("Pour a heap", 5, (m, P, p) => { m.stones.forEach((s, i) => { const a = (i / 27) * 0.28, u = win(p, 0.04 + a, 0.97, 0.16, 0.1); s.position.y += (1 - u) * 0.42; s.rotation.x += (1 - u) * 3; s.scale.multiplyScalar(max(0.02, clamp01(u * 5))); }); }),
    shake: act("Shake", 1.2, (m, P) => { m.stones.forEach((s, i) => { s.position.x += sin(P * 4 + i) * 0.0016; s.position.y += abs(sin(P * 4 + i * 2)) * 0.002; }); }),
  }, [0.4, 0.36], ["shake", 0], { light: 1.3 }),
  prop(18, "nature", "round-pebbles", "Round Pebbles", "Smooth round pebbles roll apart when a train passes, so they are no good under a track.", from("railway-ballast", "pebbles"), {
    roll: act("Roll apart", 4, (m, P, p) => { const u = hold(p, 0.05, 0.95, 0.3); m.stones.forEach((s, i) => { const [x, z] = m.dirs[i], y0 = s.position.y; s.position.x += x * u * 0.055; s.position.z += z * u * 0.055; s.position.y = lerp(y0, 0.036, clamp01(u * 1.5)); s.rotation.x += u * 6.2832; }); }),
    shake: act("Shake", 1.2, (m, P) => { m.stones.forEach((s, i) => { s.position.x += sin(P * 3 + i) * 0.003; s.rotation.y += sin(P * 2 + i) * 0.1; }); }),
  }, [0.4, 0.36], ["shake", 0]),
  prop(18, "transport", "red-train-engine", "Red Train Engine", "The big, heavy engine whose whole weight presses down on the track.", from("railway-ballast", "redEngine"), {
    drive: act("Drive", 4, (m, P) => { const z = -cos(P) * 0.9; m.body.position.z = z; m.wheels.forEach((w) => (w.rotation.z = -z / 0.21)); }),
    run: act("Run on the spot", 1.6, (m, P) => { m.wheels.forEach((w) => (w.rotation.z = -P * 2)); m.body.position.y += abs(sin(P * 2)) * 0.012; m.body.rotation.z = sin(P * 2) * 0.006; }),
  }, [0.62, 0.16], ["run", 0], { light: 1.15 }),
];

// ───────────── 19. The pressure cooker ─────────────
const v19 = [
  prop(19, "home", "pressure-cooker", "Pressure Cooker", "With the lid shut tight, steam can't get out, so the water gets hotter and rice cooks faster.", from("pressure-cooker", "pressureCooker"), {
    whistle: act("Whistle", 3, (m, P, p) => { const u = win(p, 0.15, 0.8, 0.08, 0.08); m.lift(0, u); m.whistle.rotation.z = u * 0.1 * sin(P * 16); m.whistle.position.y += u * 0.012 * sin(P * 24); m.puff(p * 3, u, 0.45); }),
    open: act("Open the lid", 4, (m, P, p) => { const u = hold(p); m.lid.position.y += u * 0.42; m.lid.position.x = -u * 0.12; m.lid.rotation.z = u * 0.5; }),
    backup: act("Safety window", 3, (m, P, p) => m.bulge(hold(p, 0.08, 0.92, 0.2))),
  }, [0.35, 0.24], ["whistle", 0]),
  prop(19, "science", "pressure-cooker-cutaway", "Pressure Cooker, Cut Open", "Inside, the water reaches about 120 degrees before the steam lifts the weight.", from("pressure-cooker", "pressureCookerCut"), {
    cook: act("Heat up", 6, (m, P, p) => { const u = win(p, 0.02, 0.98, 0.5, 0.25), w = win(p, 0.52, 0.74, 0.04, 0.05); m.setTemp(lerp(30, 120, u)); m.setGauge(lerp(0.02, 0.66, u)); m.boil(p * 6, u); m.lift(0, w); m.whistle.rotation.z = w * 0.1 * sin(P * 30); m.puff(p * 6, w); }),
    boil: act("Boil", 2, (m, P, p) => { m.boil(p, 1); m.needle.rotation.z += sin(P * 3) * 0.05; }),
  }, [0.2, 0.18], ["boil", 0.3]),
  prop(19, "home", "cooker-whistle", "Cooker Whistle", "The heavy weight lets a little steam out only when the pressure is right.", from("pressure-cooker", "cookerWhistle"), {
    whistle: act("Whistle", 2.4, (m, P, p) => { const u = win(p, 0.12, 0.82, 0.1, 0.1); m.whistle.position.y = m.rest + u * (0.05 + 0.01 * sin(P * 18)); m.whistle.rotation.z = u * 0.1 * sin(P * 12); m.puff(p * 3, u, 0.24); }),
    off: act("Take it off", 4, (m, P, p) => { const u = hold(p); m.whistle.position.y = m.rest + u * 0.17; m.whistle.rotation.y = u * PI; }),
  }, [0.35, 0.22], ["whistle", 0]),
  prop(19, "science", "pressure-gauge", "Pressure Gauge", "Green means the right pressure. Red means danger.", from("pressure-cooker", "pressureGauge"), {
    rise: act("Pressure goes up", 4, (m, P) => m.setGauge(0.5 - 0.48 * cos(P))),
    steady: act("Steady", 1.6, (m, P) => m.setGauge(0.62 + sin(P * 3) * 0.02 + sin(P) * 0.02)),
  }, [0.3, 0.08], ["steady", 0]),
  prop(19, "home", "gas-stove", "Gas Stove", "The stove with a ring of blue flames that heated the cooker.", from("pressure-cooker", "gasStove"), {
    burn: act("Burn", 1.2, (m, P) => m.flames.forEach((f, i) => { f.scale.y = 1.15 + 0.28 * sin(P * 3 + i * 1.7); })),
    onoff: act("Turn on and off", 4, (m, P, p) => { const u = hold(p, 0.1, 0.9, 0.15); m.knobs[0].rotation.y = -u * PI / 2; m.flames.forEach((f, i) => { const v = max(0.02, u * (1.1 + 0.2 * sin(P * 9 + i * 1.7))); f.scale.set(max(0.02, min(1, u * 2)), v, max(0.02, min(1, u * 2))); }); }),
  }, [0.4, 0.38], ["burn", 0.1], { light: 1.25 }),
];

// ───────────── 20. Floating ice ─────────────
const v20 = [
  prop(20, "home", "ice-water-glass", "Glass of Ice Water", "Ice floats with about one tenth of it above the water.", from("floating-ice", "iceWater"), {
    bob: act("Float", 3, (m, P) => m.cubes.forEach((c, i) => { c.position.y += sin(P + i * 2) * 0.008; c.rotation.x += sin(P + i) * 0.04; c.rotation.z += cos(P + i * 1.5) * 0.04; })),
    drop: act("Drop the ice in", 4, (m, P, p) => m.cubes.forEach((c, i) => { const t = (p - 0.1 - i * 0.12) * 4, y = t < 0 ? 0.62 : t < 0.5 ? 0.62 * (1 - (t / 0.5) ** 2) : -0.16 * exp(-(t - 0.5) * 2.2) * sin((t - 0.5) * 7); c.position.y += p > 0.86 ? 0.62 * ease((p - 0.86) / 0.14) : y; })),
  }, [0.3, 0.2], ["bob", 0]),
  prop(20, "science", "water-molecule", "Water Molecule", "Each bit of water has one oxygen and two hydrogens, joined in a small V.", from("floating-ice", "waterMolecule"), {
    turn: act("Turn", 4, (m, P) => { m.molecule.rotation.y = P; }),
    shake: act("Shake", 1.2, (m, P) => m.hydrogen.forEach((h, i) => { const u = 1 + sin(P * 2) * 0.06; h.position.multiplyScalar(u); h.position.x *= 1 + sin(P * 3) * 0.05; })),
  }, [0.3, 0.12], ["turn", 0]),
  prop(20, "science", "ice-crystal", "Ice Crystal", "When water freezes it makes six-sided rings with empty space in the middle, so ice takes 9% more room.", from("floating-ice", "iceCrystal"), {
    melt: act("Melt and freeze", 6, (m, P, p) => m.melt(hold(p, 0.15, 0.9, 0.22), P * 3)),
    turn: act("Turn", 6, (m, P) => { m.crystal.rotation.y = sin(P) * 0.7; }),
  }, [0.3, 0.1], ["melt", 0]),
  prop(20, "science", "ice-water-balance", "Water and Ice on a Balance", "Two blocks of the same size: the ice is lighter than the water, and that is why it floats.", from("floating-ice", "iceBalance"), {
    weigh: act("Weigh", 5, (m, P, p) => { const t = p * 5, a = 0.2 * (1 - exp(-t * 1.6) * cos(t * 5)); m.tilt(p > 0.88 ? a * (1 - ease((p - 0.88) / 0.12)) : a); }),
    sway: act("Sway", 2.4, (m, P) => m.tilt(0.2 + sin(P) * 0.05)),
  }, [0.3, 0.1], ["sway", 0]),
  prop(20, "home", "candle", "Candle", "Candle wax does the opposite of ice: solid wax sinks in melted wax.", from("floating-ice", "candle"), {
    burn: act("Burn", 2, (m, P) => { const f = 1 + 0.1 * sin(P * 3) + 0.05 * sin(P * 7); m.flame.scale.set(1 / f, f, 1 / f); m.flame.rotation.z = sin(P) * 0.08; }),
    wind: act("In the wind", 2, (m, P) => { m.flame.rotation.z = -0.5 + sin(P * 3) * 0.2; m.flame.scale.y = 0.85 + 0.1 * sin(P * 5); }),
  }, [0.3, 0.1], ["burn", 0.1]),
  prop(20, "nature", "orange-fish", "Orange Fish", "Under the ice the water stays at 4 degrees, so fish can swim all winter.", from("floating-ice", "orangeFish"), {
    swim: act("Swim", 1.6, (m, P) => { m.tail.rotation.y = sin(P * 2) * 0.55; m.body.rotation.y += sin(P * 2 + 1) * 0.1; m.body.position.y += sin(P) * 0.02; }),
    jump: act("Jump", 2.4, (m, P, p) => { const u = clamp01((p - 0.1) / 0.8), y = sin(u * PI); m.body.position.y += y * 0.4; m.body.rotation.z = 0; m.body.rotation.x = 0; m.body.position.z = 0; m.tail.rotation.y = sin(P * 6) * 0.5; m.body.children[0].rotation.z = cos(u * PI) * 0.8 * min(1, y * 5); }),
  }, [1.15, 0.12], ["swim", 0.1]),
  prop(20, "nature", "snowy-pine-tree", "Snowy Pine Tree", "The pine with snow on it that stood beside the frozen lake.", from("floating-ice", "snowyPine"), {
    sway: act("Sway", 3, (m, P) => { m.tree.rotation.z = sin(P) * 0.06; m.tree.rotation.x = cos(P) * 0.03 - 0.03; }),
    hop: act("Hop", 1.2, (m, P) => { const u = max(0, sin(P)); m.tree.position.y = u * 0.12; m.tree.scale.set(1 - u * 0.05, 1 + u * 0.08 - max(0, -sin(P)) * 0.08, 1 - u * 0.05); }),
  }, [0.3, 0.14], ["sway", 0]),
];

// ───────────── 21. The tube light ─────────────
const v21 = [
  prop(21, "home", "tube-light", "Tube Light", "It blinks two or three times because the starter has to try again until the spark catches.", from("tube-light", "tubeLight"), {
    start: act("Blink, then light up", 5, (m, P, p) => { const on = (p > 0.2 && p < 0.23) || (p > 0.34 && p < 0.38) || (p > 0.5 && p < 0.94); m.set(on, p > 0.06 && p < 0.52 && !on); }),
    onoff: act("On and off", 2, (m, P, p) => m.set(p < 0.5, 0)),
  }, [0.35, 0.2], ["onoff", 0]),
  prop(21, "home", "tube-light-starter", "Tube Light Starter", "A small metal strip inside bends when it is hot, touches, cools down and lets go again.", from("tube-light", "tubeStarter"), {
    open: act("Look inside", 5, (m, P, p) => { m.cover.position.y = 0.2 * hold(p, 0.04, 0.96, 0.2); m.bend(win(p, 0.35, 0.65, 0.12, 0.08)); }),
    turn: act("Twist it in", 3, (m, P, p) => { m.group.children[0].rotation.y = hold(p) * PI / 2; }),
  }, [0.3, 0.14], ["open", 0.45]),
  prop(21, "science", "tube-light-choke", "Tube Light Choke", "A copper coil on an iron core. Cut its current suddenly and it gives a big kick of voltage.", from("tube-light", "tubeChoke"), {
    current: act("Current flows", 3, (m, P, p) => m.flow((p * 2) % 1)),
    open: act("Take off the case", 4, (m, P, p) => { m.flow(p); m.casing.position.y = 0.46 * hold(p); }),
  }, [0.5, 0.16], ["current", 0]),
  prop(21, "home", "wall-switch", "Wall Switch", "The switch that starts it all.", from("tube-light", "wallSwitch"), {
    press: act("Press", 2, (m, P, p) => m.switchOn(hold(p, 0.2, 0.8, 0.06))),
    quick: act("On, off, on, off", 2, (m, P, p) => m.switchOn(hold((p * 2) % 1, 0.2, 0.8, 0.1))),
  }, [0.5, 0.12], ["press", 0]),
];

// ───────────── 22. Cone wheels ─────────────
const v22 = [
  prop(22, "transport", "train-wheelset", "Cone-Shaped Train Wheels", "The wheels are shaped a little like cones, so they roll back to the middle by themselves.", from("train-wheelset", "coneWheelset"), {
    centre: act("Find the middle", 6, (m, P) => m.roll(-cos(P) * 0.55, sin(P * 3) * 0.05, -cos(P * 3) * 0.05 * sin(P))),
    spin: act("Lift and spin", 4, (m, P, p) => { m.wheels.position.y += 0.35 * hold(p); m.spin.rotation.x = -P * 2; }),
  }, [0.45, 0.24], ["centre", 0.25], { light: 1.15 }),
  prop(22, "transport", "blue-train-coach", "Blue Train Coach", "A coach has no steering wheel: its cone-shaped wheels turn it round a bend.", from("train-wheelset", "blueCoach"), {
    roll: act("Roll", 4, (m, P) => m.place(cos(P) * 0.7)),
    sway: act("Sway", 2.4, (m, P) => { m.place(0, sin(P) * 0.35); m.spins.forEach((s) => (s.rotation.x = -P * 3)); }),
  }, [0.75, 0.16], ["roll", 0.25], { light: 1.15 }),
];

// ───────────── 23. The blue sky ─────────────
const v23 = [
  prop(23, "science", "glass-prism", "Glass Prism and Rainbow", "White light hides all the colours of the rainbow. A prism spreads them out.", from("blue-sky", "glassPrism"), {
    light: act("Switch the light on", 5, (m, P, p) => { const s = (a) => max(0.001, win(p, a, 0.95, 0.12, 0.04)); m.light.scale.setScalar(s(0.05)); m.inside.scale.setScalar(s(0.17)); m.rays.forEach((r) => r.scale.setScalar(s(0.26))); }),
    colours: act("One colour at a time", 7, (m, P, p) => m.rays.forEach((r, i) => r.scale.setScalar(max(0.001, win(p, 0.03 + i * 0.09, 0.97, 0.06, 0.05))))),
  }, [-0.3, 0.62], ["light", 0.6]),
  prop(23, "science", "human-eye", "Human Eye", "Our eyes catch blue light far better than violet, so we see a blue sky.", from("blue-sky", "humanEye"), {
    look: act("Look around", 4, (m, P) => { m.eye.rotation.set(sin(P * 2) * 0.2, sin(P) * 0.5, 0); }),
    pupil: act("Pupil opens and closes", 3, (m, P) => { m.pupil.scale.setScalar(1.3 - cos(P) * 0.35); }),
  }, [0.35, 0.08], ["pupil", 0]),
  prop(23, "science", "air-molecules", "Air Molecules", "Mostly nitrogen, some oxygen, and far smaller than a wave of light.", from("blue-sky", "airMolecules"), {
    drift: act("Drift", 4, (m, P) => m.molecules.forEach((o, i) => { o.position.x += sin(P + i * 1.3) * 0.05; o.position.y += cos(P + i * 2.1) * 0.05; o.rotation.y += P * (i % 2 ? 1 : -1); })),
    shake: act("Bump", 1.4, (m, P) => m.molecules.forEach((o, i) => { o.position.x += sin(P * 3 + i) * 0.02; o.position.z += cos(P * 3 + i * 2) * 0.03; o.rotation.z += sin(P * 2 + i) * 0.3; })),
  }, [0.3, 0.1], ["drift", 0]),
  prop(23, "nature", "green-tree", "Green Tree", "One of the leafy trees under the big blue sky.", from("blue-sky", "greenTree"), {
    sway: act("Sway", 4, (m, P) => { m.crown.rotation.set(sin(P) * 0.025, 0, cos(P) * 0.03); }),
    wind: act("Strong wind", 2, (m, P) => { m.crown.rotation.set(sin(P) * 0.03, sin(P * 2) * 0.03, -0.07 + sin(P * 2) * 0.05); }),
  }, [0.4, 0.06], ["sway", 0], { light: 1.4 }),
  prop(23, "buildings", "small-house", "Small House", "A little house from the town under the blue sky.", from("blue-sky", "smallHouse"), {
    door: act("Open the door", 3, (m, P, p) => { m.door.rotation.y = -1.7 * hold(p); }),
    roof: act("Lift the roof", 4, (m, P, p) => { m.roof.position.y += 0.4 * hold(p); m.roof.rotation.y = hold(p) * PI / 2; }),
  }, [0.5, 0.2], ["door", 0]),
  prop(23, "nature", "sun", "Sun", "Sunlight has every colour in it, but not much violet.", from("blue-sky", "toySun"), {
    shine: act("Shine", 2, (m, P) => { m.sun.scale.setScalar(1 + sin(P) * 0.03); m.ring.scale.setScalar(1.05 + sin(P + 0.8) * 0.06); }),
    ring: act("Spin the ring", 4, (m, P) => { m.ring.rotation.set(0, P, 0); }),
  }, [0.35, 0.08], ["shine", 0]),
  prop(23, "nature", "cloud", "Cloud", "A soft white cloud from the bright day sky.", from("blue-sky", "toyCloud"), {
    drift: act("Drift", 4, (m, P) => { m.cloud.position.x = sin(P) * 0.18; m.cloud.position.y += sin(P * 2) * 0.03; }),
    puff: act("Puff up", 2, (m, P) => m.puffs.forEach((b, i) => b.scale.multiplyScalar(1 + sin(P + i) * 0.06))),
  }, [0.3, 0.1], ["drift", 0]),
];

// ───────────── 24. The gap in the rails ─────────────
const v24 = [
  prop(24, "transport", "rail-joint", "Rail Joint with Fishplates", "Steel rails grow longer in the heat, so a small gap is left between them. Bolted plates hold the ends.", from("rail-joint", "railJoint"), {
    apart: act("Take it apart", 5, (m, P, p) => { const u = hold(p, 0.04, 0.96, 0.26); m.plates.forEach((q, i) => (q.position.z += (i ? 1 : -1) * u * 0.14)); m.bolts.forEach((b, i) => { b.position.z = u * 0.32; b.rotation.z = u * PI * 2; }); }),
    heat: act("Hot day, cool night", 4, (m, P, p) => m.setGap(1 - hold(p, 0.05, 0.95, 0.3))),
  }, [0.45, 0.32], ["apart", 0], { light: 1.4 }),
  prop(24, "transport", "rail-clip", "Rail and Spring Clips", "Spring clips press the rail onto a concrete sleeper so tightly that it can't move.", from("rail-joint", "railClip"), {
    clip: act("Clip it on", 4, (m, P, p) => m.clips.forEach((c, i) => { c.position.y += 0.3 * (1 - win(p, 0.06 + i * 0.14, 0.94, 0.2, 0.12)); })),
    push: act("Try to push the rail", 1.6, (m, P) => { m.rail.position.x += sin(P * 6) * 0.004; m.clips.forEach((c) => (c.rotation.z = sin(P * 6) * 0.02)); }),
  }, [0.6, 0.35], ["push", 0], { light: 1.3 }),
  prop(24, "transport", "expansion-joint", "Rail Expansion Joint", "Two rail ends cut to a long point slide along each other, so there is no gap and no clickety-clack.", from("rail-joint", "expansionJoint"), {
    slide: act("Slide", 4, (m, P) => { m.tongue.position.x += sin(P) * 0.14; }),
    hot: act("Hot day, cool night", 5, (m, P, p) => { m.tongue.position.x += -0.1 + 0.22 * hold(p); }),
  }, [0.5, 0.55], ["slide", 0], { light: 1.4 }),
  prop(24, "transport", "train-bogie", "Train Bogie", "The frame under a coach: four wheels, two axles and springs that soften every bump.", from("rail-joint", "trainBogie"), {
    roll: act("Roll", 4, (m, P) => m.place(-cos(P) * 0.7)),
    bump: act("Over a gap", 2, (m, P, p) => { m.spins.forEach((w) => (w.rotation.z = -P * 2)); m.axles.forEach((a, i) => { const u = (p * 2 + i * 0.5) % 1; a.position.y -= 0.03 * exp(-(((u - 0.5) / 0.05) ** 2)); }); m.frame.position.y = -0.012 * (1 - cos(P * 4)); }),
  }, [0.62, 0.22], ["bump", 0], { light: 1.15 }),
];

// ───────────── 25. The ceiling fan ─────────────
const v25 = [
  prop(25, "home", "ceiling-fan", "Ceiling Fan", "Without the little box at the top, a fan only hums and doesn't turn.", from("ceiling-fan", "ceilingFan"), {
    spin: act("Spin", 3, (m, P) => { m.blades.rotation.y = -P * 2; }),
    capacitor: act("Show the capacitor", 4, (m, P, p) => { const u = hold(p); m.capacitor.position.z += u * 0.45; m.capacitor.scale.setScalar(1 + u * 1.2); m.blades.rotation.y = 0; }),
  }, [0.35, 0.32], ["spin", 0.02]),
  prop(25, "home", "fan-capacitor", "Fan Capacitor", "It shifts the timing of the current in one coil, and that makes the fan start and keep turning.", from("ceiling-fan", "fanCapacitor"), {
    connect: act("Connect the wires", 4, (m, P, p) => { const u = 1 - hold(p, 0.02, 0.98, 0.2); m.wires.forEach((w, i) => { w.position.y = u * 0.12; w.position.x = (i ? 1 : -1) * u * 0.06; }); }),
    hop: act("Hop", 1.4, (m, P) => { m.box.position.y += max(0, sin(P * 2)) * 0.08; m.box.rotation.y = sin(P) * 0.3; }),
  }, [0.35, 0.18], ["hop", 0]),
  prop(25, "science", "fan-motor", "Fan Motor, Cut Open", "Two pairs of copper coils pull in turns and the rotor in the middle chases them.", from("ceiling-fan", "fanMotor"), {
    run: act("Run", 3, (m, P) => { m.rotor.rotation.z = -P; }),
    apart: act("Take it apart", 5, (m, P, p) => { const u = hold(p); m.rotor.position.z = u * 1.3; m.coils.forEach((c) => (c.position.z = u * 0.6)); }),
  }, [0.4, 0.12], ["run", 0], { light: 1.15 }),
];

// ───────────── 26. The zigzag wire ─────────────
const v26 = [
  prop(26, "transport", "electric-train-engine", "Electric Train Engine", "It takes its power from the wire above with the arm on its roof.", from("overhead-wire", "electricEngine"), {
    raise: act("Raise the arm", 4, (m, P, p) => m.raise(hold(p, 0.05, 0.95, 0.3))),
    drive: act("Drive", 4, (m, P) => { m.raise(1); m.body.position.x = -cos(P) * 0.9; m.body.position.y = abs(sin(P * 6)) * 0.01; }),
  }, [0.62, 0.18], ["drive", 0.25], { light: 1.1 }),
  prop(26, "transport", "pantograph", "Pantograph", "The folding arm on a train's roof that touches the electric wire.", from("overhead-wire", "pantograph"), {
    raise: act("Go up and down", 4, (m, P) => m.raise(0.5 - 0.5 * cos(P))),
    ride: act("Follow the wire", 2, (m, P) => m.raise(0.94 + sin(P) * 0.04 + sin(P * 3) * 0.015)),
  }, [0.55, 0.16], ["ride", 0], { light: 1.15 }),
  prop(26, "science", "pantograph-strip", "Pantograph Contact Strip", "A straight wire rubs one deep groove. A zigzag wire wears the whole strip evenly, so it lasts long.", from("overhead-wire", "contactStrip"), {
    zigzag: act("Zigzag wire", 4, (m, P) => m.set(m.even(0.22), sin(P) * 0.5)),
    straight: act("Straight wire", 5, (m, P, p) => m.set(m.groove(win(p, 0.05, 0.98, 0.75, 0.08)), 0)),
  }, [0.35, 0.42], ["straight", 0.8], { light: 1.4 }),
  prop(26, "transport", "overhead-wire-mast", "Railway Wire Mast", "Each mast has a small arm that pulls the wire about 200 mm to one side.", from("overhead-wire", "wireMast"), {
    pull: act("Pull left and right", 4, (m, P) => m.pull(-cos(P) * 0.5)),
    shake: act("A train goes by", 1.6, (m, P) => m.pull(-0.5 + sin(P * 4) * 0.03)),
  }, [0.75, 0.06], ["shake", 0]),
  prop(26, "transport", "zigzag-train-wire", "Zigzag Train Wire", "Pulled left at one mast and right at the next, the wire goes zigzag. This is called stagger.", from("overhead-wire", "zigzagWire"), {
    stagger: act("Straight to zigzag", 5, (m, P, p) => m.zigzag(1 - hold(p, 0.05, 0.95, 0.3))),
    shake: act("In the wind", 2, (m, P) => m.zigzag(1 + sin(P * 2) * 0.05)),
  }, [0.95, 0.5], ["shake", 0], { light: 1.1 }),
];

// ───────────── people ─────────────
const cc0 = { note: "The basic figure is by Quaternius (CC0, free for any use), recoloured for the Short." };
const someone = (name, o) => () => person(name, o);
const idle = act("Idle", 4.2, (m, P, p) => m.pose("Idle", p));
const walk = act("Walk", 1.25, (m, P, p) => m.pose("Walk", p));
/** A one-way clip there and back, so the loop has no jump. */
const cheer = act("Cheer", 3, (m, P, p) => m.pose("Victory", 0.999 * win(p, 0.02, 0.98, 0.6, 0.3)));
const sit = act("Sit down", 3.4, (m, P, p) => m.pose("SitDown", 0.999 * hold(p, 0.05, 0.95, 0.28)));
const someoneEntry = (video, id, en, about, make, actions, thumb) => ({ id, group: "characters", kind: "people", en, about, video, make, actions, view: [0.35, 0.06], thumb: { action: thumb[0], p: thumb[1] }, ...cc0 });
const people = [
  someoneEntry(17, "airport-worker", "Airport Worker", "The worker who fits the glass into the side of the plane.", someone("Worker_Male", { height: 1.72, colors: { Face: 0x1c1310, Skin: SKIN.brown, Vest: 0xff8a1f, Hat: 0xffd23c, Shirt: 0xeef2f5, Pants: 0x2b3a55 } }), {
    carry: act("Carry", 1.25, (m, P, p) => m.pose("Walk_Carry", p)), idle, walk, cheer, pick: act("Pick up", 2.6, (m, P, p) => m.pose("PickUp", 0.999 * p)),
  }, ["carry", 0.1]),
  someoneEntry(17, "flight-passenger", "Flight Passenger", "The traveller who sits beside the window with the tiny hole.", someone("Casual_Female", { height: 1.6, colors: { Face: 0x1c1310, Skin: SKIN.wheat, Shirt: 0xe2456a, Pants: 0x24324f, Hair: 0x1a1210 } }), { idle, walk, sit, cheer }, ["idle", 0.1]),
  someoneEntry(23, "sky-boy", "Boy in a Yellow Shirt", "The boy who looks up and asks why the sky is not violet.", someone("Casual_Male", { height: 1.3, head: 0.78, colors: { Face: 0x1c1310, Skin: SKIN.wheat, Shirt: 0xf0b02c, Pants: 0x2b4470, Hair: 0x15100c, Shoes: 0x2a2420 } }), { idle, walk, cheer, sit }, ["walk", 0.15]),
];

export const MODELS_A = [...people, ...v16, ...v17, ...v18, ...v19, ...v20, ...v21, ...v22, ...v23, ...v24, ...v25, ...v26];
