/** Makes public/parade.webp, the first moment of the parade on the front page (js/parade.js): node tools/parade.mjs */
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { serve } from "../serve.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const puppeteer = createRequire(process.env.PUPPETEER_FROM ?? path.join(ROOT, "..", "three-d-models", "package.json"))("puppeteer-core");
const server = await serve(0, (file, bytes) => { if (file === "parade.webp") fs.writeFileSync(path.join(ROOT, "public", file), bytes); }, ROOT);
const browser = await puppeteer.launch({ executablePath: process.env.CHROME ?? "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true, args: ["--no-first-run", "--ignore-gpu-blocklist"] });
try {
  const page = await browser.newPage();
  page.on("pageerror", (e) => console.log("ERROR", e.message));
  page.on("console", (m) => { if (m.type() === "error") console.log("ERROR", m.text()); });
  await page.goto(`http://127.0.0.1:${server.address().port}/tools/parade.html`);
  await page.waitForFunction("window.ready", { timeout: 40000 });
  console.log(`public/parade.webp, ${Math.round(fs.statSync(path.join(ROOT, "public", "parade.webp")).size / 1000)} KB`);
} finally {
  await browser.close();
  server.close();
}