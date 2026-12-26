/** The pearl divers' boat, stone, basket and oyster: from Short 43. Metres. */
import { THREE, V3, clamp01, hash } from "/core.js";
import { pbr, rbox, worldUV, rope } from "/kit/real.js";
const FY = 0.1; // boat floor (top) height
const PY = 1.15; // rope beam height
const BL = 7.2, BB = 1.7; // boat length, beam
let MAT = null;
function mats() {
  if (MAT) return MAT;
  MAT = {
    hull: pbr("raw_wooden_floor_01", { tile: 1.1, color: 0x8a6446, side: THREE.DoubleSide }),
    deck: pbr("raw_wooden_floor_01", { tile: 0.9, color: 0xc29a72 }),
    rail: pbr("bark_brown_02", { repeat: [12, 1], color: 0x8a6a50 }),
    bamboo: pbr("bamboo_wall", { repeat: [0.25, 2], color: 0xd9c391 }),
    stone: pbr("rock_boulder_dry", { repeat: [2.5, 1], color: 0xa29e98 }),
    rope: pbr("hessian_230", { repeat: [1, 60], color: 0xa77e52 }),

    shell: pbr("rock_01", { tile: 0.09, color: 0xb9a68e }),
    basket: pbr("bamboo_wall", { repeat: [3, 1], color: 0xb8925e, side: THREE.DoubleSide }),
    nacre: pbr("rock_01", { tile: 0.03, color: 0xcfcad6, normalScale: 0.25, roughness: 0.4, physical: true, iridescence: 1, iridescenceIOR: 1.5, iridescenceThicknessRange: [250, 650], clearcoat: 1, clearcoatRoughness: 0.08 }),
    pearl: new THREE.MeshPhysicalMaterial({ color: 0xe4ddd2, roughness: 0.1, iridescence: 0.75, iridescenceIOR: 1.45, iridescenceThicknessRange: [300, 600], clearcoat: 1, clearcoatRoughness: 0.05, sheen: 0.6, sheenColor: new THREE.Color(0xffe3ee) }),
    mantle: pbr("rock_01", { tile: 0.03, color: 0xd8bf9c, normalScale: 0.7, roughness: 0.6, physical: true, clearcoat: 0.9, clearcoatRoughness: 0.18 }),
  };
  return MAT;
}

// ───────────── the boat (a plank vallam, 7.2 m) ─────────────
const ee = (x) => Math.min(1, Math.abs((2 * x) / BL));
const hw = (x) => Math.max(0.012, (BB / 2) * Math.pow(Math.max(0, 1 - Math.pow(ee(x), 2.2)), 0.5));
const topY = (x) => 0.5 + 0.3 * ee(x) ** 3;
const botY = (x) => -0.28 + 0.3 * ee(x) ** 2;
/** Half-width of the hull at height y (inside), at station x. */
function zAt(x, y) {
  const t = topY(x), b = botY(x);
  const r = clamp01((t - y) / (t - b));
  const a = Math.asin(Math.min(1, Math.pow(r, 1 / 0.6)));
  return hw(x) * Math.cos(a);
}
let HG = null;
function hullGeos() {
  if (HG) return HG;
  const nx = 56, ns = 20, pos = [], idx = [];
  for (let i = 0; i <= nx; i++) {
    const x = (i / nx - 0.5) * BL, w = hw(x), t = topY(x), b = botY(x);
    for (let j = 0; j <= ns; j++) {
      const a = (j / ns) * Math.PI;
      pos.push(x, t - (t - b) * Math.pow(Math.sin(a), 0.6), w * Math.cos(a));
    }
  }
  for (let i = 0; i < nx; i++)
    for (let j = 0; j < ns; j++) {
      const a = i * (ns + 1) + j, b = a + ns + 1;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
  const hull = new THREE.BufferGeometry();
  hull.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  hull.setIndex(idx);
  hull.computeVertexNormals();
  worldUV(hull);
  // Floor boards: the hull's outline at FY.
  const pts = [];
  for (let i = 0; i <= 40; i++) {
    const x = (i / 40 - 0.5) * BL * 0.95;
    pts.push([x, zAt(x, FY) * 0.97]);
  }
  const s = new THREE.Shape();
  s.moveTo(pts[0][0], pts[0][1]);
  for (const [x, z] of pts) s.lineTo(x, z);
  for (let i = pts.length - 1; i >= 0; i--) s.lineTo(pts[i][0], -pts[i][1]);
  const floor = new THREE.ExtrudeGeometry(s, { depth: 0.035, bevelEnabled: false });
  floor.rotateX(Math.PI / 2);
  floor.translate(0, FY, 0);
  worldUV(floor);
  const rails = [-1, 1].map((sd) => {
    const cp = [];
    for (let i = 0; i <= 30; i++) {
      const x = (i / 30 - 0.5) * BL * 0.985;
      cp.push(new V3(x, topY(x), sd * hw(x)));
    }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(cp), 90, 0.032, 6, false);
  });
  HG = { hull, floor, rails };
  return HG;
}
const mesh = (g, m, shadow = true) => {
  const o = new THREE.Mesh(g, m);
  o.castShadow = o.receiveShadow = shadow;
  return o;
};
/** A boat (+ rope beams at the given x stations, sticking out on the +z side). Waterline y = 0. */
function boat(poles = []) {
  const M = mats(), G = hullGeos();
  const g = new THREE.Group();
  g.add(mesh(G.hull, M.hull), mesh(G.floor, M.deck));
  for (const r of G.rails) g.add(mesh(r, M.rail));
  for (const x of [-2.4, -1.0, 1.9]) {
    const y = topY(x) - 0.13;
    g.add(rbox(0.22, 0.05, zAt(x, y) * 1.96, M.deck, x, y, 0, null, { bevel: 0.012, uvShift: [x, 0.3] }));
  }
  for (const px of poles) {
    for (const z of [-0.6, 0.72]) {
      const post = mesh(new THREE.CylinderGeometry(0.035, 0.04, PY - FY, 10), M.bamboo);
      post.position.set(px, (PY + FY) / 2, z);
      g.add(post);
    }
    const beam = mesh(new THREE.CylinderGeometry(0.045, 0.045, 2.3, 12), M.bamboo);
    beam.rotation.x = Math.PI / 2;
    beam.position.set(px, PY, 0.3);
    g.add(beam);
  }
  return g;
}
/** Where a beam's rope hangs from (boat-local). */
const beamEnd = (px) => new V3(px, PY - 0.04, 1.4);

