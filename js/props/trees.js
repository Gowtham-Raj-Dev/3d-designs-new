/** Palmyra palm, coconut palm and mango tree: from Shorts 39 and 40. Metres. */
import { THREE, V3, lerp, hash } from "/core.js";
import { pbr, worldUV } from "/kit/real.js";
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.8, metalness: 0, ...o });
function mesh(g, m, shadow = true) {
  const o = new THREE.Mesh(g, m);
  o.castShadow = o.receiveShadow = shadow;
  return o;
}
function mergeGeos(list) {
  let nv = 0, ni = 0;
  for (const g of list) {
    nv += g.attributes.position.count;
    ni += g.index ? g.index.count : g.attributes.position.count;
  }
  const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), uv = new Float32Array(nv * 2), idx = new Uint32Array(ni);
  let ov = 0, oi = 0;
  for (const g of list) {
    const c = g.attributes.position.count;
    pos.set(g.attributes.position.array, ov * 3);
    nor.set(g.attributes.normal.array, ov * 3);
    if (g.attributes.uv) uv.set(g.attributes.uv.array, ov * 2);
    if (g.index) {
      for (let i = 0; i < g.index.count; i++) idx[oi + i] = g.index.array[i] + ov;
      oi += g.index.count;
    } else {
      for (let i = 0; i < c; i++) idx[oi + i] = ov + i;
      oi += c;
    }
    ov += c;
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  out.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
  out.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  out.setIndex(new THREE.BufferAttribute(idx, 1));
  return out;
}
const GEO = new Map();
const cached = (key, make) => {
  if (!GEO.has(key)) GEO.set(key, make());
  return GEO.get(key);
};
let MAT = null;
function mats() {
  if (MAT) return MAT;
  MAT = {
    trunk: pbr("palm_tree_bark", { repeat: [2, 1], color: 0x7a726b }),
    collar: pbr("palm_tree_bark", { repeat: [3, 1.5], color: 0x56463a }),
    fan: pbr("hessian_230", { repeat: [4, 2], color: 0x86ad4c, side: THREE.DoubleSide, roughness: 0.9 }),
    petiole: pbr("hessian_230", { repeat: [1, 6], color: 0x6e6c3c }),
    dead: pbr("hessian_230", { repeat: [4, 2], color: 0x8a6a42, side: THREE.DoubleSide }),
    fruit: std(0x1e1816, { roughness: 0.45 }),
    coco: pbr("palm_tree_bark", { repeat: [1, 6], color: 0x8a7a68 }),
    frond: std(0x6f9a34, { side: THREE.DoubleSide, roughness: 0.6 }),
    leaf: [0x47752a, 0x5e8c34].map((c) => std(c, { side: THREE.DoubleSide, roughness: 0.6 })),
    bark: pbr("bark_brown_02", { repeat: [1, 2], color: 0x9a8a7a }),
    canopy: pbr("forest_leaves_02", { tile: 1.3, color: 0x5f8a3a }),
  };
  return MAT;
}
/** One palmyra fan leaf: a pleated fan (arc radians) in the local x-z plane, petiole end at the origin, +x out. */
function fanGeo(RL, arc, sd) {
  const NA = 31, NR = 4, pos = [], uv = [], idx = [];
  for (let a = 0; a < NA; a++) {
    const fa = a / (NA - 1), al = (fa - 0.5) * arc;
    const ridge = a % 2 === 0;
    for (let r = 0; r <= NR; r++) {
      const fr = r / NR;
      const rr = lerp(0.04, (ridge ? 1 : 0.8) * RL * (0.93 + 0.14 * hash(a, sd)), fr);
      const pleat = (ridge ? 1 : -1) * 0.06 * fr * RL;
      const droop = -0.28 * fr * fr * RL * (0.5 + 0.5 * Math.abs(Math.sin(al)));
      pos.push(Math.cos(al) * rr, pleat + droop, Math.sin(al) * rr);
      uv.push(fa, fr);
    }
  }
  for (let a = 0; a < NA - 1; a++)
    for (let r = 0; r < NR; r++) {
      const p = a * (NR + 1) + r, q = (a + 1) * (NR + 1) + r;
      idx.push(p, q, p + 1, p + 1, q, q + 1);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
const UP = new V3(0, 1, 0);
/** Point the fan along d (its petiole direction) at P, rolled round d. */
function placeFan(g, d, P, roll) {
  const s = Math.abs(d.y) > 0.97 ? new V3(1, 0, 0) : new V3().crossVectors(d, UP).normalize();
  const y = new V3().crossVectors(s, d).normalize();
  const m = new THREE.Matrix4().makeBasis(d, y, s);
  m.premultiply(new THREE.Matrix4().makeRotationAxis(d, roll));
  m.setPosition(P);
  return g.applyMatrix4(m);
}
function stalkGeo(d, L, r0 = 0.045, r1 = 0.025) {
  const g = new THREE.CylinderGeometry(r1, r0, L, 5, 1);
  g.translate(0, L / 2, 0);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, d));
  return g;
}
const dirOf = (el, az) => new V3(Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az));
/** A palmyra crown (origin = trunk top): ~28 fan leaves on stiff petioles, a few dry hanging leaves, fruit. */
function crownGeo(seed) {
  return cached(`crown${seed}`, () => {
    const leaves = [], stalks = [], dead = [], fruit = [];
    const N = 28, h = (i, k) => hash(i, seed * 13 + k);
    for (let i = 0; i < N; i++) {
      const u = i / (N - 1);
      const el = lerp(1.25, -0.42, Math.pow(u, 0.85)) + (h(i, 1) - 0.5) * 0.16;
      const az = i * 2.39996 + seed * 1.3 + (h(i, 2) - 0.5) * 0.3;
      const d = dirOf(el, az);
      const L = 1.1 + h(i, 3) * 0.45;
      stalks.push(stalkGeo(d, L));
      leaves.push(placeFan(fanGeo(1.0 + h(i, 4) * 0.3, 4.0, i + seed * 50), d, d.clone().multiplyScalar(L), (h(i, 5) - 0.5) * 0.9));
    }
    for (let i = 0; i < 7; i++) {
      const d = dirOf(-1.2 - h(i, 6) * 0.25, i * 0.9 + seed);
      const L = 0.5;
      stalks.push(stalkGeo(d, L, 0.04, 0.025));
      dead.push(placeFan(fanGeo(0.85, 1.5, i + 300), d, d.clone().multiplyScalar(L), (h(i, 7) - 0.5) * 0.6));
    }
    for (let j = 0; j < 3; j++) {
      const c = dirOf(-0.3, j * 2.1 + seed).multiplyScalar(0.5).add(new V3(0, -0.3, 0));
      for (let i = 0; i < 8; i++) {
        const s = new THREE.SphereGeometry(0.075, 10, 8);
        s.translate(c.x + (h(i + j * 9, 8) - 0.5) * 0.25, c.y - h(i + j * 9, 9) * 0.25, c.z + (h(i + j * 9, 10) - 0.5) * 0.25);
        fruit.push(s);
      }
    }
    return { leaves: [0, 1, 2].map((k) => mergeGeos(leaves.filter((_, i) => i % 3 === k))), stalks: mergeGeos(stalks), dead: mergeGeos(dead), fruit: mergeGeos(fruit) };
  });
}
/** A straight palmyra trunk H m tall (base flare, uv v in metres). */
function trunkGeo(H) {
  return cached(`trunk${H.toFixed(1)}`, () => {
    const g = new THREE.CylinderGeometry(0.22, 0.29, H, 14, Math.ceil(H / 0.5), false);
    g.translate(0, H / 2, 0);
    const p = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i);
      const f = (1 + 0.5 * Math.exp(-y / 0.4)) * (1 + 0.05 * Math.sin((Math.PI * y) / H));
      p.setX(i, p.getX(i) * f);
      p.setZ(i, p.getZ(i) * f);
      uv.setY(i, y);
    }
    g.translate(0, -0.25, 0);
    g.computeVertexNormals();
    return g;
  });
}
/** A palmyra palm with its base at (x, y, z). Returns its group (scale it to grow it). */
function palmyra(parent, x, y, z, Ht, seed = 0, rot = 0) {
  const M = mats();
  const g = new THREE.Group();
  g.add(mesh(trunkGeo(Ht), M.trunk));
  const col = mesh(cached("collar", () => new THREE.CylinderGeometry(0.3, 0.25, 0.9, 12)), M.collar);
  col.position.y = Ht - 0.55;
  g.add(col);
  const cr = crownGeo(seed % 3);
  const top = new THREE.Group();
  top.position.y = Ht - 0.25;
  top.add(...cr.leaves.map((l) => mesh(l, M.fan)), mesh(cr.stalks, M.petiole), mesh(cr.dead, M.dead), mesh(cr.fruit, M.fruit, false));
  g.add(top);
  g.position.set(x, y, z);
  g.rotation.y = rot;
  parent.add(g);
  return g;
}

