// Copied by tools/sync-shorts.mjs from the video project: change it there.
/**
 * ex3d kit r32: the Konark Sun Temple (REAL look), carved by code at true size (1 unit = 1 m).
 * The carving is a height map worked out once (wheelMap, wallMap): it moves the mesh, gives the fine normals, and says
 * where dirt sits (hollows) and where stone is worn pale (edges). khon() = weathered khondalite that reads such a map.
 *   temple()  platform with 24 wheels, surviving hall with its stepped roof, steps, 7 stone horses, broken sanctum, land
 *   plaque()  a cut stone with "1984"
 *   phi(h) sunDir(h)  the wheel's clock: 6 = left, 9 = lower left, 12 = down, 15 = lower right, 18 = right
 */
import { THREE, V3, clamp01, lerp, hash } from "/core.js";
import { khon, bakeStone } from "/kit/webstone.js";
import { sculpt } from "/kit/zodiac.js";
import { Pile, G, add } from "/kit/r34.js";

const PI = Math.PI, T2 = PI * 2;
const sm = (a, b, x) => { const q = clamp01((x - a) / (b - a)); return q * q * (3 - 2 * q); };
const mod = (a, n) => a - n * Math.floor(a / n);

// ───────────── the clock ─────────────
export const RIM = 1.5, BEAD = 1.445, NB = 240, TIP = 0.86, FACE = 0.25, TANE = (TIP - FACE) / BEAD;
/** Where the pin's shadow lies on the face at hour h (angle, counter-clockwise from the right). */
export const phi = (h) => PI + ((h - 6) / 12) * PI;
export const hourOf = (a) => 6 + ((a - PI) / PI) * 12;
/** Direction to the sun (wheel faces +z) that throws the pin's shadow exactly there, its end on the bead row. */
export const sunDir = (h) => { const a = phi(h), c = 1 / Math.hypot(1, TANE); return new V3(-Math.cos(a) * c, -Math.sin(a) * c, TANE * c); };

// ───────────── quick noise ─────────────
const TB = new Float32Array(65536); for (let i = 0; i < 65536; i++) TB[i] = hash(i % 256, (i >> 8) + 1);
const vn = (x, y, per = 256) => { const X = Math.floor(x), Y = Math.floor(y); let f = x - X, g = y - Y; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); const a = mod(X, per), b = mod(X + 1, per), c = (Y & 255) << 8, d = ((Y + 1) & 255) << 8; return (TB[a + c] * (1 - f) + TB[b + c] * f) * (1 - g) + (TB[a + d] * (1 - f) + TB[b + d] * f) * g; };
const fb = (x, y, per = 256) => vn(x, y, per) * 0.55 + vn(x * 2, y * 2 + 17, per * 2 > 256 ? 256 : per * 2) * 0.28 + vn(x * 4, y * 4 + 31, per * 4 > 256 ? 256 : per * 4) * 0.17;
const smax = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.max(a, b) + h * h * k * 0.25; };
/** A row of half-round beads: u along, v across. */
const bead = (u, v, p, r) => { u = mod(u, p) - p / 2; const q = (u * u + v * v) / (r * r); return q < 1 ? Math.sqrt(1 - q) : 0; };
/** Curling leaf scrolls in cells of width p, half height w. 0–1. */
const scroll = (u, v, p, w) => {
  const c = Math.floor(u / p), s = c & 1 ? -1 : 1, x = u - (c + 0.5) * p, y = v * s + w * 0.12, d = Math.hypot(x, y), R = Math.min(p * 0.46, w * 0.9);
  let h = 0; if (d < R) h = (0.5 + 0.5 * Math.cos(Math.atan2(y, x) - (d / R) * 13)) ** 0.7 * sm(R, R * 0.86, d); if (d < R * 0.17) h = 1;
  const vine = Math.abs(v * s - w * 0.82 * Math.cos((x / p) * PI)); h = Math.max(h, sm(w * 0.2, w * 0.05, vine));
  const lx = Math.abs(x) - p * 0.42, ly = y - w * 0.62; h = Math.max(h, 0.8 * sm(1, 0.3, Math.hypot(lx / (p * 0.13), ly / (w * 0.4)))); return h;
};
/** A lotus from above, radius 1: two rows of petals and a boss. */
const lotus = (d, a, n = 8) => { if (d > 1) return 0; const p = (off, R0, R1) => { const q = mod(a / T2 * n + off, 1) - 0.5, R = R1 * (1 - 0.32 * Math.pow(Math.abs(q) * 2, 2.4)); return d > R0 && d < R ? (0.35 + 0.65 * Math.sin(clamp01((d - R0) / (R - R0)) * PI * 0.8 + 0.35)) * (1 - 0.75 * Math.pow(Math.abs(q) * 2, 3)) * sm(R, R * 0.93, d) + 0.16 * sm(0.09, 0, Math.abs(q)) : 0; }; let h = Math.max(p(0.5, 0.2, 1) * 0.72, p(0, 0.2, 0.68)); if (d < 0.27) h = 0.75 + 0.35 * Math.sqrt(1 - (d / 0.27) ** 2) - 0.12 * bead((a / T2) * 0.9, d - 0.17, 0.1, 0.035); return h; };
const ELE = [[-0.2, 0.56, 0.16, 0.58, 0.28, 0.27], [0.42, 0.68, 0.45, 0.64, 0.19, 0.17], [0.56, 0.58, 0.67, 0.34, 0.085, 0.06], [0.67, 0.34, 0.6, 0.1, 0.06, 0.04], [0.6, 0.1, 0.68, 0.07, 0.04, 0.03], [-0.34, 0.42, -0.38, 0.05, 0.11, 0.085], [-0.13, 0.36, -0.08, 0.05, 0.1, 0.08], [0.1, 0.36, 0.05, 0.05, 0.1, 0.08], [0.29, 0.42, 0.35, 0.05, 0.11, 0.085], [0.27, 0.7, 0.3, 0.58, 0.13, 0.11], [-0.47, 0.62, -0.52, 0.28, 0.03, 0.02], [0.53, 0.54, 0.7, 0.55, 0.03, 0.015]];
/** An elephant in relief, facing right, 1 high. */
const elephant = (x, y) => { let h = 0; for (const [ax, ay, bx, by, r0, r1] of ELE) { const dx = bx - ax, dy = by - ay, q = clamp01(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)), r = lerp(r0, r1, q), d = Math.hypot(x - ax - dx * q, y - ay - dy * q); if (d < r) h = smax(h, Math.sqrt(1 - (d / r) ** 2) * (0.4 + r * 2.2), 0.06); } if (h > 0.2 && Math.abs(x + 0.03) < 0.17 && y > 0.5) h += 0.1 + 0.08 * bead(x, y - 0.55, 0.06, 0.024); return Math.min(1.15, h); };

