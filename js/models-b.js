/** Models of Shorts 27–37. Same entry shape as models.js, plus `kind` (transport, home, buildings, history, nature, science, people). */
import { clamp01, ease, hash, k, lerp, win } from "/core.js";
import { flicker, wrap } from "./props/b-kit.js";

const { sin, cos, abs, max, min, exp, PI } = Math;
const act = (en, dur, pose) => ({ en, dur, pose });
/** Goes 0 → 1 at a and back at b, each taking d. */
const out = (p, a, b, d = 0.12) => k(p, a, a + d) * (1 - k(p, b, b + d));
const TINY = 0.0001;
const prop = (id, kind, video, en, about, file, fn, actions, view, thumb, o = {}) => ({
  id, group: "props", kind, light: 1.6, en, about, video,
  make: async () => (await import(`./props/${file}.js`))[fn](), actions, view, thumb: { action: thumb[0], p: thumb[1] }, ...o,
});

export const VIDEOS_B = {
  27: "How has the Kallanai dam stood for 2,000 years?",
  28: "Why has Delhi's iron pillar not rusted away?",
  29: "How did they keep ice in the desert 2,400 years ago?",
  30: "The dragon that could feel a faraway earthquake",
  32: "Why is there a pin in the middle of this stone wheel?",
  34: "Why does this well have 3,500 steps?",
  36: "How were the streets clean 4,500 years ago?",
  37: "Why were Keezhadi's wells built from rings?",
};

/** Fire with the flames of b-kit; the look of a bellows stroke: open (0–1) and blowing (0–1). */
const stroke = (p, n) => { const q = wrap(p * n); return { open: q < 0.55 ? ease(q / 0.55) : 1 - ease((q - 0.55) / 0.45), blow: q > 0.55 ? sin(((q - 0.55) / 0.45) * PI) : 0 }; };
const ballPath = (m, p, a, b, from = m.rest, to = m.mouth) => {
  const f = clamp01((p - a) / (b - a));
  m.ball.position.set(lerp(from.x, to.x, f), lerp(from.y, to.y, f * f), 0);
};
const river = (m, p) => m.flow.forEach((s, i) => {
  const deep = i < 11, w = wrap(hash(i, 1) + p * (1 + (i % 2)));
  s.position.set((hash(i, 2) - 0.5) * 4.6, m.BED + (deep ? 1.005 : 0.265), deep ? lerp(-2.6, -0.95, w) : lerp(1.05, 2.6, w));
  s.rotation.y = PI / 2;
  s.scale.setScalar(max(TINY, sin(w * PI)));
});