/** A coconut palm (shared geometry, from 37/47): curved trunk, feather fronds. */
let PALMG = null;
function coconut(parent, x, y, z, h = 9, rot = 0) {
  const M = mats();
  if (!PALMG) {
    const tr = new THREE.CylinderGeometry(0.17, 0.26, 11, 12, 8);
    const p = tr.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const yy = p.getY(i) + 5.5;
      p.setX(i, p.getX(i) + 0.012 * yy * yy);
    }
    tr.translate(0, 5.5, 0);
    tr.computeVertexNormals();
    // One frond: a bent stem with narrow leaflets down both sides.
    const L = 4.6, at = (u) => new V3(u * L, 0.9 * u - 2.4 * u * u, 0), pos = [], uv = [], idx = [], NL = 34;
    for (const s of [-1, 1])
      for (let i = 0; i < NL; i++) {
        const u = 0.1 + 0.89 * (i / (NL - 1)), len = 0.95 * Math.pow(Math.sin(Math.PI * Math.min(0.97, u * 0.8 + 0.14)), 0.7) * (0.9 + 0.2 * hash(i, s + 5));
        const o = at(u), t = at(u + 0.01).sub(at(u - 0.01)).normalize(), k = pos.length / 3, w = 0.05;
        const mid = o.clone().addScaledVector(t, len * 0.28).add(new V3(0, 0.02, s * len * 0.5)), tip = o.clone().addScaledVector(t, len * 0.62).add(new V3(0, -len * (0.3 + 0.2 * hash(i, 8)), s * len * 0.86));
        for (const [p, ww] of [[o, w * 0.6], [mid, w]]) for (const e of [-1, 1]) pos.push(p.x + t.x * ww * e, p.y + t.y * ww * e, p.z);
        pos.push(tip.x, tip.y, tip.z);
        uv.push(0, 0, 0.2, 0, 0, 0.5, 0.2, 0.5, 0.1, 1);
        idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2, k + 2, k + 3, k + 4);
      }
    const leaf = new THREE.BufferGeometry();
    leaf.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    leaf.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    leaf.setIndex(idx);
    leaf.computeVertexNormals();
    const stem = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([0, 0.2, 0.4, 0.6, 0.8, 0.99].map(at)), 12, 0.03, 5);
    const fr = mergeGeos([leaf, stem]);
    PALMG = { tr, fr };
  }
  const g = new THREE.Group();
  g.add(mesh(PALMG.tr, M.coco));
  const top = new V3(0.012 * 121, 11, 0);
  for (let j = 0; j < 12; j++) {
    const f = mesh(PALMG.fr, M.frond);
    f.position.copy(top);
    f.rotation.set(0, (j / 12) * Math.PI * 2 + hash(j, 3) * 0.4, (hash(j, 5) - 0.5) * 0.4, "YXZ");
    g.add(f);
  }
  g.scale.setScalar(h / 11);
  g.position.set(x, y, z);
  g.rotation.y = rot;
  parent.add(g);
  return g;
}

