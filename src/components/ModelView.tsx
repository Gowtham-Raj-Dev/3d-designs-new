"use client";
/** One model: the 3D stage on the left, its actions, settings and downloads on the right. */
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import type { Model } from "@/lib/catalog";
import { save } from "@/lib/save";
import { file, size, thumb } from "@/lib/site";
import { visit } from "@/lib/visit";
import { getEntry, getViewer, type Viewer3D } from "./viewer3d";

const BGS: { name: string; css: string; sky?: "day" | "evening" }[] = [
  { name: "Studio", css: "var(--tile)" }, { name: "White", css: "#ffffff" }, { name: "Yellow", css: "#ffc629" }, { name: "Pink", css: "#ff9db5" },
  { name: "Green screen", css: "#00b140" }, { name: "Dark", css: "#141a2e" },
  { name: "Day sky", css: "linear-gradient(#5b9bdc 45%, #b9c59a 46%)", sky: "day" }, { name: "Evening sky", css: "linear-gradient(#e9a867 45%, #cdb08c 46%)", sky: "evening" },
];
type Near = { id: string; name: string };

export default function ModelView({ model: m, prev, next }: { model: Model; prev: Near; next: Near }) {
  const router = useRouter(), host = useRef<HTMLDivElement>(null), view = useRef<Viewer3D | null>(null);
  const [state, setState] = useState<"wait" | "ok" | "no3d" | "bad">("wait");
  const [act, setAct] = useState(m.actions[0].key), [playing, setPlaying] = useState(true), [hint, setHint] = useState(true), [said, setSaid] = useState("");
  const [bg, setBg] = useState(visit.bg), [speed, setSpeed] = useState(visit.speed), [fur, setFur] = useState(visit.fur);

  useEffect(() => {
    let off = false, viewer: Viewer3D | null = null;
    visit.last = m.id;
    const seen = () => { if (viewer?.rig) { if (document.hidden) viewer.stop(); else viewer.start(); } };
    // Let the page paint first: building a furry animal keeps the browser busy for a moment.
    const frame = requestAnimationFrame(() => setTimeout(async () => {
      try {
        if (off) return;
        const [got, entry] = await Promise.all([getViewer.main(), getEntry(m.id, m.play ? m.actions.map((a) => a.key) : null)]);
        if (off || !entry) return;
        viewer = view.current = got;
        viewer.canvas.setAttribute("aria-label", `${m.name}, 3D`);
        viewer.canvas.setAttribute("aria-describedby", "keys");
        host.current!.prepend(viewer.canvas);
        await viewer.setSky(BGS[visit.bg].sky ?? null);
        if (off || !(await viewer.load(entry)) || off) return;
        viewer.speed = visit.speed;
        viewer.setFur(visit.fur);
        viewer.playing = !matchMedia("(prefers-reduced-motion: reduce)").matches;
        setPlaying(viewer.playing);
        viewer.start();
        setState("ok");
      } catch (e) {
        console.error(e);
        if (!off) setState(viewer ? "bad" : "no3d");
      }
    }, 30));
    document.addEventListener("visibilitychange", seen);
    return () => {
      off = true;
      cancelAnimationFrame(frame);
      document.removeEventListener("visibilitychange", seen);
      view.current = null;
      if (!viewer) return;
      viewer.ticket++; // a model still loading is not wanted any more
      viewer.stop();
      viewer.drop();
      viewer.canvas.remove();
    };
  }, [m]);

  const play = (on: boolean) => { if (view.current) view.current.playing = on; setPlaying(on); };
  const loaded = () => (state === "ok" ? view.current : null);
  function keys(e: KeyboardEvent) {
    if (!(e.target instanceof HTMLCanvasElement)) return;
    const K: Record<string, [number, number, number?]> = { ArrowLeft: [-0.15, 0], ArrowRight: [0.15, 0], ArrowUp: [0, -0.1], ArrowDown: [0, 0.1], "+": [0, 0, 0.9], "=": [0, 0, 0.9], "-": [0, 0, 1.1] };
    if (K[e.key]) loaded()?.nudge(...K[e.key]);
    else if (e.key === " ") play(!playing);
    else return;
    e.preventDefault();
  }
  async function picture() {
    const v = loaded();
    if (!v) return;
    save(await v.picture({ width: 1600 }), `${m.id}.png`);
    setSaid("Picture saved, from the angle you see now.");
  }

  const info = m.info, notes: string[] = [];
  if (info?.fur) notes.push(m.id === "sheru-bhai" ? "The fine fur you see here can't be saved in a GLB. In the download his mane becomes solid tufts and the rest is smooth. Turn off Fur above to see it." : "The fine fur you see here can't be saved in a GLB. The download has smooth skin in the same colours. Turn off Fur above to see it.");
  if (m.note) notes.push(m.note);
  const facts: [string, string][] = [["Category", m.kind]];
  if (info) facts.push(["Triangles", info.tris.toLocaleString("en-IN")], ["File size", size(info.bytes)], ["Animations", m.play ? String(info.clips.length) : info.clips.join(", ")]);
  if (m.play) facts.push(["Made by", "Gobkit (CC0)"]);
  facts.push(["Licence", "Free for personal and commercial use"]);

  return (
    <div id="model" data-group={m.group}>
      <div className="stage" ref={host} onKeyDown={keys} onPointerDown={() => setHint(false)} style={{ "--stage": BGS[bg].sky ? "#bcd4e6" : BGS[bg].css } as React.CSSProperties}>
        <Link className="back" href="/models/" prefetch={false} onClick={(e) => { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); visit.back = true; router.push(`/models/${visit.query}`, { scroll: false }); }}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>All models
        </Link>
        {state !== "ok" && (
          <div className={state === "wait" ? "wait" : "wait bad"} role="status">
            <img src={thumb(m.id)} alt={m.name} width={640} height={640} />
            <span>{{ wait: "Getting the model ready…", bad: "The model didn't load. Check your internet and refresh the page.", no3d: "This browser can't show 3D. You can still download the GLB." }[state]}</span>
          </div>
        )}
        <div className="stagebar">
          <button type="button" onClick={() => play(!playing)}>{playing ? "Pause" : "Play"}</button>
          <button type="button" onClick={() => loaded()?.resetView()}>Reset view</button>
          {hint && <span>Drag to turn</span>}
        </div>
      </div>
      <section className="panel">
        <h1>{m.name} <span>Free 3D model download</span></h1>
        <p>{m.about}</p>

        <h2 id="acth">Actions</h2>
        <div className="acts" role="group" aria-labelledby="acth">
          {m.actions.map((a) => <button key={a.key} type="button" aria-pressed={act === a.key} onClick={() => { if (!loaded()) return; loaded()!.setAction(a.key); setAct(a.key); play(true); }}>{a.name}</button>)}
        </div>
        <div className="row">
          <label htmlFor="speed">Speed</label>
          <input id="speed" type="range" min="0.25" max="2" step="0.25" value={speed} onChange={(e) => { const v = Number(e.target.value); visit.speed = v; setSpeed(v); if (view.current) view.current.speed = v; }} />
          <output htmlFor="speed">{speed}×</output>
        </div>
        {info?.fur && (
          <div className="row" id="furrow">
            <label htmlFor="fur">Fur</label>
            <input id="fur" type="checkbox" role="switch" checked={fur} onChange={(e) => { const on = e.target.checked; visit.fur = on; setFur(on); view.current?.setFur(on); }} />
            <span>{fur ? "On" : "Off (how the download looks)"}</span>
          </div>
        )}
        <div className="row">
          <span id="bgl">Background</span>
          <div className="bgs" role="group" aria-labelledby="bgl">
            {BGS.map((b, i) => <button key={b.name} type="button" title={b.name} aria-label={b.name} aria-pressed={bg === i} style={{ background: b.css }} onClick={() => { visit.bg = i; setBg(i); view.current?.setSky(b.sky ?? null); }} />)}
          </div>
        </div>

        <h2>Download</h2>
        <div className="dl">
          {info && <a className="big" href={file(`models/${m.id}.glb`)} download={`${m.id}.glb`}>Download GLB<small>free, {size(info.bytes)}</small></a>}
          <button type="button" className="big alt" onClick={picture}>Picture (PNG)<small>no background</small></button>
        </div>
        <p role="status">{said}</p>
        <ul className="notes">{notes.map((t) => <li key={t}>{t}</li>)}</ul>
        <dl className="facts">{facts.map(([a, b]) => [<dt key={a}>{a}</dt>, <dd key={`${a}-v`}>{b}</dd>])}</dl>
        {m.short && <p className="video">Made for the Ulagam Ippo Short: <b>{m.short}</b></p>}
        <p className="sr" id="keys">Arrow keys: turn. + and -: zoom. Space: pause or play.</p>
        <nav className="next" aria-label="More models">
          {([[prev, "Previous"], [next, "Next"]] as const).map(([x, t]) => (
            <Link key={t} href={`/model/${x.id}/`} prefetch={false}><img src={thumb(x.id)} alt="" width={58} height={58} /><span><small>{t}</small>{x.name}</span></Link>
          ))}
        </nav>
      </section>
    </div>
  );
}
