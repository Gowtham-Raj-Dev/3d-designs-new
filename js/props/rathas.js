/** The rathas and stone animals of Mamallapuram: from Short 44. Metres. */
import { THREE, V3 } from "/core.js";
import { pbr, rbox as softBox, worldUV } from "/kit/real.js";
/** Lighter blocks than the kit's: these models have hundreds. */
const rbox = (w, h, d, m, x, y, z, p = null, o = {}) => softBox(w, h, d, m, x, y, z, p, { seg: 1, ...o });
function mesh(geo, mat, shadow = true) {
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = m.receiveShadow = shadow;
  return m;
}
/** Big outlined text. */
let MAT = null;
function mats() {
  if (MAT) return MAT;
  MAT = {
    // Weathered pink-grey granite of the rathas (one rock: no block joints anywhere).
    // Same photo as the hillock (it IS the same rock), finer and flatter: dressed granite.
    stone: pbr("rock_boulder_dry", { tile: 2.2, color: 0xf2dfcf, normalScale: 0.55 }),
    stone2: pbr("rock_boulder_dry", { tile: 2.8, color: 0xe8d2bf, normalScale: 0.55, rotation: 0.7 }),
    dark: pbr("rock_boulder_dry", { tile: 1.8, color: 0x9a8676, normalScale: 0.5 }),
    // The uncut rock.
    hill: pbr("rock_boulder_dry", { tile: 4.0, color: 0xe0c8b4 }),
    // Sculptures.
    sculpt: pbr("rock_boulder_dry", { tile: 1.4, color: 0xf0dccb, normalScale: 0.5 }),
    rough: pbr("rock_boulder_dry", { tile: 2.2, color: 0xd4bca8 }),
  };
  return MAT;
}

// ───────────── geometry helpers ─────────────
/** A lathe (round) stone shape at real size; seg 8 + flat = octagonal faces. World UVs. */
function turned(profile, mat, seg = 32, flat = false, rot = 0) {
  let g = new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, y)), seg);
  if (rot) g.rotateY(rot);
  if (flat) g = g.toNonIndexed();
  g.computeVertexNormals();
  worldUV(g);
  return mesh(g, mat);
}
/** A sphere-ish lump at real size (built scaled, so world UVs stay right). */
function lump(rx, ry, rz, mat, x, y, z, rot = [0, 0, 0]) {
  const g = new THREE.SphereGeometry(1, ...(Math.max(rx, ry, rz) < 0.13 ? [12, 8] : [24, 16]));
  g.scale(rx, ry, rz);
  g.rotateX(rot[0]);
  g.rotateY(rot[1]);
  g.rotateZ(rot[2]);
  worldUV(g);
  const m = mesh(g, mat);
  m.position.set(x, y, z);
  return m;
}
function cyl(r0, r1, h, mat, x, y, z, seg = 16, rotZ = 0, rotX = 0) {
  const g = new THREE.CylinderGeometry(r0, r1, h, seg);
  if (rotZ) g.rotateZ(rotZ);
  if (rotX) g.rotateX(rotX);
  worldUV(g);
  const m = mesh(g, mat);
  m.position.set(x, y, z);
  return m;
}
/** A half-cylinder barrel vault along x (radius r, length L), flat side down at y. */
function vault(r, L, mat, x, y, z) {
  const g = new THREE.CylinderGeometry(r, r, L, 20, 1, false, 0, Math.PI);
  g.rotateZ(Math.PI / 2);
  worldUV(g);
  const m = mesh(g, mat);
  m.position.set(x, y, z);
  return m;
}
/** A horseshoe arch (kudu window) facing +z, standing at (x, y, z). */
function kudu(r, mat, x, y, z) {
  const g = new THREE.TorusGeometry(r, r * 0.28, 6, 14, Math.PI);
  worldUV(g);
  const m = mesh(g, mat, false);
  m.receiveShadow = true;
  m.position.set(x, y, z);
  return m;
}
/** An octagonal domed roof (Dravida sikhara) of radius R and height h. */
function octDome(R, h, mat) {
  return turned([[0, 0], [R * 0.92, 0], [R, h * 0.12], [R * 0.97, h * 0.38], [R * 0.8, h * 0.68], [R * 0.45, h * 0.92], [R * 0.12, h], [0, h]], mat, 8, true, Math.PI / 8);
}

