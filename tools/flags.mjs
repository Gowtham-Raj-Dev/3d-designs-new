/**
 * Makes the waving country flags: node tools/flags.mjs [in,us]. Pictures: flag-icons by Panayiotis Lipiridis, MIT; the flag itself is ours.
 * A cloth of 16 x 6 fields hangs on ten bones, so that it waves in every program that plays GLB animations.
 */
import fs from "node:fs"; import os from "node:os"; import path from "node:path"; import { createRequire } from "node:module"; import { fileURLToPath, pathToFileURL } from "node:url";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), HOME = path.join(os.homedir(), ".cache", "three-d-designs"), DIR = path.join(HOME, "flags"), WEB = path.join(DIR, "web");
const need = createRequire(path.join(ROOT, "..", "three-d-models", "node_modules", "x.js")), load = (n) => import(pathToFileURL(need.resolve(n)).href), sharp = need("sharp");
const { Document, NodeIO } = await load("@gltf-transform/core");
const src = JSON.parse(fs.readFileSync(path.join(HOME, "icons-src", "flag", "package", "icons.json"), "utf8")), words = new Intl.DisplayNames(["en"], { type: "region" });
const codes = Object.keys(src.icons).filter((k) => /^[a-z]{2}-4x3$/.test(k)).map((k) => k.slice(0, 2)).filter((c) => { const n = words.of(c.toUpperCase()); return n && n !== c.toUpperCase() && !/^(eu|un|xx|xk|cp|dg|ta|ac|ea|ic|bv|hm|um)$/.test(c); });
codes.push("xk");
const W = 1.2, H = 0.9, POLE = 2, NX = 20, NY = 6, BONES = 10, TOP = 1.92;
fs.mkdirSync(WEB, { recursive: true });
async function one(code) {
  const icon = src.icons[`${code}-4x3`], w = icon.width ?? src.width ?? 640, h = icon.height ?? src.height ?? 480;
  const png = await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="640" height="480">${icon.body}</svg>`)).resize(640, 480, { fit: "fill" }).flatten({ background: "#fff" }).png({ palette: true, colours: 64 }).toBuffer();
  const country = words.of(code.toUpperCase()), doc = new Document(), buf = doc.createBuffer(), acc = (type, arr) => doc.createAccessor().setType(type).setArray(arr).setBuffer(buf);
  doc.getRoot().getAsset().copyright = "Flag picture: flag-icons, MIT. Model: CodeLove, free to use."; doc.getRoot().getAsset().generator = "3ddesigns.codelove.in";
  const scene = doc.createScene(country), top = doc.createNode(`Flag of ${country}`); scene.addChild(top);
  // pole and ball
  const turn = (rows, name, colour, metal) => { const P = [], N = [], I = [], S = 20; rows.forEach(([r, y, nr, ny]) => { for (let i = 0; i <= S; i++) { const a = (i / S) * Math.PI * 2; P.push(Math.cos(a) * r, y, Math.sin(a) * r); N.push(Math.cos(a) * nr, ny, Math.sin(a) * nr); } }); for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < S; i++) { const a = j * (S + 1) + i, b = a + S + 1; I.push(a, b, a + 1, a + 1, b, b + 1); } const m = doc.createMaterial(name).setBaseColorFactor([...colour, 1]).setRoughnessFactor(0.35).setMetallicFactor(metal); return doc.createNode(name).setMesh(doc.createMesh(name).addPrimitive(doc.createPrimitive().setAttribute("POSITION", acc("VEC3", new Float32Array(P))).setAttribute("NORMAL", acc("VEC3", new Float32Array(N))).setIndices(acc("SCALAR", new Uint16Array(I))).setMaterial(m))); };
  top.addChild(turn([[0.16, 0, 0, -1], [0.16, 0, 1, 0], [0.16, 0.04, 1, 0], [0.16, 0.04, 0, 1], [0.02, 0.07, 0.4, 0.9], [0.02, POLE, 1, 0]], "Pole", [0.72, 0.74, 0.78], 0.6));
  top.addChild(turn(Array.from({ length: 9 }, (_, i) => { const a = (-0.5 + i / 8) * Math.PI; return [Math.max(0.0001, Math.cos(a) * 0.045), POLE + 0.03 + Math.sin(a) * 0.045, Math.cos(a), Math.sin(a)]; }), "Ball", [0.95, 0.66, 0.2], 0.7));
  // cloth
  const P = [], N = [], T = [], J = [], K = [], I = [];
  for (let y = 0; y <= NY; y++) for (let x = 0; x <= NX; x++) { const u = x / NX, at = u * (BONES - 1), a = Math.min(BONES - 2, Math.floor(at)), f = at - a; P.push(0.02 + u * W, TOP - (y / NY) * H, 0); N.push(0, 0, 1); T.push(u, y / NY); J.push(a, a + 1, 0, 0); K.push(1 - f, f, 0, 0); }
  for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) { const a = y * (NX + 1) + x, b = a + NX + 1; I.push(a, b, a + 1, a + 1, b, b + 1); }
  const cloth = doc.createMaterial("Flag").setBaseColorTexture(doc.createTexture(`Flag of ${country}`).setImage(png).setMimeType("image/png")).setDoubleSided(true).setRoughnessFactor(0.75).setMetallicFactor(0);
  const mesh = doc.createMesh("Cloth").addPrimitive(doc.createPrimitive().setAttribute("POSITION", acc("VEC3", new Float32Array(P))).setAttribute("NORMAL", acc("VEC3", new Float32Array(N))).setAttribute("TEXCOORD_0", acc("VEC2", new Float32Array(T))).setAttribute("JOINTS_0", acc("VEC4", new Uint8Array(J))).setAttribute("WEIGHTS_0", acc("VEC4", new Float32Array(K))).setIndices(acc("SCALAR", new Uint16Array(I))).setMaterial(cloth));
  const bones = [], step = W / (BONES - 1), inv = []; let up = top;
  for (let b = 0; b < BONES; b++) { const n = doc.createNode(`Cloth ${b + 1}`).setTranslation(b ? [step, 0, 0] : [0.02, TOP, 0]); up.addChild(n); up = n; bones.push(n); inv.push(1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, -(0.02 + b * step), -TOP, 0, 1); }
  const skin = doc.createSkin("Cloth").setInverseBindMatrices(acc("MAT4", new Float32Array(inv))).setSkeleton(bones[0]); bones.forEach((b) => skin.addJoint(b));
  top.addChild(doc.createNode("Cloth").setMesh(mesh).setSkin(skin));
  for (const [name, time, big, droop] of [["wave", 2, 0.3, 0.012], ["breeze", 4, 0.16, 0.05]]) {
    const clip = doc.createAnimation(name), KEYS = 24, t = acc("SCALAR", new Float32Array(Array.from({ length: KEYS + 1 }, (_, i) => (i / KEYS) * time)));
    bones.forEach((bone, b) => { const q = []; for (let i = 0; i <= KEYS; i++) { const a = (i / KEYS) * Math.PI * 2, y = big * (b ? 1 : 0.6) * Math.cos(a - b * 1.05) * (0.55 + b * 0.05), z = -droop; const cy = Math.cos(y / 2), sy = Math.sin(y / 2), cz = Math.cos(z / 2), sz = Math.sin(z / 2); q.push(sy * sz, sy * cz, cy * sz, cy * cz); }
      const s = doc.createAnimationSampler().setInput(t).setOutput(acc("VEC4", new Float32Array(q))).setInterpolation("LINEAR"); clip.addSampler(s).addChannel(doc.createAnimationChannel().setTargetNode(bone).setTargetPath("rotation").setSampler(s)); });
  }
  const out = await new NodeIO().writeBinary(doc); fs.writeFileSync(path.join(WEB, `${code}.glb`), out);
  let tris = 0; for (const m of doc.getRoot().listMeshes()) for (const p of m.listPrimitives()) tris += p.getIndices().getCount() / 3;
  fs.writeFileSync(path.join(WEB, `${code}.json`), JSON.stringify({ tris, bytes: out.length, cm: [138, 208, 32] }));
  return { id: `flag-of-${country.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}-3d-model`.replace(/-3d-model$/, ""), group: "flags", name: `Flag of ${/^(United|Bahamas|Gambia|Netherlands|Philippines|Maldives|Seychelles|Comoros|Central|Dominican|Czech|Falkland|Faroe|Cayman|Cook|Marshall|Solomon|British V|U\.S|Northern|Turks)/.test(country) ? "the " : ""}${country}`, country, still: "wave", from: code };
}
const only = process.argv[2]?.split(","), list = []; let bytes = 0;
for (const c of codes) if (!only || only.includes(c)) { list.push(await one(c)); bytes += fs.statSync(path.join(WEB, `${c}.glb`)).size; }
if (!only) fs.writeFileSync(path.join(DIR, "pick.json"), JSON.stringify(list)); else fs.writeFileSync(path.join(DIR, "pick.json"), JSON.stringify(list));
console.log(list.length, "flags,", (bytes / 1000 / list.length).toFixed(0), "KB each;", list.map((m) => m.name.replace("Flag of ", "")).join(", "));
