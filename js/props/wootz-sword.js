/** A wootz (உருக்கு) steel sword with the watered pattern: from Short 35. */
import { THREE, V3, lerp, clamp01, hash } from "/core.js";
import { pbr, metal, METAL, rbox, worldUV } from "/kit/real.js";
import { mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

function mesh(g, m, scene = null, shadow = true) {
  const o = new THREE.Mesh(g, m);
  o.castShadow = o.receiveShadow = shadow;
  if (scene) scene.add(o);
  return o;
}

function cylUV(geo, R) {
  const p = geo.attributes.position, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    uv[i * 2] = Math.atan2(p.getX(i), p.getZ(i)) * R;
    uv[i * 2 + 1] = p.getY(i) + Math.hypot(p.getX(i), p.getZ(i)) * 0.6;
  }
  geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  return geo;
}
/** Hand-made unevenness: moves the vertices by smooth 3D waves (amp m, freq 1/m), new normals, new UVs. */
function org(geo, amp, freq, seed = 0, R = 0) {
  for (const a of ["uv", "normal"]) if (geo.attributes[a]) geo.deleteAttribute(a);
  const g = mergeVertices(geo, 1e-5);
  const p = g.attributes.position;
  const n = (x, y, z, s) => Math.sin(x * freq + s) * Math.cos(y * freq * 1.27 + s * 2.1) + 0.6 * Math.sin(z * freq * 1.9 + s * 1.3 + x * freq * 0.8) + 0.35 * Math.sin((x - y + z) * freq * 3.7 + s * 3.3);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    p.setXYZ(i, x + amp * n(x, y, z, seed + 1), y + amp * 0.7 * n(y, z, x, seed + 4), z + amp * n(z, x, y, seed + 7));
  }
  g.computeVertexNormals();
  return R ? cylUV(g, R) : worldUV(g);
}

// ───────────── noise + the wootz pattern ─────────────
let TAB = null;
/** Value noise on a lattice that repeats every (px, py) cells: tileable textures. */
function vn(x, y, px, py, s) {
  if (!TAB) {
    TAB = new Float32Array(65536);
    for (let i = 0; i < 65536; i++) TAB[i] = hash(i, 11);
  }
  const xi = Math.floor(x), yi = Math.floor(y);
  let fx = x - xi, fy = y - yi;
  fx = fx * fx * fx * (fx * (fx * 6 - 15) + 10);
  fy = fy * fy * fy * (fy * (fy * 6 - 15) + 10);
  const g = (a, b) => TAB[((((a % px) + px) % px) + (((b % py) + py) % py) * 251 + s * 7919) & 65535];
  const a = g(xi, yi), b = g(xi + 1, yi), c = g(xi, yi + 1), d = g(xi + 1, yi + 1);
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
}
function fbm(u, v, px, py, s, oct = 4) {
  let sum = 0, amp = 0.5, q = 0;
  for (let i = 0; i < oct; i++) {
    sum += amp * vn(u * px, v * py, px, py, s + i * 3);
    q += amp;
    amp *= 0.5;
    px *= 2;
    py *= 2;
  }
  return sum / q;
}
/** A canvas texture from a per-pixel function f(u, v) → [r, g, b] 0–255. */
function pixels(S, f, color = true) {
  const c = document.createElement("canvas");
  c.width = c.height = S;
  const g = c.getContext("2d"), img = g.createImageData(S, S);
  for (let y = 0; y < S; y++)
    for (let x = 0; x < S; x++) {
      const [r, gg, b] = f(x / S, y / S), i = (y * S + x) * 4;
      img.data[i] = r;
      img.data[i + 1] = gg;
      img.data[i + 2] = b;
      img.data[i + 3] = 255;
    }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = color ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.anisotropy = 8;
  return t;
}
const sstep = (a, b, x) => {
  const f = clamp01((x - a) / (b - a));
  return f * f * (3 - 2 * f);
};
let WZ = null;
/** The watered-steel pattern: pale carbide lines meandering over dark steel, broken into fine grains. */
function wootzMap() {
  return (WZ ??= pixels(1024, (u, v) => {
    const w1 = fbm(u, v, 3, 3, 1, 3), w2 = fbm(u, v, 12, 18, 21, 3), w3 = fbm(u, v, 5, 7, 33, 3);
    const h = v * 13 + 5.4 * w1 + 2.2 * w3 + 0.75 * w2;
    const b1 = 0.5 + 0.5 * Math.sin(h * Math.PI * 2);
    const b2 = 0.5 + 0.5 * Math.sin((h * 2.6 + 2.4 * w2 + u * 2) * Math.PI * 2);
    const gr = vn(u * 200, v * 250, 200, 250, 41);
    let l = (0.6 * sstep(0.4, 1, b1) + 0.36 * sstep(0.45, 1, b2)) * (0.6 + 0.8 * sstep(0.3, 0.7, w3));
    l = clamp01(l * (0.62 + 0.62 * gr) + 0.05 * gr);
    return [lerp(62, 222, l), lerp(66, 225, l), lerp(73, 230, l)];
  }));
}

