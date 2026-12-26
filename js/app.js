/** The page: the shelves (#/ and #/group/<id>) and one model (#/model/<id>). */
import { GROUPS, MODELS, VIDEOS } from "./models.js";

const $ = (id) => document.getElementById(id);
const el = (tag, props = {}, ...kids) => {
  const o = Object.assign(document.createElement(tag), props);
  o.append(...kids);
  return o;
};
const INFO = await fetch("models/manifest.json").then((r) => (r.ok ? r.json() : {})).catch(() => ({}));
const mb = (n) => (n >= 1e6 ? `${(n / 1e6).toFixed(1)} MB` : `${Math.round(n / 1e3)} KB`);
const groupOf = (id) => GROUPS.find((g) => g.id === id);
const TITLE = document.title;

// ───────────── shelves ─────────────
let group = null;
const text = new Map(MODELS.map((m) => [m.id, [m.id, m.ta, m.en, m.about, groupOf(m.group).ta, groupOf(m.group).en, VIDEOS[m.video]].join(" ").toLowerCase()]));

function filters() {
  const all = [{ id: null, ta: "எல்லாம்" }, ...GROUPS];
  $("filters").replaceChildren(...all.map((g) => {
    const n = MODELS.filter((m) => !g.id || m.group === g.id).length;
    const b = el("button", { type: "button", onclick: () => { location.hash = g.id ? `#/group/${g.id}` : "#/"; } }, g.ta, el("small", { textContent: n }));
    b.setAttribute("aria-pressed", String(group === g.id));
    return b;
  }));
}
function shelves() {
  const words = $("q").value.toLowerCase().split(/\s+/).filter(Boolean);
  const hit = MODELS.filter((m) => (!group || m.group === group) && words.every((w) => text.get(m.id).includes(w)));
  $("shelves").replaceChildren(...GROUPS.filter((g) => hit.some((m) => m.group === g.id)).map((g) => {
    const list = hit.filter((m) => m.group === g.id);
    const s = el("section", { className: "shelf" },
      el("div", { className: "wrap shelf-head" }, el("h2", { textContent: g.ta }), el("span", { lang: "en", textContent: `${g.en} ${list.length}` })),
      el("div", { className: "steps" }, el("ul", { className: "wrap grid" }, ...list.map(card))));
    s.dataset.group = g.id;
    return s;
  }));
  fitNames();
  $("none").hidden = hit.length > 0;
  $("count").textContent = `${hit.length} மாடல்`;
}
/** Long names get smaller letters instead of being cut. */
function fitNames() {
  const all = [...document.querySelectorAll(".card strong")];
  all.forEach((o) => (o.style.fontSize = ""));
  const k = all.map((o) => o.clientWidth / o.scrollWidth);
  all.forEach((o, i) => { if (k[i] < 1) o.style.fontSize = `${Math.max(0.76, k[i] * 0.98) * parseFloat(getComputedStyle(o).fontSize)}px`; });
}
addEventListener("resize", () => { if (!now) fitNames(); });
const card = (m) => el("li", {}, el("a", { className: "card", href: `#/model/${m.id}` },
  el("img", { src: `thumbs/${m.id}.webp`, alt: "", loading: "lazy", width: 640, height: 640 }),
  el("div", {}, el("strong", { textContent: m.ta }), el("em", { lang: "en", textContent: m.en }))));

$("q").addEventListener("input", shelves);
$("clear").onclick = () => { $("q").value = ""; if (group) location.hash = "#/"; else shelves(); $("q").focus(); };

// ───────────── download all: a plain (stored) zip made in the browser ─────────────
const glbs = MODELS.filter((m) => INFO[m.id]);
$("ziptext").textContent = `${glbs.length} மாடல், மொத்தம் ${mb(glbs.reduce((s, m) => s + INFO[m.id].bytes, 0))}. ஒவ்வொண்ணுலயும் அசைவுகளும் இருக்கு.`;
const CRC = Uint32Array.from({ length: 256 }, (_, n) => { for (let i = 0; i < 8; i++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n; });
const crc = (b) => { let c = -1; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8); return ~c >>> 0; };
function zip(files) {
  const out = [], dir = [], enc = new TextEncoder();
  let at = 0, dirSize = 0;
  const head = (sig, size, fill) => { const b = new Uint8Array(size), v = new DataView(b.buffer); v.setUint32(0, sig, true); fill(v); return b; };
  for (const [name, data] of files) {
    const n = enc.encode(name), sum = crc(data);
    const common = (v, o) => { v.setUint16(o, 20, true); v.setUint16(o + 2, 0x800, true); v.setUint16(o + 8, 0x21, true); v.setUint32(o + 10, sum, true); v.setUint32(o + 14, data.length, true); v.setUint32(o + 18, data.length, true); v.setUint16(o + 22, n.length, true); };
    const here = at;
    out.push(head(0x04034b50, 30, (v) => common(v, 4)), n, data);
    at += 30 + n.length + data.length;
    dir.push(head(0x02014b50, 46, (v) => { v.setUint16(4, 20, true); common(v, 6); v.setUint32(42, here, true); }), n);
    dirSize += 46 + n.length;
  }
  return new Blob([...out, ...dir, head(0x06054b50, 22, (v) => { v.setUint16(8, files.length, true); v.setUint16(10, files.length, true); v.setUint32(12, dirSize, true); v.setUint32(16, at, true); })], { type: "application/zip" });
}
function save(blob, name) {
  const a = el("a", { href: URL.createObjectURL(blob), download: name });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}