// ───────────── height maps ─────────────
function blur(src, w, h, r, wrap) {
  const t = new Float32Array(src.length), o = new Float32Array(src.length), n = 1 / (2 * r + 1), ix = (i, m) => (wrap ? mod(i, m) : i < 0 ? 0 : i >= m ? m - 1 : i);
  for (let y = 0; y < h; y++) { let s = 0; const b = y * w; for (let i = -r; i <= r; i++) s += src[b + ix(i, w)]; for (let x = 0; x < w; x++) { t[b + x] = s * n; s += src[b + ix(x + r + 1, w)] - src[b + ix(x - r, w)]; } }
  for (let x = 0; x < w; x++) { let s = 0; for (let i = -r; i <= r; i++) s += t[x + w * Math.min(h - 1, Math.max(0, i))]; for (let y = 0; y < h; y++) { o[x + y * w] = s * n; s += t[x + w * Math.min(h - 1, y + r + 1)] - t[x + w * Math.max(0, y - r)]; } }
  return o;
}
/** Works out fn(x, y) on a grid, weathers it, and packs normal (rg), hollow (b), edge (a) in a texture. */
function carve(fn, { w, h, W, HH, ox = 0, oy = 0, wrap = false, wear = 1 }) {
  let F = new Float32Array(w * h); const px = W / w, py = HH / h, per = (f) => (wrap ? Math.round(f * W) : 256), nx = (x, f) => (wrap ? (x / W) * Math.round(f * W) : x * f);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) F[j * w + i] = fn(ox + (i + 0.5) * px, oy + (j + 0.5) * py);
  const s2 = blur(F, w, h, 2, wrap), s5 = blur(F, w, h, 6, wrap);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const n = j * w + i, x = i * px, y = j * py, q = sm(0.42, 0.68, fb(nx(x, 1.6) + 3, y * 1.6 + 7, per(1.6))), c = fb(nx(x, 7) + 60, y * 7 + 40, per(7)); let v = lerp(F[n], s2[n], 0.35 + 0.5 * q * wear); v = lerp(v, s5[n], q * 0.45 * wear);
    if (c > 0.66) v = Math.min(v, lerp(v, s5[n], 0.9) - (c - 0.66) * 0.16 * wear); // chipped
    v -= 0.0042 * sm(0.5, 0.85, fb(nx(x, 44) + 5, y * 44, per(44))) + 0.0022 * vn(nx(x, 60) + 5, y * 60 + 3, per(60)); F[n] = v; }
  const b1 = blur(F, w, h, 8, wrap), b2 = blur(blur(F, w, h, 28, wrap), w, h, 28, wrap), D = new Uint8Array(w * h * 4), X = (i) => (wrap ? mod(i, w) : Math.min(w - 1, Math.max(0, i)));
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const n = j * w + i, dx = (F[j * w + X(i + 1)] - F[j * w + X(i - 1)]) / (2 * px), dy = (F[Math.min(h - 1, j + 1) * w + i] - F[Math.max(0, j - 1) * w + i]) / (2 * py), l = 1 / Math.hypot(dx, dy, 1), o = clamp01(1 - Math.max(0, b1[n] - F[n]) * 34 - Math.max(0, b2[n] - F[n]) * 7), e = clamp01(0.5 + (F[n] - b1[n]) * 46); D[n * 4] = (-dx * l * 0.5 + 0.5) * 255; D[n * 4 + 1] = (-dy * l * 0.5 + 0.5) * 255; D[n * 4 + 2] = o * 255; D[n * 4 + 3] = e * 255; }
  const t = bakeStone(D, w, h, W, HH, wrap, fb);
  return { tex: t, at: (x, y) => { const u = (x - ox) / px - 0.5, v = (y - oy) / py - 0.5, i = Math.floor(u), j = Math.min(h - 2, Math.max(0, Math.floor(v))), f = u - i, g = clamp01(v - j), a = X(i), b = X(i + 1); return (F[j * w + a] * (1 - f) + F[j * w + b] * f) * (1 - g) + (F[(j + 1) * w + a] * (1 - f) + F[(j + 1) * w + b] * f) * g; } };
}