// ───────────── the Dharmaraja-style vimana (also Arjuna, smaller) ─────────────
/**
 * Plinth, an open pillared ground storey with solid corner blocks, a kudu cornice, upper tiers each ringed by
 * a parapet of little shrines (kutas at the corners, barrel-roofed salas in the middle), an octagonal neck and
 * dome, and a stub of uncut rock on top (the finial was never carved). Origin = base centre.
 */
function vimana({ hb = 4.2, plinth = 0.9, storey = 3.3, tiers = [[2.9, 1.9], [2.0, 1.5]], griva = [1.15, 0.6], dome = [1.65, 1.35], kuta = 0.9 } = {}) {
  const M = mats();
  const g = new THREE.Group();
  const put = (m) => (g.add(m), m);
  let y = 0;
  const course = (w, h, mat, bevel = 0.04) => {
    put(rbox(w, h, w, mat, 0, y + h / 2, 0, null, { bevel, uvShift: [y * 1.3, y * 0.7] }));
    y += h;
  };
  course(2 * hb, plinth * 0.42, M.stone, 0.06);
  course(2 * hb - 0.35, plinth * 0.22, M.stone2, 0.08);
  course(2 * hb - 0.12, plinth * 0.36, M.stone, 0.06);
  // Ground storey: a recessed back wall, four corner blocks, two pillars + a beam on each side.
  const sh = hb - 0.3, y0 = y, Hs = storey, cb = Math.min(1.6, sh * 0.4);
  const pr = 0.2 * (sh / 3.9);
  put(rbox(2 * sh - 1.6, Hs, 2 * sh - 1.6, M.dark, 0, y0 + Hs / 2, 0));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) put(rbox(cb, Hs, cb, M.stone, sx * (sh - cb / 2), y0 + Hs / 2, sz * (sh - cb / 2), null, { bevel: 0.05, uvShift: [sx, sz] }));
  const kudus = (half, yy, n, r) => {
    for (let s = 0; s < 4; s++) {
      const sg = new THREE.Group();
      for (let i = 0; i < n; i++) sg.add(kudu(r, M.stone, (i - (n - 1) / 2) * ((2 * half * 0.8) / n), yy, half + 0.02));
      sg.rotation.y = (s * Math.PI) / 2;
      g.add(sg);
    }
  };
  for (let s = 0; s < 4; s++) {
    const sg = new THREE.Group();
    const span = sh - cb;
    for (const px of [-span * 0.48, span * 0.48]) {
      sg.add(rbox(pr * 2.6, 0.5, pr * 2.6, M.stone, px, y0 + 0.25, sh - 0.4, null, { bevel: 0.04 }));
      sg.add(cyl(pr, pr * 1.05, Hs - 1.0, M.stone2, px, y0 + 0.5 + (Hs - 1.0) / 2, sh - 0.4, 8));
      sg.add(rbox(pr * 3.2, 0.22, pr * 2.4, M.stone, px, y0 + Hs - 0.61, sh - 0.4, null, { bevel: 0.05 }));
    }
    sg.add(rbox(2 * sh - 2 * cb + 0.1, 0.4, 0.62, M.stone, 0, y0 + Hs - 0.2, sh - 0.33, null, { bevel: 0.04 }));
    // Sculpted panels on the corner blocks (shallow niches).
    for (const sx of [-1, 1]) sg.add(rbox(cb * 0.56, Hs * 0.58, 0.08, M.dark, sx * (sh - cb / 2), y0 + Hs * 0.5, sh + 0.01, null, { bevel: 0.02 }));
    sg.rotation.y = (s * Math.PI) / 2;
    g.add(sg);
  }
  y = y0 + Hs;
  put(rbox(2 * sh + 0.5, 0.5, 2 * sh + 0.5, M.stone, 0, y + 0.25, 0, null, { bevel: 0.2 }));
  kudus(sh + 0.25, y + 0.12, 7, 0.2 * (sh / 3.9));
  y += 0.5;
  let prev = sh + 0.25;
  /** Parapet of little shrines round a roof edge at half-size `half`. */
  const hara = (half, yy, s, cornersOnly = false) => {
    for (const sx of [-1, 1])
      for (const sz of [-1, 1]) {
        const x = sx * (half - s / 2), z = sz * (half - s / 2);
        put(rbox(s, s * 0.62, s, M.stone, x, yy + s * 0.31, z, null, { bevel: 0.05 }));
        const d = octDome(s * 0.56, s * 0.55, M.stone2);
        d.position.set(x, yy + s * 0.62, z);
        put(d);
      }
    if (cornersOnly) return;
    const L = 2 * half - 2 * s - 0.5;
    if (L < 0.8) return;
    for (let side = 0; side < 4; side++) {
      const sg = new THREE.Group();
      sg.add(rbox(L, s * 0.62, s * 0.8, M.stone, 0, yy + s * 0.31, half - s * 0.4, null, { bevel: 0.05 }));
      sg.add(vault(s * 0.4, L, M.stone2, 0, yy + s * 0.62, half - s * 0.4));
      sg.add(kudu(s * 0.22, M.stone, 0, yy + s * 0.35, half + 0.01));
      sg.rotation.y = (side * Math.PI) / 2;
      g.add(sg);
    }
  };
  for (const [th, wh] of tiers) {
    hara(prev - 0.05, y, kuta);
    put(rbox(2 * th, wh, 2 * th, M.stone, 0, y + wh / 2, 0, null, { bevel: 0.04, uvShift: [y, 0.3] }));
    for (let s = 0; s < 4; s++) {
      const sg = new THREE.Group();
      for (const px of [-th * 0.75, -th * 0.35, th * 0.35, th * 0.75]) sg.add(rbox(0.2, wh * 0.92, 0.1, M.stone2, px, y + wh / 2, th + 0.03, null, { bevel: 0.03 }));
      sg.add(rbox(th * 0.45, wh * 0.6, 0.1, M.dark, 0, y + wh * 0.48, th + 0.02, null, { bevel: 0.02 }));
      sg.rotation.y = (s * Math.PI) / 2;
      g.add(sg);
    }
    y += wh;
    put(rbox(2 * th + 0.45, 0.35, 2 * th + 0.45, M.stone, 0, y + 0.175, 0, null, { bevel: 0.14 }));
    kudus(th + 0.22, y + 0.06, 5, 0.15);
    y += 0.35;
    prev = th + 0.22;
    kuta *= 0.85;
  }
  hara(prev - 0.05, y, kuta * 0.9, true);
  const neck = turned([[0, 0], [griva[0], 0], [griva[0], griva[1]], [0, griva[1]]], M.stone, 8, true, Math.PI / 8);
  neck.position.y = y;
  put(neck);
  y += griva[1];
  const d = octDome(dome[0], dome[1], M.stone);
  d.position.y = y;
  put(d);
  y += dome[1];
  // The uncut stub of rock where a finial was never carved.
  const stub = turned([[0, 0], [0.32, 0], [0.26, 0.18], [0.1, 0.28], [0, 0.29]], M.dark, 7, true);
  stub.position.y = y - 0.04;
  put(stub);
  g.userData.height = y + 0.25;
  return g;
}

