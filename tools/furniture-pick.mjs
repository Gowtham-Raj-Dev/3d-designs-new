/**
 * Chooses and names the furniture of the Amazon Berkeley Objects set (CC BY 4.0): node tools/furniture-pick.mjs
 * Reads meta.json in ABO_DIR (the English listing and the size of every model) and writes pick.json there, one entry per
 * model we want: our id, name, sentence and facts. Brand names, product line names, photo prints and wall art stay out, and one
 * design comes in three colours at most. Then: node tools/furniture.mjs
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DIR = process.env.ABO_DIR ?? path.join(os.homedir(), ".cache", "three-d-designs", "abo");
const MAX_FILE = 14e6, COLOURS = 3;
/** Amazon's own brands only: nothing of other makers in the set. */
const HOUSE = /stone ?& ?beam|rivet|ravenna|amazon ?basics|movian|alkove|solimo|amazoncommercial|first hill|red hook|pioneer square/i;
/** Pictures and prints may show the work of other artists. */
const SKIP = /wall art|print(ed)? (on|wall)|photo|poster|mural|canvas|painting|picture|chalkboard|world map|puppy|dog|cat\b|parks|replacement|cable|adapter|battery|bulb pack|cover only|curtain|globe map|artwork|figurine|sculpture|statue|\bart\b(?! deco)|\bprint\b.*frame|\bin .*frame/i;

