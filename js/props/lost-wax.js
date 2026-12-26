/** Wax figure, wax pot, clay mould on the fire and the crucible: from Short 46. Metres. */
import { THREE, V3, hash } from "/core.js";
import { pbr, metal, METAL, rbox, worldUV } from "/kit/real.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
function cylUV(geo, R = 0.17) {
  const p = geo.attributes.position;
  const uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    uv[i * 2] = Math.atan2(p.getX(i), p.getZ(i)) * R;
    uv[i * 2 + 1] = p.getY(i);
  }
  geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  return geo;
}
const lat = (pts, seg = 48) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg);
function mesh(g, m, shadow = true) {
  const o = new THREE.Mesh(g, m);
  o.castShadow = o.receiveShadow = shadow;
  return o;
}
// ───────────── the figure (lamp-bearer on a lotus pedestal), origin = pedestal bottom ─────────────
const FIG_TOP = 0.585;
const RUN = 0.1; // runner (funnel) length under the pedestal
const GEO = new Map();
/** The figure as one geometry. runner: add the wax funnel under the pedestal; pad: grow every part (clay coat). */
function figGeo({ runner = false, pad = 0, lamp = true } = {}) {
  const key = `${runner}|${pad}|${lamp}`;
  if (GEO.has(key)) return GEO.get(key);
  const parts = [];
  const add = (g) => parts.push(g.index ? g : g);
  // Lotus pedestal.
  add(lat([[0, 0], [0.085, 0], [0.085, 0.018], [0.07, 0.026], [0.08, 0.04], [0.06, 0.052], [0.064, 0.062], [0, 0.062]], 40));
  // Feet, then the legs in a close saree: narrow ankles, knees, wide hips (Chola-bronze silhouette).
  for (const s of [-1, 1]) add(new THREE.SphereGeometry(0.016, 14, 10).scale(0.8, 0.5, 1.6).translate(s * 0.014, 0.068, 0.018));
  add(lat([[0, 0.062], [0.024, 0.062], [0.027, 0.09], [0.03, 0.14], [0.034, 0.19], [0.044, 0.24], [0.054, 0.28], [0.052, 0.305], [0.034, 0.33], [0, 0.33]], 36).scale(1, 1, 0.7));
  add(new THREE.TorusGeometry(0.05, 0.005, 8, 36).rotateX(Math.PI / 2).scale(1, 1, 0.72).translate(0, 0.296, 0));
  // Hip sash hanging in a loop at the front, ribbons down the sides, a pleat strip down the front.
  add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new V3(-0.05, 0.29, 0.012), new V3(-0.03, 0.25, 0.036), new V3(0, 0.232, 0.042), new V3(0.03, 0.25, 0.036), new V3(0.05, 0.29, 0.012)]), 24, 0.0045, 6, false));
  for (const s of [-1, 1]) add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new V3(s * 0.052, 0.29, 0), new V3(s * 0.05, 0.24, 0.004), new V3(s * 0.044, 0.18, 0.006), new V3(s * 0.04, 0.13, 0.004)]), 16, 0.004, 6, false));
  add(new THREE.BoxGeometry(0.016, 0.2, 0.006).translate(0, 0.17, 0.024));
  // Torso, neck, head with a tall crown (karanda mukuta), a bun, a necklace.
  add(lat([[0, 0.3], [0.036, 0.3], [0.03, 0.33], [0.035, 0.36], [0.044, 0.385], [0.05, 0.405], [0.032, 0.42], [0.014, 0.428], [0, 0.428]], 36).scale(1, 1, 0.72));
  for (const s of [-1, 1]) add(new THREE.SphereGeometry(0.006, 10, 8).translate(s * 0.031, 0.458, 0.002));
  add(new THREE.CylinderGeometry(0.012, 0.014, 0.035, 14).translate(0, 0.44, 0));
  add(new THREE.SphereGeometry(0.032, 24, 18).scale(0.92, 1.12, 0.95).translate(0, 0.468, 0.004));
  add(lat([[0, 0.488], [0.029, 0.488], [0.025, 0.502], [0.027, 0.512], [0.019, 0.532], [0.02, 0.542], [0.011, 0.566], [0.004, FIG_TOP - 0.004], [0, FIG_TOP]], 28));
  add(new THREE.SphereGeometry(0.017, 16, 12).translate(0, 0.468, -0.03));
  add(new THREE.TorusGeometry(0.03, 0.0045, 8, 32).rotateX(Math.PI / 2 - 0.5).translate(0, 0.405, 0.014));
  // Arms: shoulders → elbows → hands together in front, holding the lamp.
  for (const s of [-1, 1]) {
    const curve = new THREE.CatmullRomCurve3([new V3(s * 0.045, 0.405, 0), new V3(s * 0.058, 0.375, 0.004), new V3(s * 0.058, 0.34, 0.018), new V3(s * 0.036, 0.345, 0.05), new V3(s * 0.016, 0.352, 0.062)]);
    add(new THREE.TubeGeometry(curve, 20, 0.0095, 8, false));
    add(new THREE.SphereGeometry(0.0115, 12, 10).translate(s * 0.014, 0.353, 0.064));
    add(new THREE.SphereGeometry(0.0105, 12, 10).translate(s * 0.046, 0.403, 0));
  }
  if (lamp) add(lat([[0, 0.0], [0.012, 0.0], [0.03, 0.01], [0.036, 0.018], [0.033, 0.02], [0.026, 0.013], [0, 0.009]], 28).translate(0, 0.362, 0.072));
  if (runner) add(new THREE.CylinderGeometry(0.02, 0.042, RUN, 24).translate(0, -RUN / 2, 0));
  let g = mergeGeometries(parts.map((p) => {
    const q = p.index ? p.toNonIndexed() : p;
    for (const a of Object.keys(q.attributes)) if (!["position", "normal", "uv"].includes(a)) q.deleteAttribute(a);
    return q;
  }));
  if (pad) {
    const pos = g.attributes.position, nor = g.attributes.normal;
    for (let i = 0; i < pos.count; i++) pos.setXYZ(i, pos.getX(i) + nor.getX(i) * pad, pos.getY(i) + nor.getY(i) * pad, pos.getZ(i) + nor.getZ(i) * pad);
  }
  g = worldUV(g);
  GEO.set(key, g);
  return g;
}