const GEO = new Map();
const memo = (key, f) => GEO.get(key) ?? (GEO.set(key, f()), GEO.get(key));

function bladeGeo(L = 0.82, WD = 0.04, curv = 0.5, T = 0.006) {
  return memo(`blade${L}|${WD}|${curv}`, () => {
    const N = 160, M = 10, pos = [], uv = [], idx = [];
    const path = [[0, 0, 0]];
    for (let i = 1; i <= N; i++) {
      const th = curv * Math.pow(i / N, 1.6), q = path[i - 1];
      path.push([q[0] + (Math.cos(th) * L) / N, q[1] + (Math.sin(th) * L) / N, th]);
    }
    for (const side of [1, -1]) {
      const base = pos.length / 3;
      for (let i = 0; i <= N; i++) {
        const s = i / N, [x, y, th] = path[i], tp = 1 - 0.18 * s, e = clamp01((s - 0.885) / 0.115);
        const top = (WD / 2) * tp, bot = lerp((-WD / 2) * tp, top, Math.pow(e, 2.1));
        for (let j = 0; j <= M; j++) {
          const q = j / M, off = lerp(bot, top, q), l = Math.abs(q * 2 - 1);
          const z = side * (T / 2) * (1 - Math.pow(l, 2.4)) * Math.min(1, (1 - s) * 14 + 0.06);
          pos.push(x - Math.sin(th) * off, y + Math.cos(th) * off, z);
          uv.push(s * L, off);
        }
      }
      for (let i = 0; i < N; i++)
        for (let j = 0; j < M; j++) {
          const a = base + i * (M + 1) + j, b = a + M + 1;
          if (side > 0) idx.push(a, b, a + 1, b, b + 1, a + 1);
          else idx.push(a, a + 1, b, b, a + 1, b + 1);
        }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    g.userData.path = path;
    return g;
  });
}


export function wootzSword() {
  const g = new THREE.Group(), SW = new THREE.Group();
  const map = wootzMap().clone();
  map.repeat.set(1 / 0.062, 1 / 0.062);
  map.userData.mimeType = "image/jpeg";
  const steel = new THREE.MeshStandardMaterial({ map, roughness: 0.34, metalness: 0.8 });
  const brass = metal(METAL.brass, { roughness: 0.35, scratches: "rust_coarse_01", tile: 0.1 });
  const horn = new THREE.MeshPhysicalMaterial({ color: 0x24140c, roughness: 0.35, clearcoat: 0.6 });
  mesh(bladeGeo(0.78, 0.036, 0.62), steel, SW);
  // Hilt: brass crossguard with ball ends, a dark horn grip that hooks at the end.
  mesh(new THREE.CapsuleGeometry(0.0075, 0.1, 8, 20), brass, SW).position.set(-0.006, 0, 0);
  for (const s of [-1, 1]) mesh(new THREE.SphereGeometry(0.012, 20, 14), brass, SW).position.set(-0.006, s * 0.06, 0);
  mesh(org(new RoundedBoxGeometry(0.06, 0.03, 0.017, 4, 0.006), 0.0002, 50, 1), brass, SW);
  mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new V3(-0.01, 0, 0), new V3(-0.05, 0.001, 0), new V3(-0.09, -0.002, 0), new V3(-0.115, -0.014, 0), new V3(-0.123, -0.036, 0)]), 40, 0.0135, 18), horn, SW);
  mesh(new THREE.SphereGeometry(0.0155, 20, 14), brass, SW).position.set(-0.124, -0.04, 0);
  // A low wooden stand with two forked rests.
  const wood = pbr("raw_wooden_floor_01", { tile: 0.5, color: 0x8a6040 });
  rbox(0.62, 0.035, 0.16, wood, 0, 0.0175, 0, g, { bevel: 0.008 });
  for (const [x, h] of [[-0.2, 0.15], [0.2, 0.233]]) {
    rbox(0.03, h, 0.05, wood, x, 0.03 + h / 2, 0, g, { bevel: 0.006, uvShift: [x, 0.3] });
    for (const z of [-1, 1]) rbox(0.03, 0.05, 0.012, wood, x, 0.05 + h, z * 0.019, g, { bevel: 0.004 });
  }
  SW.position.set(-0.32, 0.21, 0);
  g.add(SW);
  return { group: g, sword: SW };
}
