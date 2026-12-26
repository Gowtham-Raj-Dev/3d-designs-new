/** பாவை விளக்கு: a lamp-bearer in bronze, in its opened clay mould: from Short 46 (Swamimalai lost-wax casting). */
import { THREE, V3 } from "/core.js";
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

const MOULD = [[0.046, -RUN - 0.004], [0.1, -0.1], [0.152, -0.072], [0.185, -0.01], [0.2, 0.09], [0.205, 0.2], [0.2, 0.32], [0.185, 0.43], [0.16, 0.52], [0.122, 0.6], [0.07, 0.65], [0, 0.668]];


/** Half of the mould (side ±1 on x): outer wall, the hollow inside, and the flat cut face between them. */
function halfMould(side, clay, cut) {
  const g = new THREE.Group(), last = MOULD.length - 1;
  const inP = MOULD.map(([r, y], i) => (i === 0 ? [0.034, y] : i === last ? [0, y - 0.05] : [Math.max(0.03, r - 0.06), y + (y < 0.05 ? 0.045 : 0)]));
  const phi = side > 0 ? 0 : Math.PI;
  const shell = (P, m) => mesh(cylUV(new THREE.LatheGeometry(P.map(([r, y]) => new THREE.Vector2(r, y)), 40, phi, Math.PI)), m);
  g.add(shell(MOULD, clay), shell(inP, cut));
  for (const s of [-1, 1]) {
    const sh = new THREE.Shape([...MOULD, ...inP.slice().reverse()].map(([r, y]) => new THREE.Vector2(r * s, y)));
    g.add(mesh(worldUV(new THREE.ShapeGeometry(sh).rotateY(Math.PI / 2)), cut));
  }
  return g;
}
export function bronzeLady() {
  const g = new THREE.Group();
  const bronze = metal(METAL.brass, { roughness: 0.3, scratches: "rust_coarse_01", tile: 0.3 });
  const clay = pbr("brown_mud_dry", { tile: 0.45, color: 0xb07658, side: THREE.DoubleSide });
  const cut = pbr("clay_plaster", { tile: 0.3, color: 0xa87650, side: THREE.DoubleSide });
  const stone = pbr("rock_01", { tile: 0.8, color: 0xc8c4bc });
  rbox(0.95, 0.05, 0.42, stone, 0, 0.025, 0, g, { bevel: 0.012 });
  rbox(0.18, 0.1, 0.18, stone, 0, 0.1, 0, g, { bevel: 0.012, uvShift: [0.4, 0.2] });
  const lady = mesh(figGeo(), bronze);
  lady.position.y = 0.15;
  g.add(lady);
  const flame = mesh(new THREE.LatheGeometry([[0, 0], [0.006, 0.004], [0.0075, 0.012], [0.004, 0.026], [0, 0.038]].map(([r, y]) => new THREE.Vector2(r, y)), 16), new THREE.MeshBasicMaterial({ color: 0xffb040 }), false);
  flame.position.set(0, 0.525, 0.085);
  g.add(flame);
  const halves = [-1, 1].map((s) => {
    const h = halfMould(s, clay, cut);
    h.position.y = 0.155;
    g.add(h);
    return h;
  });
  return { group: g, lady, flame, halves };
}
