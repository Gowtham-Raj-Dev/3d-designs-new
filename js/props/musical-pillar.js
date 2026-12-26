/** The singing stone pillar of Nellaiappar temple: from Short 33. 48 thin columns round one core. */
import { THREE, lerp, clamp01 } from "/core.js";
import { pbr, rbox, worldUV } from "/kit/real.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

function mesh(geo, mat, parent = null, x = 0, y = 0, z = 0, shadow = true) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = shadow;
  if (parent) parent.add(m);
  return m;
}
/** Merge geometries built in place (position, normal, uv). */
function merge(list) {
  return mergeGeometries(
    list.map((g0) => {
      const g = g0.index ? g0.toNonIndexed() : g0.clone();
      for (const n of Object.keys(g.attributes)) if (!["position", "normal", "uv"].includes(n)) g.deleteAttribute(n);
      return g;
    }),
    false,
  );
}
/** A block's geometry in place. */
function bx(w, h, d, x, y, z, bevel = 0.02, sh = null) {
  return rbox(w, h, d, null, 0, 0, 0, null, { bevel, uvShift: sh }).geometry.clone().translate(x, y, z);
}

function turn(profile, seg = 32, flat = false, rot = 0, y = 0) {
  let g = new THREE.LatheGeometry(profile.map(([r, yy]) => new THREE.Vector2(r, yy)), seg);
  if (rot) g.rotateY(rot);
  if (flat) {
    g = g.toNonIndexed();
    g.computeVertexNormals();
  }
  if (y) g.translate(0, y, 0);
  return worldUV(g);
}

const STONE = 0xd8cfc4;
let MAT = null;
const mats = () => (MAT ??= {
  stone: pbr("rock_01", { tile: 1.1, color: STONE, roughness: 0.85 }),
  core: pbr("rock_01", { tile: 0.9, color: 0xa09488, roughness: 0.9 }),
  col: pbr("rock_01", { tile: 0.62, color: 0xe6e0d8, roughness: 0.72 }),
});

const CH = 1.8; // column height
const CR = 0.0285; // shaft radius
/** A slender column: foot, collar rings, a round shaft, a small head. Metre UVs (round, along) + aS (0–1 height). */
function columnGeo(h = CH, r = CR, seg = 8, bands = [0.3, 0.75]) {
  const P = [[r * 1.5, 0], [r * 1.5, 0.05], [r * 1.2, 0.066], [r * 1.32, 0.08], [r * 1.02, 0.1], [r, 0.12]];
  for (const b of bands) P.push([r, b * h - 0.062], [r * 1.3, b * h - 0.045], [r * 1.38, b * h - 0.044], [r * 1.38, b * h + 0.044], [r * 1.3, b * h + 0.045], [r, b * h + 0.062]);
  P.push([r, h - 0.12], [r * 1.02, h - 0.1], [r * 1.32, h - 0.08], [r * 1.2, h - 0.066], [r * 1.5, h - 0.05], [r * 1.5, h]);
  // Subdivide the long shaft pieces so the bend is smooth.
  const pts = [];
  for (let i = 0; i < P.length; i++) {
    pts.push(P[i]);
    if (i + 1 < P.length) {
      const n = Math.floor((P[i + 1][1] - P[i][1]) / 0.06);
      for (let j = 1; j <= n; j++) pts.push([lerp(P[i][0], P[i + 1][0], j / (n + 1)), lerp(P[i][1], P[i + 1][1], j / (n + 1))]);
    }
  }
  let g = new THREE.LatheGeometry(pts.map(([a, b]) => new THREE.Vector2(a, b)), seg);
  g = g.toNonIndexed(); // flat facets: a carved eight-sided shaft
  g.computeVertexNormals();
  const p = g.attributes.position, uv = g.attributes.uv, aS = new Float32Array(p.count);
  for (let i = 0; i < p.count; i++) {
    aS[i] = clamp01(p.getY(i) / h);
    uv.setXY(i, uv.getX(i) * Math.PI * 2 * r, p.getY(i));
  }
  g.setAttribute("aS", new THREE.BufferAttribute(aS, 1));
  return g;
}

