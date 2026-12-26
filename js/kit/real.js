/**
 * Photo materials and small builders for the props: the site's light version of the video kit's real.js
 * (same names and arguments, so prop code copied from a video keeps working).
 *
 * pbr() and metal() only note which photo they want. dress(object) then loads the photos that the object
 * really uses, so a page never downloads textures of other models. Photos: Poly Haven, CC0 (assets/credits.json).
 */
import { THREE } from "/core.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

const BASE = new URL("../../assets/tex/", import.meta.url).href;
const loader = new THREE.TextureLoader();
const TEX = new Map();

function loadTex(id) {
  if (!TEX.has(id)) {
    const one = async (m) => {
      const t = await loader.loadAsync(`${BASE}${id}/${m}.webp`);
      t.colorSpace = m === "diff" ? THREE.SRGBColorSpace : THREE.NoColorSpace;
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.anisotropy = 8;
      t.userData.mimeType = "image/jpeg"; // how the GLB stores it
      return t;
    };
    const p = Promise.all(["diff", "nor", "arm"].map(one)).then(([diff, nor, arm]) => ({ diff, nor, arm }));
    p.catch(() => TEX.delete(id)); // a failed download can be tried again
    TEX.set(id, p);
  }
  return TEX.get(id);
}

/** Loads and sets the photos of every material under `root`. Call it once the model is built. */
export async function dress(root) {
  const mats = new Set();
  root.traverse((o) => o.isMesh && [o.material].flat().forEach((m) => m.userData.photo && mats.add(m)));
  await Promise.all(
    [...mats].map(async (m) => {
      const { id, repeat, rotation, only } = m.userData.photo;
      const s = await loadTex(id);
      const put = (t) => {
        const c = t.clone();
        c.repeat.set(...repeat);
        c.rotation = rotation;
        return c;
      };
      if (only !== "rough") {
        m.map = put(s.diff);
        m.normalMap = put(s.nor);
        m.aoMap = put(s.arm);
        m.roughnessMap = m.aoMap;
      } else m.roughnessMap = put(s.arm);
      m.needsUpdate = true;
    }),
  );
}

const rep = (tile, repeat) => (repeat === null ? [1 / tile, 1 / tile] : Array.isArray(repeat) ? repeat : [repeat, repeat]);

/** A photo material. tile = metres per repeat (world-size UVs), or repeat = [u, v] for plain 0–1 UVs. */
export function pbr(id, o = {}) {
  const { tile = 1, repeat = null, color = 0xffffff, normalScale = 1, roughness = 1, metalness = 0, ao = 1, rotation = 0, physical = false, ...rest } = o;
  const M = physical ? THREE.MeshPhysicalMaterial : THREE.MeshStandardMaterial;
  const mat = new M({ color, roughness, metalness, aoMapIntensity: ao, normalScale: new THREE.Vector2(normalScale, normalScale), ...rest });
  mat.userData.photo = { id, repeat: rep(tile, repeat), rotation };
  return mat;
}

export const METAL = { bronze: 0xb5895a, brass: 0xd6b15e, copper: 0xd08a63, gold: 0xf2c45a, iron: 0x8a8d91, silver: 0xe6e6e8 };
/** A metal; `scratches` = a texture id whose roughness breaks up the shine. */
export function metal(color = METAL.bronze, { roughness = 0.32, scratches = null, tile = 0.5, repeat = null, metalness = 1, ...rest } = {}) {
  const mat = new THREE.MeshStandardMaterial({ color, metalness, roughness, ...rest });
  if (scratches) mat.userData.photo = { id: scratches, repeat: rep(tile, repeat), rotation: 0, only: "rough" };
  return mat;
}

/** UVs in metres, projected along each face's main direction. */
export function worldUV(geo) {
  const p = geo.attributes.position, n = geo.attributes.normal, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i)), x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const [u, v] = ay >= ax && ay >= az ? [x, z] : ax >= az ? [z * Math.sign(n.getX(i) || 1), y] : [-x * Math.sign(n.getZ(i) || 1), y];
    uv[i * 2] = u;
    uv[i * 2 + 1] = v;
  }
  geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  return geo;
}

/** A block with soft edges and world-size UVs. */
export function rbox(w, h, d, mat, x = 0, y = 0, z = 0, parent = null, { bevel = 0.02, seg = 2, uvShift = null } = {}) {
  const g = worldUV(new RoundedBoxGeometry(w, h, d, seg, Math.min(bevel, w / 2.01, h / 2.01, d / 2.01)));
  if (uvShift) {
    const uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) + uvShift[0], uv.getY(i) + uvShift[1]);
  }
  const m = new THREE.Mesh(g, mat);
  m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = true;
  if (parent) parent.add(m);
  return m;
}

/** A twisted rope along a curve. Fewer segments than the video's (it has to download fast). */
export function rope(curve, { radius = 0.02, pitch = 0.07, strands = 3, mat = null, color = 0xc9a978, radial = 5, perTurn = 5 } = {}) {
  const L = curve.getLength(), n = Math.max(16, Math.min(900, Math.ceil((L / pitch) * perTurn))), fr = curve.computeFrenetFrames(n, false);
  const m = mat ?? pbr("hessian_230", { repeat: [L / 0.035, 1], color, normalScale: 1.4 });
  const grp = new THREE.Group();
  for (let q = 0; q < strands; q++) {
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, a = (Math.PI * 2 * q) / strands + ((s * L) / pitch) * Math.PI * 2;
      pts.push(curve.getPointAt(s).addScaledVector(fr.normals[i], Math.cos(a) * radius * 0.5).addScaledVector(fr.binormals[i], Math.sin(a) * radius * 0.5));
    }
    const mesh = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n, radius * 0.55, radial, false), m);
    mesh.castShadow = mesh.receiveShadow = true;
    grp.add(mesh);
  }
  return grp;
}
