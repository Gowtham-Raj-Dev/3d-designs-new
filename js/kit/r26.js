// Copied by tools/sync-shorts.mjs from the video project: change it there.
/**
 * ex3d kit r26: an Indian 25 kV electric railway (REAL look), built from code at true size (1 unit = 1 m).
 *   railway({ curve })  broad-gauge track, ballast, land, trees, masts, cantilevers, catenary and contact wire; set({...})
 *   loco()              a WAP-7 style electric engine with three coaches; power(0–1) = its lamps
 *   pantograph()        single-arm current collector; pose(y), wear(f), snap(0–1)
 *   strip() bench() windscreen() sparks() arc() dust()
 * Rail top = y 0, the track runs along z, the train heads to +z, masts stand on +x. The camera looks towards -z, so left on
 * the picture = -x. The bottom of the contact wire is at y = HC everywhere; the strip's top meets it there in every shot.
 */
import { THREE, V3, lerp, clamp01, hash, ease } from "/core.js";
import { pbr, metal, worldUV, rbox } from "/kit/real.js";
const trees = null, tufts = null; // the land is not in the web copy
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

const PI = Math.PI;
export const HC = 5.6, SPAN = 9, PER = SPAN * 2, MX = 2.95, ROOF = 3.8, GR = 0.874;
export const G = (p) => { const g = new THREE.Group(); p?.add(g); return g; };
export const add = (geo, mat, p, pos = null, sh = true) => { const m = new THREE.Mesh(geo, mat); m.castShadow = m.receiveShadow = sh; if (pos) m.position.set(...pos); p?.add(m); return m; };
const O3 = new THREE.Object3D(), Y1 = new V3(0, 1, 0), DV = new V3(), COL = new THREE.Color();
const inst = (geo, mat, n, p, sh = true) => { const m = new THREE.InstancedMesh(geo, mat, n); m.castShadow = m.receiveShadow = sh; m.frustumCulled = false; p?.add(m); return m; };
const setI = (m, i, p, r = [0, 0, 0], s = 1) => { O3.position.set(...p); O3.rotation.set(...r); Array.isArray(s) ? O3.scale.set(...s) : O3.scale.setScalar(s); O3.updateMatrix(); m.setMatrixAt(i, O3.matrix); };
/** Puts a unit cylinder (or mesh whose length is 1 along y, base at 0) from a to b. */
const barM = (a, b, r = 1) => { DV.subVectors(b, a); const l = DV.length() || 1e-6; O3.position.copy(a); O3.quaternion.setFromUnitVectors(Y1, DV.divideScalar(l)); O3.scale.set(r, l, r); O3.updateMatrix(); return O3.matrix; };
const bar = (m, a, b, r = 1) => { barM(a, b, r); m.position.copy(O3.position); m.quaternion.copy(O3.quaternion); m.scale.copy(O3.scale); };
const clean = (g) => { const q = g.index ? g.toNonIndexed() : g; for (const a of Object.keys(q.attributes)) if (!["position", "normal", "uv"].includes(a)) q.deleteAttribute(a); q.groups = []; return q; };
/** Many shapes as one mesh. */
class Pile {
  list = [];
  put(g, x = 0, y = 0, z = 0, r = null, s = null) { const q = clean(g).applyMatrix4(new THREE.Matrix4().compose(new V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(...(r ?? [0, 0, 0]))), new V3(...(s ?? [1, 1, 1])))); this.list.push(q); return this; }
  box(w, h, d, x, y, z, b = 0.01, r = null) { return this.put(worldUV(new RoundedBoxGeometry(w, h, d, 1, Math.min(b, w / 2.1, h / 2.1, d / 2.1))), x, y, z, r); }
  rod(a, b, r, seg = 12, r2 = r) { const g = new THREE.CylinderGeometry(r2, r, 1, seg).translate(0, 0.5, 0); barM(new V3(...a), new V3(...b)); this.list.push(clean(g).applyMatrix4(O3.matrix)); return this; }
  tube(pts, r, n = 40, seg = 10) { this.list.push(clean(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new V3(...p))), n, r, seg))); return this; }
  geo() { return mergeGeometries(this.list); }
  mesh(mat, p, sh = true) { return add(this.geo(), mat, p, null, sh); }
}
const helix = (r, h, turns, wire) => { const pts = []; for (let i = 0; i <= turns * 14; i++) { const u = i / (turns * 14), a = u * PI * 2 * turns; pts.push(new V3(Math.cos(a) * r, u * h, Math.sin(a) * r)); } return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), turns * 11, wire, 5); };
const canvas = (w, h, draw) => { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
/** Dirt on painted metal: faint streaks, dust and specks. */
const grime = (c, w, h, k = 1, seed = 1) => { for (let i = 0; i < 260 * k; i++) { const x = hash(i, seed) * w, y = hash(i, seed + 1) * h, l = (0.05 + hash(i, seed + 2) * 0.35) * h, g = c.createLinearGradient(0, y, 0, y + l), a = 0.03 + hash(i, seed + 3) * 0.1; g.addColorStop(0, `rgba(62,50,38,${a})`); g.addColorStop(1, "rgba(62,50,38,0)"); c.fillStyle = g; c.fillRect(x, y, 1 + hash(i, seed + 4) * 7, l); } for (let i = 0; i < 2600 * k; i++) { c.fillStyle = `rgba(${hash(i, 9) > 0.5 ? "40,30,22" : "190,170,140"},${0.05 + hash(i, seed + 5) * 0.14})`; const s = 0.6 + hash(i, seed + 6) * 2; c.fillRect(hash(i, seed + 7) * w, h * hash(i, seed + 8), s, s); } };

let MT = null;
export function mats() {
  if (MT) return MT;
  const std = (color, roughness = 0.7, metalness = 0, o = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness, ...o }), phys = (color, roughness, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness, ...o });
  return (MT = {
    rust: pbr("rust_coarse_01", { tile: 0.5, color: 0x8a837c, normalScale: 0.6 }), top: metal(0xd2d5d8, { roughness: 0.28, scratches: "rust_coarse_01", tile: 0.4 }),
    concrete: pbr("rock_01", { tile: 0.9, color: 0xcfcbc2, normalScale: 0.5 }), stone: pbr("rock_boulder_dry", { tile: 0.12, color: 0xa7a19a }), bed: pbr("rock_boulder_dry", { tile: 0.45, color: 0x80786f }),
    galv: metal(0xa9adad, { roughness: 0.62, scratches: "rust_coarse_01", tile: 0.6, metalness: 0.75 }), tube: metal(0xb4b8b8, { roughness: 0.5, metalness: 0.85 }),
    porc: phys(0x5a2413, 0.24, { clearcoat: 1, clearcoatRoughness: 0.12 }), copper: metal(0xf0ab7a, { roughness: 0.38 }), bronze: metal(0x7a6a50, { roughness: 0.5 }),
    frame: std(0x2e3134, 0.6, 0.35), black: std(0x141516, 0.7), rubber: std(0x0c0c0d, 0.85), grey: pbr("rock_01", { tile: 1.6, color: 0x8d9396, normalScale: 0.1 }), roof: pbr("rock_01", { tile: 1.3, color: 0x9ea3a3, normalScale: 0.12, roughness: 0.8 }),
    red: phys(0x9c1a18, 0.42, { clearcoat: 0.4, clearcoatRoughness: 0.3 }), white: phys(0xe2dfd8, 0.42, { clearcoat: 0.4 }), glass: phys(0x0b1114, 0.05, { clearcoat: 1, envMapIntensity: 1.3 }), alu: metal(0xc4c8ca, { roughness: 0.42, scratches: "rust_coarse_01", tile: 0.3 }),
    steel: metal(0x9ea2a4, { roughness: 0.4, scratches: "rust_coarse_01", tile: 0.3 }), panto: std(0x8e2a1e, 0.5, 0.25), braid: metal(0xb9835c, { roughness: 0.6 }), lamp: std(0x8f8d84, 0.12, 0, { emissive: 0xffe2a8, emissiveIntensity: 0 }), marker: std(0x7a1512, 0.25, 0, { emissive: 0xff2418, emissiveIntensity: 0 }),
  });
}