export const MODELS_B = [
  // ───────────── 27 Kallanai ─────────────
  prop("kallanai-dam", "history", 27, "Kallanai Stone Dam", "Rough stones were dropped into the river and sank into the sand, layer on layer, with clay in the gaps.", "kallanai", "kallanaiDam", {
    flow: act("River flows", 4, river),
    build: act("Drop the stones in", 7, (m, P, p) => {
      river(m, P, p);
      m.lots.forEach((l, i) => { const la = (i / 5) | 0, c = i % 5, u = out(p, 0.02 + (2 - la) * 0.07 + c * 0.012, 0.45 + la * 0.14 + c * 0.022, 0.09); l.position.y = u * (1.5 + la * 0.45); });
      m.clay.scale.y = max(TINY, 1 - out(p, 0.2, 0.9, 0.08));
    }),
  }, [0.5, 0.42], ["flow", 0.2], { light: 1.4 }),
  prop("stone-raft", "transport", 27, "Raft with a Big Stone", "A log raft that takes one huge uncut stone out to the dam.", "kallanai", "stoneRaft", {
    float: act("Float", 4, (m, P) => { const y = sin(P) * 0.035, r = sin(P + 1) * 0.025; for (const o of [m.raft, m.stone]) { o.position.y += y; o.rotation.z = r; } }),
    drop: act("Roll the stone off", 5, (m, P, p) => {
      const a = k(p, 0.08, 0.3), f = clamp01((p - 0.3) / 0.12), back = k(p, 0.8, 0.95);
      const z = lerp(-0.35, 0.72, a) + f * 0.42, y = lerp(1.55, 0.52, f * f);
      m.stone.position.set(0, lerp(y, 1.55, back) + sin(back * PI) * 0.8, lerp(z, -0.35, back));
      m.stone.rotation.x = (a * 2.2 + f * 1.4) * (1 - back);
      m.raft.rotation.x = 0.07 * a * (1 - f) + sin(P * 6) * 0.02 * win(p, 0.32, 0.75, 0.05, 0.3);
      m.rings.forEach((r, i) => { const w = clamp01((p - 0.36 - i * 0.07) / 0.28), s = w > 0 && w < 1 ? w : 0; r.scale.set(max(TINY, 0.3 + s * 0.75) * (s ? 1 : TINY), s ? 1 - s * 0.7 : TINY, max(TINY, 0.3 + s * 0.6) * (s ? 1 : TINY)); });
    }),
  }, [0.6, 0.3], ["float", 0], { light: 1.4 }),

  // ───────────── 28 iron pillar ─────────────
  prop("iron-pillar", "history", 28, "Delhi Iron Pillar", "About 7 metres tall and 6 tonnes, made some 1,600 years ago, and still not rusted away.", "iron-pillar", "ironPillar", {
    shield: act("Show the shield", 5, (m, P, p) => { const u = win(p, 0.08, 0.92, 0.35, 0.18); m.film.scale.set(u > 0.01 ? 1 : TINY, max(TINY, u), u > 0.01 ? 1 : TINY); }),
    fence: act("Put up the fence", 4, (m, P, p) => { m.fence.scale.y = max(TINY, 1 - win(p, 0.05, 0.8, 0.2, 0.3)); }),
  }, [0.35, 0.08], ["shield", 0], { light: 2.6 }),
  prop("qutb-minar", "buildings", 28, "Qutb Minar", "The tall red tower in Delhi that stands next to the iron pillar.", "iron-pillar", "qutbMinar", {
    build: act("Stack the floors", 6, (m, P, p) => m.storeys.forEach((s, i) => { const u = out(p, 0.03 + (4 - i) * 0.05, 0.42 + i * 0.1, 0.1); s.position.y += u * (0.6 + i * 0.5); s.scale.setScalar(max(TINY, 1 - u)); })),
    apart: act("Pull apart", 4, (m, P, p) => { const u = win(p, 0.08, 0.92, 0.25, 0.25); m.storeys.forEach((s, i) => { s.position.y += u * i * 0.38; }); }),
  }, [0.3, 0.06], ["apart", 0], { light: 1.5 }),
  prop("iron-forge", "history", 28, "Forge and Anvil", "Lumps of iron are heated and beaten together to make a pillar.", "iron-pillar", "ironForge", {
    strike: act("Strike", 2.4, (m, P, p) => { const q = wrap(p * 3), a = q < 0.6 ? ease(q / 0.6) : 1 - ((q - 0.6) / 0.4) ** 2; m.hammer.rotation.z = -0.75 * a; m.lumps[5].scale.y = 1 - 0.12 * exp(-q * 8); }),
    stack: act("Build a pillar", 7, (m, P, p) => m.lumps.forEach((l, i) => {
      const a = 0.04 + i * 0.09, u = ease((p - a) / 0.09) * (1 - k(p, 0.84, 0.97)), t = m.to(i), f = m.from[i];
      l.position.set(lerp(f[0], t[0], u), lerp(f[1], t[1], u) + sin(u * PI) * 0.45, lerp(f[2], t[2], u));
      m.hammer.rotation.z = -0.9 * win(p, 0.02, 0.98, 0.04, 0.04);
    })),
  }, [0.3, 0.3], ["strike", 0.12]),

  // ───────────── 29 ice house ─────────────
  prop("yakhchal", "buildings", 29, "Desert Ice House (Yakhchal)", "A tall mud cone over a deep pit kept ice cold through the desert summer. The wall is 2 metres thick at the bottom.", "ice-house", "yakhchal", {
    open: act("Look inside", 6, (m, P, p) => { m.front.rotation.y = PI * win(p, 0.06, 0.94, 0.24, 0.24); }),
    load: act("Load the ice", 7, (m, P, p) => { m.front.rotation.y = PI * win(p, 0.02, 0.98, 0.14, 0.12); m.layers.forEach((l, i) => { l.scale.setScalar(max(TINY, 1 - win(p, 0.14, 0.36 + i * 0.11, 0.06, 0.1))); }); }),
  }, [0.32, 0.14], ["open", 0.5], { light: 1.3 }),
  prop("ice-blocks", "history", 29, "Ice Blocks in Straw", "Ice was cut into blocks and packed with straw so it would not melt.", "ice-house", "iceBlocks", {
    stack: act("Stack the ice", 5, (m, P, p) => m.blocks.forEach((b, i) => { const u = out(p, 0.03 + (6 - i) * 0.035, 0.4 + i * 0.07, 0.09); b.position.y += u * (0.5 + i * 0.12); b.rotation.y += u * 0.7; })),
    melt: act("Melt", 6, (m, P, p) => { const u = win(p, 0.05, 0.98, 0.7, 0.12); m.blocks.forEach((b, i) => { const lay = i < 4 ? 0 : i < 6 ? 1 : 2; b.scale.set(1 - u * 0.25, 1 - u * 0.7, 1 - u * 0.25); b.position.y -= lay * 0.36 * 0.7 * u; }); m.puddle.scale.set(max(TINY, u), 1, max(TINY, u)); }),
  }, [0.5, 0.25], ["melt", 0], { light: 1.2 }),
  prop("ice-pool", "history", 29, "Ice Pool and Shade Wall", "Shallow pools behind a high wall froze on clear winter nights, because the sun never touched them.", "ice-house", "icePool", {
    freeze: act("Freeze", 7, (m, P, p) => {
      const w = win(p, 0.02, 0.98, 0.26, 0.05), f = win(p, 0.4, 0.96, 0.14, 0.08);
      m.water.scale.y = max(0.02, w);
      m.ice.forEach((b, i) => { const u = k(f, (i / 18) * 0.5, (i / 18) * 0.5 + 0.5); b.scale.set(max(TINY, u), max(TINY, u), max(TINY, u)); });
    }),
    cut: act("Lift the ice out", 5, (m, P, p) => m.ice.forEach((b, i) => { const u = out(p, 0.04 + i * 0.018, 0.55 + i * 0.018, 0.12); b.position.y += u * (0.7 + (i % 2) * 0.35); b.rotation.x = u * 0.25; })),
  }, [0.45, 0.35], ["cut", 0.3], { light: 1.3 }),
  prop("date-palm", "nature", 29, "Date Palm", "A desert palm with bunches of dates, like the ones round the ice house.", "ice-house", "datePalm", {
    sway: act("Sway", 4, (m, P) => { m.crown.rotation.z = sin(P) * 0.04; m.leaves.forEach((l, i) => { l.rotation.z = sin(P + i) * 0.05; }); }),
    wind: act("Strong wind", 2.4, (m, P) => { m.group.rotation.z = -0.05 + sin(P) * 0.025; m.leaves.forEach((l, i) => { l.rotation.z = -0.1 * cos(l.rotation.y) + sin(P * 2 + i * 0.7) * 0.11; }); }),
  }, [0.3, 0.02], ["sway", 0], { light: 1.4 }),
  prop("desert-house", "buildings", 29, "Desert Mud House", "A small mud house with a round roof, from the village near the ice house.", "ice-house", "desertHouse", {
    door: act("Open the door", 4, (m, P, p) => { m.door.rotation.y = -1.9 * win(p, 0.08, 0.92, 0.22, 0.22); }),
    roof: act("Lift the roof", 4, (m, P, p) => { const u = win(p, 0.08, 0.92, 0.25, 0.25); m.roof.position.y += u * 1.1; m.roof.rotation.y = u * 0.6; }),
  }, [0.5, 0.2], ["door", 0.3], { light: 1.3 }),

  // ───────────── 30 seismoscope ─────────────
  prop("dragon-seismoscope", "science", 30, "Dragon Earthquake Detector", "Zhang Heng's bronze jar: when the ground shakes, the dragon on that side drops its ball into a toad's mouth.", "seismoscope", "seismoscope", {
    drop: act("Drop the ball", 5, (m, P, p) => {
      m.jaw.rotation.z = -0.65 * out(p, 0.2, 0.75, 0.08);
      if (p > 0.3 && p < 0.88) { ballPath(m, p, 0.3, 0.4); m.ball.scale.setScalar(max(TINY, 1 - k(p, 0.46, 0.52))); } else if (p >= 0.88) m.ball.scale.setScalar(k(p, 0.88, 0.96) || TINY);
      m.group.position.x = sin(P * 24) * 0.008 * win(p, 0.04, 0.26, 0.05, 0.05);
    }),
    inside: act("Look inside", 7, (m, P, p) => { m.front.rotation.y = PI * win(p, 0.05, 0.95, 0.2, 0.2); m.pend.rotation.z = sin(P * 4) * 0.2 * win(p, 0.28, 0.76, 0.1, 0.1); }),
  }, [0.22, 0.24], ["drop", 0], { light: 1.5 }),
  prop("dragon-and-toad", "science", 30, "Dragon and Toad", "One of the eight pairs: a dragon holds a bronze ball above the open mouth of a toad.", "seismoscope", "dragonAndToad", {
    drop: act("Drop the ball", 4, (m, P, p) => {
      m.jaw.rotation.z = -0.65 * out(p, 0.12, 0.72, 0.08);
      if (p > 0.22 && p < 0.86) { ballPath(m, p, 0.22, 0.34); m.ball.scale.setScalar(max(TINY, 1 - k(p, 0.42, 0.48))); } else if (p >= 0.86) m.ball.scale.setScalar(k(p, 0.86, 0.95) || TINY);
      m.toad.scale.y = 1 - 0.08 * win(p, 0.33, 0.48, 0.03, 0.1);
    }),
    chomp: act("Snap", 2, (m, P) => { m.jaw.rotation.z = -0.3 + cos(P * 2) * 0.3; m.jaw.rotation.z = min(0, m.jaw.rotation.z); }),
  }, [0.95, 0.1], ["drop", 0], { light: 1.5 }),
  prop("bronze-toad", "science", 30, "Bronze Toad", "Eight toads sat with open mouths under the dragons, ready to catch a ball.", "seismoscope", "bronzeToad", {
    catch: act("Catch the ball", 3, (m, P, p) => { m.ball.position.y = p < 0.2 ? 0.45 + 0.5 * sin((p / 0.2) * PI) : 0.45; m.ball.scale.setScalar(max(TINY, 1 - out(p, 0.35, 0.8, 0.1))); m.toad.scale.y = 1 - 0.12 * win(p, 0.19, 0.36, 0.03, 0.1) + 0.05 * win(p, 0.36, 0.6, 0.08, 0.1); }),
    hop: act("Hop", 1.6, (m, P) => { const s = max(0, sin(P)), q = max(0, -sin(P)); m.group.position.y = s * 0.32; m.group.scale.y = 1 + s * 0.08 - q * 0.12; m.group.rotation.x = -s * 0.15; }),
  }, [0.5, 0.35], ["catch", 0], { light: 1.5 }),
  prop("han-hall", "buildings", 30, "Old Chinese Hall", "A hall with red pillars and a curved tile roof, like the court where the earthquake detector stood.", "seismoscope", "hanHall", {
    doors: act("Open the doors", 5, (m, P, p) => { const u = win(p, 0.08, 0.92, 0.2, 0.2); m.doors.forEach((d, i) => { d.rotation.y = (i ? 1 : -1) * 1.7 * u; }); m.lanterns.forEach((l, i) => { l.rotation.z = sin(P * 2 + i) * 0.06; }); }),
    roof: act("Lift the roof", 5, (m, P, p) => { m.roof.position.y += 2.4 * win(p, 0.08, 0.92, 0.25, 0.25); m.lanterns.forEach((l, i) => { l.rotation.z = sin(P * 2 + i) * 0.06; }); }),
  }, [0.45, 0.16], ["doors", 0.02], { light: 1.4 }),

  // ───────────── 31 pyramid ─────────────
  prop("great-pyramid", "buildings", 31, "Great Pyramid", "Egypt's great pyramid has about 2.3 million blocks, most of them over 2 tonnes.", "great-pyramid", "greatPyramid", {
    build: act("Build it", 8, (m, P, p) => m.layers.forEach((l, i) => { const n = m.layers.length, a = 0.12 + (i / n) * 0.66, gone = k(p, 0.02, 0.1) * (1 - k(p, a, a + 0.06)); l.scale.setScalar(max(TINY, 1 - gone)); l.position.y += gone * 1.2; })),
    apart: act("Pull apart", 5, (m, P, p) => { const u = win(p, 0.08, 0.92, 0.28, 0.28); m.layers.forEach((l, i) => { l.position.y += u * i * 0.16; l.rotation.y = u * i * 0.035; }); }),
  }, [0.62, 0.24], ["build", 0], { light: 1.25 }),
  prop("wet-sand-grains", "science", 31, "Wet Sand Grains", "A little water makes tiny bridges between sand grains and holds them firm, so a sled slides easily.", "great-pyramid", "sandGrains", {
    water: act("Add water", 6, (m, P, p) => {
      m.wet.forEach((w, i) => { const gone = 1 - out(p, 0.3 + (3 - i) * 0.08, 0.9, 0.08); w.scale.setScalar(max(TINY, 1 - gone)); });
      m.drop.position.y = lerp(3.0, 1.95, clamp01((p - 0.12) / 0.16) ** 2);
      m.drop.scale.setScalar(max(TINY, 1 - out(p, 0.26, 0.9, 0.05)));
    }),
    crumble: act("Dry sand slips", 5, (m, P, p) => { const u = win(p, 0.12, 0.9, 0.25, 0.2); m.wet.forEach((w) => w.scale.setScalar(max(TINY, 1 - win(p, 0.02, 0.98, 0.08, 0.08)))); m.sets.forEach((s, i) => { s.position.set(u * i * 0.3, -u * i * 0.1, u * i * 0.08); s.rotation.y = u * i * 0.12; }); m.drop.scale.setScalar(max(TINY, 1 - win(p, 0.02, 0.98, 0.08, 0.08))); }),
  }, [0.5, 0.2], ["water", 0], { light: 1.25 }),

  // ───────────── 32 Konark ─────────────
  prop("konark-wheel", "history", 32, "Konark Sun Wheel", "The pin's shadow moves over the 8 wide and 8 thin spokes, and that tells you the time.", "sun-wheel", "konarkWheel", {
    time: act("Sun clock", 8, (m, P) => { m.shadow.rotation.z = -((1 - cos(P)) / 2) * PI; }),
    spin: act("Spin", 6, (m, P) => { m.wheel.rotation.z = -P; }),
  }, [0.35, 0.05], ["time", 0.33], { light: 1.4 }),
  prop("konark-temple", "buildings", 32, "Konark Sun Temple", "A whole temple shaped like the sun god's chariot, with 24 stone wheels and 7 horses.", "sun-wheel", "konarkTemple", {
    ride: act("Ride", 4, (m, P) => { m.wheels.forEach((w, i) => { w.rotation.z = -P * 2; }); m.horses.forEach(({ h, legs }, i) => { h.position.y += abs(sin(P * 4 + i)) * 0.18; h.rotation.z = sin(P * 4 + i) * 0.05; legs.forEach((l, j) => { l.rotation.z = sin(P * 4 + i + (j % 3 ? PI : 0)) * 0.42; }); }); }),
    horses: act("Horses only", 4, (m, P) => m.horses.forEach(({ h, legs }, i) => { h.position.y += max(0, sin(P * 2 + i * 0.9)) * 0.35; legs[0].rotation.z = legs[1].rotation.z = max(0, sin(P * 2 + i * 0.9)) * 0.7; })),
  }, [0.62, 0.2], ["ride", 0.1], { light: 1.4 }),
  prop("stone-horse", "history", 32, "Stone Chariot Horse", "One of the seven horses that pull the sun temple of Konark.", "sun-wheel", "stoneHorse", {
    gallop: act("Gallop", 1.6, (m, P) => { m.horse.position.y += abs(sin(P)) * 0.12; m.horse.rotation.z = sin(P * 2) * 0.05; m.legs.forEach((l, i) => { l.rotation.z = sin(P * 2 + (i < 2 ? 0 : PI) + (i % 2) * 0.5) * 0.55; }); }),
    rear: act("Rear up", 3, (m, P, p) => { const u = win(p, 0.1, 0.9, 0.25, 0.25); m.horse.rotation.z = u * 0.6; m.horse.position.set(-u * 0.1, m.horse.position.y + u * 0.13, 0); m.legs[0].rotation.z = u * (0.7 + sin(P * 5) * 0.3); m.legs[1].rotation.z = u * (0.7 - sin(P * 5) * 0.3); m.legs[2].rotation.z = m.legs[3].rotation.z = -u * 0.6; }),
  }, [0.45, 0.1], ["gallop", 0], { light: 1.7 }),

  // ───────────── 33 musical pillars ─────────────
  prop("temple-gopuram", "buildings", 33, "Tamil Temple Tower", "A gopuram: the tall gate tower of a temple like Nellaiappar in Tirunelveli.", "stone-temple", "gopuram", {
    doors: act("Open the doors", 5, (m, P, p) => { const u = win(p, 0.08, 0.92, 0.22, 0.22); m.doors.forEach((d, i) => { d.rotation.y = (i ? 1 : -1) * 1.35 * u; }); }),
    build: act("Stack the floors", 7, (m, P, p) => m.storeys.forEach((s, i) => { const u = out(p, 0.02 + (7 - i) * 0.03, 0.34 + i * 0.075, 0.08); s.position.y += u * 5; s.scale.setScalar(max(TINY, 1 - u)); })),
  }, [0.42, 0.06], ["doors", 0], { light: 1.4 }),
  prop("stone-chariot", "history", 33, "Hampi Stone Chariot", "A small shrine cut like a chariot. It stands at the Vitthala temple in Hampi.", "stone-temple", "stoneChariot", {
    roll: act("Turn the wheels", 4, (m, P) => { m.wheels.forEach((w) => { w.rotation.z = -P; }); m.up.position.y = abs(sin(P * 4)) * 0.012; }),
    apart: act("Lift off the wheels", 4, (m, P, p) => { const u = win(p, 0.08, 0.92, 0.25, 0.25); m.wheels.forEach((w) => { w.position.z += Math.sign(w.position.z) * u * 0.8; }); m.up.position.y = u * 0.35; }),
  }, [0.55, 0.12], ["roll", 0], { light: 1.4 }),
  prop("musical-pillar-hall", "buildings", 33, "Hall of 56 Musical Pillars", "The Vitthala temple hall in Hampi, more than 500 years old, has 56 stone pillars that ring when tapped.", "stone-temple", "pillarHall", {
    roof: act("Lift the roof", 6, (m, P, p) => { m.roof.position.y += 5.5 * win(p, 0.06, 0.94, 0.22, 0.22); }),
    play: act("Play the rows", 5, (m, P, p) => { m.roof.position.y += 2.2 * win(p, 0.02, 0.98, 0.1, 0.1); m.rows.forEach((r, i) => { const t = p * 5 - 0.6 - (7 - i) * 0.4; r.position.y += t > 0 ? 0.55 * exp(-t * 3) * abs(sin(t * 7)) : 0; }); }),
  }, [0.55, 0.22], ["roof", 0], { light: 1.5 }),
  prop("temple-bell", "home", 33, "Brass Bell", "People guessed there was a bell hidden in the singing pillar. There isn't: it is solid stone.", "stone-temple", "templeBell", {
    ring: act("Ring", 2.4, (m, P) => { m.bell.rotation.x = sin(P * 2) * 0.42; m.clapper.rotation.x = -sin(P * 2 + 0.5) * 0.5; }),
    sway: act("Sway softly", 3, (m, P) => { m.bell.rotation.x = sin(P) * 0.1; m.clapper.rotation.x = -sin(P) * 0.08; }),
  }, [0.5, 0.08], ["ring", 0.08], { light: 1.4 }),
  prop("pointing-hand", "people", 33, "Pointing Hand", "The hand that softly taps the singing stone pillar with one finger.", "stone-temple", "pointingHand", {
    tap: act("Tap", 1.6, (m, P, p) => { const q = wrap(p * 2), u = q < 0.3 ? sin((q / 0.3) * PI) : 0; m.hand.rotation.x = u * 0.32; }),
    no: act("Say no", 2, (m, P) => { m.hand.rotation.z = sin(P * 2) * 0.16; }),
    turn: act("Turn", 5, (m, P) => { m.hand.rotation.y = P; }),
  }, [0.3, 0.05], ["tap", 0], { group: "characters", light: 1.15 }),

  // ───────────── 34 stepwell ─────────────
  prop("chand-baori", "buildings", 34, "Chand Baori Stepwell", "13 levels and 3,500 steps lead down to the water, so people can always walk to it.", "stepwell", "stepwell", {
    water: act("Fill and empty", 7, (m, P) => m.level(0.75 + ((1 - cos(P)) / 2) * 5.6)),
    apart: act("Pull the levels apart", 5, (m, P, p) => { const u = win(p, 0.08, 0.92, 0.28, 0.28); m.layers.forEach((l, i) => { l.position.y = u * (12 - i) * 0.45; }); }),
  }, [0.22, 0.85], ["water", 0], { light: 1.3 }),
  prop("deep-well", "home", 34, "Deep Well with a Bucket", "In summer the water sinks far down, and pulling it up with a rope is hard work.", "stepwell", "deepWell", {
    draw: act("Draw water", 6, (m, P) => { const u = (1 - cos(P)) / 2; m.hang(lerp(5.75, 0.85, u)); m.wheel.rotation.z = u * 4.9 / 0.17; }),
    dry: act("Rain and summer", 6, (m, P) => { m.water.scale.y = 0.9 + ((1 - cos(P)) / 2) * 2.3; m.hang(5.75); }),
  }, [0.3, 0.12], ["draw", 0.28], { light: 1.4 }),
  prop("water-pot", "home", 34, "Clay Water Pot", "The round clay pot people carried down the steps to bring water home.", "stepwell", "waterPot", {
    pour: act("Pour", 4, (m, P, p) => { const u = win(p, 0.06, 0.94, 0.22, 0.22); m.pot.rotation.z = -1.35 * u; m.pot.position.y += 0.2 * u; m.stream.scale.setScalar(max(TINY, win(p, 0.26, 0.76, 0.08, 0.08))); }),
    turn: act("Turn", 5, (m, P) => { m.pot.rotation.y = P; }),
  }, [0.4, 0.22], ["turn", 0], { light: 1.4 }),

  // ───────────── 35 wootz ─────────────
  prop("wootz-crucible", "science", 35, "Steel-making Clay Pot", "Bits of iron, dry leaves and twigs were sealed in a small clay pot and heated to make steel.", "wootz-forge", "crucible", {
    open: act("Look inside", 6, (m, P, p) => { m.front.rotation.y = PI * win(p, 0.06, 0.94, 0.2, 0.2); m.lid.position.y = 0.045 * win(p, 0.1, 0.9, 0.2, 0.2); }),
    fill: act("Fill it", 7, (m, P, p) => {
      m.front.rotation.y = PI * win(p, 0.0, 1, 0.12, 0.12);
      const lid = win(p, 0.0, 0.97, 0.1, 0.12); m.lid.position.set(lid * 0.12, lid * 0.05 * (1 + sin(lid * PI)), 0);
      const all = [...m.lumps, ...m.bits];
      all.forEach((o, i) => { const u = out(p, 0.1, 0.24 + (i / all.length) * 0.48, 0.05); o.position.y += u * 0.12; o.scale.setScalar(max(TINY, 1 - k(u, 0.7, 1))); });
    }),
  }, [0.3, 0.32], ["open", 0.5], { light: 1.4 }),
  prop("wootz-ingot", "history", 35, "Wootz Steel Cake", "The steel that came out of the pot. Polished, it shows a pattern like waves on water.", "wootz-forge", "wootzIngot", {
    open: act("Split it", 5, (m, P, p) => { const u = win(p, 0.06, 0.94, 0.24, 0.24); m.halves.forEach((h, i) => { const s = i ? -1 : 1; h.position.x = s * 0.01 * u; h.position.y = 0.0385 * sin(1.2 * u); h.rotation.z = -s * 1.2 * u; }); }),
    turn: act("Turn", 6, (m, P) => { m.group.rotation.y = P; m.halves.forEach((h, i) => { const s = i ? -1 : 1; const u = sin(P / 2) ** 2; h.position.x = s * 0.01 * u; h.position.y = 0.0385 * sin(1.2 * u); h.rotation.z = -s * 1.2 * u; }); }),
  }, [0.12, 0.6], ["open", 0.5], { light: 1.8 }),
  prop("crucible-furnace", "science", 35, "Clay Furnace with Bellows", "Bellows blew air into the clay furnace for hours, until the iron in the pots melted.", "wootz-forge", "crucibleFurnace", {
    blow: act("Blow", 3, (m, P, p) => { const s = stroke(p, 2); m.blow(s.open); flicker(m.fires, P); m.fires.forEach((f, i) => { f.scale.y *= (i > 2 ? 0.75 : 0.85) + 0.4 * s.blow; }); }),
    burn: act("Burn", 2.4, (m, P) => flicker(m.fires, P)),
  }, [-0.12, 0.2], ["blow", 0.24], { light: 1.4 }),
  prop("skin-bellows", "home", 35, "Leather Bellows", "Two boards and a leather bag: open it to take in air, press it to blow the fire.", "wootz-forge", "skinBellows", {
    blow: act("Blow", 2, (m, P) => m.blow(0.5 - cos(P) * 0.5)),
    fast: act("Blow fast", 2, (m, P) => m.blow(0.4 - cos(P * 3) * 0.3)),
  }, [-0.5, 0.25], ["blow", 0.5], { light: 1.6 }),
  prop("hammer-and-tongs", "home", 35, "Smith's Hammer and Tongs", "The smith held the hot steel with tongs and beat it into a sword.", "wootz-forge", "hammerTongs", {
    strike: act("Strike", 2.4, (m, P, p) => { const q = wrap(p * 3), a = q < 0.6 ? ease(q / 0.6) : 1 - ((q - 0.6) / 0.4) ** 2; m.hammer.rotation.z = -0.85 * a; }),
    grip: act("Open the tongs", 3, (m, P, p) => { const u = win(p, 0.1, 0.9, 0.2, 0.2); m.arms.forEach((a, i) => { a.rotation.z = (i ? 1 : -1) * 0.22 * u; a.position.x -= 0.1 * u; }); m.hammer.rotation.z = -0.35; }),
  }, [0.25, 0.28], ["strike", 0.16], { light: 1.7 }),
  prop("spice-route-ship", "transport", 35, "Old Trading Ship", "Traders carried steel cakes across the sea to Persia in ships like this.", "wootz-forge", "tradeShip", {
    sail: act("Sail", 4, (m, P) => { m.ship.position.y += 0.1 + sin(P) * 0.1; m.ship.rotation.set(sin(P + 1) * 0.045, 0, sin(P) * 0.03); m.sails.forEach((s, i) => { s.rotation.y = sin(P + i) * 0.05; }); }),
    turn: act("Swing the sails", 5, (m, P) => m.sails.forEach((s, i) => { s.rotation.y = sin(P + i * 0.3) * 0.5; })),
  }, [0.45, 0.12], ["sail", 0], { light: 1.4 }),

  // ───────────── 36 Harappa ─────────────
  prop("covered-drain", "history", 36, "Covered Street Drain", "4,500 years ago, dirty water from the houses ran under cover stones, so the street stayed clean.", "harappa", "coveredDrain", {
    open: act("Lift the covers", 6, (m, P, p) => { drain(m, p); m.lids.forEach((l, i) => { const u = out(p, 0.05 + i * 0.03, 0.62 + (6 - i) * 0.03, 0.12); l.position.y += u * 0.45; l.rotation.x = -u * 0.5; l.position.z -= u * 0.25; }); }),
    flow: act("Water flows", 3, (m, P, p) => { drain(m, p); m.lids.forEach((l, i) => { if (i > 1 && i < 5) { l.position.y += 0.02; l.position.z -= 0.72; l.rotation.x = 0.0; } }); }),
  }, [0.55, 0.42], ["open", 0.5], { light: 1.3 }),
  prop("indus-street", "buildings", 36, "Indus Valley Street", "Straight streets, burnt-brick houses and covered drains, as in Mohenjo-daro.", "harappa", "indusStreet", {
    drains: act("Open the drains", 6, (m, P, p) => m.lids.forEach((l, i) => { const u = out(p, 0.04 + (i % 15) * 0.02, 0.58 + (i % 15) * 0.02, 0.1); l.position.y += u * 0.5; })),
    roofs: act("Lift the roofs", 5, (m, P, p) => { const u = win(p, 0.06, 0.94, 0.24, 0.24); m.roofs.forEach((r) => { r.position.y += u * 1.5; }); m.doors.forEach((d) => { d.rotation.y = d.userData.s * 1.5 * u; }); }),
  }, [0.95, 0.42], ["drains", 0], { light: 1.3 }),
  prop("brick-kiln", "history", 36, "Brick Kiln", "Every burnt brick had the same shape: 1 part high, 2 wide and 4 long.", "harappa", "brickKiln", {
    fire: act("Burn", 2.4, (m, P) => flicker(m.fires, P)),
    stack: act("Stack the bricks", 7, (m, P, p) => { flicker(m.fires, P * 3); m.bricks.forEach((b, i) => { const u = out(p, 0.02 + (35 - i) * 0.004, 0.3 + i * 0.017, 0.05); b.position.y += u * 0.7; b.scale.setScalar(max(TINY, 1 - u)); }); }),
  }, [0.25, 0.28], ["fire", 0.1], { light: 1.4 }),

  // ───────────── 37 Keezhadi ─────────────
  prop("ring-well", "history", 37, "Keezhadi Ring Well", "Baked clay rings stacked one on another hold back the sand, so the well does not fall in.", "ring-well", "ringWell", {
    open: act("Look inside", 7, (m, P, p) => { m.front.rotation.y = PI * win(p, 0.04, 0.96, 0.16, 0.16); const u = win(p, 0.22, 0.78, 0.24, 0.24); m.hang(lerp(m.GY + 0.16, 0.78, u)); m.wheel.rotation.z = u * 24; }),
    rings: act("Lower the rings", 8, (m, P, p) => { m.front.rotation.y = PI * win(p, 0.02, 0.98, 0.12, 0.1); m.rings.forEach((r, i) => { const u = out(p, 0.13, 0.26 + i * 0.11, 0.09); r.position.y += u * 1.1; r.scale.setScalar(max(TINY, 1 - u)); }); m.water.scale.y = max(TINY, 0.62 * (1 - out(p, 0.1, 0.8, 0.08))); }),
  }, [0.3, 0.2], ["open", 0.5], { light: 1.3 }),
  prop("clay-well-rings", "history", 37, "Clay Well Rings", "Each ring is about 77 cm wide and 44 cm high, and its lip locks into the next one.", "ring-well", "clayRings", {
    lock: act("Lock together", 5, (m, P, p) => { const u = win(p, 0.08, 0.92, 0.25, 0.3); m.rings.forEach((r, i) => { r.position.y += u * i * 0.24; r.rotation.y = u * i * 0.5; }); }),
    turn: act("Turn", 6, (m, P) => { m.rings.forEach((r, i) => { r.rotation.y = i % 2 ? P : -P; }); }),
  }, [0.4, 0.3], ["lock", 0.5], { light: 1.3 }),
  prop("coconut-palm", "nature", 37, "Coconut Palm", "Tall palms like this grow by the Vaigai river near Keezhadi.", "ring-well", "coconutPalm", {
    sway: act("Sway", 4, (m, P) => { m.crown.rotation.z = sin(P) * 0.035; m.leaves.forEach((l, i) => { l.rotation.z = sin(P + i * 0.8) * 0.05; }); }),
    drop: act("Drop a coconut", 4, (m, P, p) => {
      m.leaves.forEach((l, i) => { l.rotation.z = sin(P + i * 0.8) * 0.04; });
      const n = m.nuts[0], y0 = n.position.y, t = clamp01((p - 0.12) / 0.2), b = clamp01((p - 0.32) / 0.16);
      n.position.y = lerp(y0, 0.19, t * t) + (b > 0 && b < 1 ? sin(b * PI) * 0.7 : 0);
      n.position.x += clamp01((p - 0.32) / 0.4) * 0.8;
      n.rotation.z = -clamp01((p - 0.32) / 0.4) * 4;
      if (p > 0.8) { const g = k(p, 0.8, 0.85); n.scale.setScalar(max(TINY, 1 - g)); if (p > 0.86) { n.position.y = y0; n.position.x -= 0.8; n.rotation.z = 0; n.scale.setScalar(max(TINY, k(p, 0.88, 0.97))); } }
    }),
  }, [0.2, 0.02], ["sway", 0], { light: 1.4 }),
];

function drain(m, p) {
  m.flow.forEach((s, i) => { const w = wrap(hash(i, 1) + p * 2); s.position.set(lerp(-1.4, 1.4, w), 0.337, (hash(i, 2) - 0.5) * 0.42); s.scale.setScalar(max(TINY, sin(w * PI))); });
  m.fall.scale.x = 1 + sin(p * PI * 8) * 0.015;
}