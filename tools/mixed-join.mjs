/**
 * Puts the mixed models on the site: node tools/mixed-join.mjs. Run it again after any change; it starts from the caches every time.
 * Three sources, each with its own cache folder (pick.json, web/, thumb/): "mixed" (Poly Haven, CC0), "icons" (Microsoft Fluent
 * Emoji, MIT) and "flags" (flag-icons, MIT). Writes js/mixed.json, public/thumbs/<id>.webp and <files folder>/<haven|icons|flags>/<id>.glb.
 */
import fs from "node:fs"; import os from "node:os"; import path from "node:path"; import { createRequire } from "node:module"; import { fileURLToPath } from "node:url";
import { FILES } from "../serve.mjs";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), HOME = path.join(os.homedir(), ".cache", "three-d-designs"), THUMBS = path.join(ROOT, "public", "thumbs"), DATA = path.join(ROOT, "js", "mixed.json");
const sharp = createRequire(path.join(ROOT, "..", "three-d-models", "node_modules", "x.js"))("sharp"), read = (f) => JSON.parse(fs.readFileSync(f, "utf8"));
const used = new Set([...read(path.join(ROOT, "public", "models", "manifest.json")) ? Object.keys(read(path.join(ROOT, "public", "models", "manifest.json"))) : [], ...read(path.join(ROOT, "js", "furniture.json")).map((m) => m.id)]);
const slug = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/&/g, "and").replace(/['’]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** Looked at and left out: plants too thin to see, and kits of loose parts. */
const NO = new Set("Anthurium Botany|Calathea Orbifolia|Celandine|Crystalline Iceplant|Dandelion|Fir Sapling|Empodium Flower|Heliophila Flower|Stinkkruid Flower|Ursinia Flower|Grass Bermuda|Grass Medium|Grass Medium 2|Leipoldtia Schultzei|Weed Plant|Shrub|Shrub 2|Nettle Plant|Moss|Pine Sapling Small|Wild Rooibos Bush|Modular Electric Cables|Modular Electricity Poles|Hanging Picture Frame|Pachira Aquatica|Periwinkle Plant|Searsia Lucida|Shrub 3|Shrub Sorrel".split("|"));
const NAME = { "Kiwi": "Kiwi Fruit", "Ceiling Fan": "Industrial Ceiling Fan", "CheeseBox": "Wooden Cheese Box", "Can Rusted": "Rusted Can", "Handsaw Wood": "Wood Handsaw", "Pickaxe Dirty": "Pickaxe", "Trashbag": "Trash Bag", "Pears Asian": "Asian Pears", "Hand Plane No.": "Hand Plane", "Pot Enamel": "Enamel Pot", "Planter Pot Clay": "Clay Plant Pot", "Watering Can Metal": "Metal Watering Can", "Lightbulb Led": "LED Light Bulb", "Lightbulb": "Light Bulb", "Barrel": "Red Oil Barrel", "Barrel 2": "Blue Plastic Barrel", "Barrel 3": "Oil Drum", "Metal Jerrycan Green": "Green Metal Jerrycan", "Small Lpg Tank": "Small LPG Tank", "Multi Cleaner 5 Litre": "5 Litre Cleaner Canister", "Exterior Aircon Unit": "Outdoor Air Conditioner", "Television": "Retro Television", "Television 2": "Vintage CRT Television", "Plastic Bottle Gallon": "Gallon Plastic Bottle", "Modular Airduct Circular": "Round Air Duct Kit", "Modular Airduct Rectangular": "Rectangular Air Duct Kit", "Seadogs Compass": "Ship Compass", "Football": "Old Footballs", "Dirty Football": "Football", "Fishermans Hat": "Fisherman's Hat" };
const upper = (s) => s[0].toUpperCase() + s.slice(1), article = (s) => (/^[aeiou]/i.test(s) ? "an" : "a");
/** The source describes its own 4K and 8K files and moving parts; ours are smaller and stand still. */
const clean = (m) => {
  let t = m.words.join(", ").replace(/^Free,?\s+/i, "").replace(/\b(\d+K|high-res|high-resolution|hi-res|ultra-detailed|photoreal(istic)?|CC0|PBR|rigged|game-ready|downloadable)\b,?\s*/gi, "").replace(/,?\s*(and\s+)?animatable parts/i, "").replace(/^(model|asset|scan|photoscan|set) of (an?\s+)?/i, (x, k) => (k.toLowerCase() === "set" ? "Set of " : ""))
    .replace(/^model\s+(showcasing|featuring|with)\s+/i, "").replace(/,?\s*(perfect|ideal|great|suited|suitable|ready|optimi[sz]ed|detailed|built|made) for\b.*$/i, "").replace(/\s+model\b/i, "").replace(/\s{2,}/g, " ").replace(/\s+,/g, ",").replace(/^Model\b[\s,:.]*/i, "").replace(/,?\s*(fully )?for animation$/i, "").replace(/\bNamaqualand\b/g, "South African desert").replace(/,?\s*high-detail (textures and topology|surface textures)/i, "").replace(/\bhigh-detail,?\s*/gi, "").replace(/[\s,;:.]+$/, "").trim();
  return t.length > 24 ? `${upper(t)}.` : `${m.name} with real scanned or painted surfaces.`;
};
const COUNTRY = { Czechia: "Czechia", "Hong Kong SAR China": "Hong Kong", "Macao SAR China": "Macao", "Congo - Kinshasa": "the DR Congo", "Congo - Brazzaville": "the Republic of the Congo", "Myanmar (Burma)": "Myanmar", "Türkiye": "Turkey", "Palestinian Territories": "Palestine", "Côte d’Ivoire": "Ivory Coast", "Isle of Man": "the Isle of Man", "British Indian Ocean Territory": "the British Indian Ocean Territory", "Cocos (Keeling) Islands": "the Cocos Islands", "French Southern Territories": "the French Southern Territories", "Pitcairn Islands": "the Pitcairn Islands" };
/** They fly the flag of France, Norway, the Netherlands or the United Kingdom. */
const SAME = new Set("bl gf gp mf pm re wf yt sj sh bq".split(" "));
const HUES = [["red", [205, 35, 45]], ["dark red", [130, 25, 40]], ["orange", [240, 130, 40]], ["yellow", [250, 210, 40]], ["gold", [200, 155, 50]], ["green", [30, 145, 70]], ["light green", [120, 200, 80]], ["dark green", [15, 85, 55]], ["light blue", [110, 185, 230]], ["blue", [25, 90, 190]], ["dark blue", [15, 35, 105]], ["purple", [130, 75, 180]], ["pink", [245, 130, 175]], ["brown", [125, 75, 45]], ["beige", [235, 205, 165]], ["white", [248, 248, 248]], ["grey", [150, 150, 155]], ["dark grey", [75, 72, 80]], ["black", [18, 18, 18]]];
const hue = (r, g, b) => HUES.map(([n, c]) => [n, (c[0] - r) ** 2 * 0.9 + (c[1] - g) ** 2 * 1.3 + (c[2] - b) ** 2 * 0.8]).sort((a, b) => a[1] - b[1])[0][0];
/** The main colours of a flat drawing: [{name, hex}], the biggest first. */
async function colours(svg, most, least) {
  const { data } = await sharp(Buffer.from(svg)).resize(96, 96, { fit: "fill", kernel: "nearest" }).ensureAlpha().raw().toBuffer({ resolveWithObject: true }), n = new Map(); let all = 0;
  for (let i = 0; i < data.length; i += 4) if (data[i + 3] > 200) { all++; const k = (data[i] << 16) | (data[i + 1] << 8) | data[i + 2]; n.set(k, (n.get(k) ?? 0) + 1); }
  const out = [];
  for (const [k, c] of [...n].sort((a, b) => b[1] - a[1])) { if (c / all < least || out.length >= most) break; const name = hue(k >> 16, (k >> 8) & 255, k & 255); if (!out.some((x) => x.name === name)) out.push({ name, hex: `#${k.toString(16).padStart(6, "0")}` }); }
  return out;
}
const and = (l) => (l.length < 2 ? l.join("") : `${l.slice(0, -1).join(", ")} and ${l.at(-1)}`);
const svgs = (f) => { const s = read(f); return (k) => { const i = s.icons[k]; return i && `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${i.width ?? s.width ?? 16} ${i.height ?? s.height ?? 16}">${i.body}</svg>`; }; };
const flag = svgs(path.join(HOME, "icons-src", "flag", "package", "icons.json")), emoji = svgs(path.join(HOME, "icons-src", "fluent-emoji-flat", "package", "icons.json"));
const WHAT = { "icon-play": "sport, games and events", "icon-animals": "children's apps, nature pages and lessons", "icon-food": "menus, food apps and recipes", "icon-objects": "app screens, slides and shop pages", "icon-faces": "chats, reactions and thumbnails", "icon-symbols": "buttons, signs and slides", "icon-travel": "maps, travel pages and booking apps" };

const SOURCES = [
  { dir: "mixed", at: "haven", make: (m) => { if (NO.has(m.name)) return null; const name = NAME[m.name] ?? m.name; return { name, about: clean({ ...m, name }), stuff: [...new Set(m.stuff)].filter((s) => !["food", "plant"].includes(s)).map(upper), cm: m.cm, maker: m.maker, tags: [...new Set(m.tags)].slice(0, 10) }; } },
  { dir: "flags", at: "flags", make: async (m) => {
    if (SAME.has(m.from)) return null;
    const was = m.name.replace("Flag of ", ""), land = COUNTRY[m.country] ?? was.replace(/^St\. /, "Saint "), c = await colours(flag(`${m.from}-4x3`), 4, 0.06);
    return { name: `Flag of ${land}`, country: upper(land.replace(/^the /, "")), about: `The flag of ${land} on a two metre pole, in ${and(c.map((x) => x.name))}. It waves in a strong wind or a light breeze.`, colours: c, clips: ["wave", "breeze"], code: m.from.toUpperCase() };
  } },
  { dir: "icons", at: "icons", make: async (m) => {
    if (/^(White Flower|(?!Hollow).* (Circle|Square)) 3D Icon$/.test(m.name)) return null;
    const thing = m.name.replace(/ 3D Icon$/, "").replace(/^(Dna|Dvd|Atm|Ok)\b/, (x) => x.toUpperCase()).replace(/^(Man|Woman|Women|Men)s /, "$1's ").replace("Thong Sandal", "Flip Flop"), svg = emoji(m.from.replace(/_/g, "-")), c = svg ? await colours(svg, 4, 0.05) : [], low = /^[A-Z0-9]{2}|^(T|X)-|Hindu|Christmas|Halloween|Japanese|Tokyo|Statue of|Globe|Fuji|Shinto|David|Kaaba|Dharma|Latin/.test(thing) ? thing : thing.toLowerCase();
    return { name: `${thing} 3D Icon`, about: `${upper(article(low))} ${low} icon in real 3D${c.length ? `, in ${and(c.map((x) => x.name))}` : ""}, with soft round edges. Good for ${WHAT[m.group]}.`, colours: c };
  } },
];
const was = fs.existsSync(DATA) ? read(DATA) : [], list = [], ids = new Set(used);
for (const s of SOURCES) {
  const D = path.join(HOME, s.dir), full = read(path.join(D, "colours.json")), to = path.join(FILES, s.at); let no = 0, late = 0;
  fs.mkdirSync(to, { recursive: true });
  for (const m of read(path.join(D, "pick.json"))) {
    const web = path.join(D, "web", m.from), pic = path.join(D, "thumb", `${m.from}.webp`);
    if (!fs.existsSync(`${web}.json`) || !fs.existsSync(pic)) { late++; continue; }
    const info = read(`${web}.json`), got = info.bytes <= 2.5e6 && (full[m.from]?.full ?? 0) > (s.at === "haven" ? 0.002 : 0.02) ? await s.make(m) : null;
    if (!got) { no++; continue; }
    let id = s.at === "icons" ? m.id : slug(got.name);
    if (ids.has(id)) { if (s.at !== "haven") { no++; continue; } const base = id; id = `${base}-prop`; for (let n = 2; ids.has(id); n++) id = `${base}-prop-${n}`; }
    ids.add(id);
    fs.copyFileSync(`${web}.glb`, path.join(to, `${id}.glb`)); fs.copyFileSync(pic, path.join(THUMBS, `${id}.webp`));
    list.push({ id, group: m.group, at: s.at, ...(s.at !== "flags" && { still: m.still }), ...got, tris: info.tris, bytes: info.bytes });
  }
  console.log(`${s.at}: ${list.filter((m) => m.at === s.at).length} in, ${no} left out, ${late} without a picture yet, ${(list.filter((m) => m.at === s.at).reduce((n, m) => n + m.bytes, 0) / 1e6).toFixed(0)} MB`);
}
const now = new Map(list.map((m) => [m.id, m]));
for (const m of was) if (!now.has(m.id)) { fs.rmSync(path.join(FILES, m.at, `${m.id}.glb`), { force: true }); fs.rmSync(path.join(THUMBS, `${m.id}.webp`), { force: true }); }
fs.writeFileSync(DATA, `[\n${list.map((m) => JSON.stringify(m)).join(",\n")}\n]\n`);
console.log(list.length, "models in js/mixed.json");
