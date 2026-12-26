/** Track on crushed stone, a heap of stones, a heap of pebbles and the red engine: from Short 18 (stones under the rails). */
import { THREE, lerp, hash } from "/core.js";
import { V3, std, box, group, tex, blotch, splitColours } from "/kit/shapes-a.js";

// Track sizes (toy metres). Rails run along x; z = across the track; y = up.
const SL = 2.6, SW = 0.26, SH = 0.2, SP = 0.62; // sleeper length (z), width (x), height, spacing
const G = 0.72, RH = 0.16, PL = 0.02; // rail at z = ±G, rail height, base plate
const BT = 1.75, HB = 0.55, BB = BT + 0.88; // ballast bed: top half-width, height, bottom half-width
const ST = HB + 0.07; // sleeper top on the ballast
const SL1 = Math.hypot(BB - BT, HB);
const PROF_LEN = 2 * SL1 + 2 * BT;
/** A point on the ballast bed's outline (left foot → over the top → right foot) and its outward normal. */
function profile(s) {
  if (s < SL1) {
    const u = s / SL1;
    return { z: lerp(-BB, -BT, u), y: u * HB, nz: -HB / SL1, ny: (BB - BT) / SL1 };
  }
  s -= SL1;
  if (s < 2 * BT) return { z: -BT + s, y: HB, nz: 0, ny: 1 };
  s -= 2 * BT;
  const u = Math.min(1, s / SL1);
  return { z: lerp(BT, BB, u), y: (1 - u) * HB, nz: HB / SL1, ny: (BB - BT) / SL1 };
}

let MAT = null;
function mats() {
  if (MAT) return MAT;
  const concT = tex(128, (g, s, r) => blotch(g, s, r, "#bdb9b1", [[20, s / 6, ["#aca8a0", "#cbc8c1"], 0.4]], [[900, 1.1, ["#9a968e", "#efeee9", "#878279"], 0.5]]), { seed: 7 });
  // Crushed granite: grey with black, white and rusty specks (instance colours tint it per stone).
  const granT = tex(256, (g, s, r) => blotch(g, s, r, "#c4c4c1", [[30, s / 6, ["#b0b0ad", "#d4d3cf", "#beb6ab"], 0.45]], [[6000, 1.1, ["#5a5a5a", "#ecece9", "#8b857d", "#3a3a3a", "#a8987f"], 0.42]]), { seed: 21, repeat: [1, 1] });
  // River pebbles: smooth, creamy, softly mottled.
  const pebT = tex(128, (g, s, r) => blotch(g, s, r, "#e6dccb", [[24, s / 4, ["#d6c7ad", "#f2ebdf", "#cbbca4"], 0.55]], [[500, 1.1, ["#b5a387", "#fbf7ef"], 0.35]]), { seed: 23 });
  MAT = {
    concrete: std(0xffffff, { roughness: 0.85, map: concT }),
    rail: std(0x7d5a46, { roughness: 0.78, metalness: 0.35 }), // rusty rail sides
    head: std(0xdfe3e8, { roughness: 0.28, metalness: 0.45 }), // polished running surface
    plate: std(0x3a3e45, { roughness: 0.6, metalness: 0.3 }),
    clip: std(0x55595f, { roughness: 0.4, metalness: 0.6 }),
    core: std(0x2c2e33, { roughness: 1 }),
    stone: std(0xffffff, { roughness: 0.93, map: granT }),
    pebble: std(0xffffff, { roughness: 0.26, map: pebT }),
    loco: std(0xd23a30, { roughness: 0.35, metalness: 0.15 }),
    coach: std(0x2a62c4, { roughness: 0.35, metalness: 0.15 }),
    cream: std(0xf6e8c8, { roughness: 0.5 }),
    roof: std(0x9aa1ab, { roughness: 0.45, metalness: 0.35 }),
    steel: std(0x7c838c, { roughness: 0.35, metalness: 0.8 }),
    under: std(0x30343b, { roughness: 0.8 }),
    frame: std(0x1f2329, { roughness: 0.5, metalness: 0.2 }),
    dark: std(0x262a31, { roughness: 0.7 }),
    wheel: std(0x4a4f57, { roughness: 0.35, metalness: 0.6 }),
    glass: std(0x16324f, { roughness: 0.15, metalness: 0.2 }),
    lamp: std(0xfff3b0, { roughness: 0.3, emissive: 0xffd34d, emissiveIntensity: 0.6 }),
    yellow: std(0xffd23c, { roughness: 0.5 }),
    trunk: std(0x7a5232, { roughness: 0.9 }),
    leaf: std(0x4fae3e, { roughness: 0.8 }),
    leaf2: std(0x3d9a35, { roughness: 0.8 }),
  };
  return MAT;
}