/** Half width of a broad spoke at distance l from the centre: narrow at both ends, wide in the middle. */
export const bigW = (l) => 0.05 + 0.088 * sm(0, 1, 1 - Math.abs(l - MED) / 0.46);
export const thinW = (l) => 0.02 + 0.012 * Math.pow(Math.abs(Math.sin((l * PI) / 0.105)), 3) + 0.03 * sm(1, 0, Math.abs(l - MED) / 0.07);
export const MED = 0.77, MEDR = 0.172;
function wheelH(x, y) {
  x += (vn(x * 3 + 9, y * 3 + 40) - 0.5) * 0.011; y += (vn(x * 3 + 70, y * 3 + 4) - 0.5) * 0.011;
  const r = Math.hypot(x, y), a = mod(Math.atan2(y, x), T2); if (r > 1.53) return 0.2;
  let h = 0.098 + 0.007 * vn(x * 22, y * 22 + 5);
  if (r < 1.24) {
    const q = a / (PI / 4), n = Math.round(q), da = (q - n) * (PI / 4), s = r * Math.sin(da), l = r * Math.cos(da), w = bigW(l), d = w - Math.abs(s);
    if (d > -0.02 && l > 0.2) { let z = 0.19; z += 0.012 * sm(0.0, 0.004, d) * sm(0.018, 0.013, d); z += 0.013 * bead(l, d - 0.028, 0.024, 0.0095) - 0.007 * sm(0.017, 0.02, d); if (w > 0.066) { const c = mod(l, 0.066) - 0.033, m = 1 - Math.abs(c) / 0.03 - Math.abs(s) / Math.max(0.01, w - 0.043); z += 0.016 * sm(0, 0.35, m); } h = lerp(h, z, sm(-0.006, 0.007, d)); }
    const rd = Math.hypot(l - MED, s), am = Math.atan2(s, l - MED);
    if (rd < MEDR + 0.01) { const e = MEDR - rd; let z = 0.205; z += 0.016 * Math.sqrt(Math.max(0, 1 - ((rd - 0.158) / 0.013) ** 2)) + 0.013 * bead(am * 0.134, rd - 0.134, (0.134 * T2) / 34, 0.0105); if (rd < 0.12) { z -= 0.012; if (n % 2) { const c = Math.cos((n * PI) / 4), g = Math.sin((n * PI) / 4), X = (l - MED) * c - s * g, Y = (l - MED) * g + s * c; z += 0.04 * elephant((X * (x > 0 ? 1 : -1)) / 0.165 - 0.08, Y / 0.165 + 0.46); } else z += 0.034 * lotus(rd / 0.117, am, 8); } h = lerp(h, z, sm(-0.006, 0.006, e)); }
    const q2 = q + 0.5, n2 = Math.round(q2), d2 = (q2 - n2) * (PI / 4), s2 = r * Math.sin(d2), l2 = r * Math.cos(d2), w2 = thinW(l2); if (Math.abs(s2) < w2 && l2 > 0.2) h = Math.max(h, 0.112 + 0.062 * Math.sqrt(1 - (s2 / w2) ** 2) + 0.012 * sm(0.75, 0.25, Math.hypot((l2 - MED) / 0.05, s2 / 0.05)));
  }
  if (r < 0.37) { let z = 0.205; const q = mod((a / T2) * 24, 1) - 0.5, R = 0.342 - 0.03 * (Math.abs(q) * 2) ** 2.2; if (r < R) z = 0.2 + 0.036 * (0.5 + 0.5 * Math.sin(clamp01((r - 0.21) / (R - 0.21)) * PI)) * (1 - 0.7 * (Math.abs(q) * 2) ** 3); else z = 0.188 + 0.014 * bead(a * 0.355, r - 0.355, (0.355 * T2) / 72, 0.011); h = lerp(h, z, sm(0.372, 0.362, r)); }
  if (r > 1.2) {
    let z = 0.235; const fl = (c, w, k) => k * Math.sqrt(Math.max(0, 1 - ((r - c) / w) ** 2));
    z += fl(1.485, 0.017, 0.014) + fl(1.417, 0.008, 0.01) + fl(1.279, 0.008, 0.01) + fl(1.225, 0.011, 0.012);
    if (r > 1.424 && r < 1.469) z += -0.008 + 0.021 * bead(a * BEAD, r - BEAD, (BEAD * T2) / NB, 0.0172);
    if (r > 1.234 && r < 1.272) z += -0.008 + 0.019 * bead(a * 1.253, r - 1.253, (1.253 * T2) / NB, 0.0152);
    if (r > 1.286 && r < 1.41) z += -0.016 + 0.031 * scroll((a / T2) * 48, (r - 1.348) / 0.176, 1, 0.33);
    h = Math.max(h, lerp(h, z, sm(1.21, 1.219, r)));
  }
  return h;
}