/** A sugar-loaf granite stone (≈ 10 kg) with a rope loop through a hole at the top. */
let SG = null;
function stone() {
  const M = mats();
  if (!SG) {
    const prof = [[0, 0], [0.095, 0], [0.108, 0.012], [0.11, 0.03], [0.098, 0.1], [0.078, 0.16], [0.06, 0.188], [0.03, 0.2], [0, 0.2]];
    SG = new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y)), 36); // its own UVs (round × along): no box-projection seams
  }
  const g = new THREE.Group();
  g.add(mesh(SG, M.stone));
  const hole = new THREE.Mesh(new THREE.CircleGeometry(0.014, 16), new THREE.MeshStandardMaterial({ color: 0x15110e, roughness: 1 }));
  hole.position.set(0, 0.165, 0.066);
  hole.rotation.x = -0.35;
  g.add(hole);
  const loop = mesh(new THREE.TorusGeometry(0.032, 0.008, 6, 24), M.rope);
  loop.position.set(0, 0.2, 0);
  g.add(loop);
  return g;
}

let OG = null;
function oysterGeo() {
  if (OG) return OG;
  OG = new THREE.SphereGeometry(0.06, 16, 10);
  OG.scale(1, 0.3, 0.85);
  worldUV(OG);
  return OG;
}

/** A woven basket with a cane handle, base at y 0. */
function basketMesh() {
  const M = mats(), g = new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(0.22, 0.18, 0.3, 28, 1, true).translate(0, 0.15, 0), M.basket));
  g.add(mesh(new THREE.CircleGeometry(0.18, 24).rotateX(-Math.PI / 2).translate(0, 0.012, 0), M.basket));
  for (const [r, y] of [[0.22, 0.3], [0.207, 0.2], [0.182, 0.014]]) g.add(mesh(new THREE.TorusGeometry(r, y === 0.2 ? 0.008 : 0.014, 6, 32).rotateX(Math.PI / 2).translate(0, y, 0), M.rail));
  g.add(mesh(new THREE.TorusGeometry(0.216, 0.012, 6, 28, Math.PI).scale(1, 1.15, 1).translate(0, 0.3, 0), M.rail));
  return g;
}
const hangRope = () => mesh(new THREE.CylinderGeometry(0.013, 0.013, 1, 8, 1, true).translate(0, -0.5, 0), mats().rope);

