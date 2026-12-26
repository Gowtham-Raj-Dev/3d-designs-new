/**
 * One 3D viewer for the whole visit: the model pages hand it (and its canvas) on to each other, so the browser keeps
 * one WebGL context. three.js and js/models.js are only fetched here, when a model page opens.
 */
import { BASE } from "@/lib/site";

export interface Entry { id: string; actions: Record<string, unknown> }
export interface Viewer3D {
  canvas: HTMLCanvasElement;
  rig: object | null;
  playing: boolean;
  speed: number;
  ticket: number;
  load(entry: Entry): Promise<object | null>;
  drop(): void;
  start(): void;
  stop(): void;
  setSky(sky: "day" | "evening" | null): Promise<void>;
  setAction(key: string, soft?: boolean): void;
  setFur(on: boolean): void;
  resetView(): void;
  nudge(yaw: number, pitch: number, zoom?: number): void;
  picture(o: { width: number }): Promise<Blob>;
}

let ready: Promise<{ viewer: Viewer3D; models: Entry[] }> | null = null;

export function getViewer() {
  ready ??= (async () => {
    Object.assign(globalThis, { ASSET_BASE: `${BASE}/` }); // js/core.js reads it when it loads
    const [{ Viewer }, { MODELS }] = await Promise.all([import("../../js/viewer.js"), import("../../js/models.js")]);
    const canvas = document.createElement("canvas");
    canvas.tabIndex = 0;
    canvas.setAttribute("role", "img");
    canvas.setAttribute("aria-describedby", "keys");
    return { viewer: new Viewer(canvas) as unknown as Viewer3D, models: MODELS as unknown as Entry[] };
  })().catch((e) => {
    ready = null; // it can be tried again
    throw e;
  });
  return ready;
}