/** Bhima ratha: a long hall with a pillared front, a parapet and a barrel (wagon) roof. */
function bhima() {
  const M = mats();
  const g = new THREE.Group();
  const put = (m) => (g.add(m), m);
  const L = 12.4, D = 6.6;
  put(rbox(L, 0.45, D, M.stone, 0, 0.225, 0, null, { bevel: 0.06 }));
  put(rbox(L - 0.3, 0.35, D - 0.3, M.stone2, 0, 0.625, 0, null, { bevel: 0.08 }));
  const y0 = 0.8, Hs = 3.0;
  put(rbox(L - 1.4, Hs, D - 2.2, M.dark, 0, y0 + Hs / 2, -0.2));
  for (const sx of [-1, 1]) put(rbox(1.2, Hs, D - 0.6, M.stone, sx * (L / 2 - 0.9), y0 + Hs / 2, 0, null, { bevel: 0.05 }));
  for (let i = 0; i < 6; i++) {
    const x = -L / 2 + 2.1 + i * ((L - 4.2) / 5);
    put(rbox(0.55, 0.5, 0.55, M.stone, x, y0 + 0.25, D / 2 - 0.55, null, { bevel: 0.04 }));
    put(cyl(0.2, 0.21, Hs - 0.95, M.stone2, x, y0 + 0.5 + (Hs - 0.95) / 2, D / 2 - 0.55, 8));
  }
  put(rbox(L - 1.4, 0.45, 0.7, M.stone, 0, y0 + Hs - 0.225, D / 2 - 0.5, null, { bevel: 0.04 }));
  let y = y0 + Hs;
  put(rbox(L + 0.3, 0.45, D + 0.3, M.stone, 0, y + 0.225, 0, null, { bevel: 0.18 }));
  y += 0.45;
  // Parapet: kutas at the corners, salas along the long sides.
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      put(rbox(0.9, 0.56, 0.9, M.stone, sx * (L / 2 - 0.5), y + 0.28, sz * (D / 2 - 0.5), null, { bevel: 0.05 }));
      const d = octDome(0.5, 0.5, M.stone2);
      d.position.set(sx * (L / 2 - 0.5), y + 0.56, sz * (D / 2 - 0.5));
      put(d);
    }
  for (const sz of [-1, 1])
    for (const x of [-3.2, 0, 3.2]) {
      put(rbox(2.2, 0.56, 0.7, M.stone, x, y + 0.28, sz * (D / 2 - 0.45), null, { bevel: 0.05 }));
      put(vault(0.35, 2.2, M.stone2, x, y + 0.56, sz * (D / 2 - 0.45)));
    }
  put(rbox(L - 2.4, 1.3, D - 2.6, M.stone, 0, y + 0.65, 0, null, { bevel: 0.05 }));
  y += 1.3;
  put(rbox(L - 2.0, 0.3, D - 2.2, M.stone, 0, y + 0.15, 0, null, { bevel: 0.12 }));
  y += 0.3;
  put(vault(2.0, L - 2.6, M.stone, 0, y, 0));
  for (const sx of [-1, 1]) {
    const k2 = kudu(1.55, M.stone2, sx * ((L - 2.6) / 2 + 0.05), y + 0.05, 0);
    k2.rotation.y = Math.PI / 2;
    put(k2);
  }
  g.userData.height = y + 2.0;
  return g;
}

