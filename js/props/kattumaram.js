/** The kattumaram: five logs tied with rope: from Short 38. Metres, bow at +x. */
import { THREE, V3, clamp01 } from "/core.js";
import { pbr, rbox, worldUV, rope } from "/kit/real.js";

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
    log: pbr("raw_wooden_floor_01", { repeat: [1 / 3.4, 1], color: 0x9a8270 }),
    logEnd: pbr("raw_wooden_floor_01", { repeat: [0.3, 0.3], color: 0xd2b088 }),
    plank: pbr("raw_wooden_floor_01", { tile: 0.9, color: 0xc29a72 }),
    bamboo: pbr("bamboo_wall", { repeat: [0.25, 3], color: 0xd9c391 }),
    sail: new THREE.MeshStandardMaterial({ color: 0xe6dcc4, roughness: 0.95, side: THREE.DoubleSide }),
  };
  return MAT;
}

const GEO = new Map();
const cached = (key, make) => {
  if (!GEO.has(key)) GEO.set(key, make());
  return GEO.get(key);
};

const LOGS = [
  { z: -0.6, r: 0.135, len: 4.7, lift: 0, x: -0.25, plank: 2 },
  { z: -0.315, r: 0.15, len: 5.5, lift: 0.26, x: 0, plank: 5 },
  { z: 0, r: 0.165, len: 5.8, lift: 0.38, x: 0.1, plank: 8 },
  { z: 0.315, r: 0.15, len: 5.5, lift: 0.26, x: 0, plank: 10 },
  { z: 0.6, r: 0.135, len: 4.7, lift: 0, x: -0.25, plank: 3 },
];
const RL = 5.8, RB = 1.5; // raft length / beam
const GAPS = [-0.455, -0.155, 0.155, 0.455]; // local z of the gaps between logs
const LASH_X = [-1.8, -0.25, 1.3];
/** A log along x: tapered ends, the bow (+x) bent up by `lift`; the grain runs along it (one plank of the photo). */
function logGeo(L) {
  return cached(`log${L.len}|${L.r}|${L.lift}|${L.plank}`, () => {
    const RS = 24, HS = 30;
    const g = new THREE.CylinderGeometry(L.r, L.r, L.len, RS, HS);
    g.rotateZ(-Math.PI / 2);
    const p = g.attributes.position, uv = g.attributes.uv;
    const nT = (RS + 1) * (HS + 1);
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), u = x / (L.len / 2);
      const tp = 1 - 0.38 * clamp01((Math.abs(u) - 0.72) / 0.28) ** 2;
      p.setY(i, p.getY(i) * tp + L.lift * clamp01((u - 0.3) / 0.7) ** 2);
      p.setZ(i, p.getZ(i) * tp);
      if (i < nT) uv.setXY(i, x + L.plank * 0.71, (L.plank * 3 + uv.getX(i) * 2.6) / 36);
    }
    g.computeVertexNormals();
    return g;
  });
}
/** A lashing: `turns` turns of a rounded-box loop round the log bundle at local x0. */
function lashCurve(x0, { A = 0.765, B = 0.19, turns = 3, width = 0.13 } = {}) {
  const c = new THREE.Curve();
  c.getPoint = (s, out = new V3()) => {
    const a = s * turns * Math.PI * 2, cs = Math.cos(a), sn = Math.sin(a);
    return out.set(x0 + (s - 0.5) * width, B * Math.sign(cs) * Math.abs(cs) ** 0.62, A * Math.sign(sn) * Math.abs(sn) ** 0.62);
  };
  return c;
}
let LASH = null;
const lashings = () => (LASH ??= LASH_X.map((x) => rope(lashCurve(x), { radius: 0.021, pitch: 0.08 })));
/**
 * The raft (group origin = the bundle's centre line, log bottoms at y = -0.165).
 * own: its own rope geometry (the logs scene grows it); paddle; sail (a lateen sail on a bamboo mast).
 */
function raft(scene, { own = false, paddle = false, sail = false } = {}) {
  const M = mats();
  const group = new THREE.Group();
  scene.add(group);
  const logs = LOGS.map((L) => {
    const m = mesh(logGeo(L), [M.log, M.logEnd, M.logEnd]);
    m.position.set(L.x, L.r - 0.165, L.z);
    m.userData.L = L;
    group.add(m);
    return m;
  });
  const lashes = (own ? LASH_X.map((x) => rope(lashCurve(x), { radius: 0.021, pitch: 0.08 })) : lashings().map((g) => g.clone()));
  lashes.forEach((g) => group.add(g));
  if (paddle) {
    const pg = new THREE.Group();
    const pole = mesh(cached("pole", () => new THREE.CylinderGeometry(0.022, 0.022, 2.7, 10).rotateZ(Math.PI / 2)), M.bamboo);
    pg.add(pole);
    pg.add(rbox(0.5, 0.022, 0.19, M.plank, 1.55, 0, 0, null, { bevel: 0.008 }));
    pg.position.set(-0.5, 0.2, 0.1);
    pg.rotation.set(0.02, 0.12, 0.01);
    group.add(pg);
  }
  if (sail) {
    const sg = new THREE.Group();
    sg.position.set(0.9, 0.15, 0);
    const mast = mesh(cached("mast", () => new THREE.CylinderGeometry(0.03, 0.042, 2.6, 12).translate(0, 1.3, 0)), M.bamboo);
    sg.add(mast);
    const piv = new THREE.Group();
    piv.rotation.y = -0.7; // sheeted out, so the cloth faces the side
    sg.add(piv);
    const P1 = new V3(1.0, 0.35, 0), P2 = new V3(-0.95, 3.1, 0), P3 = new V3(-1.45, 0.5, 0);
    const sailG = cached("sail", () => {
      const N = 14, ps = [], ix = [], id = (i, j) => (i * (2 * N + 3 - i)) / 2 + j;
      for (let i = 0; i <= N; i++)
        for (let j = 0; j <= N - i; j++) {
          const a = i / N, b = j / N, cc = 1 - a - b;
          const p = new V3().addScaledVector(P1, cc).addScaledVector(P2, a).addScaledVector(P3, b);
          p.z = 6.5 * a * b * cc;
          ps.push(p.x, p.y, p.z);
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
      return worldUV(g);
    });
    const sm2 = mesh(sailG, M.sail);
    sm2.castShadow = false; // a thin double-sided sheet shadows itself black
    piv.add(sm2);
    // The yard along the top edge of the sail.
    const yd = new V3().subVectors(P2, P1);
    const yard = mesh(cached("yard", () => new THREE.CylinderGeometry(0.022, 0.03, 1, 8)), M.bamboo);
    yard.scale.y = yd.length() + 0.4;
    yard.position.copy(P1).add(P2).multiplyScalar(0.5);
    yard.quaternion.setFromUnitVectors(new V3(0, 1, 0), yd.normalize());
    piv.add(yard);
    group.add(sg);
  }
  return {
    group, logs, lashes,
    /** f 0 → 1: the logs close up from small gaps to tight. */
    setTight(f) {
      logs.forEach((m) => {
        const L = m.userData.L;
        m.position.z = L.z * (1 + 0.24 * (1 - f));
      });
    },
  };
}


export function kattumaram() {
  const g = new THREE.Group(), r = raft(g, { paddle: true, sail: true });
  const boat = r.group;
  boat.position.y = 0.2;
  const [paddle, sail] = boat.children.slice(-2);
  return { group: g, boat, paddle, sail };
}
