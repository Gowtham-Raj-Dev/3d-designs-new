/** The great pyramid, and wet sand grains held together by water: from Short 31. */
import { THREE, V3, V2, hash } from "/core.js";
import { pbr } from "/kit/real.js";
import { std, mesh, group, Batch } from "./b-kit.js";

let MAT = null;
const mats = () => (MAT ??= {
  stone: pbr("sandstone_blocks_05", { tile: 2.6, color: 0xf2d9a8 }),
  dark: std(0x4a3520, { roughness: 1 }),
  sand: pbr("brown_mud_dry", { tile: 4, color: 0xffe9bc, normalScale: 0.5 }),
  grains: [0xf0d6a4, 0xd9b27c, 0xf8e8c8].map((c) => std(c, { roughness: 0.5 })),
  water: std(0x54b8ee, { roughness: 0.05, transparent: true, opacity: 0.72, depthWrite: false }),
  glass: std(0xd9dee4, { roughness: 0.3 }),
});

/** 24 courses; each is a square ring of blocks round a solid core. */
export function greatPyramid() {
  const M = mats(), g = group(), N = 24, B = 12, H = 7.65, h = H / N, layers = [];
  new Batch().box(M.sand, B + 2.4, 0.2, B + 2.4, 0, 0.1, 0, { bevel: 0.08 }).into(g);
  for (let i = 0; i < N; i++) {
    const l = group(g, 0, 0.2 + i * h, 0), b = new Batch(), s = B * (1 - i / N), n = Math.max(1, Math.round(s / 0.62)), w = s / n;
    if (s > 1.2) b.box(M.stone, s - 0.5, h, s - 0.5, 0, h / 2, 0);
    else b.box(M.stone, s, h * 0.98, s, 0, h / 2, 0, { bevel: 0.03 });
    if (s > 1.2) for (let j = 0; j < n; j++) for (let q = 0; q < 4; q++) {
      const o = -s / 2 + (j + 0.5) * w, jut = (hash(i * 31 + j, q) - 0.5) * 0.05, a = (q * Math.PI) / 2;
      if (j === n - 1) continue; // the corner belongs to the next side
      const e = new THREE.BoxGeometry(w * 0.965, h * (0.95 + hash(j, i) * 0.05), 0.5);
      e.translate(o, h * 0.48, s / 2 - 0.25 + jut).rotateY(a);
      b.geo(M.stone, e, { shift: [hash(i, j) * 3, hash(j, q) * 2] });
    }
    if (i === 2 || i === 3) b.box(M.dark, 0.34, h, 0.12, 0.3, h / 2, s / 2 + 0.02);
    b.into(l);
    layers.push(l);
  }
  return { group: g, layers, h };
}

/** Sand grains, hugely enlarged; water makes little bridges where they touch. */
export function sandGrains() {
  const M = mats(), g = group(), sets = [], G = [], R = 0.3, D = 0.57;
  const geos = [1, 2, 3].map((seed) => {
    const q = new THREE.SphereGeometry(1, 20, 14), p = q.attributes.position, a = hash(seed, 1) * 6, b = hash(seed, 2) * 6;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), f = 1 + 0.08 * Math.sin(3.1 * x + a) * Math.cos(2.7 * y + b) + 0.05 * Math.sin(5.3 * z + a); p.setXYZ(i, x * f, y * f * 0.96, z * f); }
    q.computeVertexNormals();
    return q;
  });
  new Batch().cyl(M.glass, 1.45, 1.4, 0.1, 0, 0.05, 0, { seg: 48 }).into(g);
  for (let ly = 0; ly < 4; ly++) {
    const n = 4 - ly, l = group(g), b = new Batch();
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const k = G.length, c = new V3((i - (n - 1) / 2) * D, 0.1 + R + ly * D * 0.71, (j - (n - 1) / 2) * D);
      G.push({ c, ly });
      const s = R * (0.96 + hash(k, 3) * 0.08);
      b.geo(M.grains[Math.floor(hash(k, 6) * 3)], geos[k % 3], { p: c.toArray(), r: [hash(k, 7) * 6, hash(k, 8) * 6, 0], s: [s, s, s] });
    }
    b.into(l);
    sets.push(l);
  }
  // Bridges, in four lots that fill one after another (from the top down).
  const prof = [], bridges = [0, 1, 2, 3].map(() => new Batch());
  for (let i = 0; i <= 8; i++) { const y = i / 8 - 0.5; prof.push(new V2(0.5 + 0.5 * (2 * y) ** 2, y)); }
  const br = new THREE.LatheGeometry(prof, 16);
  for (let i = 0; i < G.length; i++) for (let j = i + 1; j < G.length; j++) {
    const a = G[i], b = G[j], d = b.c.clone().sub(a.c), L = d.length();
    if (L > D * 1.05) continue;
    const e = br.clone().scale(0.17, 0.2, 0.17).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), d.normalize())), m = a.c.clone().add(b.c).multiplyScalar(0.5);
    bridges[Math.max(a.ly, b.ly)].geo(M.water, e.translate(m.x, m.y, m.z));
  }
  const wet = bridges.map((b) => b.into(group(g), false));
  const drop = group(g, 0, 3.0, 0);
  mesh(new THREE.LatheGeometry([[0, -0.17], [0.1, -0.14], [0.16, -0.05], [0.16, 0.04], [0.1, 0.17], [0.04, 0.29], [0, 0.38]].map((q) => new V2(...q)), 24), M.water, drop);
  return { group: g, sets, wet, drop };
}