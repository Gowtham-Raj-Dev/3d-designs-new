/** Train wheel on a rail joint: from Short 24 ("தடக் தடக்"). Metres. */
import { THREE } from "/core.js";
import { pbr, metal, rbox, worldUV } from "/kit/real.js";

function mesh(g, m, parent = null, shadow = true) {
  const o = new THREE.Mesh(g, m);
  o.castShadow = o.receiveShadow = shadow;
  if (parent) parent.add(o);
  return o;
}
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.7, metalness: 0, ...o });

const G = 0.874; // rail centre from the track centre
const RB = 0.01; // rail base (on a rubber pad)
const RH = 0.172, RT = RB + RH; // rail height, rail top
const R = 0.4575; // wheel radius

const GAP = 0.056;
let MAT = null;
function mats() {
  if (MAT) return MAT;
  const rust = (o) => pbr("rust_coarse_01", { tile: 0.45, color: 0x868680, metalness: 0, normalScale: 0.6, ...o });
  const shiny = (o) => metal(0xc3c6ca, { roughness: 0.34, scratches: "rust_coarse_01", tile: 0.35, ...o });
  MAT = {
    rust: rust(),
    top: shiny(),
    cut: metal(0xa9a9aa, { roughness: 0.5, scratches: "rust_coarse_01", tile: 0.2 }),
    plate: pbr("rust_coarse_01", { tile: 0.3, color: 0x7e8482, normalScale: 0.5 }),
    bolt: metal(0x5e5a56, { roughness: 0.5, metalness: 0.8 }),
    concrete: pbr("rock_01", { tile: 0.9, color: 0xc9c5bc, normalScale: 0.5 }),
    pad: std(0x1c1c1e, { roughness: 0.9 }),
    wheel: pbr("rust_coarse_01", { repeat: [5, 1.2], color: 0x86949a, normalScale: 0.45 }),
    rim: metal(0x8b8a88, { roughness: 0.55, scratches: "rust_coarse_01", repeat: [8, 1] }),
    tread: metal(0xd0d2d5, { roughness: 0.3, scratches: "rust_coarse_01", repeat: [10, 0.4] }),
  };
  return MAT;
}

const PROF = (() => {
  // Right half from the foot's middle up to the middle of the head [z, y].
  const h = [[0, 0], [0.074, 0], [0.075, 0.002], [0.075, 0.0105], [0.072, 0.0125], [0.03, 0.0215], [0.02, 0.0255], [0.0125, 0.033], [0.0088, 0.045], [0.00825, 0.06], [0.00825, 0.108], [0.0095, 0.119], [0.014, 0.1265], [0.032, 0.133], [0.0355, 0.1365], [0.036, 0.14], [0.0355, 0.159], [0.0335, 0.1645], [0.0295, 0.1685], [0.022, 0.1708], [0.011, 0.1717], [0, 0.172]];
  return [...h, ...h.slice(1, -1).reverse().map(([z, y]) => [-z, y])];
})();
/** Rail geometry from x 0 to len; stations = x positions of the rings. Groups: 0 rusty skin, 1 polished top, 2 ends. */
function railGeo(len, steps = 1, stations = null) {
  const xs = stations ?? Array.from({ length: steps + 1 }, (_, i) => (i / steps) * len);
  const n = PROF.length, nrm = [], skin = [], top = [], pos = [], nor = [], uv = [], idx = [];
  for (let j = 0; j < n; j++) {
    const a = PROF[j], b = PROF[(j + 1) % n];
    const dz = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dz, dy);
    nrm.push([dy / l, -dz / l]);
  }
  let per = 0;
  for (let j = 0; j < n; j++) {
    const a = PROF[j], b = PROF[(j + 1) % n], N = nrm[j], base = pos.length / 3;
    const mix = (q) => {
      const o = nrm[(q + n) % n];
      if (o[0] * N[0] + o[1] * N[1] < 0.6) return N;
      const s = [o[0] + N[0], o[1] + N[1]], l = Math.hypot(s[0], s[1]);
      return [s[0] / l, s[1] / l];
    };
    const na = mix(j - 1), nb = mix(j + 1), l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    for (const x of xs) {
      pos.push(x, a[1], a[0], x, b[1], b[0]);
      nor.push(0, na[1], na[0], 0, nb[1], nb[0]);
      uv.push(x, per, x, per + l);
    }
    per += l;
    const list = N[1] > 0.5 && a[1] > 0.16 && b[1] > 0.16 ? top : skin;
    for (let i = 0; i < xs.length - 1; i++) {
      const p = base + i * 2;
      list.push(p, p + 2, p + 3, p, p + 3, p + 1);
    }
  }
  const tris = THREE.ShapeUtils.triangulateShape(PROF.map(([z, y]) => new THREE.Vector2(z, y)), []);
  const ends = [];
  for (const [x, s] of [[xs[0], -1], [xs[xs.length - 1], 1]]) {
    const base = pos.length / 3;
    for (const [z, y] of PROF) {
      pos.push(x, y, z);
      nor.push(s, 0, 0);
      uv.push(z, y);
    }
    for (const [a, b, c] of tris) ends.push(...(s < 0 ? [base + a, base + b, base + c] : [base + a, base + c, base + b]));
  }
  idx.push(...skin, ...top, ...ends);
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.addGroup(0, skin.length, 0);
  g.addGroup(skin.length, top.length, 1);
  g.addGroup(skin.length + top.length, ends.length, 2);
  return g;
}

