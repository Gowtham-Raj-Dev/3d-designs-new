"use client";
/** One model: the 3D stage on the left, its actions, settings and downloads on the right. */
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent } from "react";
import type { Model } from "@/lib/catalog";
import { save } from "@/lib/save";
import { REAL_SIZE, SOURCES } from "@/lib/sources";
import { withoutAnimations } from "@/lib/strip";
import { file, size, thumb } from "@/lib/site";
import { visit } from "@/lib/visit";
import { getEntry, getViewer, type Viewer3D } from "./viewer3d";

const BGS: { name: string; css: string; sky?: "day" | "evening" }[] = [
  { name: "Studio", css: "var(--tile)" }, { name: "White", css: "#ffffff" }, { name: "Yellow", css: "#ffc629" }, { name: "Pink", css: "#ff9db5" },
  { name: "Green screen", css: "#00b140" }, { name: "Dark", css: "#141a2e" },
  { name: "Day sky", css: "linear-gradient(#5b9bdc 45%, #b9c59a 46%)", sky: "day" }, { name: "Evening sky", css: "linear-gradient(#e9a867 45%, #cdb08c 46%)", sky: "evening" },
];
const ICON = {
  film: "M4 6.5h11v11H4zM15 10.5l5-3v9l-5-3",
  play: "M8 5.5v13l10.5-6.5z", pause: "M8 5.5v13M16 5.5v13", stop: "M7 7h10v10H7z", reset: "M5 12a7 7 0 1 0 2.2-5.1M5 4.5v4.2h4.2", down: "M12 4v11m-4.5-4.5L12 15l4.5-4.5M5 19.5h14", image: "M4.5 5.5h15v13h-15zM4.5 15.5l4-4 4 4 2.5-2.5 4.5 4.5M15 9.3v.01",
};
const Icon = ({ name }: { name: keyof typeof ICON }) => <svg className={name === "play" || name === "stop" ? "ico solid" : "ico"} viewBox="0 0 24 24" aria-hidden="true"><path d={ICON[name]} /></svg>;
type Near = { id: string; name: string };

