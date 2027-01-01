/**
 * The 3D viewers of the visit. "main" is the one on the model pages: they hand it (and its canvas) on to each other, so
 * the browser keeps one WebGL context for them. "card" plays the model of a card under the mouse. three.js is only
 * fetched here, and js/models.js only for a model that is built in code.
 */
import { BASE, FILES_URL } from "@/lib/site";

export interface Entry { id: string; glb?: boolean; thumb: { action: string; p: number }; actions: Record<string, { dur: number }> }
export interface Viewer3D {
  canvas: HTMLCanvasElement;
  controls: { enableZoom: boolean };
  rig: object | null;
  playing: boolean;
  speed: number;
  time: number;
  ticket: number;
  load(entry: Entry): Promise<object | null>;
  drop(): void;
  start(): void;
  stop(): void;
  pose(): void;
  setSky(sky: "day" | "evening" | null): Promise<void>;
  setAction(key: string, soft?: boolean): void;
  length(): number;
  setFur(on: boolean): void;
  resetView(fill?: number, stand?: number): void;
  look(yaw: number, pitch: number): void;
  nudge(yaw: number, pitch: number, zoom?: number): void;
  picture(o: { width: number }): Promise<Blob>;
  film(o: { width: number; height: number; seconds: number; paint: (g: CanvasRenderingContext2D, w: number, h: number) => void; spin?: boolean; clean?: boolean; onProgress?: (part: number) => void }): Promise<Blob>;
}

/** Keeps what was fetched; after a failure it can be tried again. */
const once = <T,>(make: () => Promise<T>) => {
  let got: Promise<T> | null = null;
  return () => (got ??= make().catch((e) => { got = null; throw e; }));
};
const viewer = (options?: object) => once(async () => {
  Object.assign(globalThis, { ASSET_BASE: `${BASE}/` }); // js/core.js reads it when it loads
  const { Viewer } = await import("../../js/viewer.js"), canvas = document.createElement("canvas");
  if (!options) {
    canvas.tabIndex = 0;
    canvas.setAttribute("role", "img");
  }
  return new Viewer(canvas, options) as unknown as Viewer3D;
});
export const getViewer = { main: viewer(), card: viewer({ dpr: 1.25 }) };

const built = once(async () => {
  Object.assign(globalThis, { ASSET_BASE: `${BASE}/` });
  return (await import("../../js/models.js")).MODELS as unknown as Entry[];
});
/** clips: the clip names of a ready-made model, null for one that is built in code. still: the first view of a model without animation. at: its folder on the files site. */
export async function getEntry(id: string, clips: string[] | null, still?: string, at?: string): Promise<Entry | undefined> {
  const url = at && `${FILES_URL}/${at}/${id}.glb`;
  if (still) {
    Object.assign(globalThis, { ASSET_BASE: `${BASE}/` });
    return (await import("../../js/glbrig.js")).stillEntry({ id, url, still }) as unknown as Entry;
  }
  if (!clips) return (await built()).find((m) => m.id === id);
  Object.assign(globalThis, { ASSET_BASE: `${BASE}/` });
  return (await import("../../js/glbrig.js")).glbEntry({ id, clips, url }) as unknown as Entry;
}