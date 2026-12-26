/** The yakhchal, the old desert ice house, and what stood round it: from Short 29. */
import { THREE, hash } from "/core.js";
import { pbr } from "/kit/real.js";
import { std, mesh, group, lat, FRONT, BACK, capGeo, Batch, cylUV } from "./b-kit.js";

let MAT = null;
const mats = () => (MAT ??= {
  adobe: pbr("clay_plaster", { tile: 3, color: 0xe0a063 }),
  ledge: pbr("clay_plaster", { tile: 3, color: 0xf0bc82 }),
  cut: std(0xb0743f, { roughness: 1 }),
  earth: std(0xc79a62, { roughness: 1 }),
  earth2: std(0xa87848, { roughness: 1 }),
  sand: std(0xeccb92, { roughness: 1 }),
  ice: std(0xcdeeff, { roughness: 0.12, emissive: 0x3a86b0, emissiveIntensity: 0.16 }),
  straw: pbr("reed_roof_04", { tile: 0.8, color: 0xffdf7c }),
  dark: std(0x4a2f1c, { roughness: 0.9 }),
  door: pbr("raw_wooden_floor_01", { tile: 0.9, color: 0xa07850 }),
  water: std(0x3f9ddb, { roughness: 0.08 }),
  puddle: std(0x6fc0ee, { roughness: 0.05, transparent: true, opacity: 0.7, depthWrite: false }),
  mud: pbr("brown_mud_dry", { tile: 1.6, color: 0xd8b088 }),
  trunk: pbr("bark_brown_02", { tile: 0.6, color: 0xc49a70 }),
  leaf: std(0x4f8f3c, { roughness: 0.75, side: THREE.DoubleSide }),
  date: std(0xa8501c, { roughness: 0.5 }),
});

const R0 = 5, DH = 12, WB = 2, PR = 3, PD = 6, GY = PD + 0.5, GR = 7.2;
const outerR = (y) => Math.max(0.35, R0 * Math.pow(1 - y / DH, 0.8));
/** The front half turns round to the back, so the pit full of ice can be seen. */
export function yakhchal() {
  const M = mats(), g = group(), sec = [], N = 30, hi = DH - 2.4;
  for (let i = 0; i <= N; i++) sec.push([outerR((DH * i) / N), GY + (DH * i) / N]);
  sec.push([0.0005, GY + DH + 0.35]);
  for (let i = N; i >= 0; i--) sec.push([i === N ? 0.0005 : (R0 - WB) * Math.pow(1 - i / N, 0.7), GY + (hi * i) / N]);
  const soil = [[0, 0], [GR, 0], [GR, GY], [PR, GY], [PR, 0.5], [0, 0.5]], halves = [], layers = [];
  [BACK, FRONT].forEach(([a, len], hf) => {
    const h = group(g), b = new Batch(), s = hf ? 1 : -1;
    b.geo(M.adobe, cylUV(lat(sec, 48, a, len), 4), { keepUV: true });
    for (let j = 1; j <= 8; j++) { const y = (j * DH) / 9.6, r = outerR(y); b.geo(M.ledge, cylUV(new THREE.CylinderGeometry(r + 0.1, r + 0.18, 0.26, 48, 1, false, a, len), 4), { p: [0, GY + y, 0], keepUV: true }); }
    b.geo(M.earth, lat([[GR, 0], [GR, GY - 0.7]], 48, a, len));
    b.geo(M.sand, lat([[GR, GY - 0.7], [GR, GY], [PR, GY]].map(([r, y]) => [r, y]), 48, a, len));
    b.geo(M.earth2, lat([[PR, GY], [PR, 0.5], [0, 0.5]], 40, a, len));
    // Cut faces: the wall, and the soil in bands.
    const cap = (m, pts) => b.geo(m, hf ? capGeo(pts, 0).rotateY(Math.PI) : capGeo(pts, 0));
    cap(M.cut, sec);
    cap(M.sand, [[PR, GY - 0.7], [GR, GY - 0.7], [GR, GY], [PR, GY]]);
    cap(M.earth, [[PR, 2.6], [GR, 2.6], [GR, GY - 0.7], [PR, GY - 0.7]]);
    cap(M.earth2, [[0, 0], [GR, 0], [GR, 2.6], [PR, 2.6], [PR, 0.5], [0, 0.5]]);
    if (hf) {
      b.box(M.dark, 1.3, 2.1, 1.2, 0, GY + 1.05, outerR(1) - 0.3).geo(M.dark, new THREE.CylinderGeometry(0.65, 0.65, 1.2, 20, 1, false, -Math.PI / 2, Math.PI).rotateX(-Math.PI / 2).rotateZ(Math.PI), { p: [0, GY + 2.1, outerR(1) - 0.3] });
      for (const x of [-0.82, 0.82]) b.box(M.ledge, 0.3, 2.2, 1.3, x, GY + 1.1, outerR(1) - 0.2);
    }
    b.into(h);
    // Ice in four layers, straw between them.
    for (let L = 0; L < 4; L++) {
      const q = group(h, 0, 0.5 + L * 1.19, 0), c = new Batch();
      for (let ix = -2; ix <= 2; ix++) for (let iz = 0; iz < 3; iz++) {
        const x = ix * 1.12, z = 0.52 + iz * 1.05;
        if (Math.hypot(Math.abs(x) + 0.5, z + 0.5) > PR + 0.02) continue;
        c.box(M.ice, 1.04, 0.98, 0.97, x, 0.53, s * z, { bevel: 0.05 });
      }
      c.geo(M.straw, new THREE.CylinderGeometry(PR - 0.03, PR - 0.03, 0.16, 32, 1, false, a, len), { p: [0, 1.11, 0] });
      c.box(M.straw, 2 * PR - 0.08, 0.16, 0.05, 0, 1.11, s * 0.026);
      c.into(q);
      if (!hf) layers.push(q);
    }
    halves.push(h);
  });
  return { group: g, front: halves[1], layers };
}

