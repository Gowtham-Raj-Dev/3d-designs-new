/**
 * Animated people for the site: the CC0 figures of Quaternius' "Ultimate Animated Character Pack", recoloured as in
 * the videos. Files: assets/people/<Name>.glb. Every pose is set straight from the clip at one moment (no mixer), so
 * the viewer and the GLB maker can jump to any time.
 */
import { THREE } from "/core.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { clone } from "three/addons/utils/SkeletonUtils.js";

const BASE = new URL("../../assets/people/", import.meta.url).href;
const FILES = new Map();

/** Warm Indian skin tones. */
export const SKIN = { light: 0xd6a27a, wheat: 0xb98058, brown: 0x8d5a3a, dark: 0x6b4128 };

function load(name) {
  if (!FILES.has(name)) {
    const p = new GLTFLoader().loadAsync(`${BASE}${name}.glb`);
    p.catch(() => FILES.delete(name));
    FILES.set(name, p);
  }
  return FILES.get(name);
}

/** colors = { Skin, Shirt, Pants, Hair, … }; height in metres; head = scale of the head (0.78 for a child). */
export async function person(name, { height = 1.65, colors = {}, rough = 0.75, head = 1 } = {}) {
  const gltf = await load(name), root = clone(gltf.scene), mats = new Map();
  root.traverse((o) => {
    if (!o.isMesh) return;
    o.castShadow = o.receiveShadow = true;
    o.frustumCulled = false;
    if (!mats.has(o.material.name)) {
      const c = o.material.clone();
      c.metalness = 0;
      c.roughness = rough;
      if (colors[c.name] !== undefined) c.color.set(colors[c.name]);
      mats.set(o.material.name, c);
    }
    o.material = mats.get(o.material.name);
  });
  const headBone = [];
  root.traverse((o) => { if (o.isBone && /head/i.test(o.name) && !/end|top/i.test(o.name)) headBone.push(o); });
  const clips = {};
  for (const c of gltf.animations)
    clips[c.name.split("|").pop()] = {
      d: c.duration,
      tracks: c.tracks.map((t) => {
        const { nodeName, propertyName } = THREE.PropertyBinding.parseTrackName(t.name);
        return { o: root.getObjectByName(nodeName), prop: propertyName, at: t.createInterpolant() };
      }).filter((t) => t.o),
    };
  /** The pose of a clip at u (0 → 1 of its length). */
  const pose = (clip, u) => {
    const c = clips[clip];
    for (const t of c.tracks) t.o[t.prop].fromArray(t.at.evaluate(u * c.d));
    if (head !== 1) headBone[0]?.scale.setScalar(head);
  };
  pose("Idle", 0);
  const group = new THREE.Group();
  group.add(root);
  group.updateMatrixWorld(true);
  const b = new THREE.Box3().setFromObject(root, true), s = height / (b.max.y - b.min.y);
  root.scale.multiplyScalar(s);
  root.position.y = -b.min.y * s;
  return { group, pose };
}
