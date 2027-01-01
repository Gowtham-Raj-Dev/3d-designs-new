/**
 * Names and sorts the Poly Haven models: node tools/mixed-pick.mjs. Writes pick.json in MIX_DIR, for furniture-thumbs.mjs and mixed-join.mjs.
 */
import fs from "node:fs"; import os from "node:os"; import path from "node:path";
const DIR = process.env.MIX_DIR ?? path.join(os.homedir(), ".cache", "three-d-designs", "mixed"), all = JSON.parse(fs.readFileSync(path.join(DIR, "assets.json"), "utf8"));
/** Left out: cigarettes, drink, guns that exist, names that say nothing, and loose ground pieces. */
const NO = /cigarette|russian_food|service_pistol|bolt_action|stick_grenade|^coast_line|dead_quiver_branch|dry_quiver_leaf|single_root|bark_debris|throw_pillows/;
const GROUP = [[/ships/, "transport"], [/food/, "food"], [/statue|bust|bull_head|horse_head|lion_head|elephant|gnome|cat_statue/, "statues"], [/katana|estoc|dagger|mace|war_hammer|saber|shield|cannon|machete|axe_0|wooden_axe|weapons|ammo/, "weapons"], [/trees|plants|flowers|grass/, "plants"], [/rocks|cliff|mountainside|boulder/, "rocks"], [/creature/, "animals"], [/tools|instrument/, "tools"], [/electronics|appliances/, "electronics"], [/lighting/, "lighting"], [/vases|dishes|wall decoration/, "household"], [/structures|buildings/, "street"], [/containers/, "containers"], [/industrial/, "street"], [/./, "household"]];
const SET = { planter_box: "household", potted_plant: "plants", tea_set: "household", guitar: "household" };
const small = new Set(["of", "and", "for", "with", "the"]), cap = (s) => s.split(" ").filter(Boolean).map((w, i) => (i && small.has(w.toLowerCase()) ? w.toLowerCase() : w[0].toUpperCase() + w.slice(1))).join(" ");
const used = new Map(), list = [];
for (const [id, a] of Object.entries(all)) {
  const low = id.toLowerCase();
  if (NO.test(low) || !fs.existsSync(path.join(DIR, "web", `${id}.json`))) continue;
  const tags = `${low} ${a.categories.filter((c) => !/collection/.test(c)).join(" ")}`, info = JSON.parse(fs.readFileSync(path.join(DIR, "web", `${id}.json`), "utf8"));
  const group = Object.entries(SET).find(([k]) => low.startsWith(k))?.[1] ?? GROUP.find(([r]) => r.test(tags))[1];
  let base = cap(a.name.replace(/_/g, " ").replace(/^Food /, "").replace(/\bNamaqualand\b/, "Desert").replace(/\bPicke\b/, "Pickaxe").replace(/^Korean /, "").replace(/No4/, "No. 4").replace(/ 0?(\d+)$/, "").replace(/^Modular /, "Modular ").trim());
  if (/^Flower /.test(base)) base = `${base.slice(7)} Flower`;
  const n = (used.get(base) ?? 0) + 1; used.set(base, n);
  const name = n === 1 ? base : `${base} ${n}`;
  const text = (a.description ?? "").replace(/^Free \(CC0\)\s*/i, "").replace(/\s*3D model(s)?/i, "").split(/ [-–—] |; /);
  list.push({ id: name.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""), group, name, still: /wall|clock_wall|manhole/.test(low) && /wall decoration/.test(tags) ? "wall" : "front", from: id, maker: Object.keys(a.authors ?? {}), tags: a.tags, words: text, stuff: a.attributes?.material ?? [], cm: info.cm });
}
fs.writeFileSync(path.join(DIR, "pick.json"), JSON.stringify(list));
const by = {}; for (const m of list) (by[m.group] ??= []).push(m.name);
for (const [g, v] of Object.entries(by)) console.log(`${g} ${v.length}: ${v.join(", ")}`);
console.log(list.length, "\n", list.filter((_, i) => i % 37 === 0).map((m) => JSON.stringify(m)).join("\n"));