// ───────────── the clay mould: three shells round the figure (origin = pedestal bottom) ─────────────
const MOULD = [[0.046, -RUN - 0.004], [0.1, -0.1], [0.152, -0.072], [0.185, -0.01], [0.2, 0.09], [0.205, 0.2], [0.2, 0.32], [0.185, 0.43], [0.16, 0.52], [0.122, 0.6], [0.07, 0.65], [0, 0.668]];
const MID = 0.28; // the mould's middle (pivot for turning it)
function mouldGeo(s = 1, seg = 64, phi = [0, Math.PI * 2]) {
  const key = `m${s}|${seg}|${phi}`;
  if (GEO.has(key)) return GEO.get(key);
  const pts = MOULD.map(([r, y], i) => new THREE.Vector2(i === 0 ? r : r * s, i === MOULD.length - 1 ? y - (1 - s) * 0.12 : y));
  const g = cylUV(new THREE.LatheGeometry(pts, seg, phi[0], phi[1]));
  GEO.set(key, g);
  return g;
}

let MAT = null;
/** Materials once. */
function mats() {
  if (MAT) return MAT;
  MAT = {
    sand: pbr("brown_mud_dry", { tile: 0.6, color: 0xc8a27a }),
    table: pbr("raw_wooden_floor_01", { tile: 1.2 }),
    wax: new THREE.MeshPhysicalMaterial({ color: 0x4a2008, roughness: 0.38, clearcoat: 0.5, clearcoatRoughness: 0.35 }),
    waxLight: new THREE.MeshPhysicalMaterial({ color: 0xc07a2a, roughness: 0.35, clearcoat: 0.5 }),
    resin: new THREE.MeshPhysicalMaterial({ color: 0xc89a48, roughness: 0.3, clearcoat: 0.8 }),
    oil: new THREE.MeshStandardMaterial({ color: 0x7a5410, roughness: 0.08 }),
    brass: metal(METAL.brass, { roughness: 0.3, scratches: "rust_coarse_01", tile: 0.3 }),
    iron: pbr("rust_coarse_01", { tile: 0.3, color: 0x6a625c, metalness: 0.5, roughness: 1 }),
    pot: pbr("clay_plaster", { tile: 0.35, color: 0xb06a42 }),
    fired: pbr("brown_mud_dry", { tile: 0.45, color: 0xb07658 }),
    brick: pbr("sandstone_blocks_05", { tile: 0.9, color: 0xb86a48 }),
    log: pbr("bark_brown_02", { repeat: [2, 1] }),
    ash: pbr("brown_mud_dry", { tile: 0.6, color: 0x5a524c }),
    ember: new THREE.MeshStandardMaterial({ color: 0x1a0a04, emissive: 0xff3a08, emissiveIntensity: 1.6, roughness: 0.9 }),
    coal: new THREE.MeshStandardMaterial({ color: 0x141210, roughness: 0.95 }),
    crucible: pbr("clay_plaster", { tile: 0.25, color: 0x6e5a4c }),
  };
  return MAT;
}

