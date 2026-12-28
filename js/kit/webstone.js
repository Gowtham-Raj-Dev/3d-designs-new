/**
 * The video kits r32, r34 and r36 colour stone and clay with shaders. A GLB can't hold a shader, so on the site the same
 * names give plain photo materials, baked pictures and point colours instead. fit(model) then prepares the finished model.
 */
import { THREE, clamp01, hash, lerp } from "/core.js";
import { pbr, worldUV } from "/kit/real.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

const n3 = (x, y, z) => {
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), s = (v) => v * v * (3 - 2 * v), f = s(x - X), g = s(y - Y), h = s(z - Z);
  const c = (a, b, d) => hash(X + a + (Y + b) * 57, Z + d);
  return lerp(lerp(lerp(c(0, 0, 0), c(1, 0, 0), f), lerp(c(0, 1, 0), c(1, 1, 0), f), g), lerp(lerp(c(0, 0, 1), c(1, 0, 1), f), lerp(c(0, 1, 1), c(1, 1, 1), f), g), h) - 0.5;
};

/** Photo stone laid by position in the model (fit() makes the UVs). */
export function surf(id, { tile = 1.6, color = 0xffffff, normalScale = 1 } = {}) {
  if (id === "clay_plaster") { const p = new THREE.MeshStandardMaterial({ color, roughness: 0.92 }); p.userData.mott = 0.12; return p; } // painted wall
  const m = pbr(id, { tile, color, normalScale });
  m.userData.wuv = true;
  return m;
}
/** Weathered temple stone; carve = a baked relief, world = [w, h] metres of it laid over every upright face. */
export function khon({ id = "old_sandstone_02", tile = 1.1, carve = null, k = 1, world = null, tint = 0xf0e2f4 } = {}) {
  if (!carve) return surf(id, { tile, color: tint });
  const use = (t) => { if (!world) return t; const c = t.clone(); c.repeat.set(1 / world[0], 1 / world[1]); return c; };
  const m = new THREE.MeshStandardMaterial({ map: use(carve.tex.map), normalMap: use(carve.tex.nor), roughness: 0.95, normalScale: new THREE.Vector2(k, k) });
  if (world) m.userData.wuv = true;
  return m;
}
/** Relief data (normal in r and g, hollows in b, edges in a) → a colour picture and a normal picture. fb = the kit's noise. */
export function bakeStone(D, w, h, W, H, wrap, fb) {
  const pic = (fn, srgb) => {
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    const g = c.getContext("2d"), im = g.createImageData(w, h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const q = ((h - 1 - j) * w + i) * 4; fn((j * w + i) * 4, i, j, im.data, q); im.data[q + 3] = 255; }
    g.putImageData(im, 0, 0);
    const t = new THREE.CanvasTexture(c); t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = 8; t.userData.mimeType = "image/jpeg";
    t.wrapS = t.wrapT = wrap ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
    return t;
  };
  const px = W / w, py = H / h, per = (f) => (wrap ? Math.round(f * W) : 256), nx = (x, f) => (wrap ? (x / W) * Math.round(f * W) : x * f);
  const nor = pic((n, i, j, o, q) => { o[q] = D[n]; o[q + 1] = D[n + 1]; const a = D[n] / 127.5 - 1, b = D[n + 1] / 127.5 - 1; o[q + 2] = (Math.sqrt(Math.max(0.04, 1 - a * a - b * b)) * 0.5 + 0.5) * 255; }, false);
  const map = pic((n, i, j, o, q) => {
    const x = i * px, y = j * py, big = fb(nx(x, 1.2) + 2, y * 1.2 + 9, per(1.2)), mid = fb(nx(x, 6) + 30, y * 6 + 4, per(6)), fine = fb(nx(x, 40) + 8, y * 40 + 2, per(40)) - 0.5;
    const occ = 0.3 + 0.7 * clamp01(D[n + 2] / 215), edge = clamp01((D[n + 3] / 255 - 0.54) / 0.36), dark = 1 - 0.42 * clamp01((big - 0.52) * 5), v = (0.86 + 0.3 * mid + 0.3 * fine) * occ * dark * (1 + 0.2 * edge);
    const c = [lerp(200, 178, big), lerp(153, 146, big), lerp(103, 112, big)];
    for (let a = 0; a < 3; a++) o[q + a] = Math.min(255, c[a] * v * 1.06);
  }, true);
  return { map, nor };
}

/** Clay, brick, mud: fit() writes the mottled colour into the points. */
export function earth(mat, { mott = 0.5 } = {}) {
  mat.wet = { value: -99 };
  mat.userData.mott = mott;
  return mat;
}
/** Still water. */
export function flowM({ a = 0x5d5138, opacity = 0.9, rough = 0.07 } = {}) {
  const m = new THREE.MeshPhysicalMaterial({ color: a, roughness: rough, transparent: true, opacity, clearcoat: 0.6, side: THREE.DoubleSide });
  m.u = { uT: { value: 0 }, uHead: { value: 0 } };
  return m;
}

