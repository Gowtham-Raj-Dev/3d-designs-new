/**
 * Model → GLB (used by tools/build.html, not by visitors). Every action is sampled into a real animation clip,
 * the still parts are merged by material, fur shells are left out (a GLB can't hold them).
 */
import { THREE } from "/core.js";
import { GLTFExporter } from "three/addons/exporters/GLTFExporter.js";
import { mergeGeometries, mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";
import { clone as cloneSkinned } from "three/addons/utils/SkeletonUtils.js";

const FPS = 30;

/** Every action → raw samples of every node; and which nodes ever move. */
function sample(rig) {
  const moving = new Set(), clips = [];
  for (const [key, a] of Object.entries(rig.entry.actions)) {
    const n = Math.round(a.dur * FPS), times = Float32Array.from({ length: n + 1 }, (_, i) => (i / n) * a.dur);
    const data = rig.nodes.map(() => ({ p: [], q: [], s: [], w: [] }));
    for (let i = 0; i <= n; i++) {
      rig.pose(key, i === n ? 0 : times[i]); // the last frame is the first one: a clean loop
      rig.nodes.forEach((o, j) => {
        const d = data[j], q = o.quaternion.toArray(), last = d.q.slice(-4);
        if (last.length && q[0] * last[0] + q[1] * last[1] + q[2] * last[2] + q[3] * last[3] < 0) q.forEach((v, c) => (q[c] = -v));
        d.p.push(...o.position.toArray());
        d.q.push(...q);
        d.s.push(...o.scale.toArray());
        if (o.morphTargetInfluences) d.w.push(o.morphTargetInfluences[0]);
      });
    }
    const tracks = [];
    rig.nodes.forEach((o, j) => {
      const r = rig.rest[j], d = data[j];
      const add = (T, prop, v, rest) => {
        if (v.every((x, i) => Math.abs(x - rest[i % rest.length]) < 1e-5)) return;
        moving.add(o);
        const t = new T(`${o.name}.${prop}`, times, v);
        tracks.push(t.optimize());
      };
      add(THREE.VectorKeyframeTrack, "position", d.p, r.p.toArray());
      add(THREE.QuaternionKeyframeTrack, "quaternion", d.q, r.q.toArray());
      add(THREE.VectorKeyframeTrack, "scale", d.s, r.s.toArray());
      if (d.w.length) add(THREE.NumberKeyframeTrack, "morphTargetInfluences", d.w, r.w);
    });
    clips.push(new THREE.AnimationClip(key, a.dur, tracks));
  }
  rig.pose(Object.keys(rig.entry.actions)[0], 0);
  rig.nodes.forEach((o, i) => { o.position.copy(rig.rest[i].p); o.quaternion.copy(rig.rest[i].q); o.scale.copy(rig.rest[i].s); });
  return { clips, moving };
}

/** Our metal photos only carry roughness (green). glTF reads metal from blue: fill it. */
const MR = new Map();
function metalRough(t) {
  if (!MR.has(t.image)) {
    const c = document.createElement("canvas");
    c.width = c.height = 512;
    const g = c.getContext("2d");
    g.drawImage(t.image, 0, 0, 512, 512);
    const d = g.getImageData(0, 0, 512, 512);
    for (let i = 0; i < d.data.length; i += 4) d.data[i + 2] = 255;
    g.putImageData(d, 0, 0);
    MR.set(t.image, c);
  }
  const o = t.clone();
  o.source = new THREE.TextureSource(MR.get(t.image));
  o.userData = { mimeType: "image/jpeg" };
  return o;
}
const MATS = new Map();
function cleanMaterial(m) {
  const key = m.vertexColors ? `skin${m.roughness}${m.side}` : m.uuid;
  if (!MATS.has(key)) {
    let c;
    if (m.vertexColors) c = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: m.roughness, side: m.side });
    else {
      c = m.clone();
      if (c.roughnessMap) c.roughnessMap = c.metalnessMap = m.metalness > 0 ? metalRough(m.roughnessMap) : m.roughnessMap;
    }
    c.userData = {};
    c.name = `mat_${MATS.size}`;
    MATS.set(key, c);
  }
  return MATS.get(key);
}

const SMALL = new Map();
/** The kit's balls are all 32×24: a 1 cm bead doesn't need that. */
function lighterBall(geo, scale) {
  const P = geo.parameters;
  if (geo.type !== "SphereGeometry" || P?.widthSegments !== 32 || P.radius !== 1) return geo;
  const [w, h] = scale < 0.02 ? [10, 8] : scale < 0.05 ? [18, 12] : [28, 20], k = `${w}`;
  if (!SMALL.has(k)) SMALL.set(k, new THREE.SphereGeometry(1, w, h));
  return SMALL.get(k);
}

