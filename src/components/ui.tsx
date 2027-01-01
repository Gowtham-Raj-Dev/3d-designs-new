import Link from "next/link";
import type { Card } from "@/lib/catalog";
import { size, thumb } from "@/lib/site";

export function Logo() {
  return (
    <span className="logo">
      <svg viewBox="0 0 64 64" aria-hidden="true">
        <rect width="64" height="64" rx="16" fill="#ff6b4a" />
        <path d="M32 11 50.2 21.5v21L32 53 13.8 42.5v-21z" fill="#fff" />
        <path d="M32 32v21L13.8 42.5v-21z" fill="#ffd3c8" />
        <path d="M32 32v21l18.2-10.5v-21z" fill="#2a0f09" />
      </svg>
      <span>3D Designs</span>
    </span>
  );
}

export const Arrow = () => <svg className="arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>;

export function Head({ title, text, children }: { title: string; text?: string; children?: React.ReactNode }) {
  return (
    <div className="head">
      <div><h2>{title}</h2>{text && <p>{text}</p>}</div>
      {children}
    </div>
  );
}

export function ModelCard({ m }: { m: Card }) {
  return (
    <Link className="card" id={`card-${m.id}`} href={`/model/${m.id}/`} prefetch={false} data-group={m.group} data-id={m.id} data-play={m.play ?? undefined} data-still={m.still} data-at={m.at}>
      <span className="tile"><img src={thumb(m.id)} alt={`${m.name} 3D model`} loading="lazy" decoding="async" width={m.at ? 480 : 640} height={m.at ? 480 : 640} /></span>
      <span className="card-text">
        <strong>{m.name}</strong>
        <small>{m.still ? "GLB" : `${m.clips} ${m.clips === 1 ? "animation" : "animations"}`}{m.bytes ? `, ${size(m.bytes)}` : ""}</small>
      </span>
    </Link>
  );
}
export const Grid = ({ list }: { list: Card[] }) => <ul className="grid">{list.map((m) => <li key={m.id}><ModelCard m={m} /></li>)}</ul>;

export function Faq({ list, title = "Questions people ask" }: { list: { q: string; a: string }[]; title?: string }) {
  return (
    <section className="wrap section faq" id="faq">
      <h2>{title}</h2>
      <div>{list.map((f) => <details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>)}</div>
    </section>
  );
}

export function Crumbs({ list }: { list: [name: string, href: string | null][] }) {
  return (
    <nav className="crumbs" aria-label="You are here">
      <ol>{list.map(([name, href]) => <li key={name}>{href ? <Link href={href} prefetch={false}>{name}</Link> : <span aria-current="page">{name}</span>}</li>)}</ol>
    </nav>
  );
}
