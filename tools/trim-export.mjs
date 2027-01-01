/**
 * Makes the export fit GitHub Pages' limit of about 1 GB. Runs after every build.
 * - `__next._full.txt` outside the root is a copy of index.txt that the router never asks for.
 * - `__next._index.txt` outside the root is the shared layout; the router always loads the root one.
 *   It is deleted only when it is the same as the root one (apart from a tree number).
 * - All router files of the model pages: no link loads them ahead (prefetch={false}), and without index.txt the router opens the page itself.
 */
import fs from "node:fs"; import path from "node:path";
const OUT = path.resolve("out"), key = (f) => fs.readFileSync(f, "utf8").replace(/"h":\d+/g, '"h":0');
const MODEL = path.join(OUT, "model") + path.sep, root = key(path.join(OUT, "__next._index.txt")); let n = 0, bytes = 0, kept = 0;
const drop = (f) => { bytes += fs.statSync(f).size; fs.unlinkSync(f); n++; };
const walk = (dir) => { for (const e of fs.readdirSync(dir, { withFileTypes: true })) { const f = path.join(dir, e.name);
  if (e.isDirectory()) walk(f); else if (dir === OUT) continue;
  else if (dir.startsWith(MODEL) && e.name.endsWith(".txt")) drop(f);
  else if (e.name === "__next._full.txt") drop(f);
  else if (e.name === "__next._index.txt") key(f) === root ? drop(f) : kept++; } };
walk(OUT);
let size = 0; const sum = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const f = path.join(d, e.name); e.isDirectory() ? sum(f) : (size += fs.statSync(f).size); } }; sum(OUT);
console.log(`trim: ${n} files, ${(bytes / 1e6).toFixed(0)} MB less, ${kept} kept; the site is ${(size / 1048576).toFixed(0)} MB`);
if (size > 1000 * 1048576) { console.error("The site is over 1000 MB. GitHub Pages takes about 1 GB."); process.exit(1); }