/** One plain geometry per material: only what glTF needs. */
function plain(geo, mat) {
  let g = geo.clone();
  const keep = ["position", "normal"];
  if (mat.vertexColors) keep.push("color");
  if (mat.map || mat.normalMap || mat.roughnessMap) keep.push("uv");
  for (const n of Object.keys(g.attributes)) if (!keep.includes(n)) g.deleteAttribute(n);
  g.userData = {};
  g.morphAttributes = {};
  g.morphTargetsRelative = false;
  if (!g.index) g = mergeVertices(g, 1e-5);
  return g;
}
/** A mesh with several materials → [geometry, material] pairs. */
function split(o) {
  if (!Array.isArray(o.material)) return [[o.geometry, o.material]];
  return o.geometry.groups.map((gr) => {
    const g = o.geometry.clone(), ix = g.index ? Array.from(g.index.array) : Array.from({ length: g.attributes.position.count }, (_, i) => i);
    g.setIndex(ix.slice(gr.start, gr.start + gr.count));
    g.clearGroups();
    return [compact(g), o.material[gr.materialIndex]];
  });
}
/** Drops the vertices an index doesn't use. */
function compact(g) {
  const ix = g.index.array, map = new Map(), order = [];
  const out = Array.from(ix, (v) => { if (!map.has(v)) { map.set(v, order.length); order.push(v); } return map.get(v); });
  const r = new THREE.BufferGeometry();
  for (const [n, a] of Object.entries(g.attributes)) {
    const arr = new Float32Array(order.length * a.itemSize);
    order.forEach((v, i) => { for (let c = 0; c < a.itemSize; c++) arr[i * a.itemSize + c] = a.array[v * a.itemSize + c]; });
    r.setAttribute(n, new THREE.BufferAttribute(arr, a.itemSize));
  }
  r.setIndex(out);
  return r;
}
function baked(geo, mat, matrix) {
  const g = plain(geo, mat);
  g.applyMatrix4(matrix);
  g.normalizeNormals();
  const n = g.attributes.normal; // a pole of a turned shape can have none: point it up
  for (let i = 0; i < n.count; i++) if (Math.hypot(n.getX(i), n.getY(i), n.getZ(i)) < 0.5) n.setXYZ(i, 0, 1, 0);
  if (matrix.determinant() < 0) { const a = g.index.array; for (let i = 0; i < a.length; i += 3) [a[i + 1], a[i + 2]] = [a[i + 2], a[i + 1]]; }
  return g;
}

/** A copy of the model with one group per moving part and one merged mesh per material in it. */
function cleanTree(rig, moving) {
  const kept = new Set([rig.root]);
  for (const o of moving) for (let q = o; q && !kept.has(q); q = q.parent) kept.add(q);
  rig.root.updateMatrixWorld(true);
  const build = (node) => {
    if (node.isMesh && node.geometry.morphAttributes.position) {
      const g = node.geometry.clone();
      for (const n of Object.keys(g.attributes)) if (!["position", "normal", "uv"].includes(n)) g.deleteAttribute(n);
      const cached = (SMALL.has(node.geometry.uuid) ? SMALL : SMALL.set(node.geometry.uuid, g)).get(node.geometry.uuid);
      const o = new THREE.Mesh(cached, cleanMaterial(node.material));
      copyTRS(o, node);
      return o;
    }
    const out = new THREE.Group(), lists = new Map(), inv = node.matrixWorld.clone().invert();
    copyTRS(out, node);
    const put = (geo, mat, matrix) => {
      const c = cleanMaterial(mat);
      if (!lists.has(c)) lists.set(c, []);
      lists.get(c).push(baked(geo, c, matrix));
    };
    const walk = (o) => {
      if (!o.visible) return;
      if (o !== node && kept.has(o)) { out.add(build(o)); return; }
      const rel = inv.clone().multiply(o.matrixWorld);
      if (o.isInstancedMesh) {
        if (o.material.customProgramCacheKey?.() !== "critter-fur") {
          const im = new THREE.Matrix4();
          for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, im); put(o.geometry, o.material, rel.clone().multiply(im)); }
        }
      } else if (o.isMesh) {
        const own = o.userData.glbMaterial?.();
        for (const [g, m] of split(o)) put(lighterBall(g, rel.getMaxScaleOnAxis()), own ?? m, rel);
      }
      o.children.forEach(walk);
    };
    walk(node);
    let i = 0;
    for (const [mat, list] of lists) {
      const me = new THREE.Mesh(list.length > 1 ? mergeGeometries(list) : list[0], mat);
      me.name = `${out.name}_mesh${i++ || ""}`;
      out.add(me);
    }
    return out;
  };
  const copyTRS = (to, from) => { to.name = from.name; to.position.copy(from.position); to.quaternion.copy(from.quaternion); to.scale.copy(from.scale); };
  return build(rig.root);
}

/** People keep their skeleton: a plain copy with clean materials instead of merged parts. */
function skinnedTree(rig) {
  const t = cloneSkinned(rig.root);
  t.traverse((o) => { if (o.isMesh) o.material = cleanMaterial(o.material); });
  return t;
}

/** → { buffer: ArrayBuffer, tris, clips: [names] } */
export async function toGLB(rig) {
  rig.setFur(false); // fur off = smooth skin, long hair as solid tufts
  const { clips, moving } = sample(rig), tree = rig.nodes.some((o) => o.isSkinnedMesh) ? skinnedTree(rig) : cleanTree(rig, moving);
  let tris = 0;
  tree.traverse((o) => { if (o.isMesh) tris += (o.geometry.index?.count ?? o.geometry.attributes.position.count) / 3; });
  const buffer = await new GLTFExporter().parseAsync(tree, { binary: true, trs: true, animations: clips, maxTextureSize: rig.entry.glbTexture ?? 512 });
  return { buffer, tris: Math.round(tris), clips: clips.map((c) => c.name) };
}
