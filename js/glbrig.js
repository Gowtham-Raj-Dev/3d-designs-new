/**
 * The ready-made models (js/gobkit.json): their GLB is the model. glbEntry() gives them the same shape as an entry of
 * js/models.js, and buildGlb() the same rig as buildModel(), so the viewer treats both alike.
 */
import { THREE, asset } from "/core.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

/** A fall plays once and stays down for a moment before it starts again. */
const REST = 1.4, ONCE = /^dea(d|th)$/i;

export const glbEntry = ({ id, clips, url }) => ({
  id, url, glb: true, view: [0.5, 0.14], thumb: { action: clips[0], p: 0.2 },
  actions: Object.fromEntries(clips.map((c) => [c, { dur: 1, once: ONCE.test(c) }])), // dur is set when the file is here
});

/** A model without movement (the furniture): `still` names its first view, and the viewer turns it slowly round. */
const VIEWS = { front: [0.5, 0.2], flat: [0.5, 0.95], wall: [0.35, 0.06], low: [0.6, 0.42] };
export const stillEntry = ({ id, url, still }) => ({ id, glb: true, still: true, url, view: [...(VIEWS[still] ?? VIEWS.front)], thumb: { action: "turn", p: 0 }, actions: { turn: { dur: 14 } } });

const loader = new GLTFLoader();
export async function buildGlb(entry) {
  const g = await loader.loadAsync(entry.url ?? asset(`../models/${entry.id}.glb`)), group = g.scene, root = new THREE.Group(), nodes = [];
  root.name = entry.id;
  root.add(group);
  group.traverse((o) => {
    nodes.push(o);
    if (!o.isMesh) return;
    o.castShadow = o.receiveShadow = true;
    o.frustumCulled = false; // a clip can carry the model out of the box of its first pose
  });
  const rest = nodes.map((o) => ({ p: o.position.clone(), q: o.quaternion.clone(), s: o.scale.clone() })), acts = {};
  for (const clip of g.animations) {
    const a = entry.actions[clip.name];
    if (!a) continue;
    a.dur = clip.duration + (a.once ? REST : 0);
    acts[clip.name] = { end: clip.duration, tracks: clip.tracks.map((t) => [new THREE.PropertyBinding(group, t.name), t.createInterpolant()]) };
  }
  return {
    entry, m: { group }, root, nodes, rest, fur: [], hasFur: false,
    pose(key, t) {
      if (entry.still) { root.rotation.y = ((t % 14) / 14) * Math.PI * 2; return; }
      nodes.forEach((o, i) => { const r = rest[i]; o.position.copy(r.p); o.quaternion.copy(r.q); o.scale.copy(r.s); });
      if (key === "none") return; // the rest pose, as in a GLB without animations
      const { dur } = entry.actions[key], { end, tracks } = acts[key], at = Math.min(((t % dur) + dur) % dur, end);
      for (const [bind, curve] of tracks) bind.setValue(curve.evaluate(at), 0);
    },
    setFur() {},
    dispose() {
      group.traverse((o) => {
        if (!o.isMesh) return;
        o.geometry.dispose();
        o.skeleton?.dispose();
        for (const k of ["map", "normalMap", "roughnessMap", "metalnessMap", "aoMap", "emissiveMap"]) o.material[k]?.dispose();
        o.material.dispose();
      });
    },
  };
}