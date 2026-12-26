/** Small building helpers shared by the props of Shorts 27–37. */
import { THREE, V3, V2, hash } from "/core.js";
import { worldUV } from "/kit/real.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries, mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";

export const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.75, metalness: 0, ...o });
export function mesh(g, m, parent = null, x = 0, y = 0, z = 0, shadow = true) {
  const o = new THREE.Mesh(g, m);
  o.position.set(x, y, z);
  o.castShadow = o.receiveShadow = shadow;
  if (parent) parent.add(o);
  return o;
}
export const group = (parent = null, x = 0, y = 0, z = 0) => {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  if (parent) parent.add(g);
  return g;
};
/** Turned shape from [radius, height] pairs. Angle 0 is +z. */
export const lat = (pts, seg = 40, a = 0, len = Math.PI * 2) => new THREE.LatheGeometry(pts.map(([r, y]) => new V2(r, y)), seg, a, len);
export const FRONT = [-Math.PI / 2, Math.PI], BACK = [Math.PI / 2, Math.PI];
/** Round UVs in metres. */
export function cylUV(geo, R) {
  const p = geo.attributes.position, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    uv[i * 2] = Math.atan2(p.getX(i), -p.getZ(i)) * R;
    uv[i * 2 + 1] = p.getY(i) + Math.hypot(p.getX(i), p.getZ(i)) * 0.6;
  }
  geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  return geo;
}
/** Hand-made unevenness: moves the vertices by smooth waves (amp m, freq 1/m). */
export function org(geo, amp, freq, seed = 0, R = 0) {
  for (const a of ["uv", "normal"]) if (geo.attributes[a]) geo.deleteAttribute(a);
  const g = mergeVertices(geo, 1e-5), p = g.attributes.position;
  const n = (x, y, z, s) => Math.sin(x * freq + s) * Math.cos(y * freq * 1.27 + s * 2.1) + 0.6 * Math.sin(z * freq * 1.9 + s * 1.3 + x * freq * 0.8) + 0.35 * Math.sin((x - y + z) * freq * 3.7 + s * 3.3);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    p.setXYZ(i, x + amp * n(x, y, z, seed + 1), y + amp * 0.7 * n(y, z, x, seed + 4), z + amp * n(z, x, y, seed + 7));
  }
  g.computeVertexNormals();
  return R ? cylUV(g, R) : worldUV(g);
}
/** A cylinder geometry standing between two points. */
export function rodGeo(a, b, r, r2 = r, seg = 10) {
  const A = new V3(...a), d = new V3(...b).sub(A), L = d.length();
  return new THREE.CylinderGeometry(r2, r, L, seg).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), d.normalize())).translate(A.x + (d.x * L) / 2, A.y + (d.y * L) / 2, A.z + (d.z * L) / 2);
}
/** The cut faces (z = 0) of a turned section, both sides. */
export function capGeo(section, z = 0) {
  const g = new THREE.ShapeGeometry(new THREE.Shape(section.map(([r, y]) => new V2(r, y))), 1).toNonIndexed(), l = g.clone(), p = l.attributes.position;
  // The left side: mirrored in x, with the corners in the other order so that it also looks at +z.
  for (let i = 0; i < p.count; i += 3) {
    const c = [0, 2, 1].map((j) => [-p.getX(i + j), p.getY(i + j)]);
    c.forEach(([x, y], j) => p.setXY(i + j, x, y));
  }
  return mergeGeometries([g, l]).translate(0, 0, z);
}
/** A drawn picture as a texture, stored as JPEG in the GLB. */
export function paint(w, h, draw, repeat = [1, 1]) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(...repeat);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  t.userData.mimeType = "image/jpeg";
  return t;
}
/** Collects many small shapes and makes one mesh per material. Photo materials get UVs in metres. */
export class Batch {
  constructor() { this.map = new Map(); }
  geo(mat, g0, { p = [0, 0, 0], r = null, s = null, keepUV = false, shift = null } = {}) {
    const g = g0.index ? g0.toNonIndexed() : g0.clone();
    for (const n of Object.keys(g.attributes)) if (!["position", "normal", "uv"].includes(n)) g.deleteAttribute(n);
    g.clearGroups();
    g.morphAttributes = {};
    if (!g.attributes.normal) g.computeVertexNormals();
    const own = keepUV && g.attributes.uv;
    if (!own && r) worldUV(g); // turned shapes keep the grain along themselves
    g.applyMatrix4(new THREE.Matrix4().compose(new V3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...(r ?? [0, 0, 0]))), new V3(...(s ?? [1, 1, 1]))));
    if (!own && !r) worldUV(g);
    if (shift) { const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) + shift[0], uv.getY(i) + shift[1]); }
    if (!this.map.has(mat)) this.map.set(mat, []);
    this.map.get(mat).push(g);
    return this;
  }
  box(mat, w, h, d, x, y, z, { bevel = 0, seg = 1, ...o } = {}) {
    return this.geo(mat, bevel ? new RoundedBoxGeometry(w, h, d, seg, Math.min(bevel, w / 2.01, h / 2.01, d / 2.01)) : new THREE.BoxGeometry(w, h, d), { p: [x, y, z], ...o });
  }
  /** r1 = top radius, r0 = bottom radius; y = middle. */
  cyl(mat, r0, r1, h, x, y, z, { seg = 20, open = false, ...o } = {}) { return this.geo(mat, new THREE.CylinderGeometry(r1, r0, h, seg, 1, open), { p: [x, y, z], ...o }); }
  ball(mat, r, x, y, z, { seg = 16, ...o } = {}) { return this.geo(mat, new THREE.SphereGeometry(r, seg, Math.max(4, Math.round(seg * 0.65))), { p: [x, y, z], ...o }); }
  rod(mat, a, b, r, r2 = r, seg = 10) { return this.geo(mat, rodGeo(a, b, r, r2, seg)); }
  into(parent, shadow = true) {
    for (const [m, list] of this.map) mesh(mergeGeometries(list), m, parent, 0, 0, 0, shadow);
    return parent;
  }
}
/** A lumpy rough stone, about 1 m in radius, with flat faces. */
export function rockGeo(seed = 1, detail = 2) {
  const g = new THREE.IcosahedronGeometry(1, detail), p = g.attributes.position, v = new V3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const f = 1 + 0.13 * Math.sin(v.x * 3.1 + seed * 2.3) * Math.cos(v.y * 2.7 + seed) + 0.1 * Math.sin(v.z * 4.3 + seed * 5.1) + 0.05 * Math.sin((v.x + v.y) * 8 + seed);
    p.setXYZ(i, v.x * f, v.y * f * 0.78, v.z * f);
  }
  g.computeVertexNormals();
  return g;
}
/** One flame: a soft pointed drop with a brighter one inside. A GLB can hold it. Its foot is the origin. */
const FIRE = [new THREE.MeshBasicMaterial({ color: 0xff7a1a, transparent: true, opacity: 0.8, depthWrite: false }), new THREE.MeshBasicMaterial({ color: 0xffd65a })];
export function flame(parent, x, y, z, w = 0.1, h = 0.35) {
  const g = group(parent, x, y, z), pts = [[0, 0], [0.55, 0.06], [0.95, 0.2], [1, 0.32], [0.72, 0.55], [0.36, 0.78], [0.12, 0.93], [0, 1]];
  const a = lat(pts, 14), at = a.attributes.position;
  for (let i = 0; i < at.count; i++) { const q = at.getY(i); at.setX(i, at.getX(i) + Math.sin(q * 5) * 0.18 * q); }
  mesh(a.clone().scale(w, h, w), FIRE[0], g, 0, 0, 0, false).renderOrder = 2;
  mesh(a.scale(w * 0.52, h * 0.6, w * 0.52), FIRE[1], g, 0, 0, 0, false);
  return g;
}
export const flicker = (list, P, a = 0.14) => list.forEach((f, i) => { f.scale.set(1 - a * 0.5 * Math.sin(P * (2 + (i % 2)) + i * 2), 1 + a * Math.sin(P * (3 + (i % 3)) + i * 1.7), 1 - a * 0.5 * Math.sin(P * (2 + (i % 2)) + i)); f.rotation.y = i * 1.3 + Math.sin(P + i) * 0.4; });
/** Red-hot bits and black coals, n of them at put(i) → [x, y, z]. */
const HOT = std(0x2a0c04, { emissive: 0xff4a10, emissiveIntensity: 1.6 }), COAL = std(0x191513, { roughness: 1 });
export function coals(b, n, put, size = 0.04) {
  const g = new THREE.IcosahedronGeometry(1, 0);
  for (let i = 0; i < n; i++) { const s = size * (0.6 + hash(i, 31) * 0.8); b.geo(i % 3 ? HOT : COAL, g, { p: put(i), r: [hash(i, 32) * 6, hash(i, 33) * 6, 0], s: [s, s * 0.8, s] }); }
}
/** Light streaks on moving water: each runs from a to b once per loop (or `turns` times) and fades at both ends. */
export function streaks(parent, n, mat, len = 0.3) {
  return Array.from({ length: n }, () => mesh(new THREE.BoxGeometry(len, 0.008, 0.022), mat, parent, 0, 0, 0, false));
}
export const wrap = (x) => x - Math.floor(x);