/** Prism, eye, air molecules, tree, house, sun and cloud: from Short 23 (why the sky is blue, not violet). */
import { THREE, lerp, clamp01, hash } from "/core.js";
import { pbr, rbox, worldUV } from "/kit/real.js";
import { V3, std, mesh, box, group, tex } from "/kit/shapes-a.js";

const GEO = new Map();
const cached = (key, make) => {
  if (!GEO.has(key)) GEO.set(key, make());
  return GEO.get(key);
};
/** Concatenate geometries (position, normal, uv; indexed or not) into one indexed geometry. */
function mergeGeos(list) {
  let nv = 0, ni = 0;
  for (const g of list) {
    nv += g.attributes.position.count;
    ni += g.index ? g.index.count : g.attributes.position.count;
  }
  const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), uv = new Float32Array(nv * 2), idx = new Uint32Array(ni);
  let ov = 0, oi = 0;
  for (const g of list) {
    const c = g.attributes.position.count;
    pos.set(g.attributes.position.array, ov * 3);
    nor.set(g.attributes.normal.array, ov * 3);
    if (g.attributes.uv) uv.set(g.attributes.uv.array, ov * 2);
    if (g.index) {
      for (let i = 0; i < g.index.count; i++) idx[oi + i] = g.index.array[i] + ov;
      oi += g.index.count;
    } else {
      for (let i = 0; i < c; i++) idx[oi + i] = ov + i;
      oi += c;
    }
    ov += c;
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  out.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
  out.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  out.setIndex(new THREE.BufferAttribute(idx, 1));
  return out;
}
const RAINBOW7 = [0xff2b1c, 0xff7d14, 0xffd61f, 0x2ed24e, 0x2a8cff, 0x3f44ff, 0x8c3cff];
const basic = (color, o = {}) => new THREE.MeshBasicMaterial({ color, ...o });

/** A glass prism on a board: white light goes in, seven colours come out and land on a card. */
export function glassPrism() {
  const out = group(), TOP = 0.05, BY = TOP + 0.2;
  rbox(1.9, 0.05, 0.95, pbr("raw_wooden_floor_01", { tile: 0.9, color: 0xb89470 }), 0.2, 0.025, 0.1, out, { bevel: 0.012 });
  const glass = new THREE.MeshPhysicalMaterial({ color: 0xdff2ff, roughness: 0.03, clearcoat: 1, clearcoatRoughness: 0.02, transparent: true, opacity: 0.42, depthWrite: false, side: THREE.DoubleSide });
  const R = 0.3 / Math.sqrt(3), tri = new THREE.CylinderGeometry(R, R, 0.4, 3, 1), prism = group(out, mesh(tri, glass));
  prism.rotation.y = Math.PI;
  prism.position.y = TOP + 0.2;
  // Bright edges, so the glass is easy to see.
  const edge = std(0xffffff, { roughness: 0.15 }), P = [0, 1, 2].map((i) => [Math.sin((i * 2 * Math.PI) / 3) * R, Math.cos((i * 2 * Math.PI) / 3) * R]);
  P.forEach(([x, z], i) => {
    const e = mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.4, 8), edge, false);
    e.position.set(x, 0, z);
    prism.add(e);
    const [x2, z2] = P[(i + 1) % 3];
    for (const y of [-0.2, 0.2]) {
      const h = mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.3, 8), edge, false);
      h.position.set((x + x2) / 2, y, (z + z2) / 2);
      h.quaternion.setFromUnitVectors(new V3(0, 1, 0), new V3(x2 - x, 0, z2 - z).normalize());
      prism.add(h);
    }
  });
  // In through the left face, out of the right one; red bends least, violet most (wider than in real life).
  const beam = (a, b, r, mat) => { const d = b.clone().sub(a), g = group(out), m = mesh(new THREE.CylinderGeometry(r, r, d.length(), 12).translate(0, d.length() / 2, 0), mat, false); m.quaternion.setFromUnitVectors(new V3(0, 1, 0), d.normalize()); g.position.copy(a); g.add(m); return g; };
  const E = new V3(-0.075, BY, -0.0433), X0 = new V3(0.075, BY, -0.0433), a0 = THREE.MathUtils.degToRad(18.6);
  const S0 = E.clone().addScaledVector(new V3(Math.cos(a0), 0, -Math.sin(a0)), -0.66);
  const white = basic(0xffffff), light = beam(S0, E, 0.011, white), inside = beam(E, X0, 0.009, white);
  const ac = THREE.MathUtils.degToRad(24), n = new V3(Math.cos(ac), 0, Math.sin(ac)), C = X0.clone().addScaledVector(n, 0.78);
  const card = rbox(0.03, 0.4, 0.5, std(0xf4f1ea, { roughness: 0.85 }), C.x, TOP + 0.2, C.z, out, { bevel: 0.008 });
  card.rotation.y = -ac;
  const step = THREE.MathUtils.degToRad(20 / 6), phi0 = THREE.MathUtils.degToRad(14);
  const hit = (phi) => { const d = new V3(Math.cos(phi), 0, Math.sin(phi)); return d.multiplyScalar((0.78 - 0.017) / d.dot(n)); };
  const rays = RAINBOW7.map((hex, i) => {
    const p1 = hit(phi0 + (i - 0.5) * step), p2 = hit(phi0 + (i + 0.5) * step), h = 0.014;
    // A flat wedge of light with a band of colour on the card at its end.
    const v = [[0, h / 3, 0], [p1.x, h, p1.z], [p2.x, h, p2.z], [0, -h / 3, 0], [p1.x, -h, p1.z], [p2.x, -h, p2.z]], g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute([0, 2, 1, 3, 4, 5, 0, 1, 4, 0, 4, 3, 0, 5, 2, 0, 3, 5, 1, 2, 5, 1, 5, 4].flatMap((q) => v[q]), 3));
    g.computeVertexNormals();
    const col = new THREE.Color(hex), ray = group(out, mesh(g, basic(col, { side: THREE.DoubleSide }), false));
    const w = p1.distanceTo(p2), spot = mesh(new THREE.BoxGeometry(0.004, 0.12, w * 1.01), basic(col), false);
    spot.position.copy(p1).add(p2).multiplyScalar(0.5);
    spot.rotation.y = -ac;
    ray.add(spot);
    ray.position.copy(X0);
    return ray;
  });
  return { group: out, prism, light, inside, rays };
}