export const TW = 4.2, TH = 4.0;
function wallH(X, Y) {
  X += (vn((X / TW) * 12, Y * 3, 12) - 0.5) * 0.012; Y += (vn((X / TW) * 12 + 4, Y * 3 + 9, 256) - 0.5) * 0.004;
  const band = (a, b, base, fn = null) => { const e = Math.min(Y - a, b - Y); return base - 0.022 * (1 - sm(0, 0.016, e)) + (fn ? fn(Y - (a + b) / 2) : 0); };
  // stone joints
  const row = Math.floor(Y / 0.5), jx = Math.abs(mod(X + (row % 2) * 0.7, 1.4) - 0.7), jo = 0.006 * sm(0.006, 0, Math.min(Math.abs(mod(Y + 0.25, 0.5) - 0.25), 0.7 - jx));
  let h;
  if (Y < 0.18) h = band(0, 0.18, 0.17);
  else if (Y < 0.24) h = 0.07;
  else if (Y < 0.6) h = band(0.24, 0.6, 0.075, () => { const c = TW / 8, x = mod(X, c) - c / 2; return 0.055 * elephant(x / 0.34 - 0.06, (Y - 0.255) / 0.32); });
  else if (Y < 0.68) h = band(0.6, 0.68, 0.12, (v) => 0.018 * bead(X, v, TW / 70, 0.027));
  else if (Y < 0.86) { const v = (Y - 0.77) / 0.09; h = 0.08 + 0.085 * Math.sqrt(Math.max(0, 1 - v * v)) - 0.012 * sm(0.1, 0.04, Math.abs(mod(X, TW / 28) / (TW / 28) - 0.5)); }
  else if (Y < 0.93) h = 0.05;
  else if (Y < 1.12) h = band(0.93, 1.12, 0.09, (v) => 0.024 * scroll(X, v, TW / 24, 0.075));
  else if (Y < 3.02) {
    h = 0.03; const c = mod(X, 0.15) - 0.075, d = mod(Y + (Math.floor(X / 0.15) & 1) * 0.075, 0.15) - 0.075; h += 0.016 * sm(0.1, 0.45, 1 - (Math.abs(c) + Math.abs(d)) / 0.072) - 0.006;
    const du = Math.abs(mod(X + TW / 2, TW) - TW / 2), y0 = mod(X + TW / 2, TW) - TW / 2;
    if (du < 0.5) { h = lerp(h, 0.06, sm(0.5, 0.488, du)); if (du > 0.3) h += 0.02 * scroll(Y, du - 0.4, TH / 25, 0.08); }
    if (du < 0.3) { const e = 0.3 - du; h = 0.115 * sm(0, 0.014, e) + 0.05 * (1 - sm(0, 0.014, e)) + 0.016 * bead(Y, e - 0.035, 0.05, 0.02); const k = mod(Y - 1.12, 0.633) - 0.3165, rd = Math.hypot(y0, k); if (rd < 0.205) h = 0.1 + 0.02 * Math.sqrt(Math.max(0, 1 - ((rd - 0.19) / 0.014) ** 2)) + (rd < 0.172 ? 0.052 * lotus(rd / 0.172, Math.atan2(k, y0), 10) : 0); else if (e > 0.07) h += 0.012 * sm(0, 0.03, Math.abs(k) - 0.24); }
  } else if (Y < 3.1) h = 0.08;
  else if (Y < 3.28) h = band(3.1, 3.28, 0.12, (v) => { const q = mod(X, TW / 40) / (TW / 40) - 0.5, R = 0.085 - 0.1 * q * q * 2.6; return v + 0.085 < R * 2 ? 0.03 * (1 - 0.9 * (Math.abs(q) * 2) ** 3) : 0; });
  else if (Y < 3.36) h = 0.1;
  else if (Y < 3.62) h = band(3.36, 3.62, 0.15, (v) => 0.032 * scroll(X, v, TW / 18, 0.105));
  else if (Y < 3.7) h = band(3.62, 3.7, 0.19, (v) => 0.018 * bead(X, v, TW / 70, 0.027));
  else if (Y < 3.76) h = 0.16;
  else h = 0.29 - 0.05 * sm(3.84, 3.76, Y);
  return h - jo;
}
let WM = null, LM = null;
export const wheelMap = () => (WM ??= carve(wheelH, { w: 1024, h: 1024, W: 3.04, HH: 3.04, ox: -1.52, oy: -1.52 }));
export const wallMap = () => (LM ??= carve(wallH, { w: 768, h: 736, W: TW, HH: TH, wrap: true, wear: 0.62 }));