/** Point colours: the colour the mesh has already × the material's × the copy's × a mottle. */
function paint(geo, mat, seed = 0, tint = null) {
  const p = geo.attributes.position, old = mat.vertexColors ? geo.attributes.color : null, c = mat.color, k = mat.userData.mott ?? 0, out = new Float32Array(p.count * 3), t = tint ?? { r: 1, g: 1, b: 1 };
  const size = (geo.computeBoundingSphere(), Math.max(0.05, geo.boundingSphere.radius)), f = 1.6 / size;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) * f + seed * 3.7, y = p.getY(i) * f + seed, z = p.getZ(i) * f, v = k ? Math.max(0.35, 1 + k * (n3(x * 1.7 + 40, y * 1.7 + 9, z * 1.7 + 5) * 0.8 + n3(x * 6 + 70, y * 6 + 30, z * 6 + 11) * 0.6)) : 1;
    out[i * 3] = (old ? old.getX(i) : 1) * c.r * t.r * v; out[i * 3 + 1] = (old ? old.getY(i) : 1) * c.g * t.g * v; out[i * 3 + 2] = (old ? old.getZ(i) : 1) * c.b * t.b * v;
  }
  geo.setAttribute("color", new THREE.BufferAttribute(out, 3));
  return geo;
}
const PAINTED = new Map();
function painted(mat) {
  if (!PAINTED.has(mat)) { const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: mat.roughness, side: mat.side }); PAINTED.set(mat, m); }
  return PAINTED.get(mat);
}
const only = (geo, names) => { const g = geo.index ? geo.toNonIndexed() : geo.clone(); for (const n of Object.keys(g.attributes)) if (!names.includes(n)) g.deleteAttribute(n); g.morphAttributes = {}; g.clearGroups(); return g; };

/** Call once on a finished model: hidden parts out, UVs by position, point colours, sound normals. */
export function fit(m) {
  if (!m.group) m = { group: m };
  const root = m.group, drop = [], work = [];
  root.updateMatrixWorld(true);
  const inv = root.matrixWorld.clone().invert(), M = new THREE.Matrix4(), rel = new THREE.Matrix4(), col = new THREE.Color();
  const hidden = (o) => { for (let q = o; q && q !== root.parent; q = q.parent) if (!q.visible) return true; return false; };
  root.traverse((o) => { if (o.isSprite || o.isLight || ((o.isMesh || o.isGroup) && hidden(o))) drop.push(o); else if (o.isMesh) work.push(o); });
  for (const o of drop) o.parent?.remove(o);
  for (const o of work) {
    const mat = o.material, clay = mat.userData.mott !== undefined && !mat.map && !mat.userData.photo, coloured = clay || mat.vertexColors;
    if (o.isInstancedMesh && (mat.userData.wuv || coloured)) { // copies become one mesh: each gets its own place in the photo, or its own colour
      const list = []; rel.multiplyMatrices(inv, o.matrixWorld);
      for (let i = 0; i < o.count; i++) {
        o.getMatrixAt(i, M); if (Math.abs(M.determinant()) < 1e-10) continue;
        const g = only(o.geometry, ["position", "normal", "color"]);
        if (coloured) { if (o.instanceColor) o.getColorAt(i, col); else col.set(0xffffff); paint(g, mat, i % 97, col); } else g.deleteAttribute("color");
        list.push(g.applyMatrix4(M));
      }
      const g = mergeGeometries(list), n = new THREE.Mesh(g, coloured ? painted(mat) : mat);
      if (!coloured) place(g, rel);
      n.position.copy(o.position); n.quaternion.copy(o.quaternion); n.scale.copy(o.scale); n.castShadow = n.receiveShadow = true;
      o.parent.add(n); o.parent.remove(o); sound(g);
      continue;
    }
    sound(o.geometry);
    if (coloured) { o.geometry = paint(o.geometry.clone(), mat, work.indexOf(o) % 31); o.material = painted(mat); }
    else if (mat.userData.wuv) { o.geometry = o.geometry.clone(); place(o.geometry, rel.multiplyMatrices(inv, o.matrixWorld)); }
  }
  return m;
}
/** UVs in metres of the model, whatever its own place and size. */
function place(g, matrix) {
  const q = new THREE.BufferGeometry(); q.setAttribute("position", g.attributes.position.clone()); q.setAttribute("normal", g.attributes.normal.clone()); q.applyMatrix4(matrix);
  g.setAttribute("uv", worldUV(q).attributes.uv);
}
/** A pole can have no normal: point it up. */
function sound(g) {
  const n = g.attributes.normal;
  for (let i = 0; i < n.count; i++) if (!(Math.hypot(n.getX(i), n.getY(i), n.getZ(i)) > 1e-6)) n.setXYZ(i, 0, 1, 0);
  g.normalizeNormals();
}
