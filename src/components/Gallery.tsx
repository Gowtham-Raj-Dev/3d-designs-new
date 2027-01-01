"use client";
/** All models: search, category and video filters. No three.js here. */
import { useDeferredValue, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { Card } from "@/lib/catalog";
import { file } from "@/lib/site";
import { visit } from "@/lib/visit";
import Dropdown from "./Dropdown";
import { Grid } from "./ui";

interface Props { /** The first ones; the rest is fetched. */ first: Card[]; total: number; words: Record<string, string>; kinds: { id: string; name: string }[]; videos: { id: number; title: string }[] }

/** All cards, kept for the visit. */
let every: Card[] | null = null;
// Runs before the first paint in the browser, and quietly not at all while the page is prerendered.
const STEP = 60;
const useBrowserLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

export default function Gallery({ first, total, words: extra, kinds, videos }: Props) {
  const [cards, setCards] = useState(first), full = cards.length >= total;
  const [q, setQ] = useState(""), [kind, setKind] = useState(""), [video, setVideo] = useState(0), [ready, setReady] = useState(false), [shown, setShown] = useState(STEP);
  const box = useRef<HTMLInputElement>(null), end = useRef<HTMLDivElement>(null);
  const text = useMemo(() => new Map(cards.map((m) => [m.id, [m.id, m.name, m.about, extra[m.id], kinds.find((k) => k.id === m.group)?.name, videos.find((v) => v.id === m.video)?.title].join(" ").toLowerCase()])), [cards, extra, kinds, videos]);
  const films = useMemo(() => [{ value: 0, name: "Any video" }, ...videos.map((v) => ({ value: v.id, name: v.title, count: cards.filter((m) => m.video === v.id).length }))], [cards, videos]);
  useBrowserLayoutEffect(() => {
    if (every) { setCards(every); return; }
    let off = false;
    fetch(file("cards.json")).then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status))))).then((all: Card[]) => { every = all; if (!off) setCards(all); }).catch(console.error);
    return () => { off = true; };
  }, []);
  const typed = useDeferredValue(q);
  const found = useMemo(() => {
    const words = typed.toLowerCase().split(/\s+/).filter(Boolean);
    const all = cards.filter((m) => (!video || m.video === video) && words.every((w) => text.get(m.id)!.includes(w)));
    if (!words.length) return all;
    // Models named so come first, then those that only mention it.
    const named = (m: Card) => { const name = ` ${m.name.toLowerCase()}`; return words.every((w) => name.includes(` ${w}`)); };
    return [...all.filter(named), ...all.filter((m) => !named(m))];
  }, [cards, text, typed, video]);
  const hits = kind ? found.filter((m) => m.group === kind) : found;

  // Addresses: /models/?kind=animals&video=24&q=dog
  useBrowserLayoutEffect(() => {
    const u = new URLSearchParams(location.search), k = u.get("kind"), v = Number(u.get("video"));
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setQ(u.get("q") ?? "");
    if (kinds.some((x) => x.id === k)) setKind(k!);
    if (videos.some((x) => x.id === v)) setVideo(v);
    if (visit.back) setShown(visit.shown);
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
  // The next cards come before the reader reaches the end of the list.
  const more = hits.length > shown;
  useEffect(() => { visit.shown = shown; }, [shown]);
  useEffect(() => {
    if (!more) return;
    const near = new IntersectionObserver(([e]) => { if (e.isIntersecting) setShown((n) => n + STEP); }, { rootMargin: "1200px" });
    near.observe(end.current!);
    return () => near.disconnect();
  }, [more, shown]);
  useEffect(() => {
    const y = () => { visit.y = scrollY; };
    addEventListener("scroll", y, { passive: true });
    return () => removeEventListener("scroll", y);
  }, []);
  // Back from a model: the same place, with that model's card focused.
  useEffect(() => {
    if (!ready || !visit.back || !full) return;
    visit.back = false;
    scrollTo({ top: visit.y, behavior: "instant" });
    document.getElementById(`card-${visit.last}`)?.focus({ preventScroll: visit.y > 0 });
  }, [ready, full]);

  const clear = () => { setQ(""); setKind(""); setVideo(0); box.current?.focus(); };
  return (
    <>
      <div className="filters">
        <div className="wrap">
          <form role="search" className="search" action="/models/" onSubmit={(e) => e.preventDefault()}>
            <label htmlFor="q" className="sr">Search models</label>
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" /><path d="M15.5 15.5 21 21" /></svg>
            <input ref={box} id="q" name="q" type="search" placeholder="Search sofa, lion, lamp, train" autoComplete="off" spellCheck={false} value={q} onChange={(e) => { setQ(e.target.value); setShown(STEP); }} />
          </form>
          <div className="tabs" role="group" aria-label="Category">
            {[{ id: "", name: "All" }, ...kinds].filter((k) => !full || !k.id || k.id === kind || found.some((m) => m.group === k.id)).map((k) => (
              <button key={k.id} type="button" aria-pressed={kind === k.id} onClick={() => { setKind(k.id); setShown(STEP); }}>
                {k.name} {full && <small>{k.id ? found.filter((m) => m.group === k.id).length : found.length}</small>}
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="wrap">
        <div className="found">
          <p role="status">{!full ? `${total.toLocaleString("en-US")} models` : `${hits.length.toLocaleString("en-US")} ${hits.length === 1 ? "model" : "models"}`}</p>
          <Dropdown label="Made for the video" options={films} value={video} onChange={(v) => { setVideo(v); setShown(STEP); }} />
        </div>
        <Grid list={hits.slice(0, shown)} />
        {more && <div className="more-end" ref={end}><button type="button" className="btn line" onClick={() => setShown((n) => n + STEP)}>Show more models</button></div>}
        {hits.length === 0 && !full && <p className="none">Loading all models…</p>}
        {hits.length === 0 && full && <p className="none">No model matches that. Try another word, or <button type="button" onClick={clear}>show all models</button>.</p>}
      </div>
    </>
  );
}