// ───────────────────────── the line ─────────────────────────
/** Frame of the track's centre at z: straight, or a curve of radius R bending to the left (-x) going away (-z). */
const frameAt = (R) => (z) => { if (!R) return { x: 0, z, h: 0 }; const a = z / R; return { x: -R * (1 - Math.cos(a)), z: R * Math.sin(a), h: -a }; };
const RAILP = (() => { const h = [[0, 0], [0.075, 0], [0.075, 0.011], [0.03, 0.0215], [0.0125, 0.033], [0.0083, 0.06], [0.0083, 0.108], [0.014, 0.1265], [0.0355, 0.1365], [0.036, 0.158], [0.03, 0.168], [0.015, 0.1715], [0, 0.172]]; return [...h, ...h.slice(1, -1).reverse().map(([x, y]) => [-x, y])]; })();
let INSG = null;
/** A brown porcelain rod insulator, length 1 along y (made for 0.55 m). */
export const insG = () => (INSG ??= (() => { const p = [[0, 0], [0.045, 0], [0.045, 0.09], [0.032, 0.1]]; for (let i = 0; i < 9; i++) { const y = 0.13 + i * 0.085; p.push([0.034, y], [0.078, y + 0.012], [0.082, y + 0.024], [0.074, y + 0.034], [0.036, y + 0.055]); } p.push([0.032, 0.9], [0.045, 0.91], [0.045, 1], [0, 1]); return new THREE.LatheGeometry(p.map((q) => new THREE.Vector2(...q)), 24); })());
function mastGeo() {
  const P = new Pile(), a = 0.14, y0 = -1.1, y1 = 8.35; for (const x of [-1, 1]) for (const z of [-1, 1]) { P.box(0.062, y1 - y0, 0.009, x * a - x * 0.026, (y0 + y1) / 2, z * a, 0.002).box(0.009, y1 - y0, 0.062, x * a, (y0 + y1) / 2, z * a - z * 0.026, 0.002); }
  const n = 27, st = (y1 - y0 - 0.2) / n; for (let i = 0; i < n; i++) { const y = y0 + 0.1 + i * st, s = i % 2 ? 1 : -1; for (const q of [-1, 1]) { P.rod([-s * a, y, q * (a + 0.004)], [s * a, y + st, q * (a + 0.004)], 0.011, 5).rod([q * (a + 0.004), y, -s * a], [q * (a + 0.004), y + st, s * a], 0.011, 5); } }
  P.box(0.36, 0.02, 0.36, 0, y1, 0); return P.geo();
}
const steadyGeo = () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, 0.012], [0.035, 0.06], [0.12, 0.1], [0.4, 0.17], [0.72, 0.25], [0.95, 0.34]].map((p) => new V3(p[0], p[1], 0))), 30, 0.0135, 10);
const NM = 2; // masts -NM … NM
export const zig = (A) => (i) => ({ s: (i % 2 === 0 ? -1 : 1) * A, side: i % 2 === 0 ? -1 : 1, arm: 1 });
export const straight = () => ({ s: 0, side: 1, arm: 0 });