// ───────────── the wheel ─────────────
/** Polar mesh of the carved face: na × nr. */
function faceGeo(na, nr, r0 = 0.16) {
  const M = wheelMap(), pos = [], nor = [], uv = [], ix = []; for (let j = 0; j <= nr; j++) { const r = lerp(r0, RIM, j / nr); for (let i = 0; i <= na; i++) { const a = (i / na) * T2, x = Math.cos(a) * r, y = Math.sin(a) * r; pos.push(x, y, M.at(x, y)); nor.push(0, 0, 1); uv.push((x + 1.52) / 3.04, (y + 1.52) / 3.04); if (i < na && j < nr) { const p = j * (na + 1) + i, q = p + na + 1; ix.push(p, q, p + 1, p + 1, q, q + 1); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); return g;
}
/** Turned stone round +z from [r, z] points; worn a little out of true. */
function turned(pts, seg, { petals = null, wob = 0.004 } = {}) {
  const P = []; pts.forEach(([r, z], i) => { if (i) { const [a, b] = pts[i - 1], n = Math.max(1, Math.ceil(Math.hypot(r - a, z - b) / 0.02)); for (let q = 1; q <= n; q++) P.push([lerp(a, r, q / n), lerp(b, z, q / n)]); } else P.push([r, z]); });
  const g = new THREE.LatheGeometry(P.map((p) => new THREE.Vector2(...p)), seg).rotateX(PI / 2), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const r = Math.hypot(x, y), a = Math.atan2(y, x); if (r < 1e-4) continue; let k = 1 + ((fb(Math.cos(a) * 2 + 20 + z * 6, Math.sin(a) * 2 + 20 + z * 5) - 0.5) * wob * 4) / Math.max(0.05, r); const c = vn(Math.cos(a) * 3 + 50, Math.sin(a) * 3 + z * 14 + 60); if (c > 0.74) k -= ((c - 0.74) * 0.05) / r; if (petals) k += petals(z, a) / r; p.setXYZ(i, x * k, y * k, z); }
  g.computeVertexNormals(); return g;
}
const PIN = [[0.1, 0.36], [0.082, 0.375], [0.078, 0.4], [0.076, 0.735], [0.084, 0.742], [0.09, 0.752], [0.092, 0.8], [0.088, 0.835], [0.074, 0.852], [0.045, 0.86], [0.0005, 0.861]];
const HUB = [[0.236, 0.17], [0.24, 0.2], [0.242, 0.245], [0.232, 0.258], [0.212, 0.262], [0.204, 0.268], [0.204, 0.29], [0.212, 0.296], [0.22, 0.302], [0.222, 0.32], [0.212, 0.334], [0.192, 0.34], [0.186, 0.35], [0.166, 0.362], [0.13, 0.37], [0.09, 0.373]];
/** A wheel; hi = for close-ups. Its middle is the origin, it faces +z. */
let WG = {};
export function wheel(hi) {
  const g = G(), q = (WG[hi] ??= { face: faceGeo(hi ? 288 : 64, hi ? 96 : 12), hub: turned(HUB, hi ? 72 : 16, { petals: hi ? (z, a) => (z > 0.2 && z < 0.256 ? -0.014 * Math.abs(Math.sin(a * 14)) ** 4 : z > 0.298 && z < 0.332 ? 0.007 * Math.abs(Math.sin(a * 24)) : 0) : null }), pin: turned(PIN, hi ? 40 : 10), edge: turned([[1.497, -0.05], [1.5, 0.06], [1.502, 0.21], [1.499, 0.235]], hi ? 120 : 32, { wob: 0.002 }) });
  const f = (WG.fm ??= khon({ carve: wheelMap(), tile: 0.95 })), b = (WG.bm ??= khon({ tile: 0.95, black: 0.45 })); add(q.face, f, g); add(q.hub, b, g); const pin = add(q.pin, b, g); add(q.edge, b, g); return { group: g, pin };
}
function tileGeo(nx, ny, hole = false) { const M = wallMap(), g = new THREE.PlaneGeometry(TW, TH, nx, ny), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) + TW / 2, y = p.getY(i) + TH / 2; p.setXYZ(i, p.getX(i), y, hole && Math.hypot(x - TW / 2, y - WY) < RIM - 0.02 ? 0.01 : M.at(Math.min(TW - 0.0001, x), Math.min(TH - 0.002, y))); } return g; }

