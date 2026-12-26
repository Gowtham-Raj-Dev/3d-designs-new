/**
 * Small shape and texture helpers of the video engine's core (lathe shells that open, instanced dots, canvas
 * textures), for props lifted from the first Shorts. Same names and arguments as in the videos.
 */
import { THREE, V2, V3, clamp01, hash } from "/core.js";

export { V2, V3 };

// ───────────── textures drawn in code ─────────────
export function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
/** A canvas texture drawn by draw(g, size, rnd). In the GLB it is a JPG, or a PNG with png: true. */
export function tex(size, draw, { repeat = [1, 1], color = true, seed = 1, png = false } = {}) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  draw(c.getContext("2d"), size, rng(seed));
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(...repeat);
  t.anisotropy = 8;
  if (color) t.colorSpace = THREE.SRGBColorSpace;
  if (!png) t.userData.mimeType = "image/jpeg";
  return t;
}
export const canvasTex = (size, draw, repeat) => tex(size, draw, { repeat: repeat ?? [1, 1] });
/** Soft blotches (blurred), then fine speckles: organic colour variation. */
export function blotch(g, s, r, base, soft, fine) {
  g.fillStyle = base;
  g.fillRect(0, 0, s, s);
  g.filter = `blur(${Math.round(s / 40)}px)`;
  for (const [n, rad, cols, a] of soft)
    for (let i = 0; i < n; i++) {
      g.globalAlpha = a * (0.4 + 0.6 * r());
      g.fillStyle = cols[Math.floor(r() * cols.length)];
      const x = r() * s, y = r() * s, rr = rad * (0.4 + r());
      for (const dx of [-s, 0, s]) for (const dy of [-s, 0, s]) {
        g.beginPath();
        g.arc(x + dx, y + dy, rr, 0, 7);
        g.fill();
      }
    }
  g.filter = "none";
  for (const [n, rad, cols, a] of fine)
    for (let i = 0; i < n; i++) {
      g.globalAlpha = a * (0.3 + 0.7 * r());
      g.fillStyle = cols[Math.floor(r() * cols.length)];
      g.beginPath();
      g.arc(r() * s, r() * s, rad * (0.3 + r()), 0, 7);
      g.fill();
    }
  g.globalAlpha = 1;
}

// ───────────── meshes ─────────────
export const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0, ...o });
export function mesh(g, m, shadow = true) {
  const o = new THREE.Mesh(g, m);
  o.castShadow = o.receiveShadow = shadow;
  return o;
}
export function box(w, h, d, mat, x = 0, y = 0, z = 0, parent = null) {
  const m = mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  parent?.add(m);
  return m;
}
export const cyl = (r0, r1, h, mat, seg = 32) => mesh(new THREE.CylinderGeometry(r0, r1, h, seg), mat);
export function group(parent, ...kids) {
  const g = new THREE.Group();
  if (kids.length) g.add(...kids);
  parent?.add(g);
  return g;
}
/** A rod of radius r between two points. */
export function rodBetween(a, b, r, mat, seg = 10) {
  const d = b.clone().sub(a), m = cyl(r, r, d.length(), mat, seg);
  m.position.copy(a).add(b).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(new V3(0, 1, 0), d.normalize());
  return m;
}

/** Instanced little spheres. */
export function dots(parent, n, mat, r = 0.006, seg = 8) {
  const m = new THREE.InstancedMesh(new THREE.SphereGeometry(r, seg, Math.max(4, seg - 2)), mat, n);
  m.castShadow = true;
  m.frustumCulled = false;
  parent.add(m);
  return m;
}
const _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = new V3(), _p = new V3();
export function setDot(m, i, x, y, z, s = 1, sy = s, sz = s, rot = null) {
  _p.set(x, y, z);
  _s.set(s, sy, sz);
  if (rot) _q.setFromEuler(rot);
  else _q.identity();
  m.setMatrixAt(i, _m4.compose(_p, _q, _s));
}
/** Instances with their own colours → one instanced mesh per colour (a GLB can't hold instance colours). */
export function splitColours(im) {
  const g = new THREE.Group(), lists = new Map(), c = new THREE.Color(), m4 = new THREE.Matrix4();
  for (let i = 0; i < im.count; i++) {
    im.getColorAt(i, c);
    const key = c.getHexString();
    if (!lists.has(key)) lists.set(key, { c: c.clone(), at: [] });
    lists.get(key).at.push(i);
  }
  for (const { c: col, at } of lists.values()) {
    const mat = im.material.clone();
    mat.color.multiply(col);
    const o = new THREE.InstancedMesh(im.geometry, mat, at.length);
    at.forEach((i, j) => { im.getMatrixAt(i, m4); o.setMatrixAt(j, m4); });
    o.castShadow = o.receiveShadow = true;
    o.frustumCulled = false;
    g.add(o);
  }
  im.dispose();
  return g;
}