const lathe = (pts, mat, seg = 40) => mesh(cylUV(lat(pts, seg)), mat);

/** The wax figure on a carving stand, its wax funnel hanging between the two blocks. */
export function waxFigure() {
  const M = mats(), g = new THREE.Group(), Y = 0.142;
  rbox(0.34, 0.03, 0.24, M.table, 0, 0.015, 0, g, { bevel: 0.006 });
  for (const x of [-0.075, 0.075]) rbox(0.06, 0.11, 0.16, M.table, x, 0.085, 0, g, { bevel: 0.008, uvShift: [x * 3, 0.4] });
  const figure = mesh(figGeo({ runner: true }), M.wax);
  figure.position.y = Y;
  g.add(figure);
  const tool = new THREE.Group();
  tool.add(mesh(new THREE.CylinderGeometry(0.0065, 0.0045, 0.12, 10).translate(0, 0.085, 0), M.table), mesh(new THREE.CylinderGeometry(0.0045, 0.0012, 0.03, 8).translate(0, 0.014, 0), M.brass));
  tool.position.set(0.05, Y + 0.3, 0.055);
  tool.rotation.set(0.5, 0, -0.9);
  g.add(tool);
  return { group: g, figure, tool, Y };
}

/** Melting the wax: a pot on a small coal stove, a cake of beeswax, lumps of resin, a cup of oil. */
export function waxPot() {
  const M = mats(), g = new THREE.Group(), T = 0.025, PX = 0.09;
  rbox(0.56, T, 0.34, M.table, 0, T / 2, 0, g, { bevel: 0.006 });
  const stove = lathe([[0, 0], [0.08, 0], [0.11, 0.06], [0.115, 0.07], [0.105, 0.07], [0.1, 0.055], [0, 0.05]], M.iron);
  stove.position.set(PX, T, -0.02);
  g.add(stove);
  const coals = [];
  for (let i = 0; i < 16; i++) {
    const a = i * 2.4, r = 0.04 + 0.055 * hash(i, 1), e = mesh(new THREE.DodecahedronGeometry(0.014 + 0.005 * hash(i, 3), 0), i % 4 === 3 ? M.coal : M.ember, false);
    e.position.set(PX + Math.cos(a) * r, T + 0.066, -0.02 + Math.sin(a) * r);
    e.rotation.set(i, i * 2, 0);
    g.add(e);
    coals.push(e);
  }
  const pot = new THREE.Group();
  pot.position.set(PX, T + 0.075, -0.02);
  pot.add(lathe([[0, 0], [0.07, 0.005], [0.1, 0.05], [0.1, 0.09], [0.088, 0.12], [0.094, 0.13], [0.086, 0.132], [0.08, 0.122], [0.09, 0.09], [0.09, 0.05], [0.065, 0.012], [0, 0.01]], M.pot));
  const melt = mesh(new THREE.CircleGeometry(0.087, 36).rotateX(-Math.PI / 2), M.waxLight, false);
  melt.position.y = 0.098;
  pot.add(melt);
  g.add(pot);
  const cake = mesh(new THREE.CylinderGeometry(0.058, 0.062, 0.034, 32), M.waxLight);
  cake.position.set(-0.19, T + 0.017, 0.02);
  g.add(cake);
  const lumps = [];
  for (let i = 0; i < 6; i++) {
    const l = mesh(new THREE.IcosahedronGeometry(0.014 + hash(i, 2) * 0.008, 1).scale(1, 0.75, 1), M.resin);
    l.position.set(-0.08 + (hash(i, 3) - 0.5) * 0.075, T + 0.011, 0.115 + (hash(i, 4) - 0.5) * 0.05);
    l.rotation.y = hash(i, 5) * 3;
    g.add(l);
    lumps.push(l);
  }
  const cup = new THREE.Group();
  cup.position.set(-0.12, T, -0.1);
  cup.add(lathe([[0, 0], [0.03, 0], [0.04, 0.03], [0.042, 0.045], [0.038, 0.045], [0.034, 0.03], [0, 0.006]], M.brass, 32));
  const oil = mesh(new THREE.CircleGeometry(0.036, 28).rotateX(-Math.PI / 2), M.oil, false);
  oil.position.y = 0.036;
  cup.add(oil);
  g.add(cup);
  return { group: g, pot, melt, cake, lumps, cup, coals };
}

