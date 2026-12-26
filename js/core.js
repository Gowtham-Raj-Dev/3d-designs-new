/**
 * The small set of helpers the 3D code expects from "/core.js" (the video engine has a bigger one).
 * tsconfig.json (paths) and the import map of tools/build.html point "/core.js" here, so files copied from the video
 * project work unchanged.
 */
import * as THREE from "three";

export { THREE };
/** Address of a file in public/assets. The page sets ASSET_BASE before it loads the 3D code. */
export const asset = (path) => `${globalThis.ASSET_BASE ?? "/"}assets/${path}`;
export const V3 = THREE.Vector3;
export const V2 = THREE.Vector2;
export const clamp01 = (x) => Math.min(1, Math.max(0, x));
export const ease = (x) => {
  x = clamp01(x);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
export const lerp = (a, b, k) => a + (b - a) * k;
/** 0 → 1 between a and b, eased. */
export const k = (t, a, b) => ease((t - a) / (b - a));
/** 0 → 1 → 0: in over `fi` from a, out over `fo` before b. */
export const win = (t, a, b, fi = 0.35, fo = 0.35) => Math.min(k(t, a, a + fi), 1 - k(t, b - fo, b));
export const fract = (x) => x - Math.floor(x);
export const hash = (i, s = 0) => fract(Math.sin(i * 127.1 + s * 311.7 + 13.13) * 43758.5453);