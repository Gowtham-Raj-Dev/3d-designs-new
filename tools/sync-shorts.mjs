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
};
for (const [name, edit] of Object.entries(EDITS)) {
  const out = edit(fs.readFileSync(path.join(FROM, `${name}.js`), "utf8").replace(/\r\n/g, "\n"));
  fs.writeFileSync(path.join(ROOT, "js", "kit", `${name}.js`), `// Copied by tools/sync-shorts.mjs from the video project: change it there.\n${out}`);
  console.log(`js/kit/${name}.js ${(out.length / 1024).toFixed(0)} KB`);
}