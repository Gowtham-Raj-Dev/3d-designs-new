/** Kumizhi thoombu, the tank's stone sluice box with its lifting plug: from Short 39. Metres. */
import { THREE, V2 } from "/core.js";
import { pbr, rbox, worldUV } from "/kit/real.js";

function mesh(g, m, shadow = true) {
  const o = new THREE.Mesh(g, m);
  o.castShadow = o.receiveShadow = shadow;
  return o;
}

let MAT = null;
const mats = () => (MAT ??= {
  stone: pbr("sandstone_blocks_05", { tile: 0.75, color: 0xaaa69e }),
  rock: pbr("rock_01", { tile: 0.7, color: 0xb2aea6 }),
});

const BED = -0.3; // tank bed
const FLD = -0.55; // field level (= tunnel roof)
const TY0 = -0.97; // tunnel / channel / stone-box floor
const TY1 = FLD;
const CREST = 0.85; // bund top
const WL = 0.55; // full tank
const XI = -1.6, XC0 = -0.45, XC1 = 0.45, XO = 1.6;
const XL = -70, XR = 70, ZFAR = -70, ZNEAR = 70;
const HZ0 = -0.4; // tunnel/channel strip z ∈ [HZ0, 0]
// The stone box (கல் பெட்டி): x ∈ CX ± CW, z ∈ [CZ0, 0], floor TY0, roof top TOP. Plug hole at (CX, CZ).
const CX = -4.2, CW = 0.65, CZ0 = -1.0, CZ = -0.5;
const TOP = BED + 0.5;
const WT = 0.12;
const R0 = TOP - WT; // roof underside
const FTOP = 1.45; // stone frame (two pillars + beam) top
const LIFT = 0.2; // how far the stone plug rises
const HOLE_Y = BED + 0.075; // the small bottom holes
const BACK_HOLES = [CX - 0.36, CX, CX + 0.36]; // in the back wall (x)
const SIDE_HOLES = [-0.72, -0.3]; // in the -x wall (z)
const PROF = [[XI, BED], [XC0, CREST], [XC1, CREST], [XO, TY1]]; // the bund's surface, inner toe → outer toe

function pbox(x0, x1, y0, y1, z0, z1, m, parent, shadow = true) {
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  const g = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0);
  g.translate(cx, (y0 + y1) / 2, cz);
  worldUV(g);
  g.translate(-cx, -y0, -cz);
  const o = mesh(g, m, shadow);
  o.position.set(cx, y0, cz);
  if (parent) parent.add(o);
  return o;
}


export function kumizhiSluice() {
  const M = mats(), out = new THREE.Group(), g = new THREE.Group();
  out.add(g);
  const x0 = CX - CW, x1 = CX + CW, z1 = 0;
  const floor = pbox(x0, x1, TY0 - 0.001, TY0 + 0.05, CZ0, z1, M.stone, g);
  const walls = [];
  // Back wall (z = CZ0): solid below the bed, three small holes at bed level, solid above.
  const bw = new THREE.Group();
  pbox(x0, x1, TY0, BED, CZ0, CZ0 + WT, M.stone, bw);
  const hw = 0.2;
  const edges = [x0, ...BACK_HOLES.flatMap((h) => [h - hw / 2, h + hw / 2]), x1];
  for (let i = 0; i < edges.length; i += 2) pbox(edges[i], edges[i + 1], BED, BED + 0.15, CZ0, CZ0 + WT, M.stone, bw);
  pbox(x0, x1, BED + 0.15, R0, CZ0, CZ0 + WT, M.stone, bw);
  g.add(bw);
  walls.push(bw);
  // -x wall (along z): two small holes.
  const sw = new THREE.Group();
  pbox(x0, x0 + WT, TY0, BED, CZ0 + WT, z1, M.stone, sw);
  const ez = [CZ0 + WT, ...SIDE_HOLES.flatMap((h) => [h - hw / 2, h + hw / 2]), z1];
  for (let i = 0; i < ez.length; i += 2) pbox(x0, x0 + WT, BED, BED + 0.15, ez[i], ez[i + 1], M.stone, sw);
  pbox(x0, x0 + WT, BED + 0.15, R0, CZ0 + WT, z1, M.stone, sw);
  g.add(sw);
  walls.push(sw);
  // +x wall: the tunnel mouth at the bottom (strip HZ0…0).
  const ew = new THREE.Group();
  pbox(x1 - WT, x1, TY0, R0, CZ0 + WT, HZ0, M.stone, ew);
  pbox(x1 - WT, x1, TY1, R0, HZ0, z1, M.stone, ew);
  g.add(ew);
  walls.push(ew);
  // Roof slabs round the square top hole (half size HH at CX, CZ).
  const HH = 0.17;
  const roof = new THREE.Group();
  pbox(x0, CX - HH, R0, TOP, CZ0, z1, M.stone, roof);
  pbox(CX + HH, x1, R0, TOP, CZ0, z1, M.stone, roof);
  pbox(CX - HH, CX + HH, R0, TOP, CZ0, CZ - HH, M.stone, roof);
  pbox(CX - HH, CX + HH, R0, TOP, CZ + HH, z1, M.stone, roof);
  g.add(roof);
  // Plug (kumizh): a stone knob, its cone sitting in the hole; a square stone rod up through the beam.
  const plug = new THREE.Group();
  const prof = [[0.001, -0.16], [0.11, -0.16], [0.2, 0.02], [0.21, 0.06], [0.15, 0.09], [0.08, 0.13], [0.001, 0.16]].map(([r, y]) => new V2(r, y));
  const kg = new THREE.LatheGeometry(prof, 40);
  kg.computeVertexNormals();
  plug.add(mesh(kg, M.rock));
  const rodLen = FTOP + 0.3 - (TOP + 0.15);
  plug.add(Object.assign(rbox(0.09, rodLen, 0.09, M.rock, 0, 0.15 + rodLen / 2, 0, null, { bevel: 0.015 })));
  plug.add(rbox(0.46, 0.08, 0.08, M.rock, 0, 0.15 + rodLen, 0, null, { bevel: 0.02 }));
  plug.position.set(CX, TOP, CZ);
  g.add(plug);
  // Two pillars on the roof, a beam on top (the rod passes through it).
  const frame = new THREE.Group();
  for (const s of [-1, 1]) rbox(0.2, FTOP - TOP, 0.2, M.rock, CX + s * 0.47, (TOP + FTOP) / 2, CZ, frame, { bevel: 0.025, uvShift: [s * 0.3, 0.1] });
  rbox(1.3, 0.14, 0.26, M.rock, CX, FTOP + 0.07, CZ, frame, { bevel: 0.03 });
  g.add(frame);

  // A short piece of the tunnel that carries the water out under the bund, open on the front.
  const tx = x1 + 1.5;
  pbox(x1, tx, TY0 - 0.001, TY0 + 0.05, HZ0 - 0.05, 0, M.stone, g);
  pbox(x1, tx, TY1 - 0.05, TY1 + 0.04, HZ0 - 0.05, 0, M.stone, g);
  pbox(x1, tx, TY0, TY1, HZ0 - 0.06, HZ0 + 0.03, M.stone, g);
  g.position.set(-CX - 0.5, -TY0, -CZ);
  return { group: out, plug, down: TOP, lift: LIFT };
}