/** Push the vertices of a polyhedron in or out (same amount where faces meet), then flat-shade it: a rock. */
function rock(geo, amt, seed, jit = 0) {
  const p = geo.attributes.position;
  const keys = new Map();
  for (let i = 0; i < p.count; i++) {
    const key = `${p.getX(i).toFixed(3)},${p.getY(i).toFixed(3)},${p.getZ(i).toFixed(3)}`;
    if (!keys.has(key)) keys.set(key, keys.size);
    const id = keys.get(key);
    const f = 1 + (hash(id, seed) - 0.5) * amt;
    // Sideways jitter too, so faces break into uneven fracture planes (crushed-stone look).
    p.setXYZ(i, p.getX(i) * f + (hash(id, seed + 50) - 0.5) * jit, p.getY(i) * f + (hash(id, seed + 51) - 0.5) * jit, p.getZ(i) * f + (hash(id, seed + 52) - 0.5) * jit);
  }
  p.needsUpdate = true;
  geo.computeVertexNormals();
  // Per-face box-projected UVs, so the granite grain never smears across a stretched face.
  const uv = geo.attributes.uv, nr = geo.attributes.normal;
  if (uv && !geo.index)
    for (let i = 0; i < p.count; i += 3) {
      const ax = Math.abs(nr.getX(i)), ay = Math.abs(nr.getY(i)), az = Math.abs(nr.getZ(i));
      const ou = hash(i, seed + 60), ov = hash(i, seed + 61);
      for (let j = i; j < i + 3; j++) {
        const x = p.getX(j), y = p.getY(j), z = p.getZ(j);
        const [u, v] = ax >= ay && ax >= az ? [z, y] : ay >= az ? [x, z] : [x, y];
        uv.setXY(j, u * 0.4 + ou, v * 0.4 + ov);
      }
    }
  if (uv) uv.needsUpdate = true;
  return geo;
}
let STONE_GEOS = null, PEBBLE_GEO = null;
/** Four angular stone shapes (flat fracture faces), shared by every bed. */
const stoneGeos = () =>
  STONE_GEOS ||
  (STONE_GEOS = [
    rock(new THREE.DodecahedronGeometry(1, 0), 0.38, 11, 0.24),
    rock(new THREE.IcosahedronGeometry(1, 0), 0.3, 12, 0.22),
    rock(new THREE.DodecahedronGeometry(1, 0), 0.44, 13, 0.3),
    rock(new THREE.IcosahedronGeometry(1, 1), 0.34, 14, 0.2),
  ]);
/** A smooth river pebble: a sphere-like icosahedron with round normals. */
const pebbleGeo = () => {
  if (PEBBLE_GEO) return PEBBLE_GEO;
  const g = new THREE.IcosahedronGeometry(1, 1);
  const p = g.attributes.position, n = g.attributes.normal;
  for (let i = 0; i < p.count; i++) {
    const v = new V3(p.getX(i), p.getY(i), p.getZ(i)).normalize();
    n.setXYZ(i, v.x, v.y, v.z);
  }
  n.needsUpdate = true;
  return (PEBBLE_GEO = g);
};
/** Lighter stones for the big bed: 20 flat faces each. */
let BED_GEOS = null;
const bedGeos = () => (BED_GEOS ??= [11, 12, 13].map((s) => rock(new THREE.IcosahedronGeometry(1, 0), 0.36, s, 0.26)));

const STONE_COLS = [0xb0b3b8, 0x9c9fa5, 0xc4c5c6, 0x8a8e94, 0xb6aea4, 0xa39a90, 0x7f838a, 0x96928c];
const PEBBLE_COLS = [0xf2e6d0, 0xe0cdb0, 0xfaf3e6, 0xd2c0a6, 0xebe0cf, 0xcdbfae];

