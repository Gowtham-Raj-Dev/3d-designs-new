"use client";
/** Rest the mouse on a model card and the model on it moves. One small viewer serves every card of the site. */
import { useEffect } from "react";
import { getEntry, getViewer, type Viewer3D } from "./viewer3d";

export default function LiveCards() {
  useEffect(() => {
    if (!matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)").matches) return;
    let card: HTMLElement | null = null, viewer: Viewer3D | null = null, timer = 0;
    const stop = () => {
      clearTimeout(timer);
      card?.classList.remove("live");
      card = null;
      if (!viewer) return;
      viewer.ticket++;
      viewer.stop();
      viewer.drop();
      viewer.canvas.remove();
    };
    async function play(on: HTMLElement) {
      try {
        const [v, entry] = await Promise.all([getViewer.card(), getEntry(on.dataset.id!, on.dataset.play ? [on.dataset.play] : null, on.dataset.still, on.dataset.at)]);
        viewer = v;
        if (card !== on || !entry) return;
        v.canvas.setAttribute("aria-hidden", "true");
        on.querySelector(".tile")!.append(v.canvas);
        await v.setSky(null);
        if (card !== on || !(await v.load(entry)) || card !== on) return;
        // From the very pose and angle of the picture, so nothing jumps. (.tile img has a 7% padding: 0.86 of the tile.)
        const { action, p } = entry.thumb;
        v.setAction(action, false);
        v.time = p * entry.actions[action].dur;
        v.pose();
        v.resetView(0.92 * 0.86, -0.9 * 0.86);
        v.start();
        on.classList.add("live");
      } catch { /* the picture stays */ }
    }
    const over = (e: PointerEvent) => {
      const at = e.pointerType === "mouse" ? (e.target as Element).closest?.<HTMLElement>(".card") ?? null : null;
      if (at === card) return;
      stop();
      card = at;
      if (at) timer = window.setTimeout(() => play(at), 140);
    };
    const hide = () => stop();
    document.addEventListener("pointerover", over);
    document.addEventListener("click", hide, true);
    document.documentElement.addEventListener("pointerleave", hide);
    return () => {
      stop();
      document.removeEventListener("pointerover", over);
      document.removeEventListener("click", hide, true);
      document.documentElement.removeEventListener("pointerleave", hide);
    };
  }, []);
  return null;
}