/**
 * Loads the chosen furniture GLBs into ABO_DIR/raw: node tools/furniture-get.mjs [how many]
 * Smallest first. Can be stopped and started again: finished files are kept.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const DIR = process.env.ABO_DIR ?? path.join(os.homedir(), ".cache", "three-d-designs", "abo"), RAW = path.join(DIR, "raw");
const most = Number(process.argv[2] ?? 2300), URL_ = "https://amazon-berkeley-objects.s3.amazonaws.com/3dmodels/original";
const list = JSON.parse(fs.readFileSync(path.join(DIR, "pick.json"), "utf8")).sort((a, b) => a.size - b.size).slice(0, most);
fs.mkdirSync(RAW, { recursive: true });
const todo = list.filter((m) => !fs.existsSync(path.join(RAW, `${m.from}.glb`))), t0 = Date.now();
let at = 0, got = 0, done = 0, bad = 0;
console.log(`${todo.length} of ${list.length} to load, ${(todo.reduce((s, m) => s + m.size, 0) / 1e9).toFixed(2)} GB`);
await Promise.all(Array.from({ length: 12 }, async () => {
  while (at < todo.length) {
    const m = todo[at++], to = path.join(RAW, `${m.from}.glb`);
    for (let n = 1; ; n++) {
      try {
        const r = await fetch(`${URL_}/${m.from.at(-1)}/${m.from}.glb`, { signal: AbortSignal.timeout(300000) });
        if (!r.ok) throw new Error(String(r.status));
        const b = Buffer.from(await r.arrayBuffer());
        if (b.length !== m.size) throw new Error("cut off");
        fs.writeFileSync(`${to}.part`, b);
        fs.renameSync(`${to}.part`, to);
        got += b.length;
        break;
      } catch (e) {
        if (n === 5) { bad++; console.log(`ERROR ${m.from}: ${e.message}`); break; }
        await new Promise((ok) => setTimeout(ok, 3000 * n));
      }
    }
    if (++done % 50 === 0) console.log(`${done}/${todo.length}, ${(got / 1e6).toFixed(0)} MB, ${(got / 1e3 / (Date.now() - t0)).toFixed(2)} MB/s`);
  }
}));
console.log(`finished, ${bad} bad`);