$("zip").onclick = async () => {
  $("zip").disabled = true;
  try {
    const files = [];
    for (const m of glbs) {
      $("zipstate").textContent = `${files.length + 1} / ${glbs.length}: ${m.ta}`;
      const r = await fetch(`models/${m.id}.glb`);
      if (!r.ok) throw new Error(m.id);
      files.push([`${m.id}.glb`, new Uint8Array(await r.arrayBuffer())]);
    }
    save(zip(files), "ulagam-ippo-3d.zip");
    $("zipstate").textContent = "ZIP தயார். Downloads folder-ல பாருங்க.";
  } catch {
    $("zipstate").textContent = "ஒரு file வரல. Internet-ஐ பாத்துட்டு மறுபடியும் அழுத்துங்க.";
  }
  $("zip").disabled = false;
};

// ───────────── one model ─────────────
let viewer = null, now = null;
const BGS = [
  { ta: "வெளிர் நிறம்", css: "var(--wall)" }, { ta: "வெள்ளை", css: "#ffffff" }, { ta: "மஞ்சள்", css: "#ffc629" }, { ta: "இளஞ்சிவப்பு", css: "#ff9db5" },
  { ta: "பச்சை திரை (green screen)", css: "#00b140" }, { ta: "இருட்டு", css: "#141a2e" },
  { ta: "பகல் வானம்", css: "linear-gradient(#5b9bdc 45%, #b9c59a 46%)", sky: "day" }, { ta: "சாயங்காலம்", css: "linear-gradient(#e9a867 45%, #cdb08c 46%)", sky: "evening" },
];
function setBg(i) {
  $("bgs").childNodes.forEach((b, j) => b.setAttribute("aria-pressed", String(i === j)));
  $("stage").style.setProperty("--bg", BGS[i].sky ? "#bcd4e6" : BGS[i].css);
  return viewer?.setSky(BGS[i].sky ?? null);
}
$("bgs").replaceChildren(...BGS.map((b, i) => {
  const o = el("button", { type: "button", title: b.ta, onclick: () => setBg(i) });
  o.setAttribute("aria-label", b.ta);
  o.style.background = b.css;
  return o;
}));
function setPlay(on) {
  if (viewer) viewer.playing = on;
  $("play").textContent = on ? "நிறுத்து" : "ஓட்டு";
  $("play").setAttribute("aria-pressed", String(on));
}
function setAct(key, soft = true) {
  viewer?.setAction(key, soft);
  if (viewer && soft) setPlay(true);
  $("acts").childNodes.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.key === key)));
}