// ───────────── the temple ─────────────
/** Outline of a square of half size s with three stepped projections a side. */
function plan(s, k = 1) { const a = 0.34 * s, b = 0.68 * s, o1 = 0.07 * s * k, o2 = 0.035 * s * k, side = [[-s, 0], [-b, 0], [-b, o2], [-a, o2], [-a, o1], [a, o1], [a, o2], [b, o2], [b, 0]], P = []; for (let q = 0; q < 4; q++) { const c = Math.cos((q * PI) / 2), n = Math.sin((q * PI) / 2); for (const [u, o] of side) { const x = u, y = -s - o; P.push(new THREE.Vector2(x * c - y * n, x * n + y * c)); } } return new THREE.Shape(P); }
/** A course of stone in that outline, y0…y1, with a bevel. */
const course = (s, y0, y1, bev = 0.06, k = 1) => new THREE.ExtrudeGeometry(plan(s - bev, k), { depth: Math.max(0.01, y1 - y0 - 2 * bev), bevelEnabled: true, bevelSize: bev, bevelThickness: bev, bevelSegments: 2 }).rotateX(-PI / 2).translate(0, y0 + bev, 0);
export const HX = 8.6, ZW = 17, WY = 1.72, WXS = Array.from({ length: 12 }, (_, i) => (i - 5.5) * TW), HERO = 8, X1 = 6 * TW;
/** Middle of the wheel that is shown close up. */
export const C0 = new V3(WXS[HERO], WY, ZW);
let HG = null;
export function horseGeo(step = 0.03) {
  const L = [], c = (a, b, r, r2 = r, o = {}) => L.push({ a, b, r, r2, c: 0xffffff, ...o });
  c([-0.62, 1.24, 0], [0.4, 1.22, 0], 0.38, 0.39); c([0.55, 1.24, 0], [0.72, 1.36, 0], 0.37, 0.31); c([-0.78, 1.27, 0], [-0.6, 1.2, 0], 0.36); c([0.74, 1.46, 0], [1.12, 2.08, 0], 0.28, 0.135); c([1.14, 2.14, 0], [1.3, 2.05, 0], 0.115, 0.115, { k: 0.04 }); c([1.28, 2.06, 0], [1.7, 1.76, 0], 0.112, 0.062, { k: 0.03 }); c([1.27, 1.98, -0.03], [1.27, 1.98, 0.03], 0.125, 0.125, { k: 0.04 }); c([1.4, 1.88, 0], [1.68, 1.7, 0], 0.075, 0.055, { k: 0.03 }); c([1.68, 1.76, -0.025], [1.68, 1.76, 0.025], 0.056, 0.056, { k: 0.03 }); c([1.3, 1.95, 0], [1.6, 1.74, 0], 0.095, 0.05, { k: 0.03 });
  for (const s of [-1, 1]) { c([1.1, 2.2, s * 0.07], [1.12, 2.42, s * 0.095], 0.05, 0.016, { k: 0.02 }); c([1.36, 2.07, s * 0.09], [1.38, 2.06, s * 0.09], 0.034, 0.03, { k: 0.012 }); c([1.2, 2.2, s * 0.115], [1.52, 1.93, s * 0.09], 0.014, 0.014, { k: 0.01 }); const f = s > 0; c([0.66, 1.05, s * 0.19], f ? [1.0, 0.86, s * 0.19] : [0.68, 0.58, s * 0.19], 0.17, 0.095); c(f ? [1.0, 0.86, s * 0.19] : [0.68, 0.58, s * 0.19], f ? [0.94, 0.48, s * 0.19] : [0.66, 0.14, s * 0.19], 0.085, 0.065); c(f ? [0.94, 0.48, s * 0.19] : [0.66, 0.12, s * 0.19], f ? [0.98, 0.38, s * 0.19] : [0.7, 0.05, s * 0.19], 0.085, 0.1); c([-0.78, 1.1, s * 0.2], [-0.72, 0.68, s * 0.2], 0.24, 0.115); c([-0.72, 0.68, s * 0.2], [-0.92, 0.36, s * 0.2], 0.1, 0.07); c([-0.92, 0.36, s * 0.2], [-0.86, 0.08, s * 0.2], 0.07, 0.07); c([-0.86, 0.1, s * 0.2], [-0.81, 0.05, s * 0.2], 0.09, 0.1); }
  for (let i = 0; i < 9; i++) { const q = i / 8; c([lerp(0.5, 1.02, q), lerp(1.62, 2.2, q), 0], [lerp(0.41, 0.94, q), lerp(1.64, 2.27, q), 0.02 * (i % 2 ? 1 : -1)], 0.062, 0.036, { k: 0.015 }); }
  c([-1.12, 1.42, 0], [-1.3, 1.1, 0], 0.09, 0.12); c([-1.3, 1.1, 0], [-1.26, 0.5, 0], 0.12, 0.05);
  const loop = (x0, y0, ry, rz, r, tilt = 0) => { for (let i = 0; i < 26; i++) { const p = (j) => { const a = (j / 26) * T2; return [x0 + Math.cos(a) * ry * tilt, y0 + Math.cos(a) * ry, Math.sin(a) * rz]; }; c(p(i), p(i + 1), r, r, { k: 0.012 }); } }; loop(0.42, 1.24, 0.4, 0.4, 0.028); loop(-0.42, 1.24, 0.4, 0.4, 0.028); loop(0.78, 1.36, 0.36, 0.33, 0.034, -0.7); loop(1.02, 1.86, 0.21, 0.2, 0.024, -0.6); loop(1.56, 1.83, 0.1, 0.092, 0.016, 0.75); loop(1.24, 2.05, 0.155, 0.13, 0.016, 0.5); for (let i = 0; i < 9; i++) c([lerp(-0.4, 0.4, i / 8), 1.0, 0.385], [lerp(-0.4, 0.4, i / 8), 0.98, 0.385], 0.04, 0.035, { k: 0.01 });
  HG = sculpt(L, { step, blend: 0.07, rough: (x, y, z) => 0.012 * (vn(x * 6 + 20, y * 6 + z * 9 + 30) - 0.5) - 0.02 * sm(0.72, 0.9, vn(x * 4 + 9, y * 4 + z * 5 + 70)) }); HG.deleteAttribute("color"); HG.deleteAttribute("hair"); HG.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(HG.attributes.position.count * 2), 2)); return HG;
}
let TEMPLE = null;
export function temple() {
  const g = G(), parts = [], W = wallMap(), big = khon({ carve: W, world: [TW * 1.5, TH * 1.5], tile: 2.6, scale: 4.5, k: 0.95, black: 0.75, pale: 0.3 }), eave = khon({ carve: W, world: [TW * 0.62, TH * 0.62], tile: 2.2, scale: 4.5, k: 0.9, black: 0.85, pale: 0.35 }), plain = khon({ tile: 1.8, scale: 3, black: 0.7, pale: 0.35 }), wm = khon({ carve: W, tile: 1.15, scale: 1.3 });
  const part = (geos, mat) => { const P = new Pile(); geos.forEach((q) => P.put(q)); const o = P.mesh(mat, null), h = G(g); h.position.x = HX; h.add(o); parts.push(h); return h; };
  // The hall: carved walls in courses, three flights of roof slabs, the ribbed crown.
  part([course(15.0, 4, 4.7, 0.1), course(14.6, 4.7, 5.3, 0.12), course(14.9, 5.3, 5.7, 0.08), course(14.2, 5.7, 9.6, 0.06)], big); part([course(14.6, 9.6, 10.0, 0.08), course(14.9, 10.0, 10.5, 0.12), course(14.2, 10.5, 14.4, 0.06)], big); part([course(14.7, 14.4, 14.8, 0.1), course(15.1, 14.8, 15.4, 0.1), course(14.4, 15.4, 16, 0.06)], big);
  const roof = (s0, s1, n, y0, dy) => { for (let i = 0; i < n; i++) { const s = lerp(s0, s1, i / (n - 1)), y = y0 + i * dy; part([course(s, y, y + dy * 0.62, 0.09), course(s - 0.75, y + dy * 0.6, y + dy + 0.02, 0.04)], eave); } return y0 + n * dy; };
  /** A recessed neck between two flights: small pillars all round, a moulding on top. */
  const kanthi = (s, y0, h) => { const L = [course(s, y0, y0 + h, 0.06), course(s + 0.45, y0 + h - 0.45, y0 + h - 0.05, 0.08), course(s + 0.35, y0, y0 + 0.3, 0.06)], n = Math.round(s * 1.1); for (let e = 0; e < 4; e++) for (let i = 0; i <= n; i++) { const u = lerp(-s, s, i / n), o = s * (Math.abs(u) < 0.34 * s ? 1.07 : Math.abs(u) < 0.68 * s ? 1.035 : 1) + 0.12, [x, z] = [[u, o], [o, u], [u, -o], [-o, u]][e]; L.push(new THREE.BoxGeometry(0.42, h - 0.7, 0.42).translate(x, y0 + 0.28 + (h - 0.7) / 2, z)); } return L; };
  let y = roof(16.4, 12.9, 6, 16, 0.98); part(kanthi(10.6, y, 2.9), big); y = roof(12.1, 9.0, 6, y + 2.9, 0.84); part(kanthi(7.1, y, 2.7), big); y = roof(8.5, 5.6, 5, y + 2.7, 0.8);
  { const rib = (pts, n, d) => { const q = new THREE.LatheGeometry(new THREE.SplineCurve(pts.map((p) => new THREE.Vector2(...p))).getPoints(18), 132), p = q.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), r = Math.hypot(x, z), a = Math.atan2(z, x), k = 1 - d * (1 - Math.abs(Math.sin((a * n) / 2)) ** 0.7) * sm(2.5, 4, r); p.setX(i, x * k); p.setZ(i, z * k); } q.computeVertexNormals(); return q; }; const c = new THREE.CylinderGeometry(3.5, 4.4, 1.5, 48).translate(0, y + 0.75, 0); part([c, new THREE.CylinderGeometry(4.6, 4.8, 0.35, 64).translate(0, y + 0.3, 0)], plain); part([rib([[3.2, 0], [4.7, 0.25], [5.3, 1.0], [4.8, 1.8], [3.4, 2.1], [2.2, 2.15]], 44, 0.07).translate(0, y + 1.5, 0), new THREE.SphereGeometry(2.3, 40, 16, 0, T2, 0, PI / 2).scale(1, 0.55, 1).translate(0, y + 3.55, 0)], plain); y += 4.8; }
  const TOP = y;
  // Doorways (walled up long ago) and small shrines on the hall's faces.
  { const P = new Pile(), D = new Pile(); for (const r of [0, 1, 2, 3]) { const c = Math.cos((r * PI) / 2), s = Math.sin((r * PI) / 2), at = (w, h, d, u, yy, o, L = P, b = 0.05) => L.box(w, h, d, u * c + o * s, yy, -u * s + o * c, b, [0, (r * PI) / 2, 0]), F = 14.2 * 1.07; for (const [w, o] of [[6.4, 0.25], [5.6, 0.4], [4.9, 0.55]]) { for (const q of [-1, 1]) at(0.42, 8.6, 0.5, (q * w) / 2, 8.3, F + o - 0.25); at(w + 0.42, 0.42, 0.5, 0, 12.6 + (6.4 - w) * -0.4, F + o - 0.25); } at(7.6, 0.5, 1.3, 0, 13.2, F + 0.3); at(6.4, 0.4, 1.0, 0, 13.65, F + 0.25); at(4.4, 8.2, 0.3, 0, 8.1, F + 0.02, D, 0.02);
    for (const u of [-11.9, -7.2, 7.2, 11.9]) { const F2 = 14.2 * (Math.abs(u) > 9.7 ? 1 : 1.035); for (const yy of [6.0, 10.8]) { at(1.7, 0.25, 0.6, u, yy, F2 + 0.15); for (const q of [-1, 1]) at(0.24, 1.9, 0.4, u + q * 0.65, yy + 1.05, F2 + 0.15); at(1.9, 0.22, 0.7, u, yy + 2.1, F2 + 0.15); for (let i = 0; i < 4; i++) at(1.5 - i * 0.32, 0.2, 0.55 - i * 0.07, u, yy + 2.35 + i * 0.22, F2 + 0.12, P, 0.06); at(0.7, 1.4, 0.22, u, yy + 0.85, F2 + 0.05, P, 0.1); } } }
    const h = parts[2]; P.mesh(plain, h); D.mesh(khon({ id: "sandstone_blocks_05", tile: 2.4, gain: 0.75, scale: 3, tint: 0xb09a86 }), h); }
  // The platform: carved wall panels, corner posts, the terrace.
  const base = G(g), hi = null, lo = tileGeo(28, 30, true), bare = tileGeo(28, 30), tiles = []; new Pile().box(2 * X1, 3.98, 2 * ZW, 0, 1.99, 0, 0).mesh(plain, base); { const P = new Pile(); for (let i = 0; i < 20; i++) for (const s of [-1, 1]) P.box(2.5, 0.2, 2.2, -X1 + 1.26 + i * 2.52, 4.03 + 0.012 * hash(i, s + 3), s * (ZW - 0.78), 0.04); for (let i = 0; i < 13; i++) P.box(2.2, 0.2, 2.5, X1 - 0.78, 4.03 + 0.012 * hash(i, 9), -15.2 + i * 2.53, 0.04); P.mesh(plain, base); }
  WXS.forEach((x, i) => { for (const s of [1, -1]) { const q = G(base); q.position.set(x, 0, s * ZW); if (s < 0) q.rotation.y = PI; const near = false, T = add(near ? hi : lo, wm, q), w = wheel(false); w.group.position.y = WY; q.add(w.group); let h = null; if (near) { h = wheel(true); h.group.position.y = WY; q.add(h.group); } tiles.push({ i, s, T, w, h, near }); } });
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const q = add(bare, wm, base, [X1, 0, s * (6.1 + i * TW)]); q.rotation.y = PI / 2; } for (let i = 0; i < 8; i++) add(bare, wm, base, [-X1, 0, -14.7 + i * TW]).rotation.y = -PI / 2;
  // Steps on the east with side walls, and the seven horses that pull the chariot.
  { const P = new Pile(); for (let i = 0; i < 18; i++) P.box(0.42 * (18 - i), 4 / 18, 7.4, X1 + 0.21 * (18 - i), (i + 0.5) * (4 / 18), 0, 0.025); for (const s of [-1, 1]) { P.box(2.6, 4.3, 0.9, X1 + 1.3, 2.15, s * 4.1, 0.06).box(2.6, 3.0, 0.9, X1 + 3.9, 1.5, s * 4.1, 0.06).box(2.8, 1.7, 0.9, X1 + 6.6, 0.85, s * 4.1, 0.06); } P.mesh(khon({ carve: W, world: [TW * 0.8, TH * 0.8], tile: 1.6, scale: 2.5, k: 0.8 }), base); }
  const hm = khon({ id: "rock_boulder_dry", tile: 1.5, gain: 1.6, tint: 0xe0b48e, pale: 0.3, scale: 1.2, local: true, black: 0.7 }), low = horseGeo(0.08), horses = [-9.3, -7.3, -5.3, 5.3, 7.3, 9.3, 11.3].map((z, i) => { const h = G(g); h.position.set(X1 + 5.4 + (i % 2) * 0.5, 0.42, z); const o = add(low, hm, h); o.scale.setScalar(1.22); const P = new Pile().box(3.3, 0.42, 1.15, 0.1, -0.21, 0, 0.05); P.mesh(hm, h); return h; });
  // The great tower behind is lost: only broken walls stand.
  const ruin = G(g); { const P = new Pile(); let q = 0; for (let e = 0; e < 4; e++) for (let i = 0; i < 9; i++) { const u = -8.4 + i * 2.1, top = 4 + 2.2 + 6.5 * vn(e * 3 + i * 0.45 + 4, 7.3) * (e === 1 ? 0.5 : 1); for (let yy = 4; yy < top; yy += 0.8) { q++; const o = (hash(q, 1) - 0.5) * 0.18, [x, z] = [[u, 9.5 + o], [-9.5 + o, u], [u, -9.5 + o], [9.5 + o, u]][e]; P.box(e % 2 ? 2.2 : 2.06, 0.78, e % 2 ? 2.06 : 2.2, -15.6 + x, yy + 0.4, z, 0.06, [0, (hash(q, 2) - 0.5) * 0.03, 0]); } } for (let i = 0; i < 60; i++) P.box(0.7 + hash(i, 4), 0.5 + 0.4 * hash(i, 5), 0.7 + hash(i, 6), -15.6 + (hash(i, 7) - 0.5) * 17, 4.3 + hash(i, 8) * 1.2, (hash(i, 9) - 0.5) * 17, 0.08, [hash(i, 1), hash(i, 2) * 6, hash(i, 3)]); P.mesh(big, ruin); }
  TEMPLE = { group: g, parts, tiles, horses, ruin, TOP,
    /** near: show the close-up wheels; ruin; drop(i) → 0 landed … 1 not yet there; pin 0–1. */
    set({ near = false, ruin: rv = true, drop = null } = {}) {
      tiles.forEach((q) => { if (q.near) { q.h.group.visible = near; q.w.group.visible = !near; q.T.geometry = near ? hi : lo; } }); ruin.visible = rv;
      parts.forEach((p, i) => { const f = drop ? drop(i) : 0; p.visible = f < 1; p.position.y = f * f * 26; });
    } };
  return TEMPLE;
}