function eyeTextures() {
    // Sclera (a sphere turned so its pole is the front): canvas top = round the iris, bottom = the back.
    // Off-white, pinker towards the back, fine red veins reaching in from the back.
    const sc = document.createElement("canvas");
    sc.width = 1024;
    sc.height = 512;
    const g = sc.getContext("2d");
    const gr = g.createLinearGradient(0, 0, 0, 512);
    gr.addColorStop(0, "#f8f4f0");
    gr.addColorStop(0.35, "#f3ebe5");
    gr.addColorStop(1, "#e2b4a6");
    g.fillStyle = gr;
    g.fillRect(0, 0, 1024, 512);
    for (let i = 0; i < 30; i++) {
      let x = hash(i, 1) * 1024, y = 512;
      g.strokeStyle = `rgba(185,45,45,${0.25 + 0.3 * hash(i, 5)})`;
      g.lineWidth = 1.2 + hash(i, 2) * 2;
      g.beginPath();
      g.moveTo(x, y);
      const n = 6 + Math.floor(hash(i, 6) * 6);
      for (let s = 0; s < n; s++) {
        x += (hash(i * 13 + s, 3) - 0.5) * 50;
        y -= 22 + hash(i * 13 + s, 4) * 26;
        g.lineTo(x, y);
      }
      g.stroke();
    }
    const scTex = new THREE.CanvasTexture(sc);
    scTex.colorSpace = THREE.SRGBColorSpace; scTex.userData.mimeType = "image/jpeg";
    // Iris: brown fibres, a dark rim, a black pupil.
    const ir = document.createElement("canvas");
    ir.width = ir.height = 512;
    const h = ir.getContext("2d");
    const ig = h.createRadialGradient(256, 256, 40, 256, 256, 256);
    ig.addColorStop(0, "#3a2210");
    ig.addColorStop(0.35, "#7a4a22");
    ig.addColorStop(0.7, "#5a3418");
    ig.addColorStop(0.93, "#2a170a");
    ig.addColorStop(1, "#1a0d05");
    h.fillStyle = ig;
    h.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 260; i++) {
      const a = (i / 260) * Math.PI * 2 + hash(i, 5) * 0.03;
      const r0 = 90 + hash(i, 6) * 20, r1 = 200 + hash(i, 7) * 50;
      h.strokeStyle = hash(i, 8) < 0.5 ? "rgba(200,140,70,.35)" : "rgba(40,20,8,.35)";
      h.lineWidth = 1 + hash(i, 9) * 2;
      h.beginPath();
      h.moveTo(256 + Math.cos(a) * r0, 256 + Math.sin(a) * r0);
      h.lineTo(256 + Math.cos(a + 0.05) * r1, 256 + Math.sin(a + 0.05) * r1);
      h.stroke();
    }
    h.fillStyle = "#050404";
    h.beginPath();
    h.arc(256, 256, 84, 0, Math.PI * 2);
    h.fill();
    const irTex = new THREE.CanvasTexture(ir);
    irTex.colorSpace = THREE.SRGBColorSpace; irTex.userData.mimeType = "image/jpeg";
  return { scTex, irTex };
}
/** The eye: white, iris, a pupil that opens and closes, the clear cornea in front. */
export function humanEye() {
  const out = group(), eye = group(out), T = eyeTextures(), thH = Math.asin(0.21 / 0.5);
  const sclera = mesh(new THREE.SphereGeometry(0.5, 56, 40, 0, Math.PI * 2, thH, Math.PI - thH), new THREE.MeshPhysicalMaterial({ map: T.scTex, roughness: 0.35, clearcoat: 1, clearcoatRoughness: 0.04 }));
  sclera.rotation.x = Math.PI / 2;
  const iris = mesh(new THREE.CircleGeometry(0.215, 56), new THREE.MeshStandardMaterial({ map: T.irTex, roughness: 0.55 }), false);
  iris.position.z = 0.5 * Math.cos(thH) - 0.012;
  const pupil = mesh(new THREE.CircleGeometry(0.071, 40), basic(0x050404), false);
  pupil.position.z = iris.position.z + 0.003;
  const th = Math.asin(0.21 / 0.27);
  const cornea = mesh(new THREE.SphereGeometry(0.27, 40, 20, 0, Math.PI * 2, 0, th), new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0, clearcoat: 1, clearcoatRoughness: 0, transparent: true, opacity: 0.12, depthWrite: false }), false);
  cornea.rotation.x = Math.PI / 2;
  cornea.position.z = 0.452 - 0.27 * Math.cos(th);
  eye.add(sclera, iris, pupil, cornea);
  eye.position.y = 0.5;
  return { group: out, eye, pupil };
}

