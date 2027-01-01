/**
 * Makes the web version of the furniture GLBs: node tools/furniture.mjs [--only ID,ID] [--force]
 * raw/<ASIN>.glb in ABO_DIR becomes web/<ASIN>.glb: feet on the ground, at most about 8,000 triangles, JPEG pictures, and no
 * extension, so that every program opens it. web/<ASIN>.json holds its numbers. gltf-transform and sharp are taken from the
 * three-d-models project beside this one. Afterwards: furniture-thumbs.mjs, then furniture-join.mjs.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DIR = process.env.ABO_DIR ?? path.join(os.homedir(), ".cache", "three-d-designs", "abo"), RAW = path.join(DIR, "raw"), WEB = path.join(DIR, "web");
const MODULES = path.join(ROOT, "..", "three-d-models", "node_modules"), need = createRequire(path.join(MODULES, "x.js"));
const load = (name) => import(pathToFileURL(need.resolve(name)).href);
const { NodeIO } = await load("@gltf-transform/core"), { ALL_EXTENSIONS } = await load("@gltf-transform/extensions");
const { dedup, flatten, getBounds, join, prune, simplify, weld } = await load("@gltf-transform/functions");
const { MeshoptSimplifier } = await load("meshoptimizer"), sharp = need("sharp");
await MeshoptSimplifier.ready;
sharp.cache(false);

const TRIS = Number(process.env.TRIS ?? 8000), force = process.argv.includes("--force"), only = process.argv[process.argv.indexOf("--only") + 1]?.split(",");
const COPYRIGHT = process.env.CREDIT ?? "Amazon.com, CC BY 4.0 (creativecommons.org/licenses/by/4.0). From Amazon Berkeley Objects. Made smaller by CodeLove.";
const triangles = (root) => root.listMeshes().flatMap((m) => m.listPrimitives()).reduce((n, p) => n + (p.getIndices()?.getCount() ?? p.getAttribute("POSITION").getCount()) / 3, 0);

async function one(id) {
  const io = new NodeIO().registerExtensions(ALL_EXTENSIONS), doc = await io.read(path.join(RAW, `${id}.glb`)), root = doc.getRoot();
  await doc.transform(prune(), dedup(), flatten(), join(), weld());
  const was = triangles(root);
  if (was > TRIS) await doc.transform(simplify({ simplifier: MeshoptSimplifier, ratio: TRIS / was, error: 0.004 }), prune());
  if (triangles(root) > TRIS * 1.6) await doc.transform(simplify({ simplifier: MeshoptSimplifier, ratio: (TRIS * 1.5) / triangles(root), error: 0.02 }), prune());
  const scene = root.getDefaultScene() ?? root.listScenes()[0], { min, max } = getBounds(scene);
  const top = doc.createNode(id).setTranslation([-(min[0] + max[0]) / 2, -min[1], -(min[2] + max[2]) / 2]);
  for (const n of scene.listChildren()) top.addChild(n);
  scene.addChild(top);
  const colour = new Set(root.listMaterials().flatMap((m) => [m.getBaseColorTexture(), m.getEmissiveTexture()])), clear = new Set(root.listMaterials().filter((m) => m.getAlphaMode() !== "OPAQUE").map((m) => m.getBaseColorTexture()));
  for (const t of root.listTextures()) {
    const side = colour.has(t) ? 1024 : 512, img = sharp(Buffer.from(t.getImage()), { limitInputPixels: false }).resize(side, side, { fit: "inside", withoutEnlargement: true });
    if (clear.has(t) && !(await sharp(Buffer.from(t.getImage())).stats()).isOpaque) t.setImage(await img.png({ palette: true, quality: 80 }).toBuffer()).setMimeType("image/png");
    else t.setImage(await img.flatten({ background: "#808080" }).jpeg({ quality: colour.has(t) ? 76 : 72, mozjpeg: true }).toBuffer()).setMimeType("image/jpeg");
    t.setURI("");
  }
  // Extensions that only some programs know are taken out; the plain material below them stays.
  const extras = root.listExtensionsUsed().map((e) => e.extensionName);
  for (const e of root.listExtensionsUsed()) if (!/KHR_materials_(transmission|unlit)|KHR_texture_transform/.test(e.extensionName)) e.dispose();
  root.getAsset().copyright = COPYRIGHT;
  root.getAsset().generator = "3ddesigns.codelove.in";
  const out = await io.writeBinary(doc);
  fs.writeFileSync(path.join(WEB, `${id}.glb`), out);
  const info = { tris: Math.round(triangles(root)), was: Math.round(was), bytes: out.length, cm: max.map((v, i) => Math.round((v - min[i]) * 100)), mats: root.listMaterials().length, extras };
  fs.writeFileSync(path.join(WEB, `${id}.json`), JSON.stringify(info));
  return info;
}

fs.mkdirSync(WEB, { recursive: true });
const ids = fs.readdirSync(RAW).filter((f) => f.endsWith(".glb")).map((f) => f.slice(0, -4)).filter((id) => (only && process.argv.includes("--only") ? only.includes(id) : true) && (force || !fs.existsSync(path.join(WEB, `${id}.json`))));
let at = 0, done = 0, bytes = 0, bad = 0;
const t0 = Date.now();
await Promise.all(Array.from({ length: 3 }, async () => {
  while (at < ids.length) {
    const id = ids[at++];
    try { bytes += (await one(id)).bytes; } catch (e) { bad++; console.log(`ERROR ${id}: ${e.message}`); }
    if (++done % 100 === 0) console.log(`${done}/${ids.length}, ${Math.round((Date.now() - t0) / 1000)} s`);
  }
}));
console.log(`${done} done, ${bad} bad, ${(bytes / 1e3 / Math.max(1, done - bad)).toFixed(0)} KB each, ${Math.round((Date.now() - t0) / 1000)} s`);