/** A closed clay mould: a lump with iron wire round it; its origin is its middle, the funnel points down. */
function closedMould() {
  const M = mats(), g = new THREE.Group(), m = mesh(mouldGeo(1, 48), M.fired);
  m.position.y = -MID;
  g.add(m);
  for (const [y, r] of [[0.06, 0.202], [0.24, 0.206], [0.42, 0.19]]) {
    const w = mesh(new THREE.TorusGeometry(r, 0.0036, 6, 48).rotateX(Math.PI / 2), M.iron);
    w.position.y = y - MID;
    g.add(w);
  }
  // The dark mouth of the funnel, with a ring of clay round it.
  const hole = mesh(new THREE.CircleGeometry(0.034, 24).rotateX(Math.PI / 2), M.coal, false);
  hole.position.y = -MID - RUN - 0.006;
  const lip = mesh(cylUV(lat([[0.034, -0.012], [0.05, -0.012], [0.056, 0], [0.056, 0.012], [0.034, 0.012]], 24)), M.fired);
  lip.position.y = -MID - RUN + 0.002;
  g.add(hole, lip);
  return g;
}

/** The mould lying slanted over a fire: the wax inside melts and drips into a brass pan. */
export function mouldOnFire() {
  const M = mats(), g = new THREE.Group(), TILT = 0.9, R = 0.3, PX = -0.18;
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2, b = rbox(0.19, 0.09, 0.09, M.brick, PX + Math.cos(a) * R, 0.045, Math.sin(a) * R, g, { bevel: 0.012, uvShift: [i * 0.37, i * 0.21] });
    b.rotation.y = -a + Math.PI / 2;
  }
  const ash = mesh(new THREE.CylinderGeometry(R - 0.02, R - 0.02, 0.012, 32), M.ash);
  ash.position.set(PX, 0.006, 0);
  g.add(ash);
  for (let i = 0; i < 5; i++) {
    const l = mesh(new THREE.CylinderGeometry(0.03, 0.035, R * 1.45, 12).rotateZ(Math.PI / 2), M.log);
    l.rotation.y = i * 0.66 + 0.2;
    l.position.set(PX, 0.04 + (i % 2) * 0.05, 0);
    g.add(l);
  }
  const embers = [];
  for (let i = 0; i < 26; i++) {
    const a = hash(i, 6) * Math.PI * 2, r = Math.sqrt(hash(i, 7)) * R * 0.75, e = mesh(new THREE.DodecahedronGeometry(0.012 + hash(i, 5) * 0.012, 0), i % 3 === 2 ? M.coal : M.ember, false);
    e.position.set(PX + Math.cos(a) * r, 0.03 + hash(i, 8) * 0.07, Math.sin(a) * r);
    g.add(e);
    embers.push(e);
  }
  for (const [x, h] of [[-0.38, 0.5], [0.09, 0.3]]) rbox(0.12, h, 0.16, M.brick, x, h / 2, -0.02, g, { bevel: 0.012, uvShift: [x * 2, h] });
  const mould = new THREE.Group();
  mould.position.set(0, 0.6, 0);
  mould.rotation.z = TILT;
  const lump = closedMould();
  mould.add(lump);
  g.add(mould);
  const flame = lat([[0, 0], [0.03, 0.02], [0.042, 0.06], [0.034, 0.12], [0.016, 0.18], [0, 0.22]], 14), flames = [];
  const hot = new THREE.MeshBasicMaterial({ color: 0xff8a20, transparent: true, opacity: 0.85 }), core = new THREE.MeshBasicMaterial({ color: 0xffe08a });
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4, r = 0.05 + 0.16 * hash(i, 15), f = new THREE.Group();
    f.position.set(PX + Math.cos(a) * r, 0.05, Math.sin(a) * r);
    f.add(mesh(flame, hot, false));
    const c = mesh(flame, core, false);
    c.scale.setScalar(0.55);
    f.add(c);
    const s = 0.7 + 0.5 * hash(i, 16);
    f.scale.set(s, s, s);
    g.add(f);
    flames.push(f);
  }
  const mx = Math.sin(TILT) * (MID + RUN + 0.01), my = 0.6 - Math.cos(TILT) * (MID + RUN + 0.01);
  const pan = lathe([[0, 0], [0.065, 0], [0.09, 0.035], [0.094, 0.045], [0.088, 0.045], [0.082, 0.035], [0, 0.008]], M.brass);
  pan.position.x = mx + 0.03;
  const pool = mesh(new THREE.CircleGeometry(0.076, 36).rotateX(-Math.PI / 2), M.waxLight, false);
  pool.position.set(mx + 0.03, 0.026, 0);
  g.add(pan, pool);
  const drops = [];
  for (let i = 0; i < 4; i++) {
    const d = mesh(new THREE.SphereGeometry(0.0085, 12, 8).scale(1, 1.6, 1), M.waxLight, false);
    d.position.set(mx, my - 0.02, 0);
    g.add(d);
    drops.push(d);
  }
  return { group: g, mould, lump, flames, drops, fall: [my - 0.02, 0.03] };
}

