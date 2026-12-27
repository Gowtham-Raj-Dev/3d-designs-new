"use client";
/** The stage on the front page ("Try one here"): one live model in the middle, its neighbours beside it. The picture shows first; 3D follows. */
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { thumb } from "@/lib/site";
import { getEntry, getViewer, type Viewer3D } from "./viewer3d";
import { Arrow } from "./ui";

export interface Star { id: string; name: string; group: string; glb: boolean; actions: { key: string; name: string }[] }

export default function HeroStage({ stars }: { stars: Star[] }) {
  const [at, setAt] = useState(0), [act, setAct] = useState(stars[0].actions[0].key), [live, setLive] = useState(false), [on, setOn] = useState(false);
  const host = useRef<HTMLDivElement>(null), view = useRef<Viewer3D | null>(null);
  const n = stars.length, star = stars[at];

  // The 3D is fetched when the stage comes near.
  useEffect(() => {
    const near = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); near.disconnect(); } }, { rootMargin: "300px" });
    near.observe(host.current!);
    return () => near.disconnect();
  }, []);

  useEffect(() => {
    if (!on) return;
    let off = false, viewer: Viewer3D | null = null, seen: IntersectionObserver | null = null;
    (async () => {
      try {
        const [got, entry] = await Promise.all([getViewer.main(), getEntry(star.id, star.glb ? star.actions.map((a) => a.key) : null)]);
        if (off || !entry || !host.current) return;
        viewer = got;
        viewer.canvas.setAttribute("aria-label", `${star.name}, 3D. Drag to turn.`);
        viewer.canvas.removeAttribute("aria-describedby");
        host.current.prepend(viewer.canvas);
        viewer.controls.enableZoom = false; // the wheel scrolls the page here
        await viewer.setSky(null);
        if (off || !(await viewer.load(entry)) || off) return;
        view.current = viewer;
        viewer.speed = 1;
        viewer.setFur(true);
        viewer.playing = !matchMedia("(prefers-reduced-motion: reduce)").matches;
        viewer.start();
        setLive(true);
        // No drawing while the stage is scrolled away.
        seen = new IntersectionObserver(([e]) => { if (e.isIntersecting) viewer!.start(); else viewer!.stop(); });
        seen.observe(host.current);
      } catch (e) {
        console.warn("The 3D stage stays a picture:", e);
      }
    })();
    return () => {
      off = true;
      seen?.disconnect();
      view.current = null;
      if (!viewer) return;
      viewer.ticket++;
      viewer.stop();
      viewer.drop();
      viewer.canvas.remove();
      viewer.controls.enableZoom = true;
    };
  }, [on, star]);

  const go = useCallback((i: number) => { const j = (i + n) % n; setLive(false); setAt(j); setAct(stars[j].actions[0].key); setOn(true); }, [n, stars]);
  const side = (d: number) => { const s = stars[(at + d + n) % n]; return <button key={d} type="button" className={`side s${d < 0 ? "l" : "r"}${Math.abs(d)}`} onClick={() => go(at + d)} aria-label={`Show ${s.name}`}><img src={thumb(s.id)} alt="" width={640} height={640} /></button>; };
  return (
    <div className="stage-hero" data-group={star.group} onPointerEnter={() => setOn(true)}>
      {side(-2)}{side(-1)}
      <div className="centre" ref={host}>
        <img className={live ? "gone" : ""} src={thumb(star.id)} alt={`${star.name} 3D model`} width={640} height={640} loading="lazy" />
      </div>
      {side(1)}{side(2)}
      <div className="plate">
        <button type="button" className="round" onClick={() => go(at - 1)} aria-label="Previous model"><Arrow /></button>
        <div>
          <p aria-live="polite">{star.name}</p>
          <div className="chips" role="group" aria-label={`Actions of ${star.name}`}>
            {star.actions.slice(0, 4).map((a) => <button key={a.key} type="button" aria-pressed={act === a.key} onClick={() => { setAct(a.key); if (view.current) { view.current.playing = true; view.current.setAction(a.key); } }}>{a.name}</button>)}
            <Link href={`/model/${star.id}/`} prefetch={false}>Download</Link>
          </div>
        </div>
        <button type="button" className="round next" onClick={() => go(at + 1)} aria-label="Next model"><Arrow /></button>
      </div>
    </div>
  );
}
