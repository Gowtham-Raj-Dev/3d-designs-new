/** Takes the animations out of a GLB, with their data: the download for "None" on a model page. The model stays in its rest pose. */
interface View { byteOffset?: number; byteLength: number }
interface Accessor { bufferView?: number; sparse?: { indices: { bufferView: number }; values: { bufferView: number } } }
interface Gltf {
  animations?: unknown[]; accessors?: Accessor[]; bufferViews?: View[]; buffers: { byteLength: number }[]; images?: { bufferView?: number }[];
  meshes?: { primitives: { indices?: number; attributes: Record<string, number>; targets?: Record<string, number>[] }[] }[]; skins?: { inverseBindMatrices?: number }[];
}

export function withoutAnimations(buffer: ArrayBuffer): ArrayBuffer {
  const v = new DataView(buffer);
  if (v.getUint32(0, true) !== 0x46546c67) throw new Error("Not a GLB");
  const len = v.getUint32(12, true), json = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 20, len))) as Gltf;
  if (!json.animations?.length) return buffer;
  const bin = new Uint8Array(buffer, 28 + len), old = { accessors: json.accessors ?? [], views: json.bufferViews ?? [] };
  delete json.animations;

  // Only what meshes, skins and pictures use is kept, and numbered again.
  const accessors: Accessor[] = [], views: View[] = [], accAt = new Map<number, number>(), viewAt = new Map<number, number>();
  const view = (i: number) => { if (!viewAt.has(i)) viewAt.set(i, views.push({ ...old.views[i] }) - 1); return viewAt.get(i)!; };
  const acc = (i: number) => {
    if (!accAt.has(i)) {
      const a = structuredClone(old.accessors[i]);
      if (a.bufferView !== undefined) a.bufferView = view(a.bufferView);
      if (a.sparse) { a.sparse.indices.bufferView = view(a.sparse.indices.bufferView); a.sparse.values.bufferView = view(a.sparse.values.bufferView); }
      accAt.set(i, accessors.push(a) - 1);
    }
    return accAt.get(i)!;
  };
  for (const m of json.meshes ?? []) for (const p of m.primitives) {
    if (p.indices !== undefined) p.indices = acc(p.indices);
    for (const set of [p.attributes, ...(p.targets ?? [])]) for (const k in set) set[k] = acc(set[k]);
  }
  for (const s of json.skins ?? []) if (s.inverseBindMatrices !== undefined) s.inverseBindMatrices = acc(s.inverseBindMatrices);
  for (const i of json.images ?? []) if (i.bufferView !== undefined) i.bufferView = view(i.bufferView);

  const pad = (n: number) => (n + 3) & ~3, from = views.map((b) => b.byteOffset ?? 0);
  let size = 0;
  for (const b of views) { b.byteOffset = size; size += pad(b.byteLength); }
  json.accessors = accessors;
  json.bufferViews = views;
  json.buffers[0].byteLength = size;
  const text = new TextEncoder().encode(JSON.stringify(json)), T = pad(text.length), out = new Uint8Array(28 + T + size), w = new DataView(out.buffer);
  [0x46546c67, 2, out.length, T, 0x4e4f534a].forEach((x, i) => w.setUint32(i * 4, x, true));
  out.fill(32, 20, 20 + T).set(text, 20);
  w.setUint32(20 + T, size, true);
  w.setUint32(24 + T, 0x004e4942, true);
  views.forEach((b, i) => out.set(bin.subarray(from[i], from[i] + b.byteLength), 28 + T + b.byteOffset!));
  return out.buffer;
}
