"use client";
/** The walking row of characters under the headline. Its first moment is a picture; the 3D takes over from exactly there. */
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { BASE, file } from "@/lib/site";

interface Walk { point(id: string | null): void; find(x: number, y: number): { id: string; x: number; y: number } | null; load(): Promise<void>; start(): void; stop(): void; draw(): void; dispose(): void; still: boolean }

export default function Parade({ names }: { names: Record<string, string> }) {
  const router = useRouter(), box = useRef<HTMLDivElement>(null), walk = useRef<Walk | null>(null);
  const [live, setLive] = useState(false), [at, setAt] = useState<{ id: string; x: number; y: number } | null>(null);

  useEffect(() => {
    let off = false, seen: IntersectionObserver | null = null, p: Walk | null = null;
    const canvas = document.createElement("canvas");
    const go = async () => {
      try {
        if (off || !box.current) return;
        Object.assign(globalThis, { ASSET_BASE: `${BASE}/` });
        const { Parade: Row } = await import("../../js/parade.js");
        if (off) return;
        box.current.append(canvas);
        p = new Row(canvas, { few: innerWidth < 760 }) as unknown as Walk;
        await p.load();
        if (off) return;
        p.still = matchMedia("(prefers-reduced-motion: reduce)").matches;
        walk.current = p;
        p.draw();
        setLive(true);
        seen = new IntersectionObserver(([e]) => { if (e.isIntersecting) p!.start(); else p!.stop(); });
        seen.observe(box.current);
      } catch (e) {
        console.warn("The parade stays a picture:", e);
      }
    };
    // three.js waits until the page itself is here and the browser is quiet.
    const quiet = window.requestIdleCallback ?? ((f: () => void) => setTimeout(f, 1200)), start = () => quiet(go, { timeout: 3000 });
    if (document.readyState === "complete") start(); else addEventListener("load", start, { once: true });
    return () => {
      off = true;
      removeEventListener("load", start);
      seen?.disconnect();
      p?.dispose();
      canvas.remove();
      walk.current = null;
    };
  }, []);

  const find = (e: React.MouseEvent) => {
    const r = e.currentTarget.getBoundingClientRect();
    return walk.current?.find(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2) ?? null;
  };
  return (
    <div
      ref={box} className={live ? "parade live" : "parade"} style={{ cursor: at ? "pointer" : undefined }}
      onPointerMove={(e) => { if (e.pointerType !== "mouse") return; const hit = find(e); if (hit?.id !== at?.id) { walk.current?.point(hit?.id ?? null); setAt(hit); } }}
      onPointerLeave={() => { walk.current?.point(null); setAt(null); }}
      onClick={(e) => { const hit = find(e); if (hit) router.push(`/model/${hit.id}/`); }}
    >
      <img src={file("parade.webp")} alt="A king, an elephant, a fox, a T. rex, a firefighter, a penguin and other 3D characters walking in a row" width={2600} height={640} fetchPriority="high" />
      {at && <span className="who" style={{ left: `${at.x * 100}%`, top: `${at.y * 100}%` }}>{names[at.id]}</span>}
    </div>
  );
}