/** What it is: [pattern, noun, kind, set, most we take]. The first that fits wins. */
const NOUNS = [
  [/\bfan\b/i, "Ceiling Fan", "lighting", "ceiling-light"],
  [/floor lamp|torchiere|tripod.*floor/i, "Floor Lamp", "lighting", "floor-lamp"],
  [/desk lamp(?!.*table)|task lamp/i, "Desk Lamp", "lighting", "table-lamp"],
  [/lamp/i, "Table Lamp", "lighting", "table-lamp"],
  [/shoe/i, "Shoe Rack", "storage", "storage-rack"],
  [/(vanity|table|desk) .*set with (stool|chair)/i, "Vanity Table", "tables", "desk"],
  [/headboard(?!.*\bbed\b)/i, "Headboard", "beds", "headboard"],
  [/ottoman bed|day ?bed/i, "Daybed", "beds", "bed"],
  [/sleeper/i, "Sleeper Sofa", "sofas", "sofa-bed"],
  [/(dog|pet) bed/i, "", "", ""],
  [/pillow|cushion cover/i, "Throw Pillow", "decor", "pillow", 110],
  [/recliner|reclining (chair|arm)/i, "Recliner Chair", "chairs", "recliner"],
  [/sectional|chaise sofa|sofa[- ]chaise/i, "Sectional Sofa", "sofas", "sectional"],
  [/loveseat|2[- ]seat/i, "Loveseat", "sofas", "loveseat"],
  [/chesterfield/i, "Chesterfield Sofa", "sofas", "sofa"],
  [/chaise( lounge)?r?\b/i, "Chaise Lounge", "sofas", "chaise"],
  [/settee/i, "Settee", "sofas", "loveseat"],
  [/sofa (side |end )?table|console/i, "Console Table", "tables", "console"],
  [/\bsofa|couch/i, "Sofa", "sofas", "sofa"],
  [/pouf/i, "Pouf", "chairs", "ottoman"],
  [/ottoman|footstool|foot rest stool/i, "Ottoman", "chairs", "ottoman"],
  [/counter[- ](height )?.*(stool|chair)|counter stool/i, "Counter Stool", "chairs", "bar-stool"],
  [/bar ?stool|bar[- ]height|bar chair/i, "Bar Stool", "chairs", "bar-stool"],
  [/(office|desk|task|computer|gaming|executive).*chair|chair.*office|drafting/i, "Office Chair", "chairs", "office-chair"],
  [/dining.*(chair|arm ?chair)|(kitchen|side|parsons?) chair/i, "Dining Chair", "chairs", "dining-chair"],
  [/swivel.*chair/i, "Swivel Chair", "chairs", "accent-chair"],
  [/wing(ed)?[- ]?back/i, "Wingback Chair", "chairs", "accent-chair"],
  [/adirondack/i, "Adirondack Chair", "chairs", "outdoor"],
  [/(patio|outdoor).*chair|zero gravity/i, "Outdoor Chair", "chairs", "outdoor"],
  [/rocking|rocker/i, "Rocking Chair", "chairs", "accent-chair"],
  [/accent chair|living.*chair|lounge chair|arm ?chair|club chair|slipper/i, "Accent Chair", "chairs", "accent-chair"],
  [/folding chair/i, "Folding Chair", "chairs", "dining-chair"],
  [/chair/i, "Chair", "chairs", "accent-chair"],
  [/bench/i, "Bench", "chairs", "bench"],
  [/stool/i, "Stool", "chairs", "bar-stool"],
  [/coffee table|cocktail table/i, "Coffee Table", "tables", "coffee-table"],
  [/night ?stand|bedside/i, "Nightstand", "tables", "nightstand"],
  [/(dining|kitchen|bistro).*table/i, "Dining Table", "tables", "dining-table"],
  [/vanity (table|desk)/i, "Vanity Table", "tables", "desk"],
  [/desk\b/i, "Desk", "tables", "desk"],
  [/(side|end|accent|nesting|occasional).*table/i, "Side Table", "tables", "side-table"],
  [/sconce|wall.*(light|fixture)|vanity (light|fixture)|vanity.*fixture/i, "Wall Light", "lighting", "wall-light"],
  [/flush ?-?mount/i, "Ceiling Light", "lighting", "ceiling-light"],
  [/pendant/i, "Pendant Light", "lighting", "pendant-light"],
  [/chandelier/i, "Chandelier", "lighting", "pendant-light"],
  [/ceiling.*(light|fixture)/i, "Ceiling Light", "lighting", "ceiling-light"],
  [/mirror/i, "Mirror", "decor", "mirror"],
  [/runner/i, "Runner Rug", "rugs", "runner-rug", 110],
  [/\brug\b|\bmat\b/i, "Area Rug", "rugs", "area-rug", 190],
  [/planter|plant pot|flower pot|plant.*stand/i, "Planter", "decor", "planter"],
  [/vase/i, "Vase", "decor", "vase"],
  [/candle/i, "Candle Holder", "decor", "decor-object"],
  [/book ?(case|shelf)|shelving|shelf(?!.*table)|shelves|etagere/i, "Shelf", "storage", "bookcase"],
  [/tv|media|entertainment/i, "TV Stand", "storage", "tv-stand"],
  [/sideboard|buffet|credenza/i, "Sideboard", "storage", "sideboard"],
  [/wardrobe/i, "Wardrobe", "storage", "wardrobe"],
  [/dresser|chest of drawers|drawer chest|tallboy/i, "Dresser", "storage", "dresser"],
  [/cabinet|cupboard/i, "Cabinet", "storage", "sideboard"],
  [/wine rack|bottle/i, "Wine Rack", "storage", "storage-rack"],
  [/bar cart|serving cart|cart/i, "Bar Cart", "storage", "storage-rack"],
  [/coat rack|clothes|garment|shoe/i, "Clothes Rack", "storage", "storage-rack"],
  [/basket|bin\b/i, "Storage Basket", "storage", "storage-box"],
  [/jewelry box|organizer box|storage box|decorative box/i, "Decorative Box", "storage", "storage-box"],
  [/clock/i, "Wall Clock", "decor", "decor-object"],
  [/tray/i, "Tray", "decor", "decor-object"],
  [/mattress|rollaway/i, "", "", ""],
  [/bed\b|bed frame/i, "Bed", "beds", "bed"],
  [/table/i, "Table", "tables", "side-table"],
];
/** Looks worth a word in the name, in this order; at most three. */
const LOOKS = [
  [/mid[- ]century/i, "Mid-Century"], [/industrial/i, "Industrial"], [/farmhouse/i, "Farmhouse"], [/rustic|reclaimed/i, "Rustic"], [/bohemian|boho/i, "Boho"], [/scandinavian/i, "Scandinavian"],
  [/coastal/i, "Coastal"], [/art deco|deco\b/i, "Art Deco"], [/southwest/i, "Southwestern"], [/persian|medallion/i, "Medallion"], [/vintage|antique[- ]style|retro/i, "Vintage"],
  [/traditional|classic/i, "Classic"], [/transitional/i, "Transitional"], [/contemporary/i, "Contemporary"], [/modern/i, "Modern"],
];
const SHAPES = [[/left[- ]facing|left chaise|left arm/i, "Left-Facing"], [/right[- ]facing|right chaise|right arm/i, "Right-Facing"], [/u[- ]sectional|u[- ]shaped/i, "U-Shaped"], [/l[- ]sectional|l[- ]shaped/i, "L-Shaped"], [/corner/i, "Corner"], [/\bround\b|round-top/i, "Round"], [/square/i, "Square"], [/oval/i, "Oval"], [/hexagon|six-sided/i, "Hexagonal"], [/triang/i, "Triangular"], [/arched|arch\b/i, "Arched"], [/cylinder|cylindrical/i, "Cylinder"], [/hourglass/i, "Hourglass"], [/globe/i, "Globe"], [/cone/i, "Cone"], [/drum/i, "Drum"], [/tripod/i, "Tripod"], [/rectang/i, "Rectangular"]];
const PARTS = [
  [/button[- ]tufted/i, "Button-Tufted", "button tufting"], [/channel/i, "Channel-Tufted", "channel tufting"], [/tufted/i, "Tufted", "tufting"], [/nailhead|studded/i, "Nailhead", "nailhead trim"], [/slipcover/i, "Slipcovered", "a loose slipcover"],
  [/curved/i, "Curved", "a curved outline"], [/armless/i, "Armless", "no arms"], [/high[- ]back/i, "High-Back", "a high back"], [/low[- ]back/i, "Low-Back", "a low back"], [/backless/i, "Backless", "no back"], [/swivel/i, "Swivel", "a swivel base"],
  [/hairpin/i, "Hairpin-Leg", "hairpin legs"], [/lift[- ]top/i, "Lift-Top", "a top that lifts"], [/ladder/i, "Ladder", "a ladder frame"], [/platform/i, "Platform", "a low platform base"], [/wishbone/i, "Wishbone", "a wishbone back"], [/cross[- ]?back|x[- ]back/i, "Cross-Back", "a crossed back"],
  [/woven|weave/i, "Woven", "a woven surface"], [/striped?\b|stripe/i, "Striped", "stripes"], [/floral|flower print/i, "Floral", "a flower pattern"], [/chevron|herringbone/i, "Herringbone", "a zigzag weave"], [/moroccan|trellis|quatrefoil|quarterfoil/i, "Trellis", "a trellis pattern"], [/geometric|diamond|lattice/i, "Geometric", "a geometric pattern"], [/abstract/i, "Abstract", "an abstract pattern"], [/plaid|buffalo check/i, "Plaid", "a plaid pattern"], [/shag/i, "Shaggy", "a long soft pile"],
  [/braided/i, "Braided", "a braided texture"], [/distressed|weathered/i, "Distressed", "a worn finish"], [/hanging/i, "Hanging", "a hanging mount"], [/folding|foldable/i, "Folding", "a folding frame"], [/adjustable/i, "Adjustable", "adjustable parts"], [/scalloped/i, "Scalloped", "scalloped edges"], [/ribbed|fluted/i, "Ribbed", "ribbed sides"],
];
const STUFF = [[/velvet/i, "Velvet"], [/leather/i, "Leather"], [/linen/i, "Linen"], [/tweed/i, "Tweed"], [/denim/i, "Denim"], [/corduroy/i, "Corduroy"], [/marble/i, "Marble"], [/granite/i, "Granite"], [/concrete/i, "Concrete"], [/rattan|wicker/i, "Rattan"], [/jute/i, "Jute"], [/stoneware/i, "Stoneware"], [/earthenware/i, "Earthenware"], [/ceramic/i, "Ceramic"], [/\bglass/i, "Glass"], [/wool/i, "Wool"], [/cotton/i, "Cotton"], [/mesh/i, "Mesh"], [/felt/i, "Felt"], [/acacia/i, "Acacia Wood"], [/mango/i, "Mango Wood"], [/\bpine\b/i, "Pine"], [/\boak\b/i, "Oak"], [/walnut/i, "Walnut"], [/\bwood/i, "Wood"], [/brass/i, "Brass"], [/iron\b/i, "Iron"], [/steel/i, "Steel"], [/metal/i, "Metal"], [/fabric|upholster/i, "Fabric"]];
const SOFT = new Set(["sofas", "chairs", "beds"]), FABRICS = ["Velvet", "Leather", "Linen", "Tweed", "Denim", "Corduroy", "Fabric", "Mesh", "Felt"];
/** Colour words people search for; a trade colour becomes the plain one. */
const HUES = [
  [/navy|midnight/i, "Navy Blue"], [/denim|marine|indigo|ink\b|aegean/i, "Dark Blue"], [/teal|lagoon|aquamarine/i, "Teal"], [/aqua|spa\b|seafoam|turquoise/i, "Aqua"], [/light blue|sky|dusty blue/i, "Light Blue"], [/blue|ocean/i, "Blue"],
  [/charcoal|slate|graphite|coal|storm/i, "Charcoal"], [/dark gr[ea]y/i, "Dark Grey"], [/light gr[ea]y|dove|pebble|ash\b|mist|silver birch/i, "Light Grey"], [/pewter|smok|platinum|gr[ea]y|nickel heather/i, "Grey"],
  [/emerald|hunter|dark green/i, "Dark Green"], [/sage|olive|sod\b/i, "Sage Green"], [/citron|green|emerald/i, "Green"],
  [/merlot|burgundy|wine|cabernet|bordeaux/i, "Burgundy"], [/rust\b|terracotta|brick|clay/i, "Terracotta"], [/coral|salmon/i, "Coral"], [/blush|pink|rose/i, "Pink"], [/cherry/i, "Cherry Brown"], [/\bred\b|rouge/i, "Red"], [/orange|amber|sunset/i, "Orange"], [/mustard|yellow|canary/i, "Yellow"], [/purple|plum|lavender/i, "Purple"],
  [/cognac|saddle|chestnut|caramel/i, "Cognac Brown"], [/espresso|dark brown|dark walnut|java/i, "Dark Brown"], [/tan\b|fawn|latte|camel|khaki|sandstone|hemp/i, "Tan"], [/taupe/i, "Taupe"], [/brown|cocoa|driftwood|chocolate/i, "Brown"],
  [/cream|ivory|ecru|shell|pearl|oatmeal/i, "Cream"], [/beige|sand|dune|natural|linen|flax/i, "Beige"], [/white|snow|chalk/i, "White"],
  [/oil[- ]rubbed|bronze/i, "Bronze"], [/brass/i, "Brass"], [/gold/i, "Gold"], [/copper/i, "Copper"], [/chrome|nickel|silver|steel|zinc/i, "Silver"], [/walnut/i, "Walnut"], [/oak\b/i, "Oak"], [/black|caviar/i, "Black"], [/multi|rainbow/i, "Multicolour"],
];
const first = (list, text) => list.find(([r]) => r.test(text))?.[1] ?? null;
const all = (list, text) => list.filter(([r]) => r.test(text));
const BEDS = [[/california king/i, "California King"], [/\bking\b/i, "King"], [/queen/i, "Queen"], [/\bfull\b/i, "Full"], [/\btwin\b/i, "Twin"]];
/** In the trade colour the words come in order: "Navy Blue, White" gives Navy Blue first. */
function hue(a) {
  const c = a.color && !/printing|^glass$|^stone$/i.test(a.color) ? a.color : a.name.split(",").slice(1).join(" ");
  const parts = c.split(/,|\/|&|\band\b|\+|\bwith\b/i).map((x) => first(HUES, x)).filter(Boolean);
  return [...new Set(parts)].slice(0, 2);
}
const lower = (s) => s.toLowerCase().replace(/\b([lu])-shaped/, (x, c) => `${c.toUpperCase()}-shaped`), an = (s) => (/^([aeio]|u(?!-))/i.test(s) ? "An" : "A");
/** rugs are seen from above, mirrors and wall lights from the front. */
const still = (group, set) => (group === "rugs" ? "flat" : ["mirror", "wall-light"].includes(set) ? "wall" : ["coffee-table", "ottoman"].includes(set) ? "low" : "front");
/** What the picture shows (colours.json, written by furniture-thumbs.mjs). The listing sometimes names another colour than the model has. */
const COLOURS_FILE = path.join(DIR, "colours.json"), seen = fs.existsSync(COLOURS_FILE) ? JSON.parse(fs.readFileSync(COLOURS_FILE, "utf8")) : {};
const TONE = { "Navy Blue": "blue", "Dark Blue": "blue", "Light Blue": "blue", Blue: "blue", Teal: "blue green", Aqua: "blue green", "Dark Green": "green", "Sage Green": "green yellow", Green: "green yellow", Burgundy: "red", Red: "red", Terracotta: "red orange", Coral: "red orange", Pink: "red purple", Orange: "red orange yellow", Yellow: "yellow orange", Gold: "yellow orange", Purple: "purple blue red", White: "light", Cream: "light", Black: "dark" };
/** Brighter than this in the picture, and the name would sound wrong. */
const LIMIT = { Charcoal: 165, "Dark Grey": 165, Grey: 205, "Dark Brown": 150, "Cognac Brown": 185, Brown: 200 };
/** A mirror or a lamp shows more glass than frame, a bed more sheet than fabric: there the listing is right. */
const GLASS = new Set();
function wrong(id, c) {
  const t = TONE[c], s = seen[id];
  if (!s || GLASS.has(id) || s.rgb[0] == null) return false;
  if (Math.max(...s.rgb) > (LIMIT[c] ?? 256)) return true;
  if (!t) return false;
  const [r, g, b] = s.rgb, max = Math.max(r, g, b), min = Math.min(r, g, b), sat = max ? (max - min) / max : 0;
  if (t === "light") return max < 105;
  if (t === "dark") return min > 125;
  if (/Navy|Dark/.test(c) && max > 165) return true;
  if (sat < 0.1 && max > 150) return true;
  if (sat < 0.13) return sat < 0.05 && !/Navy|Dark|Burgundy/.test(c) && max > 60;
  const h = (60 * (max === r ? ((g - b) / (max - min) + 6) % 6 : max === g ? (b - r) / (max - min) + 2 : (r - g) / (max - min) + 4)) % 360;
  const is = h < 18 || h > 335 ? "red" : h < 42 ? "orange" : h < 68 ? "yellow" : h < 165 ? "green" : h < 262 ? "blue" : h < 300 ? "purple" : "red";
  return !t.split(" ").includes(is) && !(is === "orange" && ["Gold", "Yellow", "Red", "Burgundy"].includes(c)) && !(is === "green" && t === "blue" && h > 140);
}
const list = (l) => (l.length < 2 ? l.join("") : `${l.slice(0, -1).join(", ")} and ${l.at(-1)}`);
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const taken = new Set(Object.keys(JSON.parse(fs.readFileSync(path.join(ROOT, "public", "models", "manifest.json"), "utf8"))));
const old = fs.existsSync(path.join(ROOT, "js", "furniture.json")) ? JSON.parse(fs.readFileSync(path.join(ROOT, "js", "furniture.json"), "utf8")) : [];
for (const m of old) taken.delete(m.id);

