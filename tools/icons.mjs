/** Makes the 3D icons and their pictures: node tools/icons.mjs [name,name]. Source: Fluent Emoji (flat) by Microsoft, MIT. */
import fs from "node:fs"; import os from "node:os"; import path from "node:path"; import { createRequire } from "node:module"; import { fileURLToPath } from "node:url"; import { serve } from "../serve.mjs";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), HOME = path.join(os.homedir(), ".cache", "three-d-designs"), DIR = process.env.ABO_DIR ?? path.join(HOME, "icons"), WEB = path.join(DIR, "web");
const puppeteer = createRequire(path.join(ROOT, "..", "three-d-models", "package.json"))("puppeteer-core"), src = JSON.parse(fs.readFileSync(path.join(HOME, "icons-src", "fluent-emoji-flat", "package", "icons.json")));
fs.mkdirSync(WEB, { recursive: true });
const names = (process.argv[2] ? process.argv[2].split(",") : JSON.parse(fs.readFileSync(path.join(DIR, "pick.json"))).map((m) => m.from.replace(/_/g, "-"))).filter((n) => process.argv[2] || !fs.existsSync(path.join(WEB, `${n.replace(/-/g, "_")}.json`)));
const s = await serve(0, null, ROOT), b = await puppeteer.launch({ executablePath: process.env.CHROME ?? "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true }), p = await b.newPage();
await p.goto(`http://127.0.0.1:${s.address().port}/tools/icons.html`); await p.waitForFunction("window.ready");
let bytes = 0, bad = 0, n = 0; const t0 = Date.now();
for (const name of names) try {
  const body = src.icons[name]?.body; if (!body) throw new Error("not there");
  const r = await p.evaluate((a, t) => window.icon(a, t), body, name), file = Buffer.from(r.data, "base64"), id = name.replace(/-/g, "_");
  fs.writeFileSync(path.join(WEB, `${id}.glb`), file); fs.writeFileSync(path.join(WEB, `${id}.json`), JSON.stringify({ tris: r.tris, bytes: file.length, cm: r.cm })); bytes += file.length; n++;
} catch (e) { bad++; console.log(`ERROR ${name}: ${e.message.split("\n")[0]}`); }
await b.close(); s.close(); console.log(`${n} icons, ${bad} bad, ${(bytes / 1000 / Math.max(1, n)).toFixed(0)} KB each, ${Math.round((Date.now() - t0) / 1000)} s`);
