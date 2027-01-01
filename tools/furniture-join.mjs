/**
 * Puts the finished furniture on the site: node tools/furniture-join.mjs [--fresh]
 * Takes the models of pick.json that have a GLB and a picture, and writes js/furniture.json, public/thumbs/<id>.webp and
 * <files folder>/furniture/<id>.glb (FILES in serve.mjs). A model that is already on the site keeps its address and name;
 * --fresh names all of them again, which is only right before they are online.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { FILES } from "../serve.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), DIR = process.env.ABO_DIR ?? path.join(os.homedir(), ".cache", "three-d-designs", "abo");
const OUT = path.join(FILES, "furniture"), DATA = path.join(ROOT, "js", "furniture.json"), THUMBS = path.join(ROOT, "public", "thumbs");
const MAX = 2.5e6, read = (f) => JSON.parse(fs.readFileSync(f, "utf8"));
const was = fs.existsSync(DATA) ? read(DATA) : [], keep = process.argv.includes("--fresh") ? [] : was;
/** Looked at and left out: node tools/furniture-join.mjs reads the ids of the source models here, one per line. */
const NO = path.join(ROOT, "tools", "furniture-skip.txt"), skip = new Set(fs.existsSync(NO) ? fs.readFileSync(NO, "utf8").split(/\s+/) : []);
const stay = keep.filter((m) => !skip.has(m.from)), have = new Set(stay.map((m) => m.from)), ids = new Set(stay.map((m) => m.id)), colours = read(path.join(DIR, "colours.json"));
fs.mkdirSync(OUT, { recursive: true });
if (!keep.length) for (const m of was) { fs.rmSync(path.join(OUT, `${m.id}.glb`), { force: true }); fs.rmSync(path.join(THUMBS, `${m.id}.webp`), { force: true }); }
const list = [...stay];
let left = 0;
for (const { size, ...m } of read(path.join(DIR, "pick.json"))) {
  const web = path.join(DIR, "web", m.from), pic = path.join(DIR, "thumb", `${m.from}.webp`);
  if (have.has(m.from) || skip.has(m.from)) continue;
  if (!fs.existsSync(`${web}.json`) || !fs.existsSync(pic) || !(colours[m.from]?.full > 0.02)) { left++; continue; }
  const info = read(`${web}.json`);
  if (info.bytes > MAX || ids.has(m.id)) { left++; continue; }
  ids.add(m.id);
  fs.copyFileSync(`${web}.glb`, path.join(OUT, `${m.id}.glb`));
  fs.copyFileSync(pic, path.join(THUMBS, `${m.id}.webp`));
  list.push({ ...m, tris: info.tris, bytes: info.bytes });
}
for (const m of list) m.like = m.like.filter((x) => ids.has(x));
fs.writeFileSync(DATA, `[\n${list.map((m) => JSON.stringify(m)).join(",\n")}\n]\n`);
fs.copyFileSync(path.join(DIR, "LICENSE-CC-BY-4.0.txt"), path.join(FILES, "LICENSE-CC-BY-4.0.txt"));
fs.writeFileSync(path.join(FILES, ".nojekyll"), "");
fs.writeFileSync(path.join(FILES, "robots.txt"), "User-agent: *\nAllow: /\n");
fs.writeFileSync(path.join(FILES, "index.html"), '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="robots" content="noindex"><title>Files of 3D Designs</title><p>These are the model files of <a href="https://3ddesigns.codelove.in/">3D Designs</a>.</p></html>\n');
fs.writeFileSync(path.join(FILES, "README.md"), `# Files of 3D Designs

The GLBs of the furniture, props (haven), 3D icons and flags of https://3ddesigns.codelove.in, kept apart because one GitHub Pages site may hold 1 GB. Written by \`tools/furniture-join.mjs\` of the site's own repo.

Credit for the models: Amazon.com. They come from Amazon Berkeley Objects (https://amazon-berkeley-objects.s3.amazonaws.com/index.html),
built by Matthieu Guillaumin, Thomas Dideriksen, Kenan Deng, Himanshu Arora (Amazon.com), Jasmine Collins and Jitendra Malik (UC Berkeley),
licence CC BY 4.0 (LICENSE-CC-BY-4.0.txt). Changes: fewer triangles, smaller pictures, feet on the ground, new names.

haven/: by the artists of Poly Haven (https://polyhaven.com), CC0 1.0, made smaller by CodeLove.
icons/: 3D versions by CodeLove of Fluent Emoji, copyright Microsoft Corporation, MIT (MIT-LICENSES.txt).
flags/: by CodeLove, with pictures of flag-icons, copyright Panayiotis Lipiridis, MIT (MIT-LICENSES.txt).
`);
console.log(`${list.length} on the site (${list.length - stay.length} new), ${(list.reduce((n, m) => n + m.bytes, 0) / 1e6).toFixed(0)} MB. Not ready or left out: ${left}`);
