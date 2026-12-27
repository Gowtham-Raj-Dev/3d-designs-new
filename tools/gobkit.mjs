/**
 * Brings in the ready-made models of tools/gobkit.txt: node tools/gobkit.mjs
 * Reads the GLBs of the free Gobkit packs (https://gobkit.com, CC0 1.0) from GOBKIT_DIR, gives each a sensible size with
 * its feet on the ground, and writes public/models/<id>.glb, js/gobkit.json and the lines in public/models/manifest.json.
 * Their pictures come from: node tools/build.mjs --thumbs --gobkit
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { GROUPS } from "../js/groups.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const FROM = process.env.GOBKIT_DIR ?? path.join(os.homedir(), ".cache", "three-d-designs", "gobkit");
/** Height in metres. The rest are people-sized. */
const TALL = { animals: 1, birds: 0.8, sea: 1, insects: 0.5, dinosaurs: 2 };
/** The order of the action buttons: calm and useful ones first, the fall last. */
const ORDER = ["walk", "idle", "run", "special", "fly", "jump", "wave", "talk", "cheer", "attack"], LAST = ["hit", "dead", "death"];
const rank = (c) => { const n = c.toLowerCase(); return ORDER.includes(n) ? ORDER.indexOf(n) : LAST.includes(n) ? 90 + LAST.indexOf(n) : 50; };

const open = (b) => { const n = b.readUInt32LE(12); return { json: JSON.parse(b.subarray(20, 20 + n)), bin: b.subarray(28 + n, 28 + n + b.readUInt32LE(20 + n)) }; };
function pack(json, bin) {
  let j = Buffer.from(JSON.stringify(json));
  j = Buffer.concat([j, Buffer.alloc((4 - (j.length % 4)) % 4, 32)]);
  const b = Buffer.concat([bin, Buffer.alloc((4 - (bin.length % 4)) % 4)]), h = Buffer.alloc(20), m = Buffer.alloc(8);
  h.write("glTF"); h.writeUInt32LE(2, 4); h.writeUInt32LE(28 + j.length + b.length, 8); h.writeUInt32LE(j.length, 12); h.write("JSON", 16);
  m.writeUInt32LE(b.length, 0); m.write("BIN\0", 4);
  return Buffer.concat([h, j, m, b]);
}
/** The box round the model as it stands idle. The pictures are left out: Node can't read them, and they don't matter here. */
async function measure({ json, bin }) {
  const { images, textures, materials, ...rest } = structuredClone(json);
  for (const m of rest.meshes) for (const p of m.primitives) delete p.material;
  const b = pack(rest, bin), g = await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset, b.byteOffset + b.length), "");
  const mixer = new THREE.AnimationMixer(g.scene), box = new THREE.Box3(), v = new THREE.Vector3();
  mixer.clipAction(g.animations.find((a) => /^idle$/i.test(a.name))).play();
  mixer.setTime(0.01);
  g.scene.updateMatrixWorld(true);
  let tris = 0;
  g.scene.traverse((o) => {
    if (!o.isMesh) return;
    const p = o.geometry.attributes.position;
    tris += (o.geometry.index?.count ?? p.count) / 3;
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      if (o.isSkinnedMesh) o.applyBoneTransform(i, v);
      box.expandByPoint(v.applyMatrix4(o.matrixWorld));
    }
  });
  return { box, tris };
}

/** The packs put a model on its feet at 0, 0; only a model that is far off is moved to its middle. */
const middle = (b) => (b.min.x < 0 && b.max.x > 0 && b.min.z < 0 && b.max.z > 0 ? { x: 0, z: 0 } : b.getCenter(new THREE.Vector3()));

const list = [], file = path.join(ROOT, "public", "models", "manifest.json"), manifest = JSON.parse(fs.readFileSync(file, "utf8"));
const was = fs.existsSync(path.join(ROOT, "js", "gobkit.json")) ? JSON.parse(fs.readFileSync(path.join(ROOT, "js", "gobkit.json"), "utf8")) : [];
for (const { id } of was) delete manifest[id];
let group = "", total = 0;
for (const line of fs.readFileSync(path.join(ROOT, "tools", "gobkit.txt"), "utf8").split(/\r?\n/)) {
  if (!line || line.startsWith("#")) continue;
  if (line[0] === "[") { group = line.slice(1, -1); if (!GROUPS.some((g) => g.id === group)) throw new Error(`No group "${group}"`); continue; }
  const [from, name, about] = line.split("|"), id = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  if (!about) throw new Error(`Not three parts: ${line}`);
  if (manifest[id]) throw new Error(`The id "${id}" is taken: change the name of "${from}"`);
  const src = open(fs.readFileSync(path.join(FROM, `${from}.glb`))), { json, bin } = src, { box, tris } = await measure(src);
  const clips = json.animations.map((a) => a.name).sort((a, b) => rank(a) - rank(b));
  const s = (TALL[group] ?? 1.7) / (box.max.y - box.min.y), c = middle(box), scene = json.scenes[json.scene ?? 0];
  json.nodes.push({ name: id, scale: [s, s, s], translation: [-c.x * s, -box.min.y * s, -c.z * s], children: scene.nodes });
  scene.nodes = [json.nodes.length - 1];
  scene.name = name;
  json.asset = { ...json.asset, copyright: "Gobkit, CC0 1.0 (gobkit.com)" };
  const out = pack(json, bin);
  fs.writeFileSync(path.join(ROOT, "public", "models", `${id}.glb`), out);
  manifest[id] = { tris: Math.round(tris), bytes: out.length, clips, fur: false };
  list.push({ id, group, name, about, clips });
  total += out.length;
}
fs.writeFileSync(path.join(ROOT, "js", "gobkit.json"), `[\n${list.map((m) => JSON.stringify(m)).join(",\n")}\n]\n`);
fs.writeFileSync(file, JSON.stringify(manifest, null, 1));
const used = new Set(fs.readFileSync(path.join(ROOT, "tools", "gobkit.txt"), "utf8").split(/\r?\n/).map((l) => l.split("|")[0]));
console.log(`${list.length} models, ${(total / 1e6).toFixed(0)} MB. Left out: ${fs.readdirSync(FROM).filter((f) => f.endsWith(".glb") && !used.has(f.slice(0, -4))).join(" ") || "none"}`);