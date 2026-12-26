/** A hollow plank boat and a modern catamaran: from Short 38. Metres, bow at +x. */
import { THREE, V3, clamp01 } from "/core.js";
import { pbr, rbox, worldUV } from "/kit/real.js";
function mesh(g, m, cast = true) {
  const o = new THREE.Mesh(g, m);
  o.castShadow = cast;
  o.receiveShadow = true;
  return o;
}
let MAT = null;
function mats() {
  if (MAT) return MAT;
  MAT = {
    hull: pbr("raw_wooden_floor_01", { tile: 1.5, color: 0x93694a, side: THREE.DoubleSide }),
    plank: pbr("raw_wooden_floor_01", { tile: 0.9, color: 0xc29a72 }),
    rail: pbr("bark_brown_02", { repeat: [12, 1], color: 0x8a6a50 }),
    white: new THREE.MeshPhysicalMaterial({ color: 0xf0f1ee, roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: 0.1 }),
    cloth: new THREE.MeshStandardMaterial({ color: 0xf6f6f2, roughness: 0.8, side: THREE.DoubleSide }),
  };
  return MAT;
}
const BL = 5.0, BB = 1.3;
const ee = (x) => Math.min(1, Math.abs((2 * x) / BL));
const hw = (x) => Math.max(0.012, (BB / 2) * Math.pow(Math.max(0, 1 - Math.pow(ee(x), 2.2)), 0.5));
const topY = (x) => 0.42 + 0.28 * ee(x) ** 3;
const botY = (x) => -0.3 + 0.28 * ee(x) ** 2;
/** Half-width of the hull (inside) at height y, at station x. */
function zAt(x, y) {
  const t = topY(x), b = botY(x);
  const r = clamp01((t - y) / (t - b));
  return hw(x) * Math.cos(Math.asin(Math.min(1, Math.pow(r, 1 / 0.6))));
}
const NS = 20, NX = 48;
let HG = null;
function hullGeos() {
  if (HG) return HG;
  const pos = [];
  for (let i = 0; i <= NX; i++) {
    const x = (i / NX - 0.5) * BL, w = hw(x), t = topY(x), b = botY(x);
    for (let j = 0; j <= NS; j++) {
      const a = (j / NS) * Math.PI;
      pos.push(x, t - (t - b) * Math.pow(Math.sin(a), 0.6), w * Math.cos(a));
    }
  }
  // Strips ordered from the keel outward, so a draw range planks the hull up from the bottom.
  const strips = [...Array(NS).keys()].sort((p, q) => Math.abs(p + 0.5 - NS / 2) - Math.abs(q + 0.5 - NS / 2));
  const idx = [];
  for (const j of strips)
    for (let i = 0; i < NX; i++) {
      const a = i * (NS + 1) + j, b = a + NS + 1;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
  const hull = new THREE.BufferGeometry();
  hull.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  hull.setIndex(idx);
  hull.computeVertexNormals();
  worldUV(hull);
  const rails = [-1, 1].map((sd) => {
    const cp = [];
    for (let i = 0; i <= 30; i++) {
      const x = (i / 30 - 0.5) * BL * 0.985;
      cp.push(new V3(x, topY(x), sd * hw(x)));
    }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(cp), 90, 0.032, 6, false);
  });
  const ribs = [-1.6, -0.8, 0, 0.8, 1.6].map((x) => {
    const w = hw(x), t = topY(x) - 0.02, b = botY(x);
    const cp = [];
    for (let j = 0; j <= NS; j++) {
      const a = (j / NS) * Math.PI;
      cp.push(new V3(x, t - (t - b) * Math.pow(Math.sin(a), 0.6) + 0.02, w * Math.cos(a) * 0.955));
    }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(cp), 40, 0.024, 6, false);
  });
  const kp = [];
  for (let i = 0; i <= 30; i++) {
    const x = (i / 30 - 0.5) * BL * 0.99;
    kp.push(new V3(x, botY(x) - 0.012, 0));
  }
  const keel = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(kp), 60, 0.04, 8, false);
  // Stem and stern posts close the thin slit where the two sides meet at the ends.
  const posts = [-1, 1].map((s) => {
    const x = (s * BL) / 2;
    return new THREE.CylinderGeometry(0.035, 0.04, topY(x) - botY(x) + 0.06, 8).translate(x * 0.998, (topY(x) + botY(x)) / 2 + 0.01, 0);
  });
  HG = { hull, rails, ribs, keel, posts };
  return HG;
}
/** The hollow boat (group origin at the waterline mark; bottom at y = -0.34). */
function hollowBoat(scene) {
  const M = mats(), G = hullGeos();
  const group = new THREE.Group();
  scene.add(group);
  const hull = mesh(G.hull, M.hull);
  group.add(hull);
  const frame = new THREE.Group();
  frame.add(mesh(G.keel, M.plank));
  for (const p of G.posts) frame.add(mesh(p, M.hull));
  for (const r of G.ribs) frame.add(mesh(r, M.plank));
  group.add(frame);
  const extras = new THREE.Group();
  for (const r of G.rails) extras.add(mesh(r, M.rail));
  for (const x of [-1.35, 0.25, 1.45]) {
    const y = topY(x) - 0.12;
    extras.add(rbox(0.2, 0.045, zAt(x, y) * 1.96, M.plank, x, y, 0, null, { bevel: 0.012, uvShift: [x, 0.3] }));
  }
  group.add(extras);
  return { group, hull, frame, extras };
}