export function railway({ curve = 0, land = false, piece = false, Z0 = -20, Z1 = 20 } = {}) {
  const M = mats(), g = G(), fr = frameAt(curve), place = (o, z, x, y, dz = 0) => { const f = fr(z + dz); o.position.set(f.x + x * Math.cos(f.h), y, f.z - x * Math.sin(f.h)); o.rotation.y = f.h; return f; };
  const warp = (geo) => { if (!curve) return geo; const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const f = fr(p.getZ(i)), x = p.getX(i); p.setXYZ(i, f.x + x * Math.cos(f.h), p.getY(i), f.z - x * Math.sin(f.h)); } geo.computeVertexNormals(); return geo; };
  const along = (pts, mat, dx = 0) => { const s = new THREE.Shape(pts.map((q) => new THREE.Vector2(...q))), e = new THREE.ExtrudeGeometry(s, { depth: Z1 - Z0, bevelEnabled: false, steps: curve ? 130 : 1 }).translate(dx, 0, Z0); worldUV(e); return add(warp(e), mat, g); };
  for (const s of [-1, 1]) { along(RAILP.map(([x, y]) => [x, y - 0.172]), M.rust, s * GR); along([[-0.03, -0.006], [0.03, -0.006], [0.028, -0.001], [0.015, 0.0015], [-0.015, 0.0015], [-0.028, -0.001]], M.top, s * GR); }
  along([[-3.0, -0.9], [3.0, -0.9], [2.75, -0.78], [1.75, -0.255], [-1.75, -0.255], [-2.75, -0.78]], M.bed).castShadow = false;
  // Concrete sleepers, clips.
  const sh = new THREE.Shape([[-0.13, -0.21], [0.13, -0.21], [0.095, 0], [-0.095, 0]].map((q) => new THREE.Vector2(...q))), sg = new THREE.ExtrudeGeometry(sh, { depth: 2.72, steps: 10, bevelEnabled: true, bevelSize: 0.007, bevelThickness: 0.007, bevelSegments: 1 }).translate(0, 0, -1.36), sp = sg.attributes.position; for (let i = 0; i < sp.count; i++) if (sp.getY(i) > -0.1) sp.setY(i, sp.getY(i) - 0.03 * (1 - clamp01((Math.abs(sp.getZ(i)) - 0.35) / 0.25))); sg.rotateY(PI / 2); sg.computeVertexNormals(); worldUV(sg);
  const ns = Math.floor((Z1 - Z0) / 0.6), sl = inst(sg, M.concrete, ns, g), cl = inst(new Pile().tube([[0.09, 0.015, -0.05], [0.05, 0.035, -0.05], [0.045, 0.03, 0.03], [0.1, 0.03, 0.045], [0.12, 0.012, 0]], 0.0095, piece ? 12 : 3, piece ? 6 : 3).box(0.05, 0.05, 0.05, 0.115, 0.015, -0.02).geo(), M.rust, ns * 4, g);
  for (let i = 0; i < ns; i++) { const z = Z0 + 0.3 + i * 0.6; place(O3, z, 0, -0.185); O3.scale.setScalar(1); O3.rotation.set(0, fr(z).h, 0); O3.updateMatrix(); sl.setMatrixAt(i, O3.matrix); [-1, 1].forEach((s, a) => [-1, 1].forEach((q, b) => { const f = place(O3, z, s * GR, -0.18); O3.rotation.set(0, f.h + (q < 0 ? PI : 0), 0); O3.updateMatrix(); cl.setMatrixAt(i * 4 + a * 2 + b, O3.matrix); })); }
  // Broken stone, one 9 m bed repeated.
  const CH = piece ? Z1 - Z0 : 0, geos = [0, 1].map((v) => { const q = new THREE.IcosahedronGeometry(1, 0), p = q.attributes.position; for (let i = 0; i < p.count; i++) { const k = Math.round(p.getX(i) * 50) * 7 + Math.round(p.getY(i) * 50) * 13 + Math.round(p.getZ(i) * 50) * 29 + v * 5, r = 0.72 + hash(k, 3) * 0.5; p.setXYZ(i, p.getX(i) * r * 1.25, p.getY(i) * r * 0.85, p.getZ(i) * r); } q.computeVertexNormals(); return worldUV(q); });
  const L = [[], []]; let q = 0; for (let z = 0; z < CH; z += 0.13) for (let x = -2.85; x < 2.85; x += 0.13) { q++; const px = x + (hash(q, 1) - 0.5) * 0.09, pz = z + (hash(q, 2) - 0.5) * 0.09, a = Math.abs(px), near = Math.abs((((pz % 0.6) + 0.6) % 0.6) - 0.3); if (a < 1.37 && near < 0.14) continue; const y = a < 1.75 ? -0.25 : lerp(-0.25, -0.79, (a - 1.75) / 1.05), r = 0.068 * (0.7 + hash(q, 3) * 0.6); L[q % 2].push([[px, y + (Math.abs(a - GR) < 0.12 ? -0.02 : (hash(q, 4) - 0.35) * 0.035), pz], [hash(q, 5) * 6, hash(q, 6) * 6, hash(q, 7) * 6], r]); }
  const proto = L.map((l, v) => { const im = new THREE.InstancedMesh(geos[v], M.stone, l.length); l.forEach((e, i) => { setI(im, i, ...e); const b = 0.6 + hash(i, v + 20) * 0.6, w = hash(i, v + 30); im.setColorAt(i, COL.setRGB(b * (1 + 0.1 * w), b, b * (1 - 0.12 * w))); }); return im; });
  for (let z = Z0; piece && z < Z0 + 0.1; z += 1) for (const p of proto) { const im = new THREE.InstancedMesh(p.geometry, M.stone, p.count); im.instanceMatrix = p.instanceMatrix; im.instanceColor = p.instanceColor; im.receiveShadow = true; im.frustumCulled = true; const f = fr(z + CH / 2), c = Math.cos(f.h), s = Math.sin(f.h); im.rotation.y = f.h; im.position.set(f.x - s * CH / 2, 0, f.z - c * CH / 2); g.add(im); }
  // Land: dry earth with patches of grass, repeating every PER so that the scroll has no jump.
  if (land) {
    const nz = 180, pg = new THREE.PlaneGeometry(700, PER * 20, 140, nz * 1).rotateX(-PI / 2); worldUV(pg); const p = pg.attributes.position, c = new Float32Array(p.count * 3), w = (x, z, k) => Math.sin(x * 0.31 * k + Math.sin((z / PER) * PI * 2 * 2) * 1.7) * Math.cos((z / PER) * PI * 2 * 3 + x * 0.23 * k); for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), n = 0.5 + 0.3 * w(x, z, 1) + 0.2 * w(x + 9, z + 5, 2.3), b = 0.75 + 0.45 * n; c[i * 3] = b * 1.05; c[i * 3 + 1] = b; c[i * 3 + 2] = b * 0.85; }
    pg.setAttribute("color", new THREE.BufferAttribute(c, 3)); const gm = pbr("leafy_grass", { tile: 2.25, color: 0x93a478, vertexColors: true, normalScale: 0.8 }); add(pg, gm, g, [0, -0.8, 0]).castShadow = false;
    const path = add(worldUV(new THREE.PlaneGeometry(2.6, PER * 20, 1, 1).rotateX(-PI / 2)), pbr("brown_mud_dry", { tile: 2.25, color: 0xd2b48f }), g, [-5.4, -0.785, 0]); path.castShadow = false; if (curve) path.visible = false;
    const tile = G(), tl = []; for (let i = 0; i < 15; i++) { const s = i % 2 ? 1 : -1; tl.push([s * (15 + hash(i, 61) ** 1.4 * 60), (hash(i, 62) - 0.5) * PER, 5 + hash(i, 63) * 5]); } trees(tile, tl, 420); tufts(tile, 2600, (i) => { const s = hash(i, 71) > 0.5 ? 1 : -1; return [s * (3.0 + hash(i, 72) ** 1.8 * 26), -0.82, (hash(i, 73) - 0.5) * PER, 0.1 + hash(i, 74) ** 2 * 0.34]; }, [0.6, 0.66, 0.36]);
    for (let j = -5; j <= 3; j++) { const t = j === 0 ? tile : tile.clone(); t.position.z = j * PER; if (curve) { const f = fr(j * PER); t.position.set(f.x, 0, f.z); t.rotation.y = f.h; } g.add(t); }
  }
  if (piece) return { group: g };
  // Masts on concrete footings.
  const n = NM * 2 + 1, ms = inst(mastGeo(), M.galv, n, g), ft = inst(new Pile().box(0.62, 0.7, 0.62, 0, -0.75, 0, 0.03).geo(), M.concrete, n, g), pl = inst(new RoundedBoxGeometry(0.02, 0.26, 0.2, 2, 0.004), M.white, n, g);
  for (let j = 0; j < n; j++) { const z = (j - NM) * SPAN; for (const [m, x, y] of [[ms, MX + 0.16, 0], [ft, MX + 0.16, 0], [pl, MX + 0.01, 1.9]]) { place(O3, z, x, y); O3.rotation.set(0, fr(z).h, 0); O3.scale.setScalar(1); O3.updateMatrix(); m.setMatrixAt(j, O3.matrix); } }
  const cyl = new THREE.CylinderGeometry(1, 1, 1, 12).translate(0, 0.5, 0), wp = []; for (let i = 0; i < 44; i++) { const a = (i / 44) * PI * 2, d = 1 - 0.24 * Math.exp(-(((Math.sin(a) - 0.38) / 0.13) ** 2)); wp.push(new THREE.Vector2(Math.cos(a) * d, Math.sin(a) * d)); }
  const wireG = new THREE.ExtrudeGeometry(new THREE.Shape(wp), { depth: 1, bevelEnabled: false }), SEG = 8, ND = 5, wire = inst(wireG, M.copper, n, g), cat = inst(cyl, M.bronze, n * SEG, g), drop = inst(cyl, M.bronze, n * ND, g), tubes = inst(cyl, M.tube, n * 6, g), ins = inst(insG(), M.porc, n * 2, g), arm = inst(steadyGeo(), M.steel, n, g), clip = inst(new Pile().box(0.03, 0.05, 0.075, 0, 0.032, 0, 0.006).box(0.05, 0.022, 0.03, 0.02, 0.05, 0, 0.005).geo(), M.bronze, n * (ND + 1), g);
  const hide = new THREE.Matrix4().makeScale(0, 0, 0), to = (z, x, y, dz = 0) => { const f = fr(z); return new V3(f.x + x * Math.cos(f.h) + dz * Math.sin(f.h), y, f.z - x * Math.sin(f.h) + dz * Math.cos(f.h)); }; let key = null, st = null, rwNow = 0.0062;
  const api = {
    group: g, S: 0, to,
    /** S = metres run; f(i) = { s offset, side, arm 0–1 } of mast i; rw = wire radius (thicker in far shots so that it is seen). */
    set({ S = 0, f = straight, rw = 0.0062, wrap = true, masts = true } = {}) {
      g.position.z = curve ? 0 : -(wrap ? ((S % PER) + PER) % PER : S); api.S = S; const V = []; for (let j = 0; j < n; j++) V.push(f(j - NM)); st = V; rwNow = rw; const kk = V.map((v) => [v.s, v.side, v.arm].map((x) => x.toFixed(4))).join() + rw + masts; if (kk === key) return; key = kk; ms.visible = ft.visible = pl.visible = tubes.visible = ins.visible = arm.visible = masts;
      for (let j = 0; j < n; j++) {
        const z = (j - NM) * SPAN, v = V[j], c = to(z, v.s, HC + 1.4), top = to(z, MX, 7.75), bot = to(z, MX, 6.15); const on = (m, i, a, b, r) => m.setMatrixAt(i, barM(a, b, r)), k = j * 6;
        const e = c.clone().lerp(bot, -0.03); on(tubes, k, top, c.clone().setY(c.y + 0.06), 0.019); on(tubes, k + 1, bot, e, 0.024); [[top, c], [bot, e]].forEach(([a, b], q2) => { const d = b.clone().sub(a).normalize(); ins.setMatrixAt(j * 2 + q2, barM(a.clone().addScaledVector(d, 0.1), a.clone().addScaledVector(d, 0.68), 1)); });
        const a = clamp01(v.arm), hx = v.s + v.side * 0.95, rx = 2.05, ry = 6.15 + ((MX - rx) / (MX - v.s)) * 0.85, r0 = to(z, rx, ry), r1 = to(z, hx - (v.side < 0 ? 0.12 : 0.12), 5.98), rg = r0.clone().lerp(r1, ease(clamp01(a / 0.5))), p2 = clamp01((a - 0.5) / 0.5);
        if (a > 0.001) { on(tubes, k + 2, r0, rg, 0.0165); if (a > 0.5) { on(tubes, k + 3, to(z, hx, 5.99), to(z, hx, HC + 0.33), 0.012); on(tubes, k + 4, to(z, lerp(v.s, hx, 0.75), 5.985), to(z, v.s + v.side * 0.1 + (v.side > 0 ? 0.15 : 0), HC + 1.38), 0.004); } else for (const i of [3, 4]) tubes.setMatrixAt(k + i, hide); } else for (const i of [2, 3, 4]) tubes.setMatrixAt(k + i, hide);
        tubes.setMatrixAt(k + 5, barM(to(z, v.s, HC + 1.36), to(z, v.s, HC + 1.47), 0.03));
        const w0 = to(z, v.s, HC); if (p2 > 0.001) { O3.position.copy(to(z, lerp(v.s + v.side * 0.95, v.s, ease(p2)), HC + rw + 0.02)); O3.rotation.set(0, fr(z).h + (v.side < 0 ? PI : 0), 0); O3.scale.setScalar(1); O3.updateMatrix(); arm.setMatrixAt(j, O3.matrix); O3.position.copy(w0).y += rw; O3.scale.setScalar(Math.max(1, rw / 0.012)); O3.updateMatrix(); clip.setMatrixAt(n * ND + j, O3.matrix); } else { arm.setMatrixAt(j, hide); clip.setMatrixAt(n * ND + j, hide); }
        if (j === n - 1) { wire.setMatrixAt(j, hide); for (let i = 0; i < SEG; i++) cat.setMatrixAt(j * SEG + i, hide); for (let i = 0; i < ND; i++) { drop.setMatrixAt(j * ND + i, hide); clip.setMatrixAt(j * ND + i, hide); } continue; }
        const w1 = to(z + SPAN, V[j + 1].s, HC), d = w1.clone().sub(w0), l = d.length(), yc = (u) => HC + 0.5 + 0.9 * (2 * u - 1) ** 2, cp = (u) => w0.clone().lerp(w1, u).setY(yc(u)); O3.position.copy(w0).y += rw; O3.rotation.set(0, Math.atan2(d.x, d.z), 0); O3.scale.set(rw, rw, l); O3.updateMatrix(); wire.setMatrixAt(j, O3.matrix);
        for (let i = 0; i < SEG; i++) on(cat, j * SEG + i, cp(i / SEG), cp((i + 1) / SEG), Math.max(0.0055, rw * 0.7)); for (let i = 0; i < ND; i++) { const u = (i + 0.5) / ND, p = w0.clone().lerp(w1, u); on(drop, j * ND + i, p.clone().setY(HC + rw), cp(u), 0.0028); O3.position.copy(p).y += rw; O3.rotation.set(0, Math.atan2(d.x, d.z), 0); O3.scale.setScalar(Math.max(0.8, rw / 0.014)); O3.updateMatrix(); clip.setMatrixAt(j * ND + i, O3.matrix); }
      }
      for (const m of [wire, cat, drop, tubes, ins, arm, clip]) m.instanceMatrix.needsUpdate = true;
    },
    /** The contact wire's x over the train's own z (0 = the pantograph). */
    x(z = 0) { const w = z - g.position.z, i = Math.floor(w / SPAN), u = w / SPAN - i, a = st[Math.max(0, Math.min(n - 1, i + NM))], b = st[Math.max(0, Math.min(n - 1, i + 1 + NM))]; return lerp(a.s, b.s, u); },
    /** Points of the wire in the picture's space, z from a to b (train space). */
    pts(a, b) { const o = curve ? [] : [new V3(api.x(a), HC + rwNow, a)]; for (let j = 0; j < n; j++) { const z = (j - NM) * SPAN + g.position.z; if (curve) { if (z > a && z < b) o.push(to((j - NM) * SPAN, st[j].s, HC + rwNow)); } else if (z > a && z < b) o.push(new V3(st[j].s, HC + rwNow, z)); } if (!curve) o.push(new V3(api.x(b), HC + rwNow, b)); return o; },
  };
  api.set(); return api;
}