/** Ice blocks kept in straw. */
export function iceBlocks() {
  const M = mats(), g = group(), b = new Batch();
  b.box(M.straw, 1.9, 0.1, 1.5, 0, 0.05, 0, { bevel: 0.04 });
  for (let i = 0; i < 170; i++) { const a = hash(i, 1) * 6.28, r = 0.72 + hash(i, 2) * 0.36; b.box(M.straw, 0.2 + hash(i, 5) * 0.14, 0.012, 0.012, Math.cos(a) * r * 1.12, 0.03 + hash(i, 4) * 0.09, Math.sin(a) * r * 0.86, { r: [0, hash(i, 3) * 6, (hash(i, 6) - 0.5) * 0.4] }); }
  b.into(g);
  const blocks = [];
  [[-0.42, 0.24, -0.26], [0.42, 0.24, -0.26], [-0.42, 0.24, 0.3], [0.42, 0.24, 0.3], [-0.4, 0.6, 0], [0.4, 0.6, 0.02], [0, 0.96, 0]].forEach(([x, y, z], i) => {
    const q = group(g, x, y - 0.14, z);
    new Batch().box(M.ice, 0.78, 0.28, 0.5, 0, 0.14, 0, { bevel: 0.035, seg: 2 }).box(M.straw, 0.74, 0.05, 0.47, 0, 0.3, 0, { bevel: 0.02 }).into(q);
    q.rotation.y = (hash(i, 9) - 0.5) * 0.16;
    blocks.push(q);
  });
  const puddle = mesh(new THREE.CylinderGeometry(1.25, 1.3, 0.02, 40), M.puddle, g, 0, 0.012, 0, false);
  puddle.scale.set(0.0001, 1, 0.0001);
  return { group: g, blocks, puddle };
}

/** A shallow pool behind a tall wall that keeps the sun off. */
export function icePool() {
  const M = mats(), g = group(), b = new Batch(), L = 9;
  b.box(M.sand, L + 1.6, 0.12, 5.4, 0, 0.06, 0, { bevel: 0.05 });
  b.box(M.adobe, L + 0.6, 4.2, 0.7, 0, 2.2, -1.9, { bevel: 0.05 }).box(M.ledge, L + 0.8, 0.2, 0.9, 0, 4.35, -1.9, { bevel: 0.05 });
  for (let i = 0; i < 4; i++) b.box(M.adobe, 0.55, 3.4, 0.5, -3.6 + i * 2.4, 1.8, -2.45, { bevel: 0.05 });
  b.box(M.mud, L, 0.06, 2.2, 0, 0.15, 0.5);
  for (const s of [-1, 1]) b.box(M.mud, L + 0.4, 0.42, 0.2, 0, 0.32, 0.5 + s * 1.2, { bevel: 0.05 }).box(M.mud, 0.2, 0.42, 2.6, s * (L / 2 + 0.1), 0.32, 0.5, { bevel: 0.05 });
  b.into(g);
  const water = mesh(new THREE.BoxGeometry(L, 0.24, 2.2).translate(0, 0.12, 0), M.water, g, 0, 0.18, 0.5, false);
  const ice = [];
  for (let i = 0; i < 9; i++) for (let j = 0; j < 2; j++) { const q = mesh(new Batch().box(M.ice, 0.96, 0.26, 1.06, 0, 0.13, 0, { bevel: 0.03 }).map.get(M.ice)[0], M.ice, g, -4 + i, 0.2, -0.05 + j * 1.1); ice.push(q); }
  return { group: g, water, ice };
}