/**
 * The ballast bed along x (x0 ± L/2): a dark core (so the gaps between stones read) and instanced
 * stones over its outline. `kind` "stone" = sharp crushed stone, "pebble" = smooth round pebbles.
 * `xs` = sleeper positions (no stones poke through them). `face` fills the +x end with stones (cutaway).
 * place(fn) re-poses every stone each frame: fn(i, base, pos, scale, quat) may change pos/scale/quat.
 */
function ballast(scene, { L = 12, x0 = 0, kind = "stone", xs = [], d = 0.115, seed = 1, face = false } = {}) {
  const M = mats();
  const list = [];
  const nx = Math.round(L / d), ns = Math.round(PROF_LEN / d), dx = L / nx, ds = PROF_LEN / ns;
  let n = 0;
  const underSleeper = (x, z, y) => Math.abs(z) < SL / 2 + 0.04 && y > ST - SH - 0.09 && xs.some((q) => Math.abs(x - q) < SW / 2 + 0.05);
  for (let ix = 0; ix < nx; ix++)
    for (let is = 0; is < ns; is++) {
      n++;
      const r = kind === "stone" ? 0.058 + hash(n, seed + 2) * 0.034 : 0.064 + hash(n, seed + 2) * 0.03;
      const x = x0 - L / 2 + (ix + 0.5 + (hash(n, seed) - 0.5) * 0.7) * dx;
      if (x < x0 - L / 2 + r * 0.6 || x > x0 + L / 2 - r * 0.6) continue;
      const p = profile((is + 0.5 + (hash(n, seed + 1) - 0.5) * 0.7) * ds);
      const y = p.y - p.ny * r * 0.25, z = p.z - p.nz * r * 0.25;
      if (underSleeper(x, z, y)) continue;
      list.push([x, y, z, r, n]);
    }
  if (face) {
    // The cut end: a full mosaic of stones across the trapezoid (with the dark core showing between).
    const xf = x0 + L / 2 - 0.06;
    for (let iy = 0; iy < 5; iy++)
      for (let iz = 0; iz < 48; iz++) {
        n++;
        const r = 0.06 + hash(n, seed + 2) * 0.03;
        const y = 0.06 + iy * 0.1 + (hash(n, seed + 3) - 0.5) * 0.03;
        const z = -BB + 0.07 + iz * 0.11 + (hash(n, seed + 4) - 0.5) * 0.04;
        if (y > HB - 0.02 || Math.abs(z) > BB - ((BB - BT) * y) / HB - 0.05) continue;
        if (Math.abs(z) < SL / 2 + 0.04 && y + r * 0.7 > ST - SH && xs.some((q) => Math.abs(xf - q) < SW / 2 + 0.05)) continue;
        list.push([xf + (hash(n, seed + 5) - 0.5) * 0.03, y, z, r, n]);
      }
  }
  const geos = kind === "stone" ? bedGeos() : [pebbleGeo()];
  const nv = geos.length;
  const vOf = (id) => Math.min(nv - 1, Math.floor(hash(id, seed + 10) * nv));
  const counts = new Array(nv).fill(0);
  for (const it of list) counts[vOf(it[4])]++;
  const meshes = geos.map((geo, v) => {
    const m = new THREE.InstancedMesh(geo, kind === "stone" ? M.stone : M.pebble, Math.max(1, counts[v]));
    m.castShadow = true;
    m.receiveShadow = true;
    m.frustumCulled = false;
    m.count = counts[v];
    scene.add(m);
    return m;
  });
  const mesh = meshes[0];
  const used = new Array(nv).fill(0);
  const cols = kind === "stone" ? STONE_COLS : PEBBLE_COLS;
  const col = new THREE.Color();
  const base = list.map(([x, y, z, r, id]) => {
    const sx = r * (0.85 + hash(id, seed + 3) * 0.45);
    const sy = r * (kind === "stone" ? 0.7 + hash(id, seed + 4) * 0.4 : 0.58 + hash(id, seed + 4) * 0.14);
    const sz = r * (0.85 + hash(id, seed + 5) * 0.45);
    const e = kind === "stone" ? new THREE.Euler(hash(id, seed + 6) * 6.28, hash(id, seed + 7) * 6.28, hash(id, seed + 8) * 6.28) : new THREE.Euler((hash(id, seed + 6) - 0.5) * 0.4, hash(id, seed + 7) * 6.28, (hash(id, seed + 8) - 0.5) * 0.4);
    const v = vOf(id), j = used[v]++;
    meshes[v].setColorAt(j, col.setHex(cols[Math.floor(hash(id, seed + 9) * cols.length)]));
    return { p: new V3(x, y, z), s: new V3(sx, sy, sz), q: new THREE.Quaternion().setFromEuler(e), r, id, v, j };
  });
  meshes.forEach((m) => m.instanceColor && (m.instanceColor.needsUpdate = true));
  // The dark core under the stones.
  const sh = new THREE.Shape();
  sh.moveTo(-(BB - 0.09), 0.01);
  sh.lineTo(BB - 0.09, 0.01);
  sh.lineTo(BT - 0.07, HB - 0.07);
  sh.lineTo(-(BT - 0.07), HB - 0.07);
  sh.closePath();
  const cg = new THREE.ExtrudeGeometry(sh, { depth: L - 0.1, bevelEnabled: false });
  cg.translate(0, 0, -(L - 0.1) / 2);
  cg.rotateY(Math.PI / 2);
  const core = new THREE.Mesh(cg, M.core);
  core.position.x = x0;
  core.receiveShadow = true;
  scene.add(core);
  const m4 = new THREE.Matrix4(), tp = new V3(), ts = new V3(), tq = new THREE.Quaternion();
  const place = (fn) => {
    for (let i = 0; i < base.length; i++) {
      const b = base[i];
      tp.copy(b.p);
      ts.copy(b.s);
      tq.copy(b.q);
      if (fn) fn(i, b, tp, ts, tq);
      meshes[b.v].setMatrixAt(b.j, m4.compose(tp, tq, ts));
    }
    meshes.forEach((m) => (m.instanceMatrix.needsUpdate = true));
  };
  place(null);
  return { meshes, core };
}

