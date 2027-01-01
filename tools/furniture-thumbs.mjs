/**
 * Takes the furniture pictures: node tools/furniture-thumbs.mjs [--only ID,ID] [--force]
 * web/<ASIN>.glb in ABO_DIR becomes thumb/<ASIN>.webp, and its main colour goes to colours.json. Needs Google Chrome.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { serve } from "../serve.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), DIR = process.env.ABO_DIR ?? path.join(os.homedir(), ".cache", "three-d-designs", "abo");
const puppeteer = createRequire(process.env.PUPPETEER_FROM ?? path.join(ROOT, "..", "three-d-models", "package.json"))("puppeteer-core");
const CHROME = process.env.CHROME ?? "C:/Program Files/Google/Chrome/Application/chrome.exe", OUT = path.join(DIR, "thumb"), COLOURS = path.join(DIR, "colours.json");
const only = process.argv.includes("--only") ? process.argv[process.argv.indexOf("--only") + 1].split(",") : null, force = process.argv.includes("--force");
fs.mkdirSync(OUT, { recursive: true });
const colours = fs.existsSync(COLOURS) ? JSON.parse(fs.readFileSync(COLOURS, "utf8")) : {};
const list = JSON.parse(fs.readFileSync(path.join(DIR, "pick.json"), "utf8")).filter((m) => fs.existsSync(path.join(DIR, "web", `${m.from}.json`)) && (only ? only.includes(m.from) : force || !colours[m.from]));
const server = await serve(0, (file, bytes) => { if (/^thumb\/\w+\.webp$/.test(file)) fs.writeFileSync(path.join(DIR, file), bytes); }, ROOT, { "/abo/": DIR });
const profile = fs.mkdtempSync(path.join(os.tmpdir(), "furniture-"));
let browser, page, used = 0, bad = 0, done = 0;
async function fresh() {
  await browser?.close();
  browser = await puppeteer.launch({ executablePath: CHROME, headless: true, userDataDir: profile, args: ["--no-first-run", "--mute-audio", "--ignore-gpu-blocklist", "--enable-gpu-rasterization"] });
  page = await browser.newPage();
  await page.goto(`http://127.0.0.1:${server.address().port}/tools/furniture.html`);
  await page.waitForFunction("window.ready", { timeout: 60000 });
  used = 0;
}
const t0 = Date.now(), save = () => fs.writeFileSync(COLOURS, JSON.stringify(colours));
try {
  if (list.length) await fresh();
  for (const m of list) {
    if (used++ >= 150) await fresh();
    try { colours[m.from] = await page.evaluate((id, v) => window.thumb(id, v), m.from, m.still); }
    catch (e) { bad++; console.log(`ERROR ${m.from}: ${e.message.split("\n")[0]}`); await fresh(); }
    if (++done % 100 === 0) { save(); console.log(`${done}/${list.length}, ${Math.round((Date.now() - t0) / 1000)} s`); }
  }
} finally {
  save();
  await browser?.close();
  server.close();
  fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
console.log(`${done} pictures, ${bad} bad, ${Math.round((Date.now() - t0) / 1000)} s`);