/** A mango tree (~8 m): short trunk, three limbs, a dense round leafy crown of lumpy blobs. */
function mangoGeo() {
  return cached("mango", () => {
    const blobs = [[0, 5.0, 0, 2.2], [1.6, 4.4, 0.5, 1.7], [-1.5, 4.5, -0.4, 1.8], [0.4, 4.3, -1.6, 1.7], [-0.5, 4.2, 1.6, 1.7], [0.2, 6.2, 0.2, 1.6], [1.2, 5.7, -0.9, 1.4], [-1.1, 5.8, 0.9, 1.4]];
    const parts = blobs.map(([x, y, z, r], b) => {
      const s = new THREE.SphereGeometry(r, 22, 16);
      const p = s.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const vx = p.getX(i), vy = p.getY(i), vz = p.getZ(i);
        const n = 1 + 0.1 * Math.sin(vx * 3.1 + b) * Math.sin(vy * 2.7 + 1.3) + 0.07 * Math.sin(vz * 4.3 + vx * 1.7 + b * 2);
        p.setXYZ(i, x + vx * n, y + vy * n * 0.85, z + vz * n);
      }
      s.computeVertexNormals();
      return s;
    });
    const canopy = worldUV(mergeGeos(parts));
    const wood = [];
    const t = new THREE.CylinderGeometry(0.24, 0.34, 3.2, 10);
    t.translate(0, 1.6, 0);
    wood.push(t);
    for (const [ax, az] of [[0.8, 0.2], [-0.7, -0.3], [0.1, -0.8]]) {
      const d = new V3(ax, 1.4, az).normalize();
      wood.push(stalkGeo(d, 1.9, 0.2, 0.12).translate(0, 2.9, 0));
    }
    return { canopy, wood: mergeGeos(wood) };
  });
}
function mango(parent, x, y, z, s = 1, rot = 0) {
  const M = mats();
  const G = mangoGeo();
  const g = new THREE.Group();
  g.add(mesh(G.wood, M.bark), mesh(G.canopy, M.canopy));
  g.scale.setScalar(s);
  g.position.set(x, y, z);
  g.rotation.y = rot;
  parent.add(g);
  return g;
}

