"use client";
/** The front page: search, kinds, videos, and the models on their shelves. No three.js here. */
import Link from "next/link";
import { useDeferredValue, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { Card } from "@/lib/catalog";
import { save, zip } from "@/lib/save";
import { file, NAME, size, thumb } from "@/lib/site";
import { visit } from "@/lib/visit";

interface Props { cards: Card[]; kinds: { id: string; name: string }[]; videos: { id: number; title: string }[] }

/** Long names get smaller letters instead of being cut. */
function fitNames(root: HTMLElement | null) {
  const all = [...(root?.querySelectorAll<HTMLElement>(".card strong") ?? [])];
  all.forEach((o) => (o.style.fontSize = ""));
  const k = all.map((o) => o.clientWidth / o.scrollWidth);
  all.forEach((o, i) => { if (k[i] < 1) o.style.fontSize = `${Math.max(0.76, k[i] * 0.98)}rem`; });
}
// Runs before the first paint in the browser, and quietly not at all while the page is prerendered.
const useBrowserLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

export default function Gallery({ cards, kinds, videos }: Props) {
  const [q, setQ] = useState(""), [kind, setKind] = useState(""), [video, setVideo] = useState(0);
  const [ready, setReady] = useState(false), [zipping, setZipping] = useState(false), [zipText, setZipText] = useState("");
  const shelves = useRef<HTMLDivElement>(null), box = useRef<HTMLInputElement>(null);

  const text = useMemo(() => new Map(cards.map((m) => [m.id, [m.id, m.name, m.about, kinds.find((k) => k.id === m.group)?.name, videos.find((v) => v.id === m.video)?.title].join(" ").toLowerCase()])), [cards, kinds, videos]);
  const typed = useDeferredValue(q);
  const found = useMemo(() => {
    const words = typed.toLowerCase().split(/\s+/).filter(Boolean);
    return cards.filter((m) => (!video || m.video === video) && words.every((w) => text.get(m.id)!.includes(w)));
  }, [cards, text, typed, video]);
  const hits = kind ? found.filter((m) => m.group === kind) : found;
  const filtered = !!(q.trim() || kind || video);

  // Addresses: ?kind=animals&video=24&q=dog. The old site's #/model/<id> and #/group/<id> still work.
  useBrowserLayoutEffect(() => {
    const [, what, id] = location.hash.split("/");
    if (what === "model" && cards.some((m) => m.id === id)) return location.replace(file(`model/${id}/`));
    const u = new URLSearchParams(location.search), k = what === "group" ? id : u.get("kind"), v = Number(u.get("video"));
    if (what === "group") history.replaceState(null, "", location.pathname);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setQ(u.get("q") ?? "");
    if (kinds.some((x) => x.id === k)) setKind(k!);
    if (videos.some((x) => x.id === v)) setVideo(v);
    setReady(true);
  }, [cards, kinds, videos]);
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

  useBrowserLayoutEffect(() => fitNames(shelves.current), [typed, kind, video]);
  useEffect(() => {
    const f = () => fitNames(shelves.current), y = () => { visit.y = scrollY; };
    addEventListener("resize", f);
    addEventListener("scroll", y, { passive: true });
    return () => { removeEventListener("resize", f); removeEventListener("scroll", y); };
  }, []);
  // Back from a model: the same place, with that model's card focused.
  useEffect(() => {
    if (!ready || !visit.back) return;
    visit.back = false;
    scrollTo(0, visit.y);
    document.getElementById(`card-${visit.last}`)?.focus({ preventScroll: visit.y > 0 });
  }, [ready]);

  const clear = () => { setQ(""); setKind(""); setVideo(0); box.current?.focus(); };
  const files = hits.filter((m) => m.bytes);
  async function download() {
    setZipping(true);
    try {
      const all: Parameters<typeof zip>[0] = [];
      for (const m of files) {
        setZipText(`${all.length + 1} / ${files.length}: ${m.name}`);
        const r = await fetch(file(`models/${m.id}.glb`));
        if (!r.ok) throw new Error(m.id);
        all.push([`${m.id}.glb`, new Uint8Array(await r.arrayBuffer())]);
      }
      save(zip(all), "3d-designs.zip");
      setZipText("Your ZIP is ready. Look in your Downloads folder.");
    } catch {
      setZipText("One file didn't arrive. Check your internet and press the button again.");
    }
    setZipping(false);
  }

  const models = (n: number) => `${n} ${n === 1 ? "model" : "models"}`;
  return (
    <>
      <a className="skip" href="#main">Skip to the models</a>
      <header className="hero">
        <div className="wrap hero-in">
          <div className="hero-text">
            <h1><b>3D</b> Designs</h1>
            <p className="by">by <a href="https://codelove.in">CodeLove</a></p>
            <p>Free 3D models that move. Turn one around, play its actions, then download it as a GLB for your game, video or school project.</p>
            <form role="search" className="search" onSubmit={(e) => e.preventDefault()}>
              <label htmlFor="q" className="sr">Search models</label>
              <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" /><path d="M15.5 15.5 21 21" /></svg>
              <input ref={box} id="q" type="search" placeholder="Search: penguin, train, statue…" autoComplete="off" spellCheck={false} value={q} onChange={(e) => setQ(e.target.value)} />
            </form>
          </div>
          <div className="cast" aria-hidden="true">
            {["tomato", "sheru-bhai", "penguin"].map((id) => <div key={id}><img src={thumb(id)} alt="" width={640} height={640} /><i /></div>)}
          </div>
        </div>
      </header>
      <nav className="filters" aria-label="Kinds">
        <div className="wrap">
          {[{ id: "", name: "All" }, ...kinds.filter((k) => cards.some((m) => m.group === k.id))].map((k) => (
            <button key={k.id} type="button" aria-pressed={kind === k.id} onClick={() => setKind(k.id)}>
              {k.name}<small>{k.id ? found.filter((m) => m.group === k.id).length : found.length}</small>
            </button>
          ))}
        </div>
      </nav>
      <main id="main" tabIndex={-1}>
        <div className="wrap pick">
          <p role="status">{models(hits.length)}</p>
          <label>
            <span>From a video</span>
            <select value={video} onChange={(e) => setVideo(Number(e.target.value))}>
              <option value={0}>Any</option>
              {videos.map((v) => <option key={v.id} value={v.id}>Short {v.id}: {v.title}</option>)}
            </select>
          </label>
        </div>
        <div ref={shelves}>
          {kinds.map((k) => {
            const list = hits.filter((m) => m.group === k.id);
            return list.length > 0 && (
              <section key={k.id} className="shelf" data-group={k.id}>
                <div className="wrap shelf-head"><h2>{k.name}</h2><span>{list.length}</span></div>
                <div className="steps">
                  <ul className="wrap grid">
                    {list.map((m) => (
                      <li key={m.id}>
                        <Link className="card" id={`card-${m.id}`} href={`/model/${m.id}/`} prefetch={false}>
                          <img src={thumb(m.id)} alt="" loading="lazy" decoding="async" width={640} height={640} />
                          <div><strong>{m.name}</strong></div>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </section>
            );
          })}
        </div>
        {hits.length === 0 && <p className="wrap none">No model matches that. Try another word. <button type="button" onClick={clear}>Show all</button></p>}
      </main>
      <footer>
        <div className="wrap foot">
          <div>
            <h2>{filtered ? "Want these?" : "Want them all?"}</h2>
            <p>{models(files.length)}, {size(files.reduce((s, m) => s + m.bytes, 0))} in total. Each one comes with its animations.</p>
            <button type="button" className="big" disabled={zipping || !files.length} onClick={download}>{filtered ? `Download these ${files.length} (ZIP)` : "Download all GLBs (ZIP)"}</button>
            <p role="status">{zipText}</p>
          </div>
          <div>
            <h2>Free for anyone to use</h2>
            <p>{NAME} is made by CodeLove. Use the models in your videos, games and school projects for free.</p>
            <p>Stone, wood and sky photos: <a href="https://polyhaven.com" rel="noopener">Poly Haven</a> (CC0). Full list: <a href={file("assets/credits.json")}>credits</a>. 3D engine: <a href={file("THREE-LICENSE.txt")}>three.js (MIT)</a>.</p>
          </div>
        </div>
      </footer>
    </>
  );
}
