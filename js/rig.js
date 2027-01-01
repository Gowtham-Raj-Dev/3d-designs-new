/**
 * Builds one model from its models.js entry and poses it: the viewer and the GLB maker both use this, so a
 * download moves exactly like the page.
 */
import { THREE, hash, clamp01 } from "/core.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { dress } from "/kit/real.js";
import { buildGlb } from "./glbrig.js";

const isFur = (o) => o.isInstancedMesh && o.material.customProgramCacheKey?.() === "critter-fur";

/** Shortens the fur round some points (world space), so eyes and glasses stay clear. pts: [Vector3, radius]. */
export function trimFur(group, pts) {
  group.updateMatrixWorld(true);
  const v = new THREE.Vector3();
  group.traverse((o) => {
    if (!isFur(o) || o.geometry.userData.trimmed) return;
    o.geometry.userData.trimmed = true; // the kit shares geometries between copies
    const p = o.geometry.attributes.position, f = o.geometry.attributes.aFur;
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld);
      for (const [c, r] of pts) f.setX(i, f.getX(i) * THREE.MathUtils.smoothstep(v.distanceTo(c), r * 0.6, r));
    }
    f.needsUpdate = true;
  });
}

/** Solid tufts for long hair: shown when the fur is off, and in the GLB (which can't hold fur). */
export function tufts(furGroup, { count = 420, len = 0.13, width = 0.034, color = 0xffffff } = {}) {
  const geo = furGroup.children[0].geometry, { position: p, normal: n, aFur: f } = geo.attributes, list = [], used = [];
  const v = new THREE.Vector3(), d = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), M = new THREE.Matrix4(), Q = new THREE.Quaternion();
  const gap = width * 0.95, c = new THREE.Color(color);
  for (let i = 0; i < p.count * 3 && list.length < count; i++) {
    const j = Math.floor(hash(i, 3) * p.count);
    if (f.getX(j) < 0.6) continue;
    v.fromBufferAttribute(p, j);
    if (used.some((q) => q.distanceToSquared(v) < gap * gap)) continue;
    used.push(v.clone());
    d.fromBufferAttribute(n, j).add(new THREE.Vector3((hash(i, 5) - 0.5) * 0.5, -0.45, (hash(i, 6) - 0.5) * 0.5)).normalize();
    const l = len * (0.8 + hash(i, 7) * 0.5), g = new THREE.ConeGeometry(width, l, 6, 3, true).translate(0, l * 0.42, 0), at = g.attributes.position, col = [];
    for (let k = 0; k < at.count; k++) { // the tip hangs a little, the root is darker
      const y = at.getY(k) / l;
      at.setZ(k, at.getZ(k) + y * y * l * 0.25);
      const s = 0.72 + 0.28 * clamp01(y + 0.15);
      col.push(c.r * s, c.g * s, c.b * s);
    }
    g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
    g.deleteAttribute("uv");
    g.computeVertexNormals();
    list.push(g.applyMatrix4(M.compose(v, Q.setFromUnitVectors(up, d), new THREE.Vector3(1, 1, 1))));
  }
  const o = new THREE.Mesh(mergeGeometries(list), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, side: THREE.DoubleSide }));
  o.castShadow = o.receiveShadow = true;
  o.userData.tufts = true;
  furGroup.add(o);
}

export async function buildModel(entry) {
  if (entry.glb) return buildGlb(entry);
  const m = await entry.make();
  await dress(m.group);
  const root = new THREE.Group();
  root.name = entry.id;
  root.add(m.group);

  // Readable names for the parts that code moves (they become the bone/track names in the GLB).
  const named = new Set();
  const name = (o, n) => { if (o?.isObject3D && !named.has(o)) { o.name = n; named.add(o); } };
  name(m.group, "body_root");
  const visit = (v, key, depth = 0) => {
    if (!v || typeof v !== "object" || depth > 2) return;
    if (v.isObject3D) name(v, key);
    else if (Array.isArray(v) || Object.getPrototypeOf(v) === Object.prototype) for (const [k, x] of Object.entries(v)) visit(x, `${key}_${k.replace("-", "n")}`, depth + 1);
  };
  for (const [k, v] of Object.entries(m)) visit(v, k);
  const nodes = [];
  let n = 0;
  m.group.traverse((o) => {
    if (!named.has(o)) o.name = `part_${n++}`;
    nodes.push(o);
  });

  const fur = [], tuft = [];
  root.traverse((o) => {
    if (o.userData.tufts) tuft.push(o);
    if (isFur(o)) fur.push({ shells: o, base: o.parent.children.find((c) => c !== o && c.isMesh) });
  });
  const rest = nodes.map((o) => ({ p: o.position.clone(), q: o.quaternion.clone(), s: o.scale.clone(), w: o.morphTargetInfluences?.slice() }));
  const reset = () => nodes.forEach((o, i) => {
    const r = rest[i];
    o.position.copy(r.p);
    o.quaternion.copy(r.q);
    o.scale.copy(r.s);
    if (r.w) r.w.forEach((v, j) => (o.morphTargetInfluences[j] = v));
  });
  return {
    entry, m, root, nodes, rest, fur, hasFur: fur.length > 0,
    /** Sets the model to second t of an action (loops). */
    pose(key, t) {
      if (key === "none") return reset(); // no action: the rest pose, as in a GLB without animations
      const a = entry.actions[key], p = (((t / a.dur) % 1) + 1) % 1;
      reset();
      a.pose(m, p * Math.PI * 2, p);
    },
    setFur(on) {
      for (const o of tuft) o.visible = !on;
      for (const f of fur) {
        f.shells.visible = on;
        f.base.material.color.set(on ? 0xd0d0d0 : 0xffffff);
      }
    },
    dispose() {
      root.traverse((o) => { if (o.isInstancedMesh) o.dispose(); });
    },
  };
}
