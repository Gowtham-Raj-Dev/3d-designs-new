"use client";
/** A shelf of cards: swipe, or use the two arrow buttons. There is no scrollbar. */
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Arrow } from "./ui";

export default function Carousel({ title, text, href, link, children }: { title: string; text: string; href: string; link: string; children: React.ReactNode }) {
  const rail = useRef<HTMLUListElement>(null), [ends, setEnds] = useState({ start: true, end: false });
  const look = useCallback(() => {
    const r = rail.current;
    if (!r) return; // the page has just been left
    const start = r.scrollLeft < 8, end = r.scrollLeft + r.clientWidth > r.scrollWidth - 8;
    setEnds((e) => (e.start === start && e.end === end ? e : { start, end }));
  }, []);
  useEffect(() => {
    const size = new ResizeObserver(look);
    size.observe(rail.current!);
    return () => size.disconnect();
  }, [look]);
  /** As many whole cards as fit in the middle column. */
  const go = (d: number) => {
    const r = rail.current!, step = (r.children[1] as HTMLElement).offsetLeft - (r.children[0] as HTMLElement).offsetLeft, room = Math.min(r.clientWidth, 1280);
    r.scrollBy({ left: d * Math.max(1, Math.floor(room / step)) * step, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };
  return (
    <section className="section shelf">
      <div className="wrap head">
        <div><h2>{title}</h2><p>{text}</p></div>
        <div className="shelf-nav">
          <Link className="more" href={href} prefetch={false}>{link}</Link>
          <button type="button" className="round prev" onClick={() => go(-1)} disabled={ends.start} aria-label={`${title}: back`}><Arrow /></button>
          <button type="button" className="round" onClick={() => go(1)} disabled={ends.end} aria-label={`${title}: more`}><Arrow /></button>
        </div>
      </div>
      <ul className="rail" ref={rail} onScroll={look} tabIndex={0} aria-label={title}>{children}</ul>
    </section>
  );
}