/** Five air molecules, two atoms each: four nitrogen (white) and one oxygen (red), as in real air. */
export function airMolecules() {
  const out = group(), g = new THREE.SphereGeometry(0.1, 24, 16), M = [0xdde5ef, 0xd9574a].map((c) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.26, clearcoat: 1, clearcoatRoughness: 0.08 }));
  const molecules = [[-0.36, 0.2, 0.05], [0.33, 0.26, 0.12], [0, 0.5, -0.08], [-0.33, 0.78, 0], [0.34, 0.8, 0.02]].map(([x, y, z], i) => {
    const m = group(out);
    for (const s of [-1, 1]) { const a = mesh(g, M[i === 2 ? 1 : 0]); a.position.x = s * 0.066; m.add(a); }
    m.position.set(x, y, z);
    m.rotation.set(hash(i, 2) * 2, hash(i, 3) * 3, hash(i, 1) * 3);
    return m;
  });
  return { group: out, molecules };
}

function treeGeo() {
  return cached("tree", () => {
    const blobs = [[0, 5.0, 0, 2.2], [1.6, 4.4, 0.5, 1.7], [-1.5, 4.5, -0.4, 1.8], [0.4, 4.3, -1.6, 1.7], [-0.5, 4.2, 1.6, 1.7], [0.2, 6.2, 0.2, 1.6], [1.2, 5.7, -0.9, 1.4], [-1.1, 5.8, 0.9, 1.4]];
    const parts = blobs.map(([x, y, z, r], b) => {
      const s = new THREE.SphereGeometry(r, 22, 14);
      const p = s.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const vx = p.getX(i), vy = p.getY(i), vz = p.getZ(i);
        const n = 1 + 0.1 * Math.sin(vx * 3.1 + b) * Math.sin(vy * 2.7 + 1.3) + 0.07 * Math.sin(vz * 4.3 + vx * 1.7 + b * 2);
        p.setXYZ(i, x + vx * n, y + vy * n * 0.85, z + vz * n);
      }
      s.computeVertexNormals();
      return s;
    });
    const trunk = new THREE.CylinderGeometry(0.24, 0.36, 3.6, 10);
    trunk.translate(0, 1.8, 0);
    return { canopy: worldUV(mergeGeos(parts)), trunk };
  });
}
export function greenTree() {
  const out = group(), G = treeGeo();
  const crown = group(out, mesh(G.canopy, pbr("forest_leaves_02", { tile: 1.3, color: 0xa6d470 })));
  // Sways about the top of the trunk.
  G.canopy.translate(0, -3.2, 0);
  crown.position.y = 3.2;
  out.add(mesh(G.trunk, pbr("bark_brown_02", { repeat: [1, 2], color: 0xa89484 })));
  return { group: out, crown };
}