export default function ModelView({ model: m, prev, next }: { model: Model; prev: Near; next: Near }) {
  const router = useRouter(), host = useRef<HTMLDivElement>(null), view = useRef<Viewer3D | null>(null);
  const [state, setState] = useState<"wait" | "ok" | "no3d" | "bad">("wait");
  const [act, setAct] = useState(m.actions[0]?.key ?? "turn"), [playing, setPlaying] = useState(true), [hint, setHint] = useState(true), [said, setSaid] = useState("");
  const [bg, setBg] = useState(visit.bg), [speed, setSpeed] = useState(visit.speed), [fur, setFur] = useState(visit.fur);

  useEffect(() => {
    let off = false, viewer: Viewer3D | null = null;
    visit.last = m.id;
    const seen = () => { if (viewer?.rig) { if (document.hidden) viewer.stop(); else viewer.start(); } };
    // Let the page paint first: building a furry animal keeps the browser busy for a moment.
    const frame = requestAnimationFrame(() => setTimeout(async () => {
      try {
        if (off) return;
        const [got, entry] = await Promise.all([getViewer.main(), getEntry(m.id, m.play ? m.actions.map((a) => a.key) : null, m.still, m.at)]);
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

  const from = SOURCES[m.src], credit = from.credit?.(m.name), real = REAL_SIZE.includes(m.src);
  const play = (on: boolean) => { if (view.current) view.current.playing = on; setPlaying(on); };
  const none = !m.still && act === "none", [busy, setBusy] = useState(false), [filming, setFilming] = useState<number | null>(null);
  const choose = (key: string) => { const v = loaded(); if (!v || filming !== null) return; v.setAction(key); setAct(key); setSaid(""); play(true); };
  const loaded = () => (state === "ok" ? view.current : null);
  function keys(e: KeyboardEvent) {
    if (!(e.target instanceof HTMLCanvasElement)) return;
    const K: Record<string, [number, number, number?]> = { ArrowLeft: [-0.15, 0], ArrowRight: [0.15, 0], ArrowUp: [0, -0.1], ArrowDown: [0, 0.1], "+": [0, 0, 0.9], "=": [0, 0, 0.9], "-": [0, 0, 1.1] };
    if (K[e.key]) loaded()?.nudge(...K[e.key]);
    else if (e.key === " ") play(!playing);
    else return;
    e.preventDefault();
  }
  const look = (yaw: number, pitch: number) => { const v = loaded(); if (v) { v.look(yaw, pitch); setPlaying(false); } };
  async function download(e: MouseEvent) {
    // Some models lie on another address, where a link can't name the file; without animations the file is made here.
    if ((!m.glb && !none) || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    const url = m.glb ?? file(`models/${m.id}.glb`);
    try {
      const r = await fetch(url);
      if (!r.ok) throw new Error(String(r.status));
      const glb = none ? new Blob([withoutAnimations(await r.arrayBuffer())], { type: "model/gltf-binary" }) : await r.blob();
      save(glb, none ? `${m.id}-no-animation.glb` : `${m.id}.glb`);
      setSaid(none ? `Saved without animations, ${size(glb.size)}.` : (credit ? "GLB saved. Please keep the credit line below with your project." : "GLB saved."));
    } catch (err) {
      console.error(err);
      if (none) setSaid("The file could not be made. Check your internet and try again.");
      else location.href = url;
    }
    setBusy(false);
  }
  async function picture() {
    const v = loaded();
    if (!v) return;
    save(await v.picture({ width: 1600 }), `${m.id}.png`);
    setSaid("Picture saved, from the angle you see now.");
  }

  /** A clip of the action in the chosen background: whole loops, 4 to 12 seconds. */
  async function film(wide: boolean) {
    const v = loaded();
    if (!v || filming !== null) return;
    const loop = none || m.still ? 8 : v.length() / v.speed, seconds = Math.min(20, loop * Math.max(1, Math.ceil(4 / loop)));
    const hue = getComputedStyle(host.current!).getPropertyValue("--hue").trim() || "#7d8597", css = BGS[bg].css;
    const paint = (g: CanvasRenderingContext2D, w: number, h: number) => {
      g.fillStyle = css.startsWith("#") ? css : "#171a23";
      g.fillRect(0, 0, w, h);
      if (bg !== 0) return;
      const light = g.createRadialGradient(w / 2, h * 0.45, 0, w / 2, h * 0.45, Math.max(w, h) * 0.62);
      light.addColorStop(0, hue);
      light.addColorStop(1, `${hue}55`);
      g.globalAlpha = 0.85;
      g.fillStyle = light;
      g.fillRect(0, 0, w, h);
      g.globalAlpha = 1;
    };
    setFilming(0);
    setSaid("");
    try {
      const clip = await v.film({ width: wide ? 1920 : 1080, height: wide ? 1080 : 1920, seconds, paint, spin: none || !!m.still, clean: BGS[bg].name === "Green screen", onProgress: (x) => setFilming(Math.round(x * 100)) });
      const type = clip.type.includes("mp4") ? "mp4" : "webm";
      save(clip, `${m.id}-${m.still ? "turn" : act}-${wide ? "16x9" : "9x16"}.${type}`);
      setSaid(`Video saved: ${Math.round(seconds)} seconds, ${type.toUpperCase()}, ${size(clip.size)}.${credit ? " Please put the credit line below in your description." : ""}`);
    } catch (e) {
      console.error(e);
      setSaid((e as Error).message === "hidden" ? "The recording stopped because this tab was hidden. Keep it open and try again." : "This browser could not record the video. Try the latest Chrome or Edge.");
    }
    setFilming(null);
  }

  const info = m.info, notes: string[] = [];
  if (info?.fur) notes.push(m.id === "sheru-bhai" ? "The fine fur you see here can't be saved in a GLB. In the download his mane becomes solid tufts and the rest is smooth. Turn off Fur above to see it." : "The fine fur you see here can't be saved in a GLB. The download has smooth skin in the same colours. Turn off Fur above to see it.");
  if (m.note) notes.push(m.note);
  const facts: [string, string][] = [["Category", m.kind]];
  if (info) facts.push(["Triangles", info.tris.toLocaleString("en-IN")], ["File size", size(info.bytes)], ...(m.still ? [] : [["Animations", m.play ? String(info.clips.length) : info.clips.join(", ")] as [string, string]]));
  if (m.cm) {
    const [w, h, d] = m.cm;
    facts.push(["Size", `${w} × ${h} × ${d} cm`]);
    if (m.colours?.length) facts.push(["Colour", m.colours.join(", ")]);
    if (m.stuff?.length) facts.push(["Material", m.stuff.join(", ")]);
    if (m.look) facts.push(["Style", m.look]);
  }
  if (m.src === "amazon") facts.push(["Source", "Amazon Berkeley Objects"]);
  if (m.src === "gobkit") facts.push(["Made by", "Gobkit"]);
  if (m.src === "haven") facts.push(["Made by", `${m.artist?.join(", ") ?? ""} (Poly Haven)`]);
  if (m.code) facts.push(["Country code", m.code]);
  facts.push(["Licence", from.licence]);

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
        {filming !== null && <div className="rec" role="status"><i style={{ width: `${filming}%` }} /><b>Recording your video</b></div>}
        <div className="stagebar">
          {!none && <button type="button" onClick={() => play(!playing)}><Icon name={playing ? "pause" : "play"} />{playing ? "Pause" : "Play"}</button>}
          <button type="button" onClick={() => loaded()?.resetView()}><Icon name="reset" />Reset view</button>
          {hint && <span>Drag to turn</span>}
        </div>
      </div>
      <section className="panel">
        <h1>{m.name} <span>{m.src === "icon" ? "Free download, GLB and PNG" : "Free 3D model download"}</span></h1>
        <p>{m.about}</p>
        <ul className="tags">
          <li><Link href={`/category/${m.group}/`} prefetch={false}>{m.kind}</Link></li>
          {info && <li>{info.tris.toLocaleString("en-US")} triangles</li>}
          <li>{real ? "Real size" : m.still ? "GLB and PNG" : `${m.clips} ${m.clips === 1 ? "animation" : "animations"}`}</li>
          <li>{from.tag}</li>
        </ul>

        <div className="box">
        <h2 id="acth">{m.still ? "Views" : "Actions"}</h2>
        <div className="acts" role="group" aria-labelledby="acth">
          {m.still && <button type="button" aria-pressed={playing} onClick={() => play(!playing)}>Turn round</button>}
          {m.still && ([["Front", 0, 0.08], ["Side", Math.PI / 2, 0.08], ["Back", Math.PI, 0.08], ["Top", 0, 1.35]] as const).map(([t, yaw, pitch]) => <button key={t} type="button" onClick={() => look(yaw, pitch)}>{t}</button>)}
          {m.actions.map((a) => <button key={a.key} type="button" aria-pressed={act === a.key} onClick={() => choose(a.key)}>{a.name}</button>)}
          {!m.still && <button type="button" className="none-act" aria-pressed={none} title="No animation: the model stands still" onClick={() => choose("none")}><Icon name="stop" />None</button>}
        </div>
        {none && <p className="tip">No animation: the model stands in its rest pose, and the download below holds no clips.</p>}
        {!none && <div className="row">
          <label htmlFor="speed">Speed</label>
          <input id="speed" type="range" min="0.25" max="2" step="0.25" value={speed} onChange={(e) => { const v = Number(e.target.value); visit.speed = v; setSpeed(v); if (view.current) view.current.speed = v; }} />
          <output htmlFor="speed">{speed}×</output>
        </div>}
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

        </div>

        <div className="box">
        <h2>Download</h2>
        <div className="dl">
          {info && <a className="big" href={m.glb ?? file(`models/${m.id}.glb`)} download={`${m.id}.glb`} onClick={download} aria-busy={busy}><span><Icon name="down" />{busy ? "Getting it ready…" : "Download GLB"}</span><small>{m.still ? `free, ${size(info.bytes)}` : none ? "no animation" : `animated, ${size(info.bytes)}`}</small></a>}
          <button type="button" className="big alt" onClick={picture}><span><Icon name="image" />Picture (PNG)</span><small>no background</small></button>
        </div>
        <h3 id="filmh">Save as video</h3>
        <div className="films" role="group" aria-labelledby="filmh">
          <button type="button" disabled={filming !== null} onClick={() => film(true)}><Icon name="film" />Wide<small>16:9</small></button>
          <button type="button" disabled={filming !== null} onClick={() => film(false)}><Icon name="film" />Shorts<small>9:16</small></button>
        </div>
        {filming !== null && <p className="tip">Recording, {filming}%. Keep this tab open.</p>}
        <p className="tip">{none || m.still ? "The camera goes once round the model." : "The video shows the action and background you chose above."} The green background is saved without a shadow, ready to cut out. <Link href="/for-video-creators/" prefetch={false}>Video tips</Link></p>
        {!m.still && !none && <p className="tip">Only need the model? <button type="button" onClick={() => choose("none")}>Choose None</button> and download it without animation.</p>}
        <p role="status" className="said">{said}</p>
        </div>
        {credit && <p className="credit"><b>Credit to copy:</b> {credit}</p>}
        <ul className="notes">{notes.map((t) => <li key={t}>{t}</li>)}</ul>
        {!!m.paint?.length && <ul className="paint" aria-label="Main colours">{m.paint.map((c) => <li key={c.hex}><i style={{ background: c.hex }} />{c.name} <code>{c.hex}</code></li>)}</ul>}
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