async function open(m) {
  now = m;
  viewer?.drop(); // first: the old model doesn't know the new one's actions
  const g = groupOf(m.group), info = INFO[m.id];
  $("home").hidden = true;
  $("model").hidden = false;
  $("model").dataset.group = m.group;
  scrollTo(0, 0);
  document.title = `${m.ta} (${m.en}) | உலகம் இப்போ 3D`;
  $("title").textContent = m.ta;
  $("en").textContent = m.en;
  $("about").textContent = m.about;
  $("video").replaceChildren(`Short ${m.video}: `, el("b", { textContent: VIDEOS[m.video] }));
  $("view").setAttribute("aria-label", `${m.ta}, 3D`);
  $("back").href = group ? `#/group/${group}` : "#/";
  $("acts").replaceChildren(...Object.entries(m.actions).map(([key, a]) => {
    const b = el("button", { type: "button", onclick: () => setAct(key) }, a.ta, el("small", { lang: "en", textContent: a.en }));
    b.dataset.key = key;
    return b;
  }));
  setAct(Object.keys(m.actions)[0], false);
  $("glb").hidden = !info;
  $("glb").href = `models/${m.id}.glb`;
  $("glb").download = `${m.id}.glb`;
  $("glb").replaceChildren("3D மாடல் (GLB)", el("small", { textContent: info ? `${mb(info.bytes)}, அசைவுகளோட` : "" }));
  $("dlstate").textContent = "";
  $("furrow").hidden = !info?.fur;
  const notes = [];
  if (info?.fur) notes.push(m.id === "sheru-bhai" ? "இங்க தெரியுற மெல்லிசு முடி GLB-ல வராது. பிடரி மட்டும் கட்டி முடியா இருக்கும், மீதி வழுவழுன்னு. 'முடி'-ஐ அணைச்சா download-ல என்ன வரும்னு பாக்கலாம்." : "இங்க தெரியுற மெல்லிசு முடி GLB-ல வராது. Download-ல அதே கலரோட வழுவழுப்பான தோல் தான் இருக்கும். மேல 'முடி'-ஐ அணைச்சா அது எப்படி இருக்கும்னு பாக்கலாம்.");
  if (m.note) notes.push(m.note);
  notes.push("Blender, Unity, Godot, PowerPoint எல்லாத்துலயும் GLB திறக்கும்.");
  $("notes").replaceChildren(...notes.map((t) => el("li", { textContent: t })));
  const facts = [["வகை", `${g.ta} (${g.en})`]];
  if (info) facts.push(["முக்கோணங்கள் (triangles)", info.tris.toLocaleString("en-IN")], ["File அளவு", mb(info.bytes)], ["அசைவுகள் (clips)", info.clips.join(", ")]);
  facts.push(["உரிமம்", "CodeLove உருவாக்கினது, இலவசமா use பண்ணலாம்"]);
  $("facts").replaceChildren(...facts.flatMap(([a, b]) => [el("dt", { textContent: a }), el("dd", { textContent: b })]));
  const i = MODELS.indexOf(m), near = (d) => MODELS[(i + d + MODELS.length) % MODELS.length];
  $("next").replaceChildren(...[[near(-1), "முன்னாடி"], [near(1), "அடுத்து"]].map(([x, t]) => el("a", { href: `#/model/${x.id}` }, el("img", { src: `thumbs/${x.id}.webp`, alt: "", width: 58, height: 58 }), el("span", {}, el("small", { textContent: t }), x.ta))));

  $("wait").hidden = false;
  $("wait").classList.remove("bad");
  $("waitimg").src = `thumbs/${m.id}.webp`;
  $("waittext").textContent = "மாடல் தயாராகுது…";
  // Let the page paint first: building a furry animal keeps the browser busy for a moment.
  await new Promise((r) => requestAnimationFrame(() => setTimeout(r, 30)));
  if (now !== m) return;
  try {
    if (!viewer) {
      const { Viewer } = await import("./viewer.js");
      viewer = new Viewer($("view"));
      await setBg(0);
    }
    if (!(await viewer.load(m)) || now !== m) return;
    viewer.speed = Number($("speed").value);
    viewer.setFur($("fur").checked);
    setAct(Object.keys(m.actions)[0], false);
    setPlay(!matchMedia("(prefers-reduced-motion: reduce)").matches);
    viewer.start();
    $("wait").hidden = true;
  } catch (e) {
    console.error(e);
    if (now !== m) return;
    $("wait").classList.add("bad");
    $("waittext").textContent = viewer ? "மாடல் வரல. Internet-ஐ பாத்துட்டு பக்கத்தை refresh பண்ணுங்க." : "இந்த browser-ல 3D காட்ட முடியல. GLB-ஐ download பண்ணி பாக்கலாம்.";
  }
}

$("play").onclick = () => setPlay(!viewer?.playing);
$("reset").onclick = () => viewer?.resetView();
$("speed").oninput = (e) => { $("speedv").textContent = `${+e.target.value}×`; if (viewer) viewer.speed = +e.target.value; };
$("fur").onchange = (e) => { viewer?.setFur(e.target.checked); $("furv").textContent = e.target.checked ? "இருக்கு" : "இல்ல (download-ல இப்படி தான்)"; };
$("png").onclick = async () => {
  if (!viewer?.rig) return;
  save(await viewer.picture({ width: 1600 }), `${now.id}.png`);
  $("dlstate").textContent = "படம் download ஆயிடுச்சு. இப்ப தெரியுற அதே கோணம் தான்.";
};
$("view").addEventListener("keydown", (e) => {
  const K = { ArrowLeft: [-0.15, 0], ArrowRight: [0.15, 0], ArrowUp: [0, -0.1], ArrowDown: [0, 0.1], "+": [0, 0, 0.9], "=": [0, 0, 0.9], "-": [0, 0, 1.1] }[e.key];
  if (K) viewer?.nudge(...K);
  else if (e.key === " ") $("play").click();
  else return;
  e.preventDefault();
});
$("view").addEventListener("pointerdown", () => { $("hint").hidden = true; });
document.addEventListener("visibilitychange", () => { if (viewer && now) document.hidden ? viewer.stop() : viewer.start(); });

// ───────────── addresses ─────────────
let homeY = 0, first = true;
addEventListener("scroll", () => { if (!now) homeY = scrollY; }, { passive: true });
function route() {
  const [, kind, id] = location.hash.split("/"), m = kind === "model" && MODELS.find((x) => x.id === id);
  if (m) {
    open(m);
    if (!first) $("title").focus({ preventScroll: true });
  } else if (location.hash === "#main") return;
  else {
    const was = now, old = group;
    now = null;
    viewer?.stop();
    viewer?.drop();
    group = kind === "group" && groupOf(id) ? id : null;
    document.title = TITLE;
    $("model").hidden = true;
    $("home").hidden = false;
    filters();
    if (first || !was || old !== group || !$("shelves").children.length) shelves();
    if (was) {
      scrollTo(0, homeY);
      document.querySelector(`.card[href="#/model/${was.id}"]`)?.focus({ preventScroll: homeY > 0 });
    }
  }
  first = false;
}
addEventListener("hashchange", route);
route();