// ───────────────────────── the engine ─────────────────────────
const YB = 0.95, HL = 10.0, SECT = [[-1.5, 0.95], [-1.575, 1.03], [-1.575, 1.6], [-1.575, 2.4], [-1.575, 3.2], [-1.54, 3.36], [-1.42, 3.52], [-1.15, 3.66], [-0.7, 3.76], [0, 3.8]], RAKE = [[0.95, -0.12], [1.2, -0.02], [1.5, 0], [2.2, 0], [2.32, -0.03], [2.6, -0.17], [3.2, -0.5], [3.4, -0.64], [3.55, -0.82], [3.7, -1.1], [3.8, -1.5]];
const look = (T, y) => { let i = 0; while (i < T.length - 2 && y > T[i + 1][0]) i++; return lerp(T[i][1], T[i + 1][1], clamp01((y - T[i][0]) / (T[i + 1][0] - T[i][0]))); };
const HWT = SECT.map(([x, y]) => [y, -x]), noseZ = (x, y) => { const a = Math.abs(x); return HL + look(RAKE, y) - 0.16 * (a / 1.575) ** 2 - 0.3 * clamp01((a - 1.18) / 0.395) ** 2.4; };
/** A shell along z with this cross-section; ends follow zAt(x, y). */
function shell(sect, zAt, zBack, uvOf) {
  const full = [...sect, ...sect.slice(0, -1).reverse().map(([x, y]) => [-x, y])], pos = [], uv = [], idx = [], nz = 24; full.forEach(([x, y]) => { const a = zAt(x, y), b = zBack(x, y); for (let i = 0; i <= nz; i++) { const u = i / nz, z = u < 0.15 ? lerp(a, 7.5, u / 0.15) : u > 0.85 ? lerp(-7.5, b, (u - 0.85) / 0.15) : lerp(7.5, -7.5, (u - 0.15) / 0.7); pos.push(x, y, z); uv.push(...uvOf(x, y, z)); } });
  for (let j = 0; j < full.length - 1; j++) for (let i = 0; i < nz; i++) { const p = j * (nz + 1) + i, r = p + nz + 1; idx.push(p, p + 1, r, p + 1, r + 1, r); }
  const q = new THREE.BufferGeometry(); q.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); q.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); q.setIndex(idx); q.computeVertexNormals(); return q;
}
/** A piece of the nose's surface between x0..x1, y0..y1 with rounded corners, `off` in front of it. */
function patch(x0, x1, y0, y1, off, c = 0.045, nx = 28, ny = 18) {
  const pos = [], uv = [], idx = []; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const a = (i / nx) * 2 - 1, b = (j / ny) * 2 - 1, x = lerp(x0, x1, (a * (1 - c * Math.abs(b) ** 12) + 1) / 2), y = lerp(y0, y1, (b * (1 - c * 1.6 * Math.abs(a) ** 12) + 1) / 2); pos.push(x, y + off * 0.3, noseZ(x, y) + off); uv.push(i / nx, j / ny); }
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const p = j * (nx + 1) + i, r = p + nx + 1; idx.push(p, p + 1, r, p + 1, r + 1, r); } const q = new THREE.BufferGeometry(); q.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); q.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); q.setIndex(idx); q.computeVertexNormals(); return q;
}
const FINE = SECT.flatMap((p, i) => (i === SECT.length - 1 ? [p] : Array.from({ length: 8 }, (_, j) => [lerp(p[0], SECT[i + 1][0], j / 8), lerp(p[1], SECT[i + 1][1], j / 8)])));
const WHITE = "#d9d6cd", RED = "#8c1013", DARK = "#4b4f52";
function wheels(g, zs, fr) {
  const M = mats(), R = 0.546, wg = new THREE.LatheGeometry([[0.06, -0.09], [0.14, -0.09], [0.16, -0.03], [0.44, -0.04], [R - 0.04, -0.07], [R + 0.03, -0.065], [R + 0.03, -0.045], [R, -0.03], [R, 0.06], [R - 0.05, 0.065], [0.44, 0.02], [0.2, 0.03], [0.15, 0.09], [0.001, 0.1]].map((p) => new THREE.Vector2(...p)), 48).rotateZ(-PI / 2), W = [];
  for (const z of zs) for (const s of [-1, 1]) { const w = add(wg, M.steel, g, [s * GR, R, z]); w.material.side = THREE.DoubleSide; if (s < 0) w.rotation.y = PI; W.push(w); }
  const P = new Pile(), z0 = Math.min(...zs), z1 = Math.max(...zs); for (const s of [-1, 1]) { P.box(0.16, 0.26, z1 - z0 + 1.0, s * 1.2, 0.84, (z0 + z1) / 2, 0.03); for (const z of zs) P.box(0.2, 0.3, 0.34, s * 1.2, R, z, 0.04).put(new THREE.CylinderGeometry(0.11, 0.12, 0.08, 20).rotateZ(PI / 2), s * 1.33, R, z); P.box(0.1, 0.06, z1 - z0, s * 1.24, 0.5, (z0 + z1) / 2); }
  P.mesh(M.frame, fr); const sp = new Pile(); for (const s of [-1, 1]) for (const z of zs) for (const d of [-0.3, 0.3]) sp.put(helix(0.07, 0.26, 5, 0.016), s * 1.2, 0.56, z + d); sp.mesh(M.steel, fr); return W;
}
export function loco() {
  const M = mats(), g = G(), L = G(g), rust = M.frame; L.position.z = -6.2; // the front pantograph stands at z = 0
  const paint = (map, o = {}) => new THREE.MeshPhysicalMaterial({ map, roughness: 0.4, clearcoat: 0.45, clearcoatRoughness: 0.25, side: THREE.DoubleSide, ...o }), vy = (y) => (y - YB) / (3.8 - YB);
  const bands = (c, w, h) => { const Y = (y) => h * (1 - vy(y)), r = (a, b, col) => { c.fillStyle = col; c.fillRect(0, Y(b), w, Y(a) - Y(b)); }; r(0.9, 3.9, WHITE); r(0.9, 1.22, DARK); r(1.5, 2.12, RED); r(2.2, 2.25, RED); r(3.4, 3.9, "#8d9192"); return Y; };
  const side = canvas(2048, 512, (c, w, h) => { const Y = bands(c, w, h); c.strokeStyle = "rgba(40,36,32,.4)"; c.lineWidth = 1.5; for (let i = 1; i < 17; i++) { c.beginPath(); c.moveTo((i / 17) * w, Y(1.2)); c.lineTo((i / 17) * w, Y(3.4)); c.stroke(); } for (const e of [-1, 1]) { const a = ((e * 7.55 - 0.37) / 20.4 + 0.5) * w; c.strokeStyle = "rgba(24,20,18,.85)"; c.lineWidth = 3; c.strokeRect(a, Y(3.14), (0.74 / 20.4) * w, Y(1.2) - Y(3.14)); c.fillStyle = "#2c2c2c"; c.fillRect(a + 5, Y(2.1), 9, 5); } grime(c, w, h, 1.4); });
  add(shell(FINE, (x, y) => noseZ(x, y) + 0.006, (x, y) => -noseZ(x, y) - 0.006, (x, y, z) => [z / 20.4 + 0.5, vy(y)]), paint(side), L);
  const nose = canvas(1024, 1024, (c, w, h) => { const Y = bands(c, w, h); c.fillStyle = "#1a1b1c"; c.font = "700 58px Arial"; c.textAlign = "center"; c.fillStyle = "#f2efe8"; c.fillText("30412", w / 2, Y(1.63)); grime(c, w, h, 0.7, 4); });
  const cap = () => { const pos = [], uv = [], idx = [], nx = 44, ny = 60; for (let j = 0; j <= ny; j++) { const y = YB + (j / ny) * (3.8 - YB), hw = look(HWT, y); for (let i = 0; i <= nx; i++) { const x = ((i / nx) * 2 - 1) * hw; pos.push(x, y, noseZ(x, y)); uv.push(x / 3.15 + 0.5, vy(y)); } } for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const p = j * (nx + 1) + i, r = p + nx + 1; idx.push(p, p + 1, r, p + 1, r + 1, r); } const q = new THREE.BufferGeometry(); q.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); q.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); q.setIndex(idx); q.computeVertexNormals(); return q; };
  const cg = cap(), lamps = []; for (const e of [1, -1]) {
    const N = G(L); if (e < 0) N.rotation.y = PI; add(cg, paint(nose), N);
    add(patch(-1.36, 1.36, 2.42, 3.3, 0.006, 0.03), M.rubber, N, null, false); for (const s of [-1, 1]) { add(patch(s < 0 ? -1.27 : 0.06, s < 0 ? -0.06 : 1.27, 2.5, 3.22, 0.014), M.glass, N, null, false); const a = new V3(s * 0.62, 2.44, noseZ(0.62, 2.44) + 0.05), b = new V3(s * 0.2, 3.02, noseZ(0.2, 3.02) + 0.05); new Pile().rod(a.toArray(), b.toArray(), 0.009).rod([s * 0.42, 2.62, noseZ(0.42, 2.62) + 0.035], [s * 0.1, 3.14, noseZ(0.1, 3.14) + 0.035], 0.008).mesh(M.black, N); }
    // Twin head lamp in its housing, marker lamps, number, hand rails, buffer beam, buffers, coupler, hoses, rail guard.
    N.add(rbox(0.66, 0.27, 0.12, M.black, 0, 2.28, noseZ(0, 2.28) + 0.03, null, { bevel: 0.05 })); for (const s of [-1, 1]) { const rim = add(new THREE.TorusGeometry(0.102, 0.014, 10, 32), M.alu, N, [s * 0.16, 2.28, noseZ(0, 2.28) + 0.095]); void rim; const lm = add(new THREE.SphereGeometry(0.1, 24, 12).scale(1, 1, 0.35), M.lamp, N, [s * 0.16, 2.28, noseZ(0, 2.28) + 0.082], false); lamps.push(lm);
      add(new THREE.CylinderGeometry(0.075, 0.085, 0.05, 24).rotateX(PI / 2), M.black, N, [s * 1.0, 1.36, noseZ(1.0, 1.36) + 0.02]); add(new THREE.SphereGeometry(0.06, 20, 10).scale(1, 1, 0.4), M.marker, N, [s * 1.0, 1.36, noseZ(1.0, 1.36) + 0.045], false); }
    const P = new Pile(); for (const s of [-1, 1]) { P.tube([[s * 1.22, 1.62, noseZ(1.22, 1.62)], [s * 1.22, 1.64, noseZ(1.22, 1.6) + 0.07], [s * 1.22, 2.1, noseZ(1.22, 2.1) + 0.07], [s * 1.22, 2.12, noseZ(1.22, 2.1)]], 0.012); P.put(new THREE.CylinderGeometry(0.1, 0.13, 0.42, 24).rotateX(PI / 2), s * 0.98, 1.06, HL + 0.2).put(new THREE.CylinderGeometry(0.25, 0.25, 0.045, 40).rotateX(PI / 2), s * 0.98, 1.06, HL + 0.42); } P.tube([[-0.7, 1.46, noseZ(0.7, 1.46)], [-0.68, 1.46, HL + 0.06], [0.68, 1.46, HL + 0.06], [0.7, 1.46, noseZ(0.7, 1.46)]], 0.012);
    P.mesh(M.steel, N); const B = new Pile(); B.box(2.95, 0.34, 0.24, 0, 1.03, HL - 0.05, 0.03).box(0.34, 0.36, 0.5, 0, 0.98, HL + 0.18, 0.05).box(0.2, 0.3, 0.28, 0.1, 1.0, HL + 0.5, 0.06).box(0.12, 0.3, 0.3, -0.13, 1.0, HL + 0.46, 0.05); for (const [x, d] of [[-0.55, 0], [-0.68, 0.02], [0.55, 0.01], [0.7, 0]]) B.tube([[x, 0.98, HL + 0.06], [x, 0.9, HL + 0.2], [x + 0.02, 0.62, HL + 0.22 + d], [x + 0.05, 0.5, HL + 0.14]], 0.022, 20, 8); B.mesh(rust, N);
    const C = new Pile(); C.box(2.7, 0.09, 0.07, 0, 0.72, HL + 0.02).box(2.5, 0.09, 0.07, 0, 0.2, HL + 0.14); for (let i = -6; i <= 6; i++) C.rod([i * 0.205, 0.74, HL + 0.02], [i * 0.19, 0.18, HL + 0.14], 0.02, 8); C.mesh(M.steel, N);
  }
  // Sides: cab doors, windows, air grilles.
  const sd = new Pile(), dk = new Pile(), gl = new Pile(), sv = new Pile(); for (const s of [-1, 1]) { const x = s * 1.575; for (const e of [-1, 1]) { sd.box(0.02, 0.03, 0.78, x, 3.17, e * 7.55, 0.008); gl.box(0.02, 0.62, 0.5, x + s * 0.008, 2.72, e * 7.55, 0.008); gl.box(0.02, 0.6, 0.8, x + s * 0.004, 2.72, e * 8.55, 0.008); sv.rod([x + s * 0.06, 1.35, e * 7.1], [x + s * 0.06, 2.6, e * 7.1], 0.014).rod([x + s * 0.06, 1.35, e * 8.0], [x + s * 0.06, 2.6, e * 8.0], 0.014); }
    for (let i = 0; i < 8; i++) { const z = -5.6 + i * 1.6; dk.box(0.02, 0.62, 1.3, x + s * 0.004, 2.86, z, 0.006); for (let q = 0; q < 9; q++) sv.box(0.025, 0.028, 1.26, x + s * 0.014, 2.6 + q * 0.065, z, 0.004, [0, 0, s * 0.5]); } }
  sd.mesh(M.white, L); dk.mesh(M.black, L); gl.mesh(M.glass, L); sv.mesh(M.alu, L);
  const U = new Pile(); for (const s of [-1, 1]) { U.box(0.7, 0.62, 2.6, s * 1.05, 0.62, 0, 0.04).box(0.6, 0.45, 0.8, s * 1.1, 0.68, 2.1, 0.04).box(0.6, 0.45, 0.8, s * 1.1, 0.68, -2.1, 0.04); } U.box(2.4, 0.25, 19, 0, 0.98, 0); U.mesh(rust, L); const W = [...wheels(L, [7.7, 5.85, 4.0], L), ...wheels(L, [-7.7, -5.85, -4.0], L)];
  // Roof: hatches, high-voltage bar on insulators, breaker, horns.
  const H = new Pile(); for (const [z, l] of [[3.1, 1.7], [1.0, 2.0], [-1.3, 2.0], [-3.4, 1.7]]) H.box(1.9, 0.12, l, 0, 3.82, z, 0.03).box(1.7, 0.05, l - 0.3, 0, 3.89, z, 0.02); H.box(1.5, 0.24, 0.9, 0, 3.72, 8.0, 0.06); H.mesh(M.roof, L);
  const add2 = (x, y, z, h) => { const m = add(insG(), M.porc, L, [x, y, z]); m.scale.set(0.9, h, 0.9); }; const hv = new Pile(); for (const z of [4.6, 2.05, -0.15, -2.35, -4.6]) add2(0.95, 3.68, z, 0.4); hv.rod([0.95, 4.1, 5.4], [0.95, 4.1, -5.4], 0.018).rod([0.95, 4.1, 5.4], [0.55, 4.14, 6.0], 0.018).rod([0.95, 4.1, -5.4], [0.55, 4.14, -6.0], 0.018).box(0.14, 0.14, 0.5, 0.6, 4.35, -2.0, 0.03); add2(0.6, 3.75, -2.15, 0.52); add2(0.6, 3.75, -1.85, 0.52); hv.mesh(M.braid, L); const hn = new Pile(); for (const x of [-0.5, -0.32]) hn.put(new THREE.CylinderGeometry(0.02, 0.085, 0.42, 20, 1, true).rotateX(-PI / 2), x, 3.93, 8.0); hn.mesh(M.steel, L);
  const rear = pantograph(); rear.group.position.z = -6.2; rear.group.rotation.y = PI; L.add(rear.group); rear.pose(4.62);
  // Three coaches behind.
  const CS = [[-1.5, 0.95], [-1.62, 1.15], [-1.62, 2.2], [-1.6, 3.1], [-1.5, 3.45], [-1.2, 3.75], [-0.6, 3.92], [0, 3.96]], ct = canvas(2048, 512, (c, w, h) => { const Y = (y) => h * (1 - (y - 0.95) / 3.01); c.fillStyle = "#a02422"; c.fillRect(0, 0, w, h); c.fillStyle = "#c9c8c2"; c.fillRect(0, Y(2.86), w, Y(1.95) - Y(2.86)); c.fillStyle = "#6f7272"; c.fillRect(0, 0, w, Y(3.35)); c.fillStyle = "#3b3d3e"; c.fillRect(0, Y(1.2), w, h); grime(c, w, h, 1.6, 12); }), cm = paint(ct);
  const cw = new Pile(), cd = new Pile(); for (const s of [-1, 1]) { for (let i = 0; i < 10; i++) cw.box(0.02, 0.62, 1.15, s * 1.615, 2.4, -7.6 + i * 1.69, 0.03); for (const e of [-1, 1]) { cd.box(0.03, 1.95, 0.8, s * 1.6, 2.05, e * 10.3, 0.02); cw.box(0.03, 0.6, 0.4, s * 1.612, 2.5, e * 10.3, 0.02); } } const vent = new Pile(); for (const z of [-8, -4, 0, 4, 8]) vent.box(1.3, 0.12, 1.9, 0, 3.98, z, 0.04);
  const cg2 = shell(CS, () => 11.75, () => -11.75, (x, y, z) => [z / 23.5 + 0.5, (y - 0.95) / 3.01]), wgeo = cw.geo(), dgeo = cd.geo(), vgeo = vent.geo(), under = new Pile().box(2.6, 0.5, 9, 0, 0.72, 0, 0.05).geo(), cf = new THREE.Shape([...CS, ...CS.slice(0, -1).reverse().map(([x, y]) => [-x, y])].map((q) => new THREE.Vector2(...q))), CW = [];
  for (let i = 0; i < 0; i++) { const c = G(L); c.position.z = -10.4 - 0.5 - 11.75 - i * 24.1; add(cg2, cm, c); add(wgeo, M.glass, c); add(dgeo, M.grey, c); add(vgeo, M.roof, c); add(under, rust, c); add(new THREE.ShapeGeometry(cf), M.grey, c, [0, 0, 11.74]); if (i < 2) CW.push(...wheels(c, [8.7, 6.1], c), ...wheels(c, [-6.1, -8.7], c)); }
  return { group: g, body: L, lamps, power(v, ex = 1) { M.lamp.emissiveIntensity = (3.2 * v) / ex; M.marker.emissiveIntensity = 0; }, run(S) { for (const w of [...W, ...CW]) w.rotation.x = S / 0.546; } };
}