/** The small house, with the door and windows it only hints at in the Short. */
export function smallHouse() {
  const out = group(), g = group(out), wall = std(0xfff3e0, { roughness: 0.8 }), red = std(0xe2456a, { roughness: 0.6 }), wood = std(0x8a5a32, { roughness: 0.8 }), white = std(0xffffff, { roughness: 0.5 }), glass = std(0x7cc4f2, { roughness: 0.15 });
  box(0.9, 0.7, 0.8, wall, 0, 0.35, 0, g);
  box(0.96, 0.05, 0.86, std(0xb9ab98, { roughness: 0.9 }), 0, 0.025, 0, g);
  const roof = group(g), r = mesh(new THREE.ConeGeometry(0.75, 0.5, 4), red);
  r.position.y = 0.25;
  r.rotation.y = Math.PI / 4;
  box(0.12, 0.3, 0.12, wood, 0.22, 0.3, -0.05, roof);
  roof.add(r);
  roof.position.y = 0.7;
  const door = group(g);
  box(0.18, 0.4, 0.03, wood, 0.09, 0.2, 0, door);
  const knob = mesh(new THREE.SphereGeometry(0.014, 12, 8), std(0xffc531, { roughness: 0.3, metalness: 0.4 }));
  knob.position.set(0.15, 0.2, 0.022);
  door.add(knob);
  door.position.set(-0.09, 0.05, 0.402);
  box(0.24, 0.46, 0.012, white, 0, 0.27, 0.4, g);
  box(0.18, 0.4, 0.004, std(0x3b2a20, { roughness: 0.9 }), 0, 0.25, 0.4055, g); // the dark doorway
  const win = (x, y, z, ry) => {
    const w = group(g);
    box(0.2, 0.2, 0.02, white, 0, 0, 0, w);
    box(0.16, 0.16, 0.026, glass, 0, 0, 0, w);
    box(0.016, 0.16, 0.032, white, 0, 0, 0, w);
    box(0.16, 0.016, 0.032, white, 0, 0, 0, w);
    w.position.set(x, y, z);
    w.rotation.y = ry;
  };
  for (const x of [-0.29, 0.29]) win(x, 0.42, 0.402, 0);
  for (const s of [1, -1]) for (const z of [-0.18, 0.18]) win(s * 0.452, 0.42, z, Math.PI / 2);
  return { group: out, house: g, roof, door };
}

export function toySun() {
  const out = group(), g = group(out), sun = std(0xffc61a, { roughness: 0.4, emissive: 0xffa000, emissiveIntensity: 0.45 }), orange = std(0xff8a1f, { roughness: 0.4, emissive: 0xff6a00, emissiveIntensity: 0.3 });
  g.add(mesh(new THREE.SphereGeometry(0.5, 40, 26), sun));
  const ring = mesh(new THREE.TorusGeometry(0.64, 0.035, 12, 72), orange);
  g.add(ring);
  g.position.y = 0.68;
  return { group: out, sun: g, ring };
}

export function toyCloud() {
  const out = group(), g = group(out), white = std(0xffffff, { roughness: 1 }), puffs = [];
  for (const [x, y, z, r] of [[-0.66, 0, 0, 0.24], [-0.34, 0.14, -0.04, 0.33], [0.06, 0.24, 0, 0.42], [0.45, 0.1, -0.03, 0.31], [0.74, -0.01, 0.02, 0.22], [-0.16, -0.03, 0.2, 0.28], [0.26, -0.04, 0.2, 0.27]]) {
    const b = mesh(new THREE.SphereGeometry(r, 28, 20), white);
    b.position.set(x, y, z);
    b.scale.y = 0.86;
    g.add(b);
    puffs.push(b);
  }
  g.position.y = 0.3;
  return { group: out, cloud: g, puffs };
}
