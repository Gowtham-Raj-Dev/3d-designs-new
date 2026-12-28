/**
 * Copies the sculpting kits of the video project into js/kit/, made lighter for the web (fewer hairs, coarser skin):
 *   node tools/sync-shorts.mjs            from ../youtube-for-me/functions/scripts/ex3d/kit
 * Run it after a kit changed there, then node tools/build.mjs <ids>. Don't edit the copies by hand.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const FROM = process.env.KIT_DIR ?? path.join(ROOT, "..", "youtube-for-me", "functions", "scripts", "ex3d", "kit");
const swap = (x, a, b) => { if (x.split(a).length !== 2) throw new Error(`expected once: ${a.slice(0, 80)}`); return x.replace(a, () => b); };
const cut = (x, a, b) => { const i = x.indexOf(a), j = x.indexOf(b, i); if (i < 0 || j < 0) throw new Error(`not found: ${a}`); return x.slice(0, i) + x.slice(j); };
const sub = (x, a, b, text) => { const i = x.indexOf(a), j = b === null ? x.length : x.indexOf(b, i); if (i < 0 || j < 0) throw new Error(`not found: ${a.slice(0, 60)}`); return x.slice(0, i) + text + x.slice(j); };
const EDITS = {
  zodiac: (x) => {
    x = swap(x, "  const all = mirror(blobs), solid", "  if (!fine) step *= 1.3; // web copy\n  const all = mirror(blobs), solid");
    x = swap(x, "sharp = 45, rough = null } = {}", "sharp = 45, rough = null, fine = false } = {}");
    x = swap(x, "  const P = geo.attributes.position.array, Nn", "  n = Math.round(n * 0.11); width *= 2.8; segs = Math.min(segs, 3); // web copy\n  const P = geo.attributes.position.array, Nn");
    return swap(x, "return { group: g, swim(t) {", "return { group: g, tail, pec, swim(t) {");
  },
  temple: (x) => {
    x = swap(x, 'import { pbr, rbox, ground, realSky } from "/kit/real.js";', 'import { rbox } from "/kit/real.js";');
    x = cut(x, "/** A square granite temple pillar", "const SIGNS =");
    x = cut(x, "/** The hall:", "/** A brass pot full");
    return swap(x, "N = 5600, rg = new THREE.CapsuleGeometry(0.0058, 0.034, 3, 7)", "N = 2200, rg = new THREE.CapsuleGeometry(0.0085, 0.042, 1, 5)");
  },
  ny50: (x) => x,
  ny51: (x) => swap(x, 'import { pbr, rbox, ground, realSky, worldUV } from "/kit/real.js";', 'import { pbr, rbox, worldUV } from "/kit/real.js";\nconst ground = null, realSky = null; // the rooms are not in the web copy').replaceAll("{ step: ", "{ fine: true, step: "),
  ny53: (x) => swap(x, "  const P = mirror(list), lo = [1e9", "  step *= list.length > 60 && step < 0.007 ? 1.9 : 1.35; // web copy\n  const P = mirror(list), lo = [1e9"),
  ny54: (x) => {
    x = swap(x, "import { THREE, V3, renderer, hash", "import { THREE, V3, hash");
    x = swap(x, 'import { LAND } from "/kit/land.js";', "const LAND = [], renderer = null; // the Earth is not in the web copy");
    return x;
  },
  // The four remakes (Shorts 26, 32, 34, 36). Their stone and clay shaders become photos, baked pictures and point colours: js/kit/webstone.js.
  r26: (x) => {
    x = swap(x, "import { THREE, V3, renderer, lerp, clamp01, hash, fract, sprites, setSprite, ease }", "import { THREE, V3, lerp, clamp01, hash, ease }");
    x = swap(x, 'import { trees, tufts } from "/kit/r34.js";\n', "const trees = null, tufts = null; // the land is not in the web copy\n");
    x = swap(x, "SPAN = 22.5", "SPAN = 9"); // spans pulled together: the zigzag can be seen
    x = swap(x, "new RoundedBoxGeometry(w, h, d, 2, Math.min(b", "new RoundedBoxGeometry(w, h, d, 1, Math.min(b");
    x = swap(x, "turns * 18, wire, 7)", "turns * 11, wire, 5)");
    x = swap(x, "const insG =", "export const insG =");
    x = swap(x, "const NM = 9;", "const NM = 2;");
    x = swap(x, "railway({ curve = 0, land = true } = {})", "railway({ curve = 0, land = false, piece = false, Z0 = -20, Z1 = 20 } = {})");
    x = swap(x, ", Z0 = -200, Z1 = curve ? 60 : 110, place", ", place");
    x = swap(x, "const CH = 9, geos", "const CH = piece ? Z1 - Z0 : 0, geos");
    x = swap(x, "z += 0.088) for (let x = -2.85; x < 2.85; x += 0.088)", "z += 0.13) for (let x = -2.85; x < 2.85; x += 0.13)");
    x = swap(x, "r = 0.047 * (0.7", "r = 0.068 * (0.7");
    x = swap(x, "for (let z = curve ? -90 : -90; z < (curve ? 36 : 90); z += CH)", "for (let z = Z0; piece && z < Z0 + 0.1; z += 1)");
    x = swap(x, "cl = inst(new Pile().tube([[0.09, 0.015, -0.05], [0.05, 0.035, -0.05], [0.045, 0.03, 0.03], [0.1, 0.03, 0.045], [0.12, 0.012, 0]], 0.0095, 16, 6)", "cl = inst(new Pile().tube([[0.09, 0.015, -0.05], [0.05, 0.035, -0.05], [0.045, 0.03, 0.03], [0.1, 0.03, 0.045], [0.12, 0.012, 0]], 0.0095, piece ? 12 : 3, piece ? 6 : 3)");
    x = swap(x, "  // Masts on concrete footings.\n", "  if (piece) return { group: g };\n  // Masts on concrete footings.\n");
    x = swap(x, "for (let i = 0; i < 3; i++) { const c = G(L); c.position.z = -10.4", "for (let i = 0; i < 0; i++) { const c = G(L); c.position.z = -10.4"); // no coaches
    x = swap(x, " br = [0, 1].map(() => add(new THREE.BufferGeometry(), M.braid, g)),", "");
    x = cut(x, "      [[new V3(-0.1, K.y - 0.09", "    },\n    /** Both strips worn");
    return sub(x, "// ───────────────────────── fire, dust", null, "");
  },
  r32: (x) => {
    x = swap(x, "import { THREE, V3, renderer, clamp01, lerp, hash }", "import { THREE, V3, clamp01, lerp, hash }");
    x = swap(x, 'import { pbr, ground } from "/kit/real.js";', 'import { khon, bakeStone } from "/kit/webstone.js";');
    x = swap(x, "import { Pile, trees, tufts, G, add }", "import { Pile, G, add }");
    x = sub(x, "  const t = new THREE.DataTexture", "  return { tex: t,", "  const t = bakeStone(D, w, h, W, HH, wrap, fb);\n");
    x = swap(x, "{ w: 2048, h: 2048, W: 3.04", "{ w: 1024, h: 1024, W: 3.04");
    x = swap(x, "{ w: 2048, h: 1952, W: TW", "{ w: 768, h: 736, W: TW");
    x = cut(x, "// ───────────── the stone ─────────────", "// ───────────── the wheel ─────────────");
    x = swap(x, "function wheel(hi)", "export function wheel(hi)");
    x = swap(x, "faceGeo(hi ? 1200 : 144, hi ? 340 : 36)", "faceGeo(hi ? 288 : 64, hi ? 96 : 12)");
    x = swap(x, "turned(HUB, hi ? 220 : 40", "turned(HUB, hi ? 72 : 16");
    x = swap(x, "turned(PIN, hi ? 96 : 24)", "turned(PIN, hi ? 40 : 10)");
    x = swap(x, "hi ? 240 : 64, { wob: 0.002 }", "hi ? 120 : 32, { wob: 0.002 }");
    x = swap(x, "let HG = null;\nfunction horseGeo()", "let HG = null;\nexport function horseGeo(step = 0.03)");
    x = swap(x, "sculpt(L, { step: 0.026", "sculpt(L, { step");
    x = swap(x, "  if (HG) return HG; const L", "  const L");
    x = swap(x, "horses = [-9.3", "low = horseGeo(0.08), horses = [-9.3");
    x = swap(x, "add(horseGeo(), hm, h)", "add(low, hm, h)");
    x = swap(x, "hi = tileGeo(420, 400, true), lo = tileGeo(84, 80, true), bare = tileGeo(84, 80)", "hi = null, lo = tileGeo(28, 30, true), bare = tileGeo(28, 30)");
    x = swap(x, "const near = s > 0 && Math.abs(i - HERO) <= 1,", "const near = false,");
    x = swap(x, ".getPoints(40), 300)", ".getPoints(18), 132)");
    x = cut(x, "  // Land: lawn, a paved apron", "  TEMPLE = {");
    x = swap(x, "ruin, TOP, land,", "ruin, TOP,");
    x = swap(x, "  if (TEMPLE) return TEMPLE;\n", "");
    return sub(x, "/** A cut stone slab, 1.5", null, "");
  },
  r34: (x) => {
    x = swap(x, "import { THREE, V3, renderer, lerp, clamp01, hash, sprites, setSprite, fract }", "import { THREE, V3, lerp, clamp01, hash }");
    x = swap(x, 'import { Reflector } from "three/addons/objects/Reflector.js";\n', 'import { surf } from "/kit/webstone.js";\n');
    x = swap(x, "renderer.localClippingEnabled = true;\n", "");
    x = cut(x, "const NOISE = `", "// ───────────── geometry helpers");
    x = swap(x, "return this.put(b ? new RoundedBoxGeometry(w, h, d, 1, Math.min(b, w / 2.1, h / 2.1, d / 2.1)) : new THREE.BoxGeometry(w, h, d), x, y, z, r);", "return this.put(new THREE.BoxGeometry(w, h, d), x, y, z, r);");
    x = swap(x, "bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelOffset: -0.012, bevelSegments: 1, steps: 1", "bevelEnabled: false, steps: 1");
    x = swap(x, "[x + s * 0.018, y - 0.05], [x + s * 0.018, y - 0.012], ", "");
    x = swap(x, "cy(0.19, 0.42, 1.93, 24); cy(0.225, 0.05, 2.15, 24); cy(0.205, 0.16, 2.25, 24, 0, 0.17); cy(0.17, 0.07, 2.36, 24, 0, 0.29);", "cy(0.19, 0.42, 1.93, 10); cy(0.205, 0.16, 2.25, 10, 0, 0.17); cy(0.17, 0.07, 2.36, 10, 0, 0.29);");
    x = swap(x, "i <= 90; i++) { const a = PI - (i / 90)", "i <= 45; i++) { const a = PI - (i / 45)");
    x = cut(x, "// ───────────── water ─────────────", "// ───────────── the stepwell ─────────────");
    x = swap(x, "export function stepwell() {\n  if (WELL) return WELL;", "export function stepwell(withPalace = true) {");
    x = swap(x, "withUV(clean(new RoundedBoxGeometry(1, 1, 1, 1, 0.03)))", "withUV(clean(new THREE.BoxGeometry(1, 1, 1)))");
    x = swap(x, "color: 0xd6b27c", "color: 0x94785a"); // darker walls: the flights stand out
    x = swap(x, "const pal = palace(g);", "const pal = withPalace ? palace(g) : null;");
    x = sub(x, "  // The plain earth wall of the fourth side", "const lathe = (pts", "  void WELL; return { group: g, list, palace: pal };\n}\n");
    x = cut(x, "export const WD = 10.6", "// ───────────── small things");
    return sub(x, "/** The shape of the pit as a solid", null, "");
  },
  r36: (x) => {
    x = swap(x, "import { THREE, V3, hash, lerp, clamp01, fract, sprites, setSprite }", "import { THREE, V3, hash, lerp, clamp01, fract }");
    x = swap(x, 'import { pbr, rbox, realSky, worldUV } from "/kit/real.js";', 'import { pbr, rbox, worldUV } from "/kit/real.js";\nimport { earth, flowM } from "/kit/webstone.js";');
    x = cut(x, "/** An unlit colour that comes out", "const std = (color");
    x = cut(x, "/**\n * Running water on any mesh", "// ───────────────────────── single bricks");
    x = swap(x, "nx: 12, ny: 5, nz: 7, r: 0.005", "nx: 6, ny: 4, nz: 5, r: 0.005");
    x = cut(x, "let DROP = null;", "// ───────────────────────── clay things, rope");
    x = cut(x, "/** Rotting waste", "// ───────────────────────── the relief map");
    x = swap(x, "nx = 230, nz = 276", "nx = 160, nz = 192");
    x = swap(x, "sculpt(bl, { step: 0.009", "sculpt(bl, { fine: true, step: 0.013");
    x = swap(x, "return { group: g, body: b, at(t, fly", "return { group: g, body: b, wings, at(t, fly");
    return sub(x, "/** A house fly, body 3 long", null, "export { slabG, nearG, bigG, farG, slabM, G, std };\n");
  },
};
for (const [name, edit] of Object.entries(EDITS)) {
  const out = edit(fs.readFileSync(path.join(FROM, `${name}.js`), "utf8").replace(/\r\n/g, "\n"));
  fs.writeFileSync(path.join(ROOT, "js", "kit", `${name}.js`), `// Copied by tools/sync-shorts.mjs from the video project: change it there.\n${out}`);
  console.log(`js/kit/${name}.js ${(out.length / 1024).toFixed(0)} KB`);
}