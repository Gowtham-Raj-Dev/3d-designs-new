/** Glass of ice water, water molecule, ice crystal, balance, candle, fish and snowy pine: from Short 20 (why ice floats). */
import { THREE, lerp, clamp01, hash } from "/core.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { V3, std, box, group, tex, shell, band, lathe } from "/kit/shapes-a.js";

const UP = new V3(0, 1, 0), ZZ = new V3(0, 0, 1);
const _d = new V3(), _p = new V3(), _e = new THREE.Euler(), _q = new THREE.Quaternion();
/** Ice: clear blue-white with a cloudy core, streaks and a few bubbles (like a real tray cube). */
function iceTex() {
  return tex(256, (g, s, r) => {
    g.fillStyle = "#e4f5ff";
    g.fillRect(0, 0, s, s);
    const gr = g.createRadialGradient(s / 2, s / 2, 4, s / 2, s / 2, s * 0.48);
    gr.addColorStop(0, "rgba(255,255,255,.95)");
    gr.addColorStop(0.55, "rgba(255,255,255,.35)");
    gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr;
    g.fillRect(0, 0, s, s);
    g.strokeStyle = "rgba(255,255,255,.55)";
    g.lineWidth = 2;
    for (let i = 0; i < 14; i++) {
      const a = r() * 6.28, l = 30 + r() * 60;
      g.beginPath();
      g.moveTo(s / 2, s / 2);
      g.lineTo(s / 2 + Math.cos(a) * l, s / 2 + Math.sin(a) * l);
      g.stroke();
    }
    g.strokeStyle = "rgba(255,255,255,.8)";
    for (let i = 0; i < 12; i++) {
      g.beginPath();
      g.arc(20 + r() * (s - 40), 20 + r() * (s - 40), 2 + r() * 4, 0, 7);
      g.stroke();
    }
    g.strokeStyle = "rgba(150,200,235,.6)";
    g.lineWidth = 6;
    g.strokeRect(3, 3, s - 6, s - 6);
  });
}
let MAT = null, ICE_T = null;
function mats() {
  if (MAT) return MAT;
  ICE_T = iceTex();
  MAT = {
    glass: new THREE.MeshPhysicalMaterial({ color: 0xf2faff, roughness: 0.04, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.04, transparent: true, opacity: 0.2, depthWrite: false, side: THREE.DoubleSide }),
    shine: new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.38, depthWrite: false, side: THREE.DoubleSide }),
    shine2: new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide }),
    rim: std(0xffffff, { roughness: 0.15, transparent: true, opacity: 0.8 }),
    O: std(0xff3b30, { roughness: 0.3 }),
    H: std(0xf6f8fc, { roughness: 0.3 }),
    bond: std(0xffc21a, { roughness: 0.35 }),
    candle: std(0xfff1d0, { roughness: 0.7 }),
    wick: std(0x2b2b2b, { roughness: 0.8 }),
    flame: std(0xffb020, { emissive: 0xff8a00, emissiveIntensity: 0.9, roughness: 0.4 }),
    waxDot: std(0xa8541a, { roughness: 0.45 }),
    mark: std(0x14213d, { roughness: 0.5 }),
    brass: std(0xd8a23a, { roughness: 0.35, metalness: 0.4 }),
    beam: std(0x2f5fb3, { roughness: 0.45 }),
    stand: std(0x24324f, { roughness: 0.5 }),
    pan: std(0xe9eef3, { roughness: 0.3, metalness: 0.3 }),
    waterBlock: std(0x3aa6ff, { roughness: 0.15, transparent: true, opacity: 0.88 }),
    snow: std(0xffffff, { roughness: 0.8 }),
    pine: std(0x2e8b57, { roughness: 0.8 }),
    trunk: std(0x6b4423, { roughness: 0.9 }),
    fish: std(0xff8a1f, { roughness: 0.45 }),
    fish2: std(0xffd23c, { roughness: 0.45 }),
    fin: std(0xe0531a, { roughness: 0.5 }),
    eye: std(0xffffff, { roughness: 0.3 }),
    pupil: std(0x111111, { roughness: 0.3 }),
  };
  return MAT;
}
const iceMat = (opacity = 0.86) => new THREE.MeshPhysicalMaterial({ color: 0xf6fcff, map: (mats(), ICE_T), roughness: 0.12, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.08, transparent: true, opacity });
const waterMat = (color = 0x3aa6ff, opacity = 0.36) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.06, metalness: 0, clearcoat: 1, transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide });
function mesh(g, m, shadow = false) {
  const o = new THREE.Mesh(g, m);
  o.castShadow = o.receiveShadow = shadow;
  return o;
}
let SPH = null, CYL = null;
const sph = () => (SPH ??= new THREE.SphereGeometry(1, 20, 14));
const cyl = () => (CYL ??= new THREE.CylinderGeometry(1, 1, 1, 12));