/** Draupadi ratha: a small square shrine with a curved four-sided roof like a thatched hut. */
function draupadi() {
  const M = mats();
  const g = new THREE.Group();
  const put = (m) => (g.add(m), m);
  put(rbox(4.0, 0.7, 4.0, M.stone, 0, 0.35, 0, null, { bevel: 0.06 }));
  put(rbox(3.2, 2.6, 3.2, M.stone, 0, 0.7 + 1.3, 0, null, { bevel: 0.04 }));
  put(rbox(1.0, 1.8, 0.1, M.dark, 0, 0.7 + 1.1, 1.6, null, { bevel: 0.02 }));
  for (const px of [-1.25, -0.75, 0.75, 1.25]) put(rbox(0.18, 2.4, 0.08, M.stone2, px, 0.7 + 1.25, 1.62, null, { bevel: 0.02 }));
  const roof = turned([[0, 0], [2.85, 0], [2.95, 0.18], [2.6, 0.9], [1.7, 1.75], [0.6, 2.25], [0, 2.35]], M.stone2, 4, true, Math.PI / 4);
  roof.position.y = 3.3;
  put(roof);
  const top = turned([[0, 0], [0.25, 0], [0.18, 0.3], [0, 0.32]], M.dark, 8, true);
  top.position.y = 5.6;
  put(top);
  return g;
}

