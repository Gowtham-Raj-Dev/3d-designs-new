/**
 * Loads Poly Haven's CC0 models that are not furniture: node tools/mixed-get.mjs
 * Each becomes raw/<asset>.glb in MIX_DIR (1k pictures). Can be stopped and started again. The assets are CC0, and the API
 * allows commercial use with a user agent that names the program (github.com/Poly-Haven/Public-API, ToS.md).
 * Next: ABO_DIR=MIX_DIR node tools/furniture.mjs, tools/mixed-pick.mjs, furniture-thumbs.mjs, mixed-join.mjs.
 */
import fs from "node:fs"; import os from "node:os"; import path from "node:path";
import { createRequire } from "node:module"; import { fileURLToPath, pathToFileURL } from "node:url";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), DIR = process.env.MIX_DIR ?? path.join(os.homedir(), ".cache", "three-d-designs", "mixed"), RAW = path.join(DIR, "raw"), TMP = path.join(DIR, "parts");
const need = createRequire(path.join(ROOT, "..", "three-d-models", "node_modules", "x.js")), load = (n) => import(pathToFileURL(need.resolve(n)).href);
const { NodeIO } = await load("@gltf-transform/core"), { ALL_EXTENSIONS } = await load("@gltf-transform/extensions");
const headers = { "user-agent": "codelove-3d-designs" }, MAX = 60e6;
fs.mkdirSync(RAW, { recursive: true });
const get = async (url, as) => { for (let n = 1; ; n++) try { const r = await fetch(url, { headers, signal: AbortSignal.timeout(180000) }); if (!r.ok) throw new Error(String(r.status)); return as === "json" ? await r.json() : Buffer.from(await r.arrayBuffer()); } catch (e) { if (n === 4) throw e; await new Promise((ok) => setTimeout(ok, 2000 * n)); } };
const all = await get("https://api.polyhaven.com/assets?type=models", "json");
fs.writeFileSync(path.join(DIR, "assets.json"), JSON.stringify(all));
const ids = Object.keys(all).filter((id) => !all[id].categories.some((c) => /^(furniture|seating|table|shelves)$/.test(c)) && !fs.existsSync(path.join(RAW, `${id}.glb`)));
let at = 0, done = 0, big = 0, bad = 0, got = 0; const t0 = Date.now();
console.log(`${ids.length} to load`);
await Promise.all(Array.from({ length: 5 }, async () => { while (at < ids.length) { const id = ids[at++]; try {
  const g = (await get(`https://api.polyhaven.com/files/${id}`, "json")).gltf["1k"].gltf, files = Object.entries(g.include), size = g.size + files.reduce((n, [, f]) => n + f.size, 0);
  if (size > MAX) { big++; console.log(`too big: ${id} ${(size / 1e6).toFixed(0)} MB`); continue; }
  const dir = path.join(TMP, id), main = path.join(dir, `${id}.gltf`); fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(main, await get(g.url));
  for (const [name, f] of files) { const to = path.resolve(dir, name); if (!to.startsWith(path.resolve(dir) + path.sep)) throw new Error("odd file name"); fs.mkdirSync(path.dirname(to), { recursive: true }); fs.writeFileSync(to, await get(f.url)); }
  const io = new NodeIO().registerExtensions(ALL_EXTENSIONS); await io.write(path.join(RAW, `${id}.part.glb`), await io.read(main)); fs.renameSync(path.join(RAW, `${id}.part.glb`), path.join(RAW, `${id}.glb`));
  fs.rmSync(dir, { recursive: true, force: true }); got += size;
} catch (e) { bad++; console.log(`ERROR ${id}: ${e.message}`); } if (++done % 25 === 0) console.log(`${done}/${ids.length}, ${(got / 1e6).toFixed(0)} MB, ${(got / 1e3 / (Date.now() - t0)).toFixed(2)} MB/s`); } }));
console.log(`finished: ${done} done, ${big} too big, ${bad} bad, ${(got / 1e6).toFixed(0)} MB`);