/**
 * A drinking glass (lathe shell) with a liquid inside, `level` high. Two shine strips and a rim so the
 * glass reads. setLevel(l) moves the liquid surface (the liquid scales about its bottom).
 */
function glassCup(scene, { R = 0.34, Hh = 1.05, level = 0.8, liquid = null, x = 0, z = 0, ctl = null, thick = 0.016 } = {}) {
  const M = mats();
  const g = new THREE.Group();
  const sh = shell(ctl ?? [[0, 0], [R - 0.035, 0.004], [R - 0.022, 0.2], [R, Hh]], thick);
  const cup = lathe(sh.section, M.glass, undefined, 64);
  cup.castShadow = cup.receiveShadow = false;
  cup.renderOrder = 4;
  g.add(cup);
  const rim = mesh(new THREE.TorusGeometry(R - thick / 2, thick * 0.55, 10, 64), M.rim);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = Hh;
  rim.renderOrder = 4;
  g.add(rim);
  const pts = sh.outer.filter((p) => p.y > 0.1 && p.y < Hh - 0.06).map((p) => new THREE.Vector2(p.x + 0.003, p.y));
  for (const [st, len, m] of [[-0.78, 0.15, M.shine], [-0.5, 0.05, M.shine2], [0.62, 0.06, M.shine2]]) {
    const s = lathe(pts, m, [st, len], 6);
    s.castShadow = s.receiveShadow = false;
    s.renderOrder = 5;
    g.add(s);
  }
  let water = null;
  if (liquid) {
    const geo = new THREE.LatheGeometry(band(sh.inner, thick + 0.002, level), 64);
    geo.translate(0, -(thick + 0.002), 0);
    water = mesh(geo, liquid);
    water.position.y = thick + 0.002;
    water.renderOrder = 3;
    g.add(water);
  }
  g.position.set(x, 0, z);
  scene.add(g);
  const b = thick + 0.002;
  return { group: g, sh, water, setLevel: (l) => water && (water.scale.y = Math.max(0.001, (l - b) / (level - b))) };
}

const ICE_S = 0.3;
/** A tray ice cube with rounded edges. */
function iceCube(mat, s = ICE_S, hy = s) {
  const m = mesh(new RoundedBoxGeometry(s, hy, s, 4, s * 0.14), mat);
  m.renderOrder = 2;
  return m;
}

// ───────────── water molecules and the ice lattice ─────────────
const HALF = ((104.5 / 2) * Math.PI) / 180;
/** One water molecule: a red oxygen and two white hydrogens in a V (bisector = local +y). */
function molecule(sc = 1) {
  const M = mats();
  const g = new THREE.Group();
  const o = mesh(sph(), M.O);
  o.scale.setScalar(0.11 * sc);
  g.add(o);
  for (const s of [1, -1]) {
    const h = mesh(sph(), M.H);
    h.scale.setScalar(0.07 * sc);
    h.position.set(s * Math.sin(HALF) * 0.14 * sc, Math.cos(HALF) * 0.14 * sc, 0);
    g.add(h);
  }
  return g;
}
/**
 * A honeycomb patch (pointy-top hexagons, side a) clipped to |x| ≤ hw, |y| ≤ hh; the two sub-lattices sit
 * at z = ±pucker (ice layers are puckered). → { verts, bonds, hexes (full rings: centre + 6 ids), nbrs }.
 */