// ───────────────────────── the pantograph ─────────────────────────
export const SL = 0.52, ST = 0.034, SW = 0.036; // half length, thickness, width of a carbon strip
const XS = 260;
/** One carbon strip along x (top at y = 0), in two halves so that it can break. wear(d, p): depth and polish at x. */
export function carbon(seed = 1) {
  const M = mats(), g = G(), mat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, vertexColors: true, roughness: 0.46, metalness: 0.25, clearcoat: 0.25, clearcoatRoughness: 0.4 }), prof = [[-1, -1], [-1, -0.12], [-0.93, -0.03], [-0.82, 0], [0.82, 0], [0.93, -0.03], [1, -0.12], [1, -1]], np = prof.length;
  const halves = [-1, 1].map((s) => {
    const pivot = G(g), h = G(pivot); pivot.position.x = s * SL; h.position.x = -s * SL; const nx = XS / 2, n = (nx + 1) * np * 2, q = new THREE.BufferGeometry(), idx = []; for (const a of ["position", "normal", "color"]) q.setAttribute(a, new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    for (let j = 0; j < np - 1; j++) for (let i = 0; i < nx; i++) { const a = (i * np + j) * 2 + 1, b = (i * np + j + 1) * 2, c = ((i + 1) * np + j) * 2 + 1, d = ((i + 1) * np + j + 1) * 2; s > 0 ? idx.push(a, b, c, b, d, c) : idx.push(a, c, b, b, c, d); } q.setIndex(idx); mat.side = THREE.DoubleSide; const m = add(q, mat, h); m.frustumCulled = false;
    // The aluminium holder under it.
    const c = new Pile(); c.box(SL, 0.024, 0.05, s * SL / 2, -ST - 0.012, 0, 0.004).box(SL, 0.02, 0.03, s * SL / 2, -ST - 0.032, 0, 0.004); for (const x of [0.12, 0.3, 0.47]) c.put(new THREE.CylinderGeometry(0.008, 0.008, 0.06, 6).rotateX(PI / 2), s * x, -ST - 0.012, 0); c.mesh(M.alu, h); return { pivot, q, s, nx };
  });
  let key = null;
  return {
    group: g, mat, halves,
    wear(d, p, id) {
      if (id !== undefined && id === key) return; key = id; const rough = (x) => (hash(Math.round(x * 900), seed) - 0.5);
      for (const { q, s, nx } of halves) { const P = q.attributes.position.array, N = q.attributes.normal.array, C = q.attributes.color.array; for (let i = 0; i <= nx; i++) { const x = s * (i / nx) ** 1.25 * SL, dd = d(x), sl = (d(x + 0.0008) - d(x - 0.0008)) / 0.0016, pp = clamp01(p(x)), sag = -dd + rough(x) * 0.0005 * (0.3 + (dd > 0.001 ? 1 : 0));
        for (let j = 0; j < np; j++) for (let e = 0; e < 2; e++) { const v = ((i * np + j) * 2 + e) * 3, [z, y] = prof[j], a = prof[Math.max(0, e ? j : j - 1)], b = prof[Math.min(np - 1, e ? j + 1 : j)], base = y > -0.5; P[v] = x; P[v + 1] = base ? Math.max(-ST + 0.002, sag + y * ST) : -ST; P[v + 2] = z * SW / 2; const dz = (b[0] - a[0]) * SW / 2, dy = (b[1] - a[1]) * ST, l = Math.hypot(dz, dy) || 1, ny = dz / l, nz = -dy / l, nxx = sl * ny, k = Math.hypot(nxx, ny, nz) || 1; N[v] = nxx / k; N[v + 1] = ny / k; N[v + 2] = nz / k;
          const topf = y > -0.02 ? 1 : 0.15, sp = 0.75 + hash(i * 3 + j, seed + 4) * 0.5, m = pp * topf, st = 0.8 + 0.4 * hash(Math.round(z * 3) + i * 5, seed + 7); C[v] = lerp(0.032 * sp, 0.2 * st, m); C[v + 1] = lerp(0.031 * sp, 0.185 * st, m); C[v + 2] = lerp(0.031 * sp, 0.18 * st, m); } } for (const a of ["position", "normal", "color"]) q.attributes[a].needsUpdate = true; }
    },
    /** 0 = whole, 1 = snapped in the middle: both inner ends hang down. */
    snap(u) { halves[0].pivot.rotation.z = -0.2 * u; halves[1].pivot.rotation.z = 0.32 * u; },
  };
}
export function pantograph() {
  const M = mats(), g = G(), fr = new Pile(), Y = 4.15; for (const x of [-0.55, 0.55]) for (const z of [-0.75, 0.55]) { const i = add(insG(), M.porc, g, [x, ROOF - 0.12, z]); i.scale.set(1.05, 0.42, 1.05); fr.box(0.16, 0.03, 0.16, x, Y - 0.03, z); }
  for (const x of [-0.55, 0.55]) fr.box(0.07, 0.07, 1.5, x, Y + 0.02, -0.1); for (const z of [-0.75, 0.55]) fr.box(1.17, 0.07, 0.07, 0, Y + 0.02, z); fr.box(1.17, 0.05, 0.06, 0, Y + 0.03, -0.3).box(0.16, 0.13, 0.12, -0.3, Y + 0.1, -0.3).box(0.16, 0.13, 0.12, 0.3, Y + 0.1, -0.3).box(0.1, 0.12, 0.08, -0.2, Y + 0.09, 0.5).box(0.1, 0.12, 0.08, 0.2, Y + 0.09, 0.5); fr.mesh(M.panto, g);
  const cy = (r, r2 = r, seg = 20) => new THREE.CylinderGeometry(r2, r, 1, seg).translate(0, 0.5, 0), shaft = add(new THREE.CylinderGeometry(0.045, 0.045, 0.82, 24).rotateZ(PI / 2), M.steel, g, [0, 4.25, -0.3]); void shaft;
  const low = add(cy(0.062, 0.046), M.panto, g), up = [-1, 1].map(() => add(cy(0.03, 0.021), M.panto, g)), rod = add(cy(0.017), M.steel, g), rod2 = add(cy(0.0085), M.steel, g), knee = add(new THREE.CylinderGeometry(0.05, 0.05, 0.26, 24).rotateZ(PI / 2), M.steel, g), cr = [-1, 1].map(() => add(new RoundedBoxGeometry(0.035, 0.24, 0.05, 2, 0.01).translate(0, 0.1, 0), M.steel, g)), spr = [-1, 1].map(() => add(helix(0.042, 1, 19, 0.0085), M.steel, g)), eye = [-1, 1].map(() => add(cy(0.012), M.steel, g)), pist = [add(cy(0.05), M.black, g), add(cy(0.018), M.steel, g)];
  const head = G(g), hp = new Pile(), hs = new Pile(); hp.rod([-0.42, -0.2, 0], [0.42, -0.2, 0], 0.024, 16); for (const s of [-1, 1]) { hp.box(0.06, 0.05, 0.44, s * 0.4, -0.105, 0, 0.012).box(0.075, 0.085, 0.09, s * 0.4, -0.2, 0, 0.015); for (const z of [-0.12, 0.12]) hs.put(helix(0.022, 0.075, 5, 0.0045), s * 0.4, -0.2, z); hp.box(0.05, 0.02, 0.3, s * 0.4, -0.21, 0, 0.006);
    for (const z of [-0.18, 0.18]) hp.tube([[s * (SL - 0.02), -ST - 0.02, z], [s * (SL + 0.05), -ST - 0.012, z], [s * (SL + 0.17), -0.052, z * 0.98], [s * (SL + 0.32), -0.125, z * 0.94], [s * (SL + 0.4), -0.235, z * 0.9], [s * (SL + 0.41), -0.3, z * 0.88]], 0.0125, 30, 10); hp.rod([s * (SL + 0.36), -0.17, -0.166], [s * (SL + 0.36), -0.17, 0.166], 0.009); } hp.mesh(M.alu, head); hs.mesh(M.steel, head);
  const st = [carbon(1), carbon(5)]; st[0].group.position.z = 0.18; st[1].group.position.z = -0.18; st.forEach((s) => { head.add(s.group); s.wear(() => 0, () => 0.15, "new"); }); const L1 = 1.1, L2 = 1.35, B = new V3(0, 4.25, -0.3), K = new V3(), T = new V3(), A = new V3(), C = new V3();
  return {
    group: g, head, front: st[0], back: st[1],
    /** y = height of the strips' new top. */
    pose(y, tilt = 0) {
      const hy = y - 0.2, dy = hy - B.y, dz = 0.3, d = Math.min(L1 + L2 - 0.01, Math.max(0.27, Math.hypot(dy, dz))), a = (d * d + L1 * L1 - L2 * L2) / (2 * d), h = Math.sqrt(Math.max(0, L1 * L1 - a * a)), ny = dy / d, nz = dz / d; K.set(0, B.y + ny * a + nz * h, B.z + nz * a - ny * h); head.position.set(0, y, 0); head.rotation.x = tilt; T.set(0, hy, 0); bar(low, B, K); knee.position.copy(K); up.forEach((m, i) => bar(m, A.set((i ? 1 : -1) * 0.09, K.y, K.z), C.set((i ? 1 : -1) * 0.3, T.y, T.z)));
      const ud = T.clone().sub(K).normalize(), tail = K.clone().addScaledVector(ud, -0.16); tail.y -= 0.03; bar(rod, A.set(0.12, Y + 0.1, 0.05), tail.setX(0.12)); bar(rod2, A.set(-0.05, K.y + 0.08, K.z), C.set(-0.05, T.y + 0.02, T.z - 0.03)); const ang = Math.atan2(K.y - B.y, -(K.z - B.z));
      cr.forEach((m, i) => { m.position.set((i ? 1 : -1) * 0.2, B.y, B.z); m.rotation.x = -0.25 + (0.6 - ang) * 0.55; m.updateMatrix(); const e = C.set(0, 0.19, 0).applyMatrix4(m.matrix).clone(), f = new V3(e.x, Y + 0.13, 0.48), m1 = e.clone().lerp(f, 0.12), m2 = e.clone().lerp(f, 0.8); bar(spr[i], m1, m2); bar(eye[i], e, f); });
      bar(pist[0], A.set(0, Y + 0.09, 0.42), C.set(0, Y + 0.12, 0.05)); bar(pist[1], A.set(0, Y + 0.12, 0.05), C.set(0, B.y + 0.09, B.z + 0.02));
    },
    /** Both strips worn: d(x) metres, p(x) polish; the head stands so high that the wire at x touches. */
    wear(d, p, id) { st[0].wear(d, p, id); st[1].wear(d, p, id); },
    path() { return [new V3(0, 0, 0).add(head.position), T.clone().add(new V3(0, 0, 0)), K.clone(), B.clone(), new V3(0.55, Y, 0.2), new V3(0.95, 4.1, -0.8)]; },
  };
}