export function woodenBoat() {
  const g = new THREE.Group(), b = hollowBoat(g);
  b.group.position.y = 0.34;
  return { group: g, boat: b.group };
}

/** A sail between three corners, filled by the wind: it bulges by `deep` metres. */
function sailGeo(P1, P2, P3, deep) {
  const N = 12, ps = [], ix = [], id = (i, j) => (i * (2 * N + 3 - i)) / 2 + j;
  for (let i = 0; i <= N; i++)
    for (let j = 0; j <= N - i; j++) {
      const a = i / N, b = j / N, c = 1 - a - b;
      const p = new V3().addScaledVector(P1, c).addScaledVector(P2, a).addScaledVector(P3, b);
      ps.push(p.x, p.y, p.z + 27 * deep * a * b * c);
    }
  for (let i = 0; i < N; i++)
    for (let j = 0; j < N - i; j++) {
      ix.push(id(i, j), id(i + 1, j), id(i, j + 1));
      if (j < N - i - 1) ix.push(id(i + 1, j), id(i + 1, j + 1), id(i, j + 1));
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(ps, 3));
  g.setIndex(ix);
  g.computeVertexNormals();
  return g;
}
/** A modern sailing catamaran, about 8 m: two hulls, a deck between them. */
export function catamaran() {
  const M = mats(), group = new THREE.Group(), g = new THREE.Group();
  group.add(g);
  for (const s of [-1, 1]) {
    const hl = mesh(new THREE.CapsuleGeometry(0.36, 7.2, 8, 20).rotateZ(Math.PI / 2), M.white);
    hl.scale.set(1, 0.75, 0.62);
    hl.position.set(0, 0.27, s * 1.7);
    g.add(hl);
  }
  g.add(rbox(4.2, 0.16, 3.6, M.white, -0.4, 0.65, 0, null, { bevel: 0.05 }));
  g.add(rbox(2.2, 0.55, 2.4, M.white, -0.9, 1.0, 0, null, { bevel: 0.12 }));
  const glass = new THREE.MeshStandardMaterial({ color: 0x1b2a38, roughness: 0.15 });
  g.add(rbox(2.24, 0.2, 2.0, glass, -0.9, 1.05, 0, null, { bevel: 0.05 }), rbox(1.8, 0.2, 2.44, glass, -0.9, 1.05, 0, null, { bevel: 0.05 }));
  const spar = (r, len, a, b) => {
    const o = mesh(new THREE.CylinderGeometry(r, r * 1.15, len, 10), M.white), d = new V3().subVectors(b, a);
    o.position.copy(a).add(b).multiplyScalar(0.5);
    o.quaternion.setFromUnitVectors(new V3(0, 1, 0), d.normalize());
    g.add(o);
  };
  spar(0.06, 10, new V3(0.2, 0.7, 0), new V3(0.2, 10.7, 0));
  spar(0.045, 4.0, new V3(0.2, 1.42, 0), new V3(-3.8, 1.45, 0));
  spar(0.05, 3.4, new V3(3.55, 0.45, -1.7), new V3(3.55, 0.45, 1.7));
  const main = new THREE.Group();
  main.position.x = 0.2;
  const m = mesh(sailGeo(new V3(-0.06, 1.5, 0), new V3(-0.06, 10.4, 0), new V3(-3.8, 1.52, 0), 0.32), M.cloth);
  const jib = mesh(sailGeo(new V3(3.5, 0.75, 0), new V3(0.3, 9.0, 0), new V3(0.35, 1.45, 0), 0.3), M.cloth);
  m.castShadow = jib.castShadow = false; // thin sheets shadow themselves black
  main.add(m);
  g.add(main, jib);
  return { group, boat: g, main, jib };
}