/** The divers' boat with its two beams: the stone hangs from one, the basket from the other. set(i, y): lowers one. */
export function pearlBoat() {
  const g = new THREE.Group(), PX = [1.0, -1.0], b = boat(PX);
  b.position.y = 0.32;
  g.add(b);
  const loads = [stone(), basketMesh()], ropes = [], TOP_Y = [0.23, 0.63];
  loads.forEach((o, i) => {
    const r = hangRope(), e = beamEnd(PX[i]);
    r.position.copy(e);
    b.add(r, o);
    ropes.push(r);
  });
  const set = (i, y) => {
    const e = beamEnd(PX[i]);
    loads[i].position.set(e.x, y, e.z);
    ropes[i].scale.y = e.y - y - TOP_Y[i];
  };
  set(0, 0.2);
  set(1, 0.02);
  return { group: g, boat: b, loads, ropes, set };
}
/** The stone alone, on a short rope. It swings from the top of the rope. */
export function divingStone() {
  const g = new THREE.Group(), swing = new THREE.Group(), st = stone(), H = 0.78;
  swing.position.y = H;
  st.position.y = -H;
  const c = new THREE.LineCurve3(new V3(0, 0.225 - H, 0), new V3(0, 0, 0));
  swing.add(st, rope(c, { radius: 0.013, pitch: 0.05, color: 0xa77e52 }));
  g.add(swing);
  return { group: g, swing };
}
export function pearlBasket() {
  const M = mats(), g = new THREE.Group(), all = new THREE.Group(), oysters = [];
  all.add(basketMesh());
  for (let i = 0; i < 16; i++) {
    const a = i * 2.4, r = 0.05 + 0.09 * hash(i, 3), o = mesh(oysterGeo(), M.shell);
    o.position.set(Math.cos(a) * r, 0.07 + Math.floor(i / 4) * 0.055, Math.sin(a) * r);
    o.rotation.set((hash(i, 4) - 0.5) * 0.8, hash(i, 5) * 6, (hash(i, 6) - 0.5) * 0.8);
    o.scale.setScalar(1.15);
    all.add(o);
    oysters.push(o);
  }
  g.add(all);
  return { group: g, basket: all, oysters };
}
/** The inside of a shell: the same bowl a little smaller, seen from within. */
function lining(geo, s) {
  const g = geo.clone().scale(s, s, s), n = g.attributes.normal, ix = g.index.array;
  for (let i = 0; i < n.count; i++) n.setXYZ(i, -n.getX(i), -n.getY(i), -n.getZ(i));
  for (let i = 0; i < ix.length; i += 3) [ix[i + 1], ix[i + 2]] = [ix[i + 2], ix[i + 1]];
  return g;
}
export function pearlOyster() {
  const M = mats(), g = new THREE.Group(), o = new THREE.Group(), T = Math.PI * 2, q = Math.PI / 2;
  // Ridges round the shell, like a real oyster.
  const rough = (geo) => {
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i), r = Math.hypot(x, z + 0.04), f = 1 + 0.03 * Math.sin(Math.atan2(z, x) * 7 + 1) * (r / 0.06);
      p.setXYZ(i, x * f, p.getY(i) * (1 + 0.05 * Math.sin(r * 700)), z * f);
    }
    geo.computeVertexNormals();
    return worldUV(geo);
  };
  const low = rough(new THREE.SphereGeometry(0.06, 48, 16, 0, T, q, q).scale(1, 0.3, 0.85)), upp = rough(new THREE.SphereGeometry(0.06, 48, 16, 0, T, 0, q).scale(1, 0.22, 0.85));
  o.position.y = 0.0185;
  o.add(mesh(low, M.shell), mesh(lining(low, 0.975), M.nacre));
  const flesh = mesh(worldUV(new THREE.SphereGeometry(0.05, 40, 16).scale(1, 0.12, 0.8)), M.mantle);
  flesh.position.y = -0.006;
  const pearl = mesh(new THREE.SphereGeometry(0.0078, 36, 24), M.pearl);
  pearl.position.set(0.012, 0.0028, 0.006);
  const lid = new THREE.Group();
  lid.position.z = -0.05;
  const lo = mesh(upp, M.shell), li = mesh(lining(upp, 0.975), M.nacre);
  lo.position.z = li.position.z = 0.05;
  lid.add(lo, li);
  lid.rotation.x = -1.15;
  o.add(flesh, pearl, lid);
  g.add(o);
  return { group: g, lid, pearl };
}
