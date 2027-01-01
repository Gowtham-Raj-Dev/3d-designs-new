/**
 * The share pictures (public/og/*.jpg, 1200×630) and the app icons (public/icons/, favicon.ico): node tools/og.mjs [id…]
 * --new makes only the ones that are not there yet.
 * Run it after a model, a category or a topic is added. Uses Chrome, like tools/build.mjs.
 */
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { serve } from "../serve.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), PUB = path.join(ROOT, "public");
const puppeteer = createRequire(process.env.PUPPETEER_FROM ?? path.join(ROOT, "..", "three-d-models", "package.json"))("puppeteer-core");
const CHROME = process.env.CHROME ?? "C:/Program Files/Google/Chrome/Application/chrome.exe", args = process.argv.slice(2), fresh = args.includes("--new"), want = args.filter((a) => a !== "--new");
// The texts come from the built pages, so run "pnpm build" once before a new page gets its picture.
const OUT = path.join(ROOT, "out"), HUE = { animals: "#4c9b86", characters: "#7a6fd0", fruits: "#4f9a5b", transport: "#c79a4a", home: "#5688c0", buildings: "#5a9fc0", history: "#6f8fa8", nature: "#6fa5d8", science: "#8a72c4", people: "#c2694f", birds: "#4a94b8", sea: "#2f7fb0", insects: "#8f9a45", dinosaurs: "#a8744a", fantasy: "#a5527f", monsters: "#5b7a4a", army: "#62789c", robots: "#7f8794", party: "#7a4fc0", numbers: "#3f8fd0", sofas: "#5f87b8", chairs: "#4f9c94", tables: "#b5854a", beds: "#8c7bc0", storage: "#a8763f", lighting: "#c9a04a", rugs: "#b06a5a", decor: "#6c9a62", "flags": "#4f7fb5", "tools": "#b8743a", "household": "#4f95a0", "electronics": "#6a7fb0", "food": "#b9854a", "plants": "#5c9350", "containers": "#a0703f", "street": "#8c8f4a", "statues": "#8b7fa6", "rocks": "#8a8378", "weapons": "#7d6a70", "icon-faces": "#4c8fc4", "icon-animals": "#4f9f86", "icon-food": "#8f6fc0", "icon-objects": "#5a86b8", "icon-play": "#3f9a92", "icon-travel": "#6b78c8", "icon-symbols": "#7f8aa0" };
/** Furniture and the mixed models use their plain picture for sharing (4,000 more pictures would fill the site). */
const list = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, "js", f), "utf8")), MIXED = new Map(list("mixed.json").map((m) => [m.id, m.at]));
const STILL = new Set([...list("furniture.json").map((m) => m.id), ...MIXED.keys()]), sub = (ids) => ({ icons: "3D icons, GLB and PNG download", flags: "waving flags, GLB download" })[MIXED.get(ids[0])] ?? (STILL.has(ids[0]) ? "models in real size, GLB download" : "models with animations, GLB download");
const un = (s) => s.replace(/<[^>]+>/g, "").replace(/&#x27;/g, "'").replace(/&amp;/g, "&").trim();
const read = (p) => { const h = fs.readFileSync(path.join(OUT, p, "index.html"), "utf8"); return { h1: un(h.match(/<h1[^>]*>(.*?)<\/h1>/s)[1]).replace(/ 3D model$/, ""), group: h.match(/id="model" data-group="([\w-]+)"/)?.[1] ?? h.match(/class="card"[^>]*data-group="([\w-]+)"/)?.[1], ids: [...h.matchAll(/id="card-([\w-]+)"/g)].map((m) => m[1]) }; };
const jobs = [{ name: "default", title: "Free 3D models and designs", sub: "Play them in your browser. Download as GLB.", hue: "#7a6fd0", ids: ["lion", "firefighter", "electric-train-engine"] }];
for (const id of fs.readdirSync(path.join(OUT, "model"))) if (!STILL.has(id) && fs.existsSync(path.join(OUT, "model", id, "index.html"))) { const p = read(`model/${id}`); jobs.push({ name: id, title: p.h1, sub: "Free animated 3D model, GLB download", hue: HUE[p.group], ids: [id] }); }
for (const id of Object.keys(HUE)) { const p = read(`category/${id}`); jobs.push({ name: `category-${id}`, title: p.h1, sub: `${p.ids.length >= 120 ? "120+" : p.ids.length} ${sub(p.ids)}`, hue: HUE[id], ids: p.ids.slice(0, 3) }); }
for (const d of fs.readdirSync(OUT)) if (/-3d-(models|characters|icons|flags)|^(free-animated-glb-models|glb-characters)$/.test(d) && fs.existsSync(path.join(OUT, d, "index.html"))) { const p = read(d); jobs.push({ name: d, title: p.h1, sub: `${p.ids.length} ${sub(p.ids)}`, hue: HUE[p.group], ids: p.ids.slice(0, 3) }); }

fs.mkdirSync(path.join(PUB, "og"), { recursive: true });
fs.mkdirSync(path.join(PUB, "icons"), { recursive: true });
const todo = jobs.filter((j) => (want.length ? want.includes(j.name) : !fresh || !fs.existsSync(path.join(PUB, "og", `${j.name}.jpg`)))), count = todo.length;
const server = await serve(0, null, PUB), at = `http://127.0.0.1:${server.address().port}`;
const open = () => puppeteer.launch({ executablePath: CHROME, headless: true, args: ["--no-first-run", "--disable-gpu"] }), browsers = [];
try {
  // Three browsers at a time (a page in the background of one browser stands still).
  const work = async () => {
  const browser = await open();
  browsers.push(browser);
  const page = await browser.newPage();
  await page.setViewport({ width: 1200, height: 630 });
  await page.setContent(`<style>@import url("https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@750&family=Manrope:wght@600&display=block");
*{box-sizing:border-box;margin:0}body{width:1200px;height:630px;overflow:hidden;background:#0b0c10;color:#f3f1ec;font:600 28px/1.4 Manrope,"Segoe UI"}
.l{position:absolute;left:64px;top:0;bottom:0;width:520px;display:flex;flex-direction:column;justify-content:center}h1{font:750 76px/1.02 "Bricolage Grotesque","Segoe UI";letter-spacing:-.03em;text-wrap:balance}p{margin-top:22px;color:#a9adba}
.b{position:absolute;left:0;bottom:52px;display:flex;align-items:center;gap:14px;font:750 28px/1 "Bricolage Grotesque"}.b img{width:44px}
.r{position:absolute;right:0;top:0;width:580px;height:630px;background:radial-gradient(ellipse 80% 70% at 50% 45%,color-mix(in oklab,var(--h) 80%,#fff 8%),color-mix(in oklab,var(--h) 34%,#171a23))}
.r img{position:absolute;object-fit:contain}.n1 img{inset:35px 10px;width:560px;height:560px}
.n3 img:nth-child(1){width:300px;left:-6px;top:44px}.n3 img:nth-child(3){width:290px;right:0;top:40px}.n3 img:nth-child(2){width:420px;left:80px;bottom:4px;z-index:2}</style>
<div class="l"><h1></h1><p></p><div class="b"><img src="${at}/icon.svg">3D Designs by CodeLove</div></div><div class="r"></div>`, { waitUntil: "networkidle0" });
  for (let j; (j = todo.shift());) {
    await page.evaluate(async (j, at) => {
      const h = document.querySelector("h1"), r = document.querySelector(".r");
      h.textContent = j.title; document.querySelector("p").textContent = j.sub;
      r.className = `r n${j.ids.length}`; r.style.setProperty("--h", j.hue); r.innerHTML = j.ids.map((i) => `<img src="${at}/thumbs/${i}.webp">`).join("");
      let s = 76; h.style.fontSize = `${s}px`;
      while (s > 44 && (h.scrollWidth > 520 || h.offsetHeight > 330)) h.style.fontSize = `${(s -= 4)}px`;
      await document.fonts.ready;
      await Promise.all([...r.querySelectorAll("img")].map((i) => i.decode()));
    }, j, at);
    await page.screenshot({ path: path.join(PUB, "og", `${j.name}.jpg`), type: "jpeg", quality: 84, optimizeForSpeed: true });
  }
  };
  await Promise.all([work(), work(), work()]);
  if (!want.length && !fresh) {
    const page = await browsers[0].newPage();
    const png = {};
    for (const [n, name] of [[16], [32], [48], [180, "apple-icon"], [192, "icon-192"], [512, "icon-512"]]) {
      await page.setViewport({ width: n, height: n });
      await page.setContent(`<style>body{margin:0;${n === 180 ? "background:#ff6b4a" : ""}}img{display:block;width:${n}px}</style><img src="${at}/icon.svg">`, { waitUntil: "load" });
      png[n] = Buffer.from(await page.screenshot({ omitBackground: true }));
      if (name) fs.writeFileSync(path.join(PUB, "icons", `${name}.png`), png[n]);
    }
    const s = [16, 32, 48], head = Buffer.alloc(6 + 16 * s.length);
    head.writeUInt16LE(1, 2); head.writeUInt16LE(s.length, 4);
    s.reduce((o, n, i) => { const e = 6 + i * 16; head[e] = head[e + 1] = n; head.writeUInt16LE(1, e + 4); head.writeUInt16LE(32, e + 6); head.writeUInt32LE(png[n].length, e + 8); head.writeUInt32LE(o, e + 12); return o + png[n].length; }, head.length);
    fs.writeFileSync(path.join(PUB, "favicon.ico"), Buffer.concat([head, ...s.map((n) => png[n])]));
  }
  console.log(`${count} pictures`);
} finally {
  for (const b of browsers) await b.close();
  server.close();
}