/** Nakula-Sahadeva ratha: apsidal ("elephant's back"): straight front, round back, vaulted roof. */
function nakula() {
  const M = mats();
  const g = new THREE.Group();
  const put = (m) => (g.add(m), m);
  const Wd = 3.2, Lf = 2.4; // width; straight length in front of the apse centre (front = +z)
  const shape = (w, extra) => {
    const s = new THREE.Shape();
    const r = w / 2 + extra;
    s.moveTo(-r, Lf + extra);
    s.lineTo(r, Lf + extra);
    s.lineTo(r, 0);
    s.absarc(0, 0, r, 0, Math.PI, true);
    s.lineTo(-r, Lf + extra);
    return s;
  };
  const slab = (w, extra, h, y, mat) => {
    const geo = new THREE.ExtrudeGeometry(shape(w, extra), { depth: h, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 2, curveSegments: 20 });
    geo.rotateX(Math.PI / 2);
    geo.translate(0, y + h, 0);
    worldUV(geo);
    return put(mesh(geo, mat));
  };
  slab(Wd, 0.3, 0.6, 0, M.stone);
  slab(Wd, 0, 2.3, 0.6, M.stone);
  put(rbox(1.0, 1.6, 0.1, M.dark, 0, 1.45, Lf + 0.02, null, { bevel: 0.02 }));
  slab(Wd, 0.3, 0.35, 2.9, M.stone2);
  slab(Wd - 0.7, 0, 0.8, 3.25, M.stone);
  // Roof: a barrel along z over the straight part, a quarter dome over the apse.
  const r = (Wd - 0.7) / 2 + 0.1;
  const v = new THREE.CylinderGeometry(r, r, Lf, 32, 1, false, Math.PI / 2, Math.PI);
  v.rotateX(Math.PI / 2);
  v.translate(0, 4.05, Lf / 2);
  worldUV(v);
  put(mesh(v, M.stone2));
  const ap = new THREE.SphereGeometry(r, 24, 12, Math.PI / 2, Math.PI, 0, Math.PI / 2);
  ap.translate(0, 4.05, 0);
  worldUV(ap);
  put(mesh(ap, M.stone2));
  const k2 = kudu(r * 0.95, M.stone, 0, 4.05, Lf + 0.03);
  put(k2);
  return g;
}