const lathe = (pts, seg = 72) => new THREE.LatheGeometry(pts.map(([r, w]) => new THREE.Vector2(r, w)), seg).rotateX(Math.PI / 2);
function wheelGeos() {
  // [radius, distance outwards from the rail centre], wound so that the normals face out.
  const outer = [[R - 0.0015, 0.049], [R - 0.005, 0.053], [R - 0.05, 0.053], [R - 0.056, 0.049]];
  const disc = [[R - 0.056, 0.049], [R - 0.062, 0.03], [R - 0.075, 0.012], [0.3, 0.0], [0.2, 0.006], [0.15, 0.016], [0.125, 0.036], [0.118, 0.066], [0.112, 0.072], [0.05, 0.072]];
  const back = [[0.05, -0.1], [0.112, -0.1], [0.118, -0.05], [0.15, -0.02], [0.3, -0.026], [R - 0.075, -0.03], [R - 0.06, -0.05], [R - 0.052, -0.072], [R - 0.045, -0.074], [R + 0.012, -0.073]];
  const tread = [[R + 0.012, -0.073], [R + 0.022, -0.068], [R + 0.0275, -0.061], [R + 0.028, -0.055], [R + 0.024, -0.048], [R + 0.013, -0.043], [R + 0.005, -0.038], [R + 0.0015, -0.03], [R, -0.01], [R - 0.0005, 0.03], [R - 0.0015, 0.049]];
  return { outer: lathe(outer.slice()), disc: lathe(disc), back: lathe(back, 48), tread: lathe(tread) };
}

let FP = null;
function fishplate(parent, x, s) {
  const M = mats();
  if (!FP) {
    // Bar section between the rail's foot and head [z, y], from the web outwards.
    const sh = new THREE.Shape([[0.01, 0.032], [0.03, 0.026], [0.034, 0.03], [0.03, 0.05], [0.025, 0.06], [0.025, 0.1], [0.03, 0.112], [0.033, 0.128], [0.03, 0.131], [0.01, 0.123]].map(([a, b]) => new THREE.Vector2(a, b)));
    const g = new THREE.ExtrudeGeometry(sh, { depth: 0.61, bevelEnabled: true, bevelSize: 0.0015, bevelThickness: 0.002, bevelSegments: 1 });
    g.rotateY(-Math.PI / 2);
    g.computeVertexNormals();
    // Shape (z, y) → world (-x' …): after the turn the bar runs along -x, its section faces +z.
    g.translate(0.305, 0, 0);
    FP = { g: worldUV(g), nut: new THREE.CylinderGeometry(0.019, 0.019, 0.02, 6).rotateX(Math.PI / 2), w: new THREE.CylinderGeometry(0.023, 0.023, 0.004, 20).rotateX(Math.PI / 2), rod: new THREE.CylinderGeometry(0.0115, 0.0115, 0.028, 14).rotateX(Math.PI / 2) };
  }
  const grp = new THREE.Group();
  for (const side of [1, -1]) {
    const h = new THREE.Group();
    mesh(FP.g, M.plate, h);
    for (const bx of [-0.225, -0.085, 0.085, 0.225]) {
      mesh(FP.w, M.bolt, h).position.set(bx, 0.08, 0.027);
      const n = mesh(FP.nut, M.bolt, h);
      n.position.set(bx, 0.08, 0.037);
      n.rotation.z = bx * 9;
      mesh(FP.rod, M.bolt, h).position.set(bx, 0.08, 0.05);
    }
    if (side < 0) h.rotation.y = Math.PI;
    grp.add(h);
  }
  grp.position.set(x, RB, s * G);
  parent.add(grp);
  return grp;
}


export function trainWheel() {
  const M = mats(), g = new THREE.Group(), track = new THREE.Group();
  track.position.z = -G; // the rail runs through the middle
  g.add(track);
  for (const [a, b] of [[-1.35, -GAP / 2], [GAP / 2, 1.35]]) {
    const r = mesh(railGeo(b - a), [M.rust, M.top, M.cut], track);
    r.position.set(a, RB, G);
  }
  fishplate(track, 0, 1);
  for (const x of [-0.9, -0.3, 0.3, 0.9]) {
    rbox(0.24, 0.16, 0.8, M.concrete, x, -0.08, 0, g, { bevel: 0.025, uvShift: [x, 0] });
    rbox(0.2, 0.012, 0.18, M.pad, x, 0.005, 0, g, { bevel: 0.003 });
  }
  const wheel = new THREE.Group(), W = wheelGeos();
  for (const [geo, mat] of [[W.outer, M.rim], [W.disc, M.wheel], [W.back, M.wheel], [W.tread, M.tread]]) {
    mat.side = THREE.DoubleSide;
    mesh(geo, mat, wheel);
  }
  mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.42, 32).rotateX(Math.PI / 2), M.bolt, wheel).position.z = -0.09;
  mesh(new THREE.CylinderGeometry(0.095, 0.105, 0.05, 32).rotateX(Math.PI / 2), M.rim, wheel).position.z = 0.09;
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.02, 6).rotateX(Math.PI / 2), M.bolt, wheel).position.set(Math.cos(a) * 0.075, Math.sin(a) * 0.075, 0.12);
    mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.03, 20).rotateX(Math.PI / 2), M.bolt, wheel).position.set(Math.cos(a) * 0.24, Math.sin(a) * 0.24, 0);
  }
  wheel.position.y = RT + R;
  g.add(wheel);
  g.position.y = 0.16;
  const out = new THREE.Group();
  out.add(g);
  return { group: out, wheel, R, rest: RT + R };
}