export function datePalm() {
  const M = mats(), g = group(), t = new Batch(), H = 5;
  // Rings of old leaf stubs up the trunk.
  for (let i = 0; i < 20; i++) t.geo(M.trunk, new THREE.CylinderGeometry(0.27 - i * 0.005, 0.2 - i * 0.004, H / 20 + 0.03, 12), { p: [Math.sin(i * 0.09) * 0.16, (i + 0.5) * (H / 20), 0], r: [0, i * 0.7, 0] });
  t.into(g);
  const crown = group(g, 0.16, H, 0), leaves = [];
  for (let i = 0; i < 22; i++) {
    const q = group(crown), up = i % 2, L = 2.5, pos = [], N = 14, drop = up ? 0.55 : 1.25;
    const pt = (u) => [u * L * (up ? 0.86 : 0.95), (up ? 1.15 : 0.55) * u * L * 0.62 - drop * u * u * L * 0.62];
    for (let j = 1; j < N; j++) for (const s of [-1, 1]) { // feather leaflets
      const u = j / N, [x, y] = pt(u), w = 0.52 * Math.sin(Math.PI * Math.min(0.97, u * 0.8 + 0.2));
      pos.push(x - 0.035, y, 0, x + 0.05, y, 0, x + 0.26, y - 0.1 + 0.08 * up, s * w);
    }
    for (let j = 0; j < N; j++) { const a = pt(j / N), c = pt((j + 1) / N), w = 0.03 * (1 - j / N) + 0.006; pos.push(a[0], a[1], -w, a[0], a[1], w, c[0], c[1], 0); }
    const f = new THREE.BufferGeometry();
    f.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    f.computeVertexNormals();
    mesh(f, M.leaf, q);
    q.rotation.y = i * 2.399;
    leaves.push(q);
  }
  const d = new Batch();
  for (let k = 0; k < 4; k++) for (let i = 0; i < 22; i++) { const a = k * 1.57 + 0.4; d.ball(M.date, 0.045, Math.cos(a) * 0.4 + (hash(i, k) - 0.5) * 0.22, -0.12 - hash(i, k + 9) * 0.5, Math.sin(a) * 0.4 + (hash(i, k + 5) - 0.5) * 0.22, { seg: 6 }); }
  d.into(crown);
  return { group: g, crown, leaves };
}

export function desertHouse() {
  const M = mats(), g = group(), b = new Batch();
  b.box(M.sand, 4.6, 0.12, 4.6, 0, 0.06, 0, { bevel: 0.05 }).box(M.adobe, 3, 2.4, 3, 0, 1.3, 0, { bevel: 0.08 }).box(M.ledge, 3.16, 0.16, 3.16, 0, 2.5, 0, { bevel: 0.05 });
  b.box(M.dark, 0.78, 1.45, 0.06, 0, 0.84, 1.49).box(M.ledge, 1.02, 0.12, 0.14, 0, 1.63, 1.52);
  for (const s of [-1, 1]) {
    b.box(M.ledge, 0.12, 1.5, 0.14, s * 0.45, 0.87, 1.52).box(M.dark, 0.36, 0.4, 0.06, s * 1.02, 1.62, 1.49).box(M.dark, 0.06, 0.4, 0.36, s * 1.49, 1.62, 0);
    for (const z of [-1, 0, 1]) b.cyl(M.trunk, 0.05, 0.05, 0.4, s * 1.55, 2.28, z, { seg: 8, r: [0, 0, Math.PI / 2] });
  }
  b.into(g);
  const roof = group(g, 0, 2.55, 0);
  new Batch().geo(M.adobe, cylUV(lat([[1.42, 0], [1.4, 0.35], [1.2, 0.85], [0.8, 1.2], [0.3, 1.38], [0.14, 1.4], [0.14, 1.62], [0, 1.66]], 40), 1.2), { keepUV: true }).into(roof);
  const door = group(g, -0.36, 0.13, 1.54), dd = new Batch();
  for (let i = 0; i < 4; i++) dd.box(M.door, 0.175, 1.4, 0.05, 0.09 + i * 0.18, 0.7, 0, { shift: [i * 0.3, 0] });
  for (const y of [0.3, 1.1]) dd.box(M.door, 0.7, 0.08, 0.03, 0.36, y, 0.035);
  dd.into(door);
  return { group: g, roof, door };
}