function honey(a, hw, hh, pucker) {
  const S3 = Math.sqrt(3);
  const all = [], key = new Map(), raw = [];
  const vid = (x, y, z) => {
    const kk = `${Math.round(x * 2000)}|${Math.round(y * 2000)}`;
    if (!key.has(kk)) {
      key.set(kk, all.length);
      all.push(new V3(x, y, z));
    }
    return key.get(kk);
  };
  for (let r = -14; r <= 14; r++)
    for (let q = -14; q <= 14; q++) {
      const cx = (q + (r & 1 ? 0.5 : 0)) * S3 * a, cy = r * 1.5 * a;
      if (Math.abs(cx) > hw + a || Math.abs(cy) > hh + a) continue;
      const ids = [];
      for (let j = 0; j < 6; j++) {
        const ang = Math.PI / 6 + (j * Math.PI) / 3;
        ids.push(vid(cx + a * Math.cos(ang), cy + a * Math.sin(ang), j % 2 === 0 ? pucker : -pucker));
      }
      raw.push({ c: new V3(cx, cy, 0), ids });
    }
  const map = new Map(), verts = [];
  all.forEach((v, i) => {
    if (Math.abs(v.x) <= hw && Math.abs(v.y) <= hh) {
      map.set(i, verts.length);
      verts.push(v);
    }
  });
  const bonds = [], seen = new Set();
  const hexes = [];
  for (const h of raw) {
    let full = true;
    for (let j = 0; j < 6; j++) {
      const a0 = h.ids[j], b0 = h.ids[(j + 1) % 6];
      if (!map.has(a0) || !map.has(b0)) {
        full = false;
        continue;
      }
      const i = map.get(a0), jj = map.get(b0);
      const kk = i < jj ? `${i}-${jj}` : `${jj}-${i}`;
      if (!seen.has(kk)) {
        seen.add(kk);
        bonds.push([i, jj]);
      }
    }
    if (full) hexes.push({ c: h.c, ids: h.ids.map((x) => map.get(x)) });
  }
  const nbrs = verts.map(() => []);
  for (const [i, j] of bonds) {
    nbrs[i].push(j);
    nbrs[j].push(i);
  }
  return { verts, bonds, hexes, nbrs };
}
/** The turn that points a molecule's two hydrogens along two of its lattice bonds. */
function latticeQuat(L, i) {
  const p = L.verts[i];
  let dirs = L.nbrs[i].map((j) => L.verts[j].clone().sub(p).normalize());
  if (dirs.length === 3) dirs.splice(Math.floor(hash(i, 7) * 3), 1);
  if (dirs.length === 0) dirs.push(new V3(0, 1, 0));
  if (dirs.length === 1) dirs.push(dirs[0].clone().applyAxisAngle(ZZ, 2.094));
  const m = dirs[0].clone().add(dirs[1]).normalize();
  const n = dirs[0].clone().cross(dirs[1]);
  if (n.lengthSq() < 1e-8) n.copy(ZZ);
  n.normalize();
  const x = m.clone().cross(n).normalize();
  return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, m, n));
}
/** Place a bond stick between a and b, leaving `gap` for the atoms; grow 0–1 from the middle. */
function placeBond(m, a, b, r, gap, grow = 1) {
  _d.subVectors(b, a);
  const len = _d.length();
  _d.divideScalar(len || 1);
  m.position.addVectors(a, b).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(UP, _d);
  m.scale.set(r, Math.max(0.0001, (len - gap) * grow), r);
  m.visible = grow > 0.01;
}
/** A small static ice lattice (for inside the hero ice cube). */
function latticeGroup(a, hw, hh, pucker, sc, bondR) {
  const L = honey(a, hw, hh, pucker);
  const g = new THREE.Group();
  L.verts.forEach((p, i) => {
    const m = molecule(sc);
    m.position.copy(p);
    m.quaternion.copy(latticeQuat(L, i));
    g.add(m);
  });
  for (const [i, j] of L.bonds) {
    const b = mesh(cyl(), mats().bond);
    placeBond(b, L.verts[i], L.verts[j], bondR, 0.2 * sc);
    g.add(b);
  }
  return { group: g, L };
}

const L1 = 0.8; // water level with the ice in

export function iceWater() {
  const out = group(), gl = glassCup(out, { level: L1, liquid: waterMat(0x3aa6ff, 0.42) }), cubes = [];
  for (const [s, x, z, ry] of [[ICE_S, 0.05, 0.03, 0.22], [0.22, -0.16, -0.14, -0.5], [0.2, -0.13, 0.17, 0.9]]) {
    const c = iceCube(iceMat(0.85), s);
    c.position.set(x, L1 + 0.083 * s - s / 2, z); // about one tenth stays above the water
    c.rotation.set(0.05, ry, 0.04);
    c.castShadow = true;
    out.add(c);
    cubes.push(c);
  }
  return { group: out, cubes, glass: gl.group };
}

export function waterMolecule() {
  const out = group(), m = molecule(2.6);
  m.children.forEach((c) => (c.castShadow = c.receiveShadow = true));
  m.position.y = 0.11 * 2.6;
  out.add(m);
  return { group: out, molecule: m, hydrogen: m.children.slice(1) };
}

export function iceCrystal() {
  const out = group(), { group: g, L } = latticeGroup(0.3, 0.8, 0.8, 0.05, 0.75, 0.022), n = L.verts.length;
  const low = Math.min(...L.verts.map((v) => v.y));
  g.position.y = -low + 0.16;
  g.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
  out.add(g);
  const molecules = g.children.slice(0, n), bonds = g.children.slice(n);
  // Where each molecule goes when the ice melts: closer together, so the holes fill up.
  const loose = L.verts.map((v, i) => new V3(v.x * 0.86 + (hash(i, 1) - 0.5) * 0.16, v.y * 0.86 + (hash(i, 2) - 0.5) * 0.16 - 0.08, (hash(i, 3) - 0.5) * 0.5));
  const q = new THREE.Quaternion(), e = new THREE.Euler(), rest = molecules.map((m) => m.quaternion.clone());
  return {
    group: out, crystal: g, molecules, bonds,
    melt(u, P) {
      molecules.forEach((m, i) => {
        m.position.lerpVectors(L.verts[i], loose[i], u);
        q.setFromEuler(e.set(hash(i, 4) * 6 + Math.sin(P + i), hash(i, 5) * 6, Math.sin(P * 2 + i) * 0.5));
        m.quaternion.slerpQuaternions(rest[i], q, u);
      });
      const s = Math.max(0.001, 1 - u * 2.5);
      bonds.forEach((b) => b.scale.multiplyScalar(s));
    },
  };
}

export function iceBalance() {
  const scene = group(), M = mats();
  const PIV = new V3(0, 1.05, 0), ARM = 0.5, S = 0.26;
  box(0.62, 0.05, 0.3, M.stand, 0, 0.025, 0, scene);
  const post = mesh(new THREE.CylinderGeometry(0.03, 0.035, 1.0, 20), M.stand, true);
  post.position.y = 0.55;
  scene.add(post);
  const piv = mesh(sph(), M.brass);
  piv.scale.setScalar(0.045);
  piv.position.copy(PIV);
  scene.add(piv);
  const beam = new THREE.Group();
  beam.position.copy(PIV);
  const bar = box(ARM * 2 + 0.06, 0.045, 0.06, M.beam, 0, 0, 0.04);
  beam.add(bar);
  const needle = mesh(new THREE.ConeGeometry(0.025, 0.2, 12), M.brass);
  needle.position.set(0, 0.12, 0.04);
  beam.add(needle);
  scene.add(beam);
  const pans = [-1, 1].map((sgn) => {
    const g = new THREE.Group();
    const rod = mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.36, 8), M.stand);
    rod.position.y = -0.18;
    const pan = mesh(new THREE.CylinderGeometry(0.17, 0.15, 0.025, 40), M.pan, true);
    pan.position.y = -0.37;
    const hook = mesh(sph(), M.brass);
    hook.scale.setScalar(0.02);
    g.add(rod, pan, hook);
    scene.add(g);
    return { g, sgn };
  });
  const water = mesh(new RoundedBoxGeometry(S, S, S, 3, 0.025), M.waterBlock);
  water.renderOrder = 2;
  const iceM = iceMat(0.92);
  const ice = iceCube(iceM, S);
  pans[0].g.add(water);
  pans[1].g.add(ice);
  water.castShadow = ice.castShadow = true;
  const PAN_TOP = -0.37 + 0.0125;
  water.position.y = ice.position.y = PAN_TOP + S / 2;
  /** Tilts the beam; the pans hang straight down from its ends. */
  const tilt = (a) => {
    beam.rotation.z = a;
    for (const { g, sgn } of pans) g.position.set(PIV.x + Math.cos(a) * ARM * sgn, PIV.y + Math.sin(a) * ARM * sgn, 0.04);
  };
  tilt(0.2);
  return { group: scene, beam, pans: pans.map((p) => p.g), tilt };
}