const R1 = 0.54, R2 = 0.39, NC = 24, Y0 = 0.56, Y1 = Y0 + CH;
export function musicalPillar() {
  const M = mats();
  const g = new THREE.Group();
  const parts = [
    bx(1.46, 0.16, 1.46, 0, 0.08, 0, 0.02),
    bx(1.36, 0.1, 1.36, 0, 0.2, 0, 0.045, [0.3, 0.1]),
    bx(1.4, 0.08, 1.4, 0, 0.285, 0, 0.02, [0.1, 0.4]),
    turn([[0, 0.3], [0.64, 0.32], [0.69, 0.36], [0.69, 0.4], [0.62, 0.44], [0.66, 0.5], [0.66, 0.535], [0.64, Y0], [0, Y0]], 64),
  ];
  // Lotus petals round the base and the head of the ring of columns.
  const petal = new THREE.SphereGeometry(1, 10, 8);
  for (let j = 0; j < 32; j++) {
    const a = ((j + 0.5) / 32) * Math.PI * 2;
    for (const [r, y, sy] of [[0.655, 0.415, 0.05], [0.63, Y1 + 0.075, 0.055]]) parts.push(worldUV(petal.clone().scale(0.055, sy, 0.03).rotateY(a).translate(Math.sin(a) * r, y, Math.cos(a) * r)));
  }
  parts.push(
    turn([[0, Y1], [0.62, Y1], [0.65, Y1 + 0.02], [0.61, Y1 + 0.05], [0.66, Y1 + 0.13], [0.66, Y1 + 0.16], [0.5, Y1 + 0.2], [0, Y1 + 0.2]], 64),
    bx(1.3, 0.11, 1.3, 0, Y1 + 0.24, 0, 0.025, [0.2, 0.5]),
    bx(1.12, 0.12, 1.12, 0, Y1 + 0.35, 0, 0.04, [0.5, 0.2]),
  );
  // Corbel brackets on the four sides, each with a hanging lotus bud.
  const s = new THREE.Shape();
  s.moveTo(0, 0.24);
  s.lineTo(1.05, 0.24);
  s.lineTo(1.05, 0.13);
  s.quadraticCurveTo(1.0, 0.02, 0.9, 0.05);
  s.quadraticCurveTo(0.84, -0.06, 0.74, -0.02);
  s.quadraticCurveTo(0.66, -0.1, 0.5, -0.08);
  s.lineTo(0, -0.08);
  const br = new THREE.ExtrudeGeometry(s, { depth: 0.32, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.012, bevelSegments: 2, curveSegments: 10 }).translate(0, 0, -0.16);
  const bud = new THREE.LatheGeometry([[0, -0.16], [0.03, -0.12], [0.075, -0.07], [0.085, -0.02], [0.06, 0.02], [0.08, 0.05], [0, 0.06]].map(([a, b]) => new THREE.Vector2(a, b)), 16);
  for (let q = 0; q < 4; q++) {
    const a = (q * Math.PI) / 2;
    parts.push(worldUV(br.clone().rotateY(a).translate(0, Y1 + 0.42, 0)));
    parts.push(worldUV(bud.clone().translate(0.93, 0, 0).rotateY(a).translate(0, Y1 + 0.42, 0)));
  }
  // Carved lotus medallions + sunk panels on the plinth's sides.
  for (let q = 0; q < 4; q++) {
    const a = (q * Math.PI) / 2;
    for (const x of [-0.45, 0, 0.45]) {
      parts.push(worldUV(new THREE.TorusGeometry(0.055, 0.012, 8, 24).translate(x, 0.08, 0.73).rotateY(a)));
      parts.push(worldUV(new THREE.SphereGeometry(0.028, 12, 8).scale(1, 1, 0.6).translate(x, 0.08, 0.73).rotateY(a)));
    }
  }
  mesh(merge(parts), M.stone, g);
  const fl = [];
  for (let j = 0; j < 16; j++) {
    const a = (j / 16) * Math.PI * 2;
    fl.push(worldUV(new THREE.CylinderGeometry(0.052, 0.052, CH, 10, 1, true).translate(Math.sin(a) * 0.225, Y0 + CH / 2, Math.cos(a) * 0.225)));
  }
  fl.push(turn([[0.23, Y0], [0.23, Y1]], 24));
  mesh(merge(fl), M.core, g);

  // The outer ring: every column is its own mesh with a "bent" shape, so it can swing like a string.
  const geo = columnGeo();
  geo.deleteAttribute("aS");
  const at = geo.attributes.position, d = new Float32Array(at.count * 3);
  for (let i = 0; i < at.count; i++) d[i * 3] = 0.03 * Math.sin(Math.PI * clamp01(at.getY(i) / CH));
  geo.morphAttributes.position = [new THREE.BufferAttribute(d, 3)];
  geo.morphTargetsRelative = true;
  const outer = [];
  for (let i = 0; i < NC; i++) {
    const a = (i / NC) * Math.PI * 2, m = mesh(geo, M.col, g, Math.sin(a) * R1, Y0, Math.cos(a) * R1);
    m.rotation.y = a;
    outer.push(m);
  }
  // The inner ring only stands there: one mesh.
  const plain = geo.clone();
  plain.morphAttributes = {};
  plain.morphTargetsRelative = false;
  mesh(merge(Array.from({ length: NC }, (_, i) => {
    const a = ((i + 0.5) / NC) * Math.PI * 2;
    return plain.clone().scale(0.86, 1, 0.86).rotateY(a).translate(Math.sin(a) * R2, Y0, Math.cos(a) * R2);
  })), M.col, g);
  return { group: g, outer };
}