// ───────────── sculptures (separate monoliths) ─────────────
/** A tube that gets thinner: radius r0 at the start, r1 at the end. */
function taper(points, r0, r1, mat) {
  const c = new THREE.CatmullRomCurve3(points), N = 28, g = new THREE.TubeGeometry(c, N, 1, 14, false), p = g.attributes.position, v = new V3();
  for (let i = 0; i <= N; i++) {
    const o = c.getPointAt(i / N), r = r0 + (r1 - r0) * (i / N);
    for (let j = 0; j <= 14; j++) { const k = i * 15 + j; v.fromBufferAttribute(p, k).sub(o).multiplyScalar(r).add(o); p.setXYZ(k, v.x, v.y, v.z); }
  }
  g.computeVertexNormals();
  return mesh(worldUV(g), mat);
}
/** A standing elephant (life size, ~2.8 m), facing +x, on a rough base. */
function elephant() {
  const M = mats(), S = M.sculpt, D = M.dark;
  const g = new THREE.Group();
  g.add(rbox(4.4, 0.3, 2.0, M.rough, 0.2, 0.15, 0, null, { bevel: 0.08 }));
  g.add(lump(1.72, 0.92, 0.84, S, -0.05, 1.95, 0), lump(0.95, 0.85, 0.8, S, 0.75, 2.02, 0), lump(0.9, 0.82, 0.8, S, -0.85, 1.88, 0));
  for (const [x, z] of [[0.95, 0.44], [0.95, -0.44], [-1.05, 0.44], [-1.05, -0.44]]) {
    g.add(cyl(0.3, 0.33, 1.3, S, x, 0.92, z, 20), lump(0.42, 0.55, 0.34, S, x, 1.55, z), lump(0.37, 0.12, 0.37, S, x, 0.36, z));
  }
  // Head with two domes, eyes, short tusks; the big ears lie flat against the neck.
  g.add(lump(0.6, 0.7, 0.55, S, 1.62, 2.28, 0));
  for (const s of [-1, 1]) {
    g.add(lump(0.34, 0.3, 0.27, S, 1.6, 2.75, s * 0.2));
    g.add(lump(0.4, 0.62, 0.09, S, 1.25, 2.2, s * 0.66, [s * 0.12, s * 0.35, 0]));
    g.add(lump(0.07, 0.06, 0.04, D, 1.98, 2.42, s * 0.42));
    g.add(taper([new V3(1.85, 2.0, s * 0.28), new V3(2.15, 1.82, s * 0.32), new V3(2.42, 1.8, s * 0.33)], 0.1, 0.05, S));
  }
  g.add(taper([new V3(1.8, 2.3, 0), new V3(2.12, 1.95, 0), new V3(2.24, 1.4, 0), new V3(2.2, 0.85, 0), new V3(2.3, 0.42, 0)], 0.36, 0.14, S));
  g.add(taper([new V3(-1.62, 2.1, 0), new V3(-1.82, 1.7, 0), new V3(-1.84, 1.1, 0)], 0.07, 0.04, S), lump(0.07, 0.14, 0.07, S, -1.84, 1.02, 0));
  return g;
}
/** A seated lion (~2 m with its pedestal), facing +x: a mane of round curls, paws in front, the tail round its side. */
function lion() {
  const M = mats(), S = M.sculpt, D = M.dark;
  const g = new THREE.Group();
  g.add(rbox(1.35, 0.5, 0.95, M.rough, 0, 0.25, 0, null, { bevel: 0.06 }));
  g.add(lump(0.34, 0.58, 0.3, S, -0.04, 1.05, 0, [0, 0, -0.42]), lump(0.25, 0.36, 0.27, S, 0.16, 1.22, 0));
  for (const s of [-1, 1]) {
    g.add(lump(0.33, 0.27, 0.15, S, -0.2, 0.74, s * 0.24), lump(0.2, 0.075, 0.09, S, 0.1, 0.565, s * 0.3));
    g.add(cyl(0.08, 0.085, 0.7, S, 0.33, 0.86, s * 0.15, 16), lump(0.13, 0.22, 0.12, S, 0.29, 1.15, s * 0.15), lump(0.15, 0.075, 0.1, S, 0.41, 0.565, s * 0.15));
    for (const k of [-1, 0, 1]) g.add(lump(0.05, 0.05, 0.03, S, 0.53, 0.55, s * 0.15 + k * 0.055));
  }
  g.add(taper([new V3(-0.42, 0.6, 0), new V3(-0.55, 0.62, 0.2), new V3(-0.4, 0.56, 0.4), new V3(-0.05, 0.56, 0.43)], 0.045, 0.035, S), lump(0.1, 0.06, 0.06, S, 0.0, 0.56, 0.43));
  // Head: the face looks out of three rings of curls.
  g.add(lump(0.27, 0.32, 0.3, S, 0.14, 1.62, 0), lump(0.2, 0.22, 0.2, S, 0.34, 1.64, 0));
  for (const [x, r, n, q] of [[0.3, 0.27, 14, 0.066], [0.17, 0.33, 16, 0.075], [0.02, 0.33, 16, 0.078], [-0.1, 0.24, 11, 0.08]])
    for (let i = 0; i < n; i++) { const A = ((i + (x > 0.1 && x < 0.2 ? 0.5 : 0)) / n) * Math.PI * 2; g.add(lump(q, q, q, S, x, 1.62 + Math.sin(A) * r * 1.05, Math.cos(A) * r)); }
  g.add(lump(0.13, 0.085, 0.12, S, 0.51, 1.58, 0), lump(0.1, 0.05, 0.085, S, 0.49, 1.48, 0), lump(0.14, 0.05, 0.05, S, 0.46, 1.68, 0), lump(0.03, 0.03, 0.05, D, 0.63, 1.62, 0));
  g.add(rbox(0.03, 0.022, 0.15, D, 0.585, 1.522, 0, null, { bevel: 0.008 }));
  for (const s of [-1, 1]) g.add(lump(0.035, 0.04, 0.045, D, 0.515, 1.71, s * 0.095), lump(0.04, 0.08, 0.07, S, 0.24, 1.95, s * 0.2));
  return g;
}