const GEO = new Map();
/** A flat-bottom rail profile (I-shape), extruded along x, `len` long, base at y = 0. */
function railGeo(len) {
  const key = `r${len}`;
  if (GEO.has(key)) return GEO.get(key);
  const s = new THREE.Shape();
  const P = [[-0.07, 0], [0.07, 0], [0.07, 0.022], [0.022, 0.042], [0.022, 0.104], [0.045, 0.114], [0.045, RH], [-0.045, RH], [-0.045, 0.114], [-0.022, 0.104], [-0.022, 0.042], [-0.07, 0.022]];
  s.moveTo(...P[0]);
  for (const p of P.slice(1)) s.lineTo(...p);
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: len, bevelEnabled: false });
  g.translate(0, 0, -len / 2);
  g.rotateY(Math.PI / 2);
  GEO.set(key, g);
  return g;
}

/** A pre-stressed concrete sleeper: tapered sides (wide foot, narrower top), bevelled edges; centred. */
function sleeperGeo() {
  if (GEO.has("sleeper")) return GEO.get("sleeper");
  const s = new THREE.Shape();
  const b = 0.012;
  s.moveTo(-SW / 2 + b, -SH / 2 + b);
  s.lineTo(SW / 2 - b, -SH / 2 + b);
  s.lineTo(SW * 0.36 - b, SH / 2 - b);
  s.lineTo(-SW * 0.36 + b, SH / 2 - b);
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: SL - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 1 });
  g.translate(0, 0, -(SL - 2 * b) / 2);
  GEO.set("sleeper", g);
  return g;
}

/**
 * Sleepers + base plates + clips + two rails, in one group, ending flush at x0 + L/2. `top` = sleeper
 * top height. bend(fn) sinks it along x by fn(x) (rails follow in short segments).
 */
