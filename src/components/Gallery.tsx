"use client";
/** All models: search, category and video filters. No three.js here. */
import { useDeferredValue, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { Card } from "@/lib/catalog";
import { visit } from "@/lib/visit";
import { Grid } from "./ui";

interface Props { cards: Card[]; kinds: { id: string; name: string }[]; videos: { id: number; title: string }[] }

// Runs before the first paint in the browser, and quietly not at all while the page is prerendered.
const useBrowserLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

export default function Gallery({ cards, kinds, videos }: Props) {
  const [q, setQ] = useState(""), [kind, setKind] = useState(""), [video, setVideo] = useState(0), [ready, setReady] = useState(false);
  const box = useRef<HTMLInputElement>(null);
  const text = useMemo(() => new Map(cards.map((m) => [m.id, [m.id, m.name, m.about, kinds.find((k) => k.id === m.group)?.name, videos.find((v) => v.id === m.video)?.title].join(" ").toLowerCase()])), [cards, kinds, videos]);
  const typed = useDeferredValue(q);
  const found = useMemo(() => {
    const words = typed.toLowerCase().split(/\s+/).filter(Boolean);
    return cards.filter((m) => (!video || m.video === video) && words.every((w) => text.get(m.id)!.includes(w)));
  }, [cards, text, typed, video]);
  const hits = kind ? found.filter((m) => m.group === kind) : found;

  // Addresses: /models/?kind=animals&video=24&q=dog
  useBrowserLayoutEffect(() => {
    const u = new URLSearchParams(location.search), k = u.get("kind"), v = Number(u.get("video"));
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setQ(u.get("q") ?? "");
    if (kinds.some((x) => x.id === k)) setKind(k!);
    if (videos.some((x) => x.id === v)) setVideo(v);
    setReady(true);
  }, [kinds, videos]);
  useEffect(() => {
    if (!ready) return;
    const u = new URLSearchParams();
    if (kind) u.set("kind", kind);
    if (video) u.set("video", String(video));
    if (q.trim()) u.set("q", q.trim());
    visit.query = u.size ? `?${u}` : "";
    const t = setTimeout(() => { if (location.search !== visit.query) history.replaceState(null, "", location.pathname + visit.query); }, 300);
    return () => clearTimeout(t);
  }, [ready, q, kind, video]);
  useEffect(() => {
    const y = () => { visit.y = scrollY; };
    addEventListener("scroll", y, { passive: true });
    return () => removeEventListener("scroll", y);
  }, []);
  // Back from a model: the same place, with that model's card focused.
  useEffect(() => {
    if (!ready || !visit.back) return;
    visit.back = false;
    scrollTo({ top: visit.y, behavior: "instant" });
    document.getElementById(`card-${visit.last}`)?.focus({ preventScroll: visit.y > 0 });
  }, [ready]);

  const clear = () => { setQ(""); setKind(""); setVideo(0); box.current?.focus(); };
  return (
    <>
      <div className="filters">
        <div className="wrap">
          <form role="search" className="search" action="/models/" onSubmit={(e) => e.preventDefault()}>
            <label htmlFor="q" className="sr">Search models</label>
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" /><path d="M15.5 15.5 21 21" /></svg>
            <input ref={box} id="q" name="q" type="search" placeholder="Search penguin, train, statue" autoComplete="off" spellCheck={false} value={q} onChange={(e) => setQ(e.target.value)} />
          </form>
          <div className="tabs" role="group" aria-label="Category">
            {[{ id: "", name: "All" }, ...kinds].map((k) => (
              <button key={k.id} type="button" aria-pressed={kind === k.id} onClick={() => setKind(k.id)}>
                {k.name} <small>{k.id ? found.filter((m) => m.group === k.id).length : found.length}</small>
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="wrap">
        <div className="found">
          <p role="status">{hits.length} {hits.length === 1 ? "model" : "models"}</p>
          <label>
            <span>Made for the video</span>
            <select value={video} onChange={(e) => setVideo(Number(e.target.value))}>
              <option value={0}>Any</option>
              {videos.map((v) => <option key={v.id} value={v.id}>{v.title}</option>)}
            </select>
          </label>
        </div>
        <Grid list={hits} />
        {hits.length === 0 && <p className="none">No model matches that. Try another word, or <button type="button" onClick={clear}>show all models</button>.</p>}
      </div>
    </>
  );
}