// ───────────── turned shapes ─────────────
export const BACK = [Math.PI / 2, Math.PI];
export const FRONT = [-Math.PI / 2, Math.PI];
export function splinePts(ctl, n) {
  return new THREE.SplineCurve(ctl.map(([x, y]) => new V2(x, y))).getSpacedPoints(n);
}
/** Radius of a profile (bottom → top) at height y. */
export function radiusAt(pts, y) {
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i];
    if ((y >= a.y && y <= b.y) || (y <= a.y && y >= b.y)) return a.x + (b.x - a.x) * ((y - a.y) / (b.y - a.y || 1e-6));
  }
  return pts[pts.length - 1].x;
}
/** A wall `thick` thick inside the outer profile: the outer and inner curves and the closed section. */
export function shell(ctl, thick, n = 48) {
  const outer = splinePts(ctl, n);
  outer[0].x = 0.0005;
  const inner = outer.map((p, i) => {
    const a = outer[Math.max(0, i - 1)], b = outer[Math.min(outer.length - 1, i + 1)];
    const tx = b.x - a.x, ty = b.y - a.y, len = Math.hypot(tx, ty) || 1;
    return new V2(Math.max(0.0005, p.x - (ty / len) * thick), p.y + (tx / len) * thick);
  });
  inner[0].x = 0.0005;
  return { outer, inner, section: [...outer, ...inner.slice().reverse()] };
}
/** The part of a vessel's inside between heights a and b, as a closed lathe profile. */
export function band(inner, a, b) {
  const bottom = inner[0].y;
  a = Math.max(a, bottom);
  if (b <= a + 0.0005) return null;
  const pts = [new V2(0.0005, a)];
  if (a > bottom + 0.0005) pts.push(new V2(radiusAt(inner, a), a));
  for (const p of inner) if (p.y > a && p.y < b) pts.push(p.clone());
  if (a <= bottom + 0.0005) pts[0] = inner[0].clone();
  pts.push(new V2(radiusAt(inner, b), b), new V2(0.0005, b));
  return pts;
}
/** Cut faces (z = 0) of a closed section, facing dir (1 = +z, −1 = −z): right (x > 0) and mirrored left. */
export function caps(section, mat, dir = 1) {
  const g = new THREE.ShapeGeometry(new THREE.Shape(section.map((p) => new V2(p.x, p.y))), 1);
  const right = mesh(g, mat, false), left = mesh(g, mat, false), grp = new THREE.Group();
  right.receiveShadow = left.receiveShadow = true;
  left.scale.x = -1;
  grp.add(right, left);
  if (dir < 0) grp.rotation.y = Math.PI;
  return grp;
}
export const lathe = (points, mat, [start, len] = [0, Math.PI * 2], seg = 64) => mesh(new THREE.LatheGeometry(points, seg, start, len), mat);

/**
 * A vessel in two halves: `front` is a group that can slide away, showing the cut faces. water = { level, mat }.
 */
export function vessel(ctl, thick, { mat, cutMat, water = null, seg = 48 }) {
  const sh = shell(ctl, thick), g = new THREE.Group(), front = new THREE.Group();
  const back = lathe(sh.section, mat, BACK, seg);
  front.add(lathe(sh.section, mat, FRONT, seg), caps(sh.section, cutMat, -1));
  g.add(back, caps(sh.section, cutMat), front);
  if (water) {
    const prof = band(sh.inner, 0, water.level);
    const cap = caps(prof, water.mat);
    cap.position.z = 0.0008;
    g.add(lathe(prof, water.mat, BACK, seg), cap);
    front.add(lathe(prof, water.mat, FRONT, seg));
  }
  return { group: g, shell: sh, back, front };
}

/** 0 → 1 → 0 bump between a and b (smooth). */
export const bump = (p, a = 0, b = 1) => Math.sin(clamp01((p - a) / (b - a)) * Math.PI) ** 2;
export { hash };