export function candle() {
  const scene = group(), M = mats();
  const cg = new THREE.Group();
  const body = mesh(new THREE.CylinderGeometry(0.075, 0.08, 0.46, 32), M.candle, true);
  body.position.y = 0.23;
  const wick = mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.05, 8), M.wick);
  wick.position.y = 0.485;
  const flame = mesh(sph(), M.flame);
  flame.scale.set(0.032, 0.07, 0.032);
  flame.position.y = 0.56;
  cg.add(body, wick, flame);
  cg.traverse((o) => { if (o.isMesh) o.castShadow = o !== flame; });
  scene.add(cg);
  // A little melted wax runs down the side.
  for (const [a, h] of [[0.5, 0.1], [2.2, 0.16], [4.1, 0.07]]) {
    const d = mesh(new THREE.CapsuleGeometry(0.012, h, 4, 10), M.candle, true);
    d.position.set(Math.sin(a) * 0.073, 0.45 - h / 2, Math.cos(a) * 0.073);
    cg.add(d);
  }
  const tip = group(cg, flame);
  tip.position.y = 0.5;
  flame.position.y = 0.06;
  return { group: scene, flame: tip };
}

function fish(mat) {
  const M = mats();
  const g = new THREE.Group();
  const body = mesh(sph(), mat, true);
  body.scale.set(0.2, 0.11, 0.075);
  const tailP = new THREE.Group();
  tailP.position.x = -0.17;
  const tail = mesh(new THREE.ConeGeometry(0.09, 0.15, 16), M.fin);
  tail.rotation.z = -Math.PI / 2;
  tail.position.x = -0.06;
  tail.scale.z = 0.3;
  tailP.add(tail);
  const dorsal = mesh(new THREE.ConeGeometry(0.05, 0.09, 12), M.fin);
  dorsal.position.set(-0.01, 0.11, 0);
  dorsal.rotation.z = 0.5;
  dorsal.scale.z = 0.3;
  const eye = mesh(sph(), M.eye);
  eye.scale.setScalar(0.026);
  eye.position.set(0.12, 0.03, 0.05);
  const pupil = mesh(sph(), M.pupil);
  pupil.scale.setScalar(0.014);
  pupil.position.set(0.135, 0.032, 0.068);
  g.add(body, tailP, dorsal, eye, pupil);
  return { g, tailP };
}
function pine(scene, x, z, s = 1) {
  const M = mats();
  const g = new THREE.Group();
  const tr = mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.16, 10), M.trunk, true);
  tr.position.y = 0.08;
  g.add(tr);
  [[0.22, 0.32, 0.26], [0.17, 0.28, 0.44], [0.12, 0.24, 0.6]].forEach(([r, h, y]) => {
    const c = mesh(new THREE.ConeGeometry(r, h, 16), M.pine, true);
    c.position.y = y;
    g.add(c);
    const sn = mesh(new THREE.ConeGeometry(r * 0.45, h * 0.35, 16), M.snow);
    sn.position.y = y + h * 0.33;
    g.add(sn);
  });
  g.position.set(x, 0.155, z);
  g.scale.setScalar(s);
  scene.add(g);
}
export function orangeFish() {
  const out = group(), f = fish(mats().fish), body = group(out, f.g);
  // The eye and the side fin on the other side too.
  for (const s of [-1]) for (const o of f.g.children.slice(3)) { const c = o.clone(); c.position.z *= s; f.g.add(c); }
  f.g.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
  f.g.scale.setScalar(1.5);
  body.rotation.y = -Math.PI / 2; // nose to +z
  body.position.y = 0.2;
  return { group: out, body, tail: f.tailP };
}
export function snowyPine() {
  const out = group();
  pine(out, 0, 0, 1);
  const tree = out.children[0];
  tree.position.y = 0;
  const mound = mesh(sph(), mats().snow, true);
  mound.scale.set(0.24, 0.035, 0.24);
  out.add(mound);
  return { group: out, tree };
}