const out = [], names = new Set(), design = {}, count = {}, off = [], lost = { big: 0, brand: 0, print: 0, noun: 0, size: 0, colours: 0, same: 0, enough: 0 };
const src = JSON.parse(fs.readFileSync(path.join(DIR, "meta.json"), "utf8")).sort((a, b) => a.size - b.size);
for (const a of src) {
  if (!a.name || a.size > MAX_FILE) { lost.big++; continue; }
  if (!HOUSE.test(a.brand ?? "")) { lost.brand++; continue; }
  if (a.type === "WALL_ART" || SKIP.test(a.name)) { lost.print++; continue; }
  const n = NOUNS.find(([r]) => r.test(a.name));
  if (!n || !n[3]) { lost.noun++; continue; }
  let [, noun, group, set, most = 400] = n;
  const [w, h, d] = a.ext, big = Math.max(w, h, d);
  if (!(big > 0.05 && big < 5)) { lost.size++; continue; }
  const [r0, g0, b0] = seen[a.id]?.rgb ?? [0, 0, 0];
  if (r0 > 170 && b0 > 170 && g0 < 70) { lost.noun++; continue; } // bright pink: its texture is missing
  if (noun === "Headboard" && d > 1.5) { noun = "Bed"; set = "bed"; } // shown with the whole bed
  if (group === "sofas" && h < 0.55 && noun !== "Chaise Lounge") { noun = "Ottoman"; group = "chairs"; set = "ottoman"; } // no back: the footrest of a sofa
  if (group === "rugs") { noun = Math.min(w, d) > 1 ? "Area Rug" : Math.max(w, d) / Math.min(w, d) > 2.2 ? "Runner Rug" : "Small Rug"; set = noun === "Runner Rug" ? "runner-rug" : "area-rug"; }
  if (set === "mirror" || ["lighting", "beds"].includes(group)) GLASS.add(a.id);
  const all_ = hue(a), text = `${a.name} ${a.shape ?? ""} ${a.style ?? ""}`, colours = all_.some((c) => wrong(a.id, c)) ? [] : all_, bed = group === "beds" ? first(BEDS, a.name) : null;
  const looks = first(LOOKS, text), shape = first(SHAPES, a.name), parts = all(PARTS, a.name).slice(0, 2), made = `${a.name} ${a.color ?? ""} ${(a.material ?? []).join(" ")}`;
  const stuffs = [...new Set(all(STUFF, a.name.replace(/leather strap|glass shade|(felt|rubber) pad/gi, "")).map((x) => x[1]))], stuff = stuffs.find((x) => !SOFT.has(group) || FABRICS.includes(x)) ?? null;
  // The same shape in other colours counts as one design.
  const key = [noun, shape, ...parts.map((p) => p[1]), ...a.ext.map((x) => Math.round(x * 33))].join();
  if ((design[key]?.length ?? 0) >= COLOURS) { lost.colours++; continue; }
  if ((count[set] ?? 0) >= most) { lost.enough++; continue; }
  const inches = Math.round(Math.max(w, d) * 39.37), tall = Math.round(h * 39.37), long = ["decor", "lighting"].includes(group) ? tall : inches;
  const show = stuff === "Fabric" || (stuff && colours.some((c) => c.includes(stuff))) ? null : stuff;
  const words = [colours[0], looks, bed, shape, parts[0]?.[1], show, noun].filter(Boolean);
  const short = [...new Set(words.join(" ").split(" "))].length === words.join(" ").split(" ").length ? words : words.filter((x, i) => words.findIndex((y) => y.includes(x)) === i);
  let name = null;
  for (const t of [short.join(" "), `${short.join(" ")}, ${long} Inch`, colours[1] && `${colours[0]} and ${[colours[1], ...short.slice(1)].join(" ")}`, parts[1] && [...short.slice(0, -1), parts[1][1], noun].join(" "), colours[1] && `${colours[0]} and ${[colours[1], ...short.slice(1)].join(" ")}, ${long} Inch`, parts[1] && `${[...short.slice(0, -1), parts[1][1], noun].join(" ")}, ${long} Inch`]) {
    if (t && !names.has(t) && !taken.has(slug(t))) { name = t; break; }
  }
  if (!name) { lost.same++; continue; }
  names.add(name);
  count[set] = (count[set] ?? 0) + 1;
  const cm = [w, h, d].map((x) => Math.round(x * 100)), inch = [w, h, d].map((x) => Math.round(x * 39.37));
  const look = [colours.length > 1 ? `${lower(colours[0])} and ${lower(colours[1])}` : colours[0] && lower(colours[0]), bed && `${bed === "California King" ? bed : lower(bed)}-size`, shape && lower(shape), stuff && !colours.some((c) => c.includes(stuff)) && lower(stuff)].filter(Boolean);
  const kind = lower(noun).replace("tv", "TV"), what = [...look, kind].join(" ");
  const style = looks ? ` in ${/^[AI]/.test(looks) ? "an" : "a"} ${looks === "Mid-Century" ? "mid-century" : looks === "Art Deco" ? "Art Deco" : lower(looks)} style` : "";
  const with_ = parts.length ? ` with ${list(parts.map((p) => p[2]))}` : "";
  const flat = group === "rugs" ? `It lies ${cm[0]} × ${cm[2]} cm (${inch[0]} × ${inch[2]} inches) flat on the floor.` : `It is ${cm[0]} cm wide, ${cm[1]} cm high and ${cm[2]} cm deep (${inch[0]} × ${inch[1]} × ${inch[2]} inches).`;
  if (all_.length && !colours.length) off.push(`${a.id} ${all_} ${seen[a.id].rgb}`);
  const id = slug(name), m = { id, group, set, still: still(group, set), name, about: `${an(what)} ${what}${style}${with_}. ${flat}`, colours, stuff: stuffs.slice(0, 3), look: looks, cm, from: a.id, size: a.size, key };
  (design[key] ??= []).push(id);
  out.push(m);
}
for (const m of out) { m.like = design[m.key].filter((x) => x !== m.id); delete m.key; }
fs.writeFileSync(path.join(DIR, "pick.json"), JSON.stringify(out));
console.log(`${off.length} colours that the picture doesn't show: ${off.slice(0, 40).join(" | ")}`);
const by = {};
for (const m of out) by[m.set] = (by[m.set] ?? 0) + 1;
console.log(`${out.length} models, ${(out.reduce((s, m) => s + m.size, 0) / 1e9).toFixed(1)} GB to load. Left out:`, JSON.stringify(lost));
console.log(Object.entries(by).sort((a, b) => b[1] - a[1]).map((x) => x.join(" ")).join(", "));
if (process.argv.includes("--show")) for (let i = 0; i < out.length; i += Math.ceil(out.length / 45)) console.log(`${out[i].name} :: ${out[i].about}  <= ${src.find((a) => a.id === out[i].from).name}`);