/**
 * The uncut rock round a temple: half sizes a (x) and b (z), height H. Its scale.y runs from 1 (the whole rock)
 * to almost 0 (cut away down to the ground).
 */
function rockBlock(a, b, H) {
  const N = 96, prof = [];
  for (let i = 0; i <= 26; i++) prof.push([1 - 0.05 * (i / 26), (i / 26) * 0.9]);
  for (let i = 1; i <= 8; i++) { const t = (i / 8) * (Math.PI / 2); prof.push([0.95 - 0.12 * (1 - Math.cos(t)), 0.9 + 0.1 * Math.sin(t)]); }
  for (let i = 1; i <= 8; i++) prof.push([0.83 * (1 - i / 8), 1]);
  const pos = [], uv = [], ix = [];
  let run = 0;
  prof.forEach(([f, y], j) => {
    if (j) run += Math.hypot((f - prof[j - 1][0]) * Math.min(a, b), (y - prof[j - 1][1]) * H);
    for (let i = 0; i <= N; i++) {
      const th = (i / N) * Math.PI * 2, s = Math.sin(th), c = Math.cos(th), q = f / Math.pow(Math.abs(s) ** 4 + Math.abs(c) ** 4, 0.25);
      let x = s * q * a, z = c * q * b, yy = y * H;
      const d = 0.13 * Math.sin(1.3 * x + 0.7 * z + 2.1 * yy) + 0.08 * Math.sin(2.9 * z - 1.7 * x + 0.9 * yy + 1.3) + 0.05 * Math.sin(5.1 * x + 4.3 * yy - 3.7 * z), k = Math.min(1, H / 6);
      x += s * d * k * Math.min(1, f * 3);
      z += c * d * k * Math.min(1, f * 3);
      if (y >= 0.9) yy += d * k * 0.8;
      pos.push(x, yy, z);
      uv.push(((i / N) * 4 * (a + b)) / 4, run / 4);
    }
  });
  for (let j = 0; j + 1 < prof.length; j++) for (let i = 0; i < N; i++) { const p = j * (N + 1) + i, r = p + N + 1; ix.push(p, p + 1, r, p + 1, r + 1, r); }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(ix);
  g.computeVertexNormals();
  const n = g.attributes.normal; // no seam where the round closes
  for (let j = 0; j < prof.length; j++) { const p = j * (N + 1), r = p + N; n.setXYZ(r, n.getX(p), n.getY(p), n.getZ(p)); }
  const m = mesh(g, mats().hill);
  m.scale.y = 0.02;
  return m;
}
/** A carved thing standing in its rock. */
function inRock(thing, a, b, H) {
  const group = new THREE.Group(), all = new THREE.Group(), rock = rockBlock(a, b, H);
  all.add(thing, rock);
  group.add(all);
  return { group, all, rock };
}
export const dharmaraja = () => inRock(vimana(), 5.15, 5.15, 12.6);
export const bhimaRatha = () => inRock(bhima(), 7.6, 4.3, 8.8);
export const draupadiRatha = () => inRock(draupadi(), 3.7, 3.7, 6.3);
export const nakulaRatha = () => {
  const t = nakula();
  t.position.z = -0.3;
  return inRock(t, 2.45, 3.0, 5.9);
};
const turned90 = (g) => { g.rotation.y = -Math.PI / 2; return g; };
export const stoneElephant = () => inRock(turned90(elephant()), 1.3, 2.75, 3.35);
export const stoneLion = () => inRock(turned90(lion()), 0.72, 0.9, 2.3);