function track(scene, { L = 12, x0 = 0, top = ST } = {}) {
  const M = mats();
  const g = new THREE.Group();
  const xs = [];
  for (let x = x0 + L / 2 - SW / 2 - 0.02; x > x0 - L / 2 + SW / 2; x -= SP) xs.push(x);
  const slabG = sleeperGeo(), plateG = new THREE.BoxGeometry(0.2, PL, 0.34), clipG = new THREE.BoxGeometry(0.07, 0.05, 0.05);
  const sleepers = xs.map((x) => {
    const s = new THREE.Group();
    const slab = new THREE.Mesh(slabG, M.concrete);
    slab.castShadow = slab.receiveShadow = true;
    s.add(slab);
    for (const z of [-G, G]) {
      const p = new THREE.Mesh(plateG, M.plate);
      p.position.set(0, SH / 2 + PL / 2, z);
      s.add(p);
      for (const dz of [-0.1, 0.1]) {
        const cl = new THREE.Mesh(clipG, M.clip);
        cl.position.set(0, SH / 2 + PL + 0.025, z + dz);
        s.add(cl);
      }
    }
    s.position.set(x, top - SH / 2, 0);
    g.add(s);
    return s;
  });
  const SEG = SP / 2;
  const rg = railGeo(SEG + 0.004);
  const headG = GEO.get("head") || GEO.set("head", new THREE.BoxGeometry(SEG + 0.004, 0.01, 0.084)).get("head");
  const rails = [];
  for (const z of [-G, G])
    for (let x = x0 + L / 2 - SEG / 2; x > x0 - L / 2; x -= SEG) {
      const m = new THREE.Mesh(rg, M.rail);
      m.castShadow = m.receiveShadow = true;
      const hd = new THREE.Mesh(headG, M.head);
      hd.position.y = RH - 0.003;
      m.add(hd);
      m.position.set(x, top + PL, z);
      m.userData.x = x;
      g.add(m);
      rails.push(m);
    }
  scene.add(g);
  return {
    group: g,
    sleepers,
    rails,
    xs,
    top,
    bend(fn) {
      const d = (x) => (fn(x + 0.01) - fn(x - 0.01)) / 0.02;
      sleepers.forEach((s, i) => {
        s.position.y = top - SH / 2 + fn(xs[i]);
        s.rotation.z = Math.atan(d(xs[i]));
      });
      rails.forEach((m) => {
        m.position.y = top + PL + fn(m.userData.x);
        m.rotation.z = Math.atan(d(m.userData.x));
      });
    },
  };
}

/** A short piece of track that can be lifted out of its bed of stones. */
export function ballastTrack() {
  const g = new THREE.Group(), L = 1.24, t = track(g, { L });
  const bed = new THREE.Group();
  const b = ballast(bed, { L, xs: t.xs, d: 0.142, face: true });
  for (const m of b.meshes) { bed.remove(m); bed.add(splitColours(m)); }
  g.add(bed);
  return { group: g, track: t.group, bend: t.bend };
}

/** A heap: 27 stones in three layers, every one a part of its own. */
function heap(geos, mat, cols, r, flat) {
  const g = new THREE.Group(), out = [], spots = [];
  for (const [n, R, y] of [[1, 0, 0.62], [6, 1.75, 0.62], [11, 3.4, 0.6], [1, 0.3, 1.75], [6, 1.9, 1.7], [2, 0.75, 2.75]])
    for (let i = 0; i < n; i++) spots.push([(i / n) * Math.PI * 2 + R, R, y]);
  const tints = cols.map((c) => { const m = mat.clone(); m.color.set(c); return m; });
  spots.forEach(([a, R, y], i) => {
    const s = r * (0.92 + hash(i, 4) * 0.3), o = new THREE.Mesh(geos[i % geos.length], tints[Math.floor(hash(i, 5) * tints.length)]);
    o.castShadow = o.receiveShadow = true;
    o.scale.set(s * (0.95 + hash(i, 6) * 0.2), s * flat, s * (0.95 + hash(i, 7) * 0.2));
    const RR = R * r * (0.94 + hash(i, 8) * 0.12);
    o.position.set(Math.cos(a) * RR, (y * flat + (y > 1 ? 0.12 : 0.36 * flat)) * r, Math.sin(a) * RR);
    if (flat > 0.8) o.rotation.set(hash(i, 9) * 6, hash(i, 10) * 6, hash(i, 11) * 6);
    else o.rotation.set((hash(i, 9) - 0.5) * 0.35, hash(i, 10) * 6, (hash(i, 11) - 0.5) * 0.35);
    g.add(o);
    out.push(o);
  });
  return { group: g, stones: out, dirs: spots.map(([a, R]) => [Math.cos(a) * (0.25 + R), Math.sin(a) * (0.25 + R)]) };
}
export const crushedStones = () => heap(stoneGeos(), mats().stone, STONE_COLS, 0.05, 0.92);
export function pebbles() {
  const g = new THREE.IcosahedronGeometry(1, 3), n = g.attributes.normal, p = g.attributes.position;
  for (let i = 0; i < p.count; i++) n.setXYZ(i, p.getX(i), p.getY(i), p.getZ(i));
  return heap([g], mats().pebble, PEBBLE_COLS, 0.05, 0.62);
}

