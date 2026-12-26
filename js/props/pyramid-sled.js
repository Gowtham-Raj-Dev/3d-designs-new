/** The pyramid builders' sledge with its stone block and water jar: from Short 31. Metres, front at +x. */
import { THREE, V3, V2 } from "/core.js";
import { pbr, rbox, worldUV, rope } from "/kit/real.js";

function mesh(g, m, shadow = true) {
  const o = new THREE.Mesh(g, m);
  o.castShadow = o.receiveShadow = shadow;
  return o;
}

let MAT = null;
const mats = () => (MAT ??= {
  stone: pbr("rock_boulder_dry", { tile: 1.7, color: 0xfff0d4 }),
  wood: pbr("raw_wooden_floor_01", { tile: 0.9, color: 0xa88866 }),
  clay: pbr("clay_plaster", { repeat: [3, 1.5], color: 0xc4744a, side: THREE.DoubleSide }),
});
const DECK = 0.32; // crossbeam tops (the block sits here)
const DECKTOP = 0.38; // front deck plank top (the jar)
const BX = -0.25; // block centre x
const RZ = 0.5;

function lashCurve(x) {
  const P = [[0.26, -0.585], [0.9, -0.58], [1.44, -0.578], [1.5, -0.5], [1.505, 0], [1.5, 0.5], [1.44, 0.578], [0.9, 0.58], [0.26, 0.585]];
  return new THREE.CatmullRomCurve3(P.map(([y, z]) => new V3(x, y, z)));
}


export function pyramidSled() {
  const M = mats(), out = new THREE.Group(), g = new THREE.Group();
  out.add(g);
  // Runners: a side profile with an upturned nose, extruded across.
  const sh = new THREE.Shape();
  sh.moveTo(-1.74, 0.03);
  sh.lineTo(1.2, 0.02);
  sh.quadraticCurveTo(1.62, 0.04, 1.8, 0.36);
  sh.lineTo(1.68, 0.43);
  sh.quadraticCurveTo(1.5, 0.22, 1.18, 0.2);
  sh.lineTo(-1.7, 0.2);
  sh.lineTo(-1.76, 0.12);
  sh.closePath();
  const rg = new THREE.ExtrudeGeometry(sh, { depth: 0.14, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 2, curveSegments: 10 });
  rg.translate(0, 0, -0.07);
  worldUV(rg);
  for (const z of [-RZ, RZ]) {
    const r = mesh(rg, M.wood);
    r.position.z = z;
    g.add(r);
  }
  // Crossbeams on the runners, a front deck plank.
  [-1.45, -0.85, -0.25, 0.35, 0.95].forEach((x, i) => rbox(0.16, 0.12, 1.34, M.wood, x, 0.26, 0, g, { bevel: 0.02, uvShift: [i * 0.37, 0] }));
  rbox(0.14, 0.12, 1.3, M.wood, 1.3, 0.27, 0, g, { bevel: 0.02, uvShift: [0.5, 0.2] });
  rbox(0.52, 0.05, 1.12, M.wood, 1.14, 0.355, 0, g, { bevel: 0.012, uvShift: [0.2, 0.6] });
  // The block.
  const block = rbox(2.0, 1.15, 1.1, M.stone, BX, DECK + 0.575, 0, g, { bevel: 0.05 });
  // Lashings over the block.
  for (const x of [-0.85, 0.35]) {
    const r = rope(lashCurve(x), { radius: 0.02, pitch: 0.07, color: 0xb8956a });
    g.add(r);
  }

  // The pull ropes, from the runner noses to the sand.
  for (const s of [-1, 1]) g.add(rope(new THREE.CatmullRomCurve3([[1.72, 0.37, s * RZ], [2.0, 0.2, s * 0.5], [2.35, 0.06, s * 0.46], [2.8, 0.03, s * 0.34], [3.1, 0.03, s * 0.4]].map((p) => new V3(...p))), { radius: 0.024, pitch: 0.12, color: 0xc4a274 }));
  // The water jar on the front deck; it tips over its front edge.
  const prof = [[0.001, 0], [0.12, 0.005], [0.19, 0.06], [0.235, 0.17], [0.225, 0.29], [0.16, 0.38], [0.095, 0.43], [0.088, 0.47], [0.105, 0.5], [0.092, 0.515], [0.08, 0.505], [0.075, 0.44], [0.02, 0.4]];
  const jar = new THREE.Group();
  const jm = mesh(new THREE.LatheGeometry(prof.map(([q, y]) => new V2(q, y)), 36), M.clay);
  jm.position.x = -0.15;
  jar.add(jm);
  jar.position.set(1.26, DECKTOP, 0);
  g.add(jar);
  return { group: out, sled: g, block, jar };
}