export function palmyraTree() {
  const g = new THREE.Group(), tree = palmyra(g, 0, 0.25, 0, 6.6, 1);
  return { group: g, tree, crown: tree.children[2] };
}
export function coconutTree() {
  const g = new THREE.Group(), tree = coconut(g, 0, 0, 0, 7.5, 0.6), top = new V3(0.012 * 121, 11, 0);
  const fronds = tree.children.slice(1);
  const nut = std(0x7f8a36, { roughness: 0.5 }), ball = new THREE.SphereGeometry(0.2, 14, 10).scale(1, 1.2, 1);
  for (let i = 0; i < 8; i++) {
    const a = i * 2.4, o = mesh(ball, nut);
    o.position.set(top.x + Math.cos(a) * (0.26 + 0.08 * (i % 2)), top.y - 0.28 - 0.22 * (i % 3), top.z + Math.sin(a) * (0.26 + 0.08 * (i % 2)));
    tree.add(o);
  }
  return { group: g, tree, fronds };
}
/** Loose leaves all over the crown: n thin folded leaves that hang outwards. */
function leafCover(blobGeo, n, seed) {
  const inner = [[0, 5.0, 0, 2.2], [1.6, 4.4, 0.5, 1.7], [-1.5, 4.5, -0.4, 1.8], [0.4, 4.3, -1.6, 1.7], [-0.5, 4.2, 1.6, 1.7], [0.2, 6.2, 0.2, 1.6], [1.2, 5.7, -0.9, 1.4], [-1.1, 5.8, 0.9, 1.4]];
  const all = blobGeo.attributes.position, out = []; // only the points that aren't inside another blob
  for (let i = 0; i < all.count; i++) if (!inner.some(([x, y, z, r]) => ((all.getX(i) - x) ** 2 + ((all.getY(i) - y) / 0.85) ** 2 + (all.getZ(i) - z) ** 2) < (r * 0.86) ** 2)) out.push(i);
  const p = blobGeo.attributes.position, nn = blobGeo.attributes.normal, pos = [], uv = [], idx = [], o = new V3(), d = new V3(), s = new V3();
  for (let i = 0; i < n; i++) {
    const v = out[Math.floor(hash(i, seed) * out.length)], k = pos.length / 3, len = 0.42 + 0.2 * hash(i, seed + 1);
    d.fromBufferAttribute(nn, v);
    o.fromBufferAttribute(p, v).add(new V3(hash(i, seed + 2) - 0.5, hash(i, seed + 3) - 0.5, hash(i, seed + 4) - 0.5).multiplyScalar(0.42)).addScaledVector(d, 0.02);
    d.add(new V3((hash(i, seed + 5) - 0.5) * 1.6, -0.45 * hash(i, seed + 6), (hash(i, seed + 7) - 0.5) * 1.6)).normalize();
    s.crossVectors(d, new V3(hash(i, seed + 8) - 0.5, 1, hash(i, seed + 9) - 0.5)).normalize().multiplyScalar(0.1);
    const m = o.clone().addScaledVector(d, len * 0.45), tip = o.clone().addScaledVector(d, len);
    pos.push(o.x, o.y, o.z, m.x + s.x, m.y + s.y + 0.02, m.z + s.z, m.x - s.x, m.y - s.y + 0.02, m.z - s.z, tip.x, tip.y - 0.05, tip.z);
    uv.push(0.5, 0, 1, 0.5, 0, 0.5, 0.5, 1);
    idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
export function mangoTree() {
  const M = mats(), G = mangoGeo(), g = new THREE.Group(), tree = new THREE.Group(), crown = new THREE.Group();
  crown.position.y = 2.9;
  const c = mesh(G.canopy, M.canopy);
  c.position.y = -2.9;
  crown.add(c);
  [...M.leaf, ...M.leaf].forEach((m, i) => { const l = mesh(leafCover(G.canopy, 900, 60 + i * 20), m); l.position.y = -2.9; crown.add(l); });
  // Mangoes on long stalks under the leaves.
  const ripe = [std(0xf0a52a, { roughness: 0.45 }), std(0xb9b83a, { roughness: 0.45 })];
  const fruit = new THREE.SphereGeometry(0.13, 14, 10).scale(0.85, 1.25, 0.75), stalk = new THREE.CylinderGeometry(0.012, 0.012, 0.5, 5);
  const ray = new THREE.Raycaster(), down = new V3(0, 1, 0);
  c.geometry.computeBoundingSphere();
  const probe = new THREE.Mesh(G.canopy, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }));
  const fruits = [];
  for (let i = 0; i < 40 && fruits.length < 18; i++) {
    const a = i * 2.39996, r = 1.0 + 1.9 * hash(i, 41);
    ray.set(new V3(Math.cos(a) * r, 0, Math.sin(a) * r), down);
    const hit = ray.intersectObject(probe)[0];
    if (!hit) continue;
    const f = new THREE.Group();
    f.position.copy(hit.point).add(new V3(0, 0.08 - 2.9, 0));
    const s = mesh(stalk, M.bark), m = mesh(fruit, ripe[i % 3 ? 0 : 1]);
    s.position.y = -0.25;
    m.position.y = -0.62;
    f.add(s, m);
    crown.add(f);
    fruits.push(f);
  }
  tree.add(mesh(G.wood, M.bark), crown);
  g.add(tree);
  return { group: g, tree, crown, fruits };
}