/**
 * A toy train (front at local x = 0, running toward +x): a red loco and `cars` blue coaches, wheels on
 * the rails. Its group sits at rail-top height. `veh` = [{ g, cx }] for per-vehicle bobbing.
 */
function makeTrain(scene, { cars = 2 } = {}) {
  const M = mats();
  const g = new THREE.Group();
  const wheelG = new THREE.CylinderGeometry(0.21, 0.21, 0.1, 28);
  wheelG.rotateX(Math.PI / 2);
  const flangeG = new THREE.CylinderGeometry(0.235, 0.235, 0.025, 28);
  flangeG.rotateX(Math.PI / 2);
  const axleG = new THREE.CylinderGeometry(0.035, 0.035, 2 * G + 0.2, 10);
  axleG.rotateX(Math.PI / 2);
  const springG = new THREE.CylinderGeometry(0.055, 0.055, 0.16, 12);
  const bufG = new THREE.CylinderGeometry(0.07, 0.07, 0.16, 16);
  bufG.rotateZ(Math.PI / 2);
  /** Body cross-section (z, y): straight sides, a gently curved roof; extruded along x. */
  const bodyGeo = (len, roof) => {
    const key = `b${len}${roof}`;
    if (GEO.has(key)) return GEO.get(key);
    const s = new THREE.Shape();
    if (roof) {
      s.moveTo(1.005, 1.86);
      s.quadraticCurveTo(0.99, 2.14, 0, 2.16);
      s.quadraticCurveTo(-0.99, 2.14, -1.005, 1.86);
      s.closePath();
    } else {
      s.moveTo(-1, 0.6);
      s.lineTo(1, 0.6);
      s.lineTo(1, 1.86);
      s.quadraticCurveTo(0.985, 2.13, 0, 2.15);
      s.quadraticCurveTo(-0.985, 2.13, -1, 1.86);
      s.closePath();
    }
    const d = roof ? len - 0.04 : len - 0.06;
    const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: !roof, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 2, curveSegments: 14 });
    g.translate(0, 0, -d / 2);
    g.rotateY(Math.PI / 2);
    GEO.set(key, g);
    return g;
  };
  const veh = [], wheels = [];
  let x = 0;
  const add = (len, loco) => {
    const v = new THREE.Group();
    // Bogies: two wheelsets each, side frames outside the wheels, coil springs, a bolster.
    for (const bx of [-(len / 2 - 0.75), len / 2 - 0.75]) {
      for (const sz of [-1, 1]) {
        const fr = box(1.3, 0.12, 0.07, M.frame, bx, 0.3, sz * (G + 0.11));
        fr.castShadow = false;
        v.add(fr);
        for (const ax of [-0.33, 0.33]) v.add(box(0.16, 0.16, 0.09, M.under, bx + ax, 0.22, sz * (G + 0.12)));
        for (const sx of [-0.12, 0.12]) {
          const sp = new THREE.Mesh(springG, M.steel);
          sp.position.set(bx + sx, 0.44, sz * (G + 0.1));
          v.add(sp);
        }
      }
      v.add(box(0.32, 0.1, 2 * G + 0.3, M.frame, bx, 0.36, 0));
      for (const ax of [-0.33, 0.33]) {
        const a = new THREE.Mesh(axleG, M.steel);
        a.position.set(bx + ax, 0.21, 0);
        v.add(a);
        for (const z of [-G, G]) {
          const w = new THREE.Mesh(wheelG, M.wheel);
          w.position.set(bx + ax, 0.21, z);
          w.castShadow = true;
          const fl = new THREE.Mesh(flangeG, M.wheel);
          fl.position.set(bx + ax, 0.21, z - Math.sign(z) * 0.055);
          const wg = new THREE.Group(); wg.position.set(bx + ax, 0.21, z); for (const q of [w, fl]) { q.position.sub(wg.position); wg.add(q); } wg.add(box(0.05, 0.3, 0.006, M.cream, 0, 0, Math.sign(z) * 0.052)); v.add(wg); wheels.push(wg);
        }
      }
    }
    // Underframe, equipment boxes, buffers at both ends.
    v.add(box(len, 0.1, 1.9, M.frame, 0, 0.55, 0));
    v.add(box(len * 0.34, 0.2, 1.3, M.under, 0, 0.42, 0));
    for (const ex of [-1, 1])
      for (const z of [-0.6, 0.6]) {
        const b = new THREE.Mesh(bufG, M.steel);
        b.position.set(ex * (len / 2 + 0.06), 0.62, z);
        v.add(b);
      }
    const body = new THREE.Mesh(bodyGeo(len, false), loco ? M.loco : M.coach);
    body.castShadow = body.receiveShadow = true;
    const roof = new THREE.Mesh(bodyGeo(len, true), M.roof);
    v.add(body, roof);
    // A cream window band and a thin skirt line.
    v.add(box(len - 0.02, 0.36, 2.012, M.cream, 0, 1.45, 0));
    v.add(box(len - 0.02, 0.05, 2.012, M.cream, 0, 0.78, 0));
    if (loco) {
      // Cab front: framed windscreens, twin headlights, marker lamps, a yellow-black buffer beam.
      v.add(box(0.03, 0.44, 1.7, M.frame, len / 2 + 0.03, 1.62, 0));
      for (const z of [-0.42, 0.42]) v.add(box(0.03, 0.36, 0.7, M.glass, len / 2 + 0.045, 1.62, z));
      for (const z of [-0.2, 0.2]) {
        const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.05, 20), M.lamp);
        lamp.rotation.z = Math.PI / 2;
        lamp.position.set(len / 2 + 0.04, 2.0, z);
        v.add(lamp);
      }
      for (const z of [-0.72, 0.72]) v.add(box(0.03, 0.1, 0.14, M.lamp, len / 2 + 0.04, 1.1, z));
      v.add(box(0.05, 0.18, 2.0, M.yellow, len / 2 + 0.04, 0.82, 0));
      for (let i = 0; i < 5; i++) v.add(box(0.052, 0.18, 0.16, M.frame, len / 2 + 0.042, 0.82, -0.8 + i * 0.4));
      // Side windows and a cab door.
      for (let i = 0; i < 2; i++) v.add(box(0.5, 0.26, 2.022, M.glass, len / 2 - 1.3 - i * 0.7, 1.45, 0));
      v.add(box(0.36, 0.9, 2.016, M.frame, len / 2 - 0.45, 1.2, 0));
      v.add(box(0.28, 0.3, 2.024, M.glass, len / 2 - 0.45, 1.45, 0));
      // Folded pantograph on the roof.
      const pg = new THREE.Group();
      for (const z of [-0.35, 0.35]) {
        const ins = new THREE.Mesh(springG, M.cream);
        ins.position.set(-0.3, 2.22, z);
        pg.add(ins);
      }
      pg.add(box(0.9, 0.04, 0.8, M.frame, -0.3, 2.31, 0));
      pg.add(box(0.06, 0.05, 1.3, M.steel, 0.1, 2.36, 0));
      v.add(pg);
    } else {
      for (let i = 0; i < 4; i++) v.add(box(0.52, 0.27, 2.022, M.glass, -len / 2 + 0.62 + i * 0.72, 1.45, 0));
      for (const ex of [-1, 1]) v.add(box(0.32, 1.0, 2.016, M.frame, ex * (len / 2 - 0.24), 1.17, 0));
      // Gangway bellows towards the next coach.
      v.add(box(0.34, 1.3, 1.2, M.under, len / 2 + 0.15, 1.3, 0));
    }
    v.position.x = x - len / 2;
    g.add(v);
    veh.push({ g: v, cx: x - len / 2, len });
    x -= len + 0.3;
  };
  add(3.6, true);
  for (let i = 0; i < cars; i++) add(3.4, false);
  scene.add(g);
  return { group: g, veh, wheels, length: -x - 0.3 };
}

/** The red engine alone, its nose to +z. */
export function redEngine() {
  const g = new THREE.Group(), body = new THREE.Group(), t = makeTrain(new THREE.Group(), { cars: 0 }), e = t.veh[0].g;
  e.position.x = 0;
  body.add(e);
  body.rotation.y = -Math.PI / 2;
  body.position.y = 0.025; // the flanges reach a little below the wheels
  g.add(body);
  return { group: g, body, wheels: t.wheels };
}