/** Pouring: the mould stands funnel up in sand; tongs carry the crucible over it. move(u, tip): 0 = on the brick, 1 = over the mouth. */
export function crucible() {
  const M = mats(), g = new THREE.Group(), Y = MID + 0.08 + 0.09, mouth = Y + MID + RUN;
  const bed = mesh(cylUV(lat([[0, 0], [0.34, 0], [0.3, 0.05], [0.2, 0.12], [0, 0.14]], 40)), M.sand);
  g.add(bed);
  const mould = closedMould();
  mould.rotation.z = Math.PI;
  mould.position.y = Y;
  g.add(mould);
  rbox(0.2, 0.06, 0.2, M.brick, 0.62, 0.03, 0, g, { bevel: 0.012 });
  const cr = new THREE.Group();
  cr.add(lathe([[0, 0], [0.05, 0], [0.075, 0.06], [0.078, 0.14], [0.07, 0.15], [0.064, 0.14], [0.064, 0.06], [0.044, 0.012], [0, 0.012]], M.crucible));
  const hot = new THREE.MeshStandardMaterial({ color: 0x2a1206, emissive: 0xff5a10, emissiveIntensity: 1.6, roughness: 0.4 });
  const melt = mesh(new THREE.CircleGeometry(0.0645, 32).rotateX(-Math.PI / 2), hot, false);
  melt.position.y = 0.125;
  cr.add(melt);
  // Tongs: two iron rods hold the crucible by a ring.
  const ring = mesh(new THREE.TorusGeometry(0.081, 0.006, 8, 36).rotateX(Math.PI / 2), M.iron);
  ring.position.y = 0.1;
  cr.add(ring);
  for (const z of [-0.03, 0.03]) {
    const rod = mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.62, 8).translate(0, 0.31, 0).rotateZ(-(Math.PI / 2 - 0.3)), M.iron);
    rod.position.set(0.075, 0.1, z);
    cr.add(rod);
  }
  g.add(cr);
  const stream = mesh(new THREE.CylinderGeometry(0.007, 0.0085, 1, 12).translate(0, 0.5, 0), hot, false);
  stream.position.set(-0.004, mouth - 0.02, 0);
  g.add(stream);
  const move = (u, tip = 0, pour = 0) => {
    cr.position.set(0.62 + (0.15 - 0.62) * u, 0.06 + (mouth + 0.13 - 0.06) * u + Math.sin(u * Math.PI) * 0.1, 0);
    cr.rotation.z = tip;
    stream.scale.set(Math.max(0.001, pour), Math.max(0.001, 0.125 * pour), Math.max(0.001, pour));
  };
  move(0);
  return { group: g, crucible: cr, stream, move };
}
