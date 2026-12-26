/** The bamboo frame of a Toda hut, before the grass goes on: from Short 42. Metres. */
import { THREE, V3, lerp } from "/core.js";
import { pbr } from "/kit/real.js";
function mesh(g, m, cast = true, recv = true) {
  const o = new THREE.Mesh(g, m);
  o.castShadow = cast;
  o.receiveShadow = recv;
  return o;
}
let MAT = null;
function mats() {
  if (MAT) return MAT;
  MAT = {
    bamboo: pbr("bamboo_wall", { repeat: [0.2, 6], color: 0xe6d3a0, roughness: 0.8 }),
    cane: pbr("bamboo_wall", { repeat: [0.1, 10], color: 0xcdb27a, roughness: 0.85 }),
    rattan: pbr("hessian_230", { repeat: [3, 1], color: 0x8a6237 }),
  };
  return MAT;
}
const A = 1.35, B = 3.0; // outer half-width at the ground (2.7 m wide, ~9 ft), height (3 m, ~10 ft)
const LB = 4.9, OV = 0.3; // wall to wall; thatch overhang at each end (5.5 m in all, ~18 ft)
const ZF = LB / 2, ZT = LB / 2 + OV; // front wall face, thatch front end
/** A point of the vault's outer half-ellipse at angle th, pushed out along its normal by d. */
const ell = (th, d = 0) => {
  const nx = Math.cos(th) / A, ny = Math.sin(th) / B, l = Math.hypot(nx, ny);
  return [A * Math.cos(th) + (nx / l) * d, B * Math.sin(th) + (ny / l) * d];
};
/** A curve along the vault at depth d (outer = 0) and length position z; angle from a to b. */
function archCurve(d, z, a = 0, b = Math.PI) {
  const c = new THREE.Curve();
  c.getPoint = (s, out = new V3()) => {
    const [x, y] = ell(lerp(a, b, s), d);
    return out.set(x, y, z);
  };
  return c;
}

export function todaFrame() {
  const M = mats(), g = new THREE.Group(), arches = [], canes = [], hoops = [], ties = [];
  const thick = new THREE.TubeGeometry(archCurve(-0.2, 0, 0, Math.PI), 48, 0.055, 9);
  const thin = new THREE.TubeGeometry(archCurve(-0.09, 0, 0, Math.PI), 40, 0.018, 5);
  const cane = new THREE.CylinderGeometry(0.03, 0.03, ZT * 2 - 0.15, 8).rotateX(Math.PI / 2);
  const tie = new THREE.TorusGeometry(0.075, 0.016, 5, 12);
  for (const z of [-ZF + 0.25, 0, ZF - 0.25]) {
    const a = mesh(thick, M.bamboo);
    a.position.z = z;
    g.add(a);
    arches.push(a);
  }
  for (let i = 0; i < 11; i++) {
    const th = (Math.PI * (i + 0.5)) / 11, [x, y] = ell(th, -0.13), c = mesh(cane, M.cane);
    c.position.set(x, y, 0);
    g.add(c);
    canes.push(c);
    for (const z of [-ZF + 0.25, 0, ZF - 0.25]) {
      const [tx, ty] = ell(th, -0.16), t = mesh(tie, M.rattan);
      t.position.set(tx, ty, z);
      t.rotation.set(th, Math.PI / 2, 0, "YXZ");
      g.add(t);
      ties.push(t);
    }
  }
  for (let z = -ZT + 0.2; z <= ZT - 0.19; z += 0.3) {
    const h = mesh(thin, M.cane);
    h.position.z = z;
    g.add(h);
    hoops.push(h);
  }
  return { group: g, arches, canes, hoops, ties };
}
