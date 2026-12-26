/**
 * Makes, in public/, the grid picture (thumbs/), the download (models/*.glb) and models/manifest.json for the models named,
 * or for all of them:
 *   node tools/build.mjs                 all models
 *   node tools/build.mjs penguin tomato  only these
 *   node tools/build.mjs --thumbs penguin   the picture only
 * Needs Google Chrome and puppeteer-core. puppeteer-core is taken from PUPPETEER_FROM (a package.json next to a
 * node_modules that has it); without it, from the three-d-models project beside this one.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { serve } from "../serve.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const FROM = process.env.PUPPETEER_FROM ?? path.join(ROOT, "..", "three-d-models", "package.json");
const CHROME = process.env.CHROME ?? "C:/Program Files/Google/Chrome/Application/chrome.exe";
const CHECK = process.env.CHECK_DIR; // pictures of the reloaded GLBs go here, if set
const puppeteer = createRequire(FROM)("puppeteer-core");
const args = process.argv.slice(2), onlyThumbs = args.includes("--thumbs"), want = args.filter((a) => !a.startsWith("--"));

const server = await serve(0, (file, bytes) => {
  if (/^(thumbs|models)\/[\w-]+\.(webp|glb)$/.test(file)) fs.writeFileSync(path.join(ROOT, "public", file), bytes);
  else if (CHECK && /^check\/[\w-]+\.webp$/.test(file)) fs.writeFileSync(path.join(CHECK, path.basename(file)), bytes);
}, ROOT);
const profile = fs.mkdtempSync(path.join(os.tmpdir(), "ulagam3d-"));
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, userDataDir: profile, protocolTimeout: 0, args: ["--no-first-run", "--mute-audio", "--ignore-gpu-blocklist", "--enable-gpu-rasterization"] });
let bad = 0;
try {
  const page = await browser.newPage();
  page.on("pageerror", (e) => { bad++; console.log("ERROR", e.message); });
  page.on("console", (m) => { if (["error", "warn", "warning"].includes(m.type()) && !/X4122/.test(m.text())) { bad++; console.log(m.type(), m.text().slice(0, 300)); } });
  await page.goto(`http://127.0.0.1:${server.address().port}/tools/build.html`);
  await page.waitForFunction("window.ready", { timeout: 60000 });
  const all = await page.evaluate("window.ids"), file = path.join(ROOT, "public", "models", "manifest.json");
  const old = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : {};
  const unknown = want.filter((id) => !all.includes(id));
  if (unknown.length) throw new Error(`Not in js/models.js: ${unknown.join(", ")}`);
  for (const id of want.length ? want : all) try {
    const t = await page.evaluate((x) => window.thumb(x), id);
    let line = `${id}: picture, built in ${t.ms} ms`;
    if (t.still.length) { bad++; line += `  NOTHING MOVES in ${t.still}`; }
    if (!onlyThumbs) {
      const g = await page.evaluate((x) => window.glb(x), id);
      if (!g.reload || g.dead.length) { bad++; line += `  GLB PROBLEM ${JSON.stringify(g)}`; }
      old[id] = { tris: g.tris, bytes: g.bytes, clips: g.clips, fur: g.fur };
      line += `, GLB ${(g.bytes / 1e6).toFixed(2)} MB, ${g.tris} triangles, clips ${g.clips.join(" ")}`;
      const sorted = Object.fromEntries(all.filter((x) => old[x]).map((x) => [x, old[x]]));
      fs.writeFileSync(file, JSON.stringify(sorted, null, 1));
    }
    console.log(line);
  } catch (e) {
    bad++;
    console.log(`ERROR ${id}: ${e.stack.split("\n").filter((l) => !l.includes("node_modules")).slice(0, 4).join(" | ")}`);
  }
} finally {
  await browser.close();
  server.close();
  fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
console.log(bad ? `${bad} problem(s), see above` : "all good");
process.exit(bad ? 1 : 0);