"use client";
/** A dropdown in the look of the site. Works like a normal select: arrow keys, Home, End, Enter, Esc and typing the first letters. */
import { useEffect, useId, useRef, useState } from "react";

export interface Option { value: number; name: string; count?: number }

export default function Dropdown({ label, options, value, onChange }: { label: string; options: Option[]; value: number; onChange: (v: number) => void }) {
  const [open, setOpen] = useState(false), [at, setAt] = useState(0), id = useId();
  const root = useRef<HTMLDivElement>(null), list = useRef<HTMLUListElement>(null), typed = useRef({ text: "", time: 0 });
  const now = Math.max(0, options.findIndex((o) => o.value === value));

  const show = () => { setAt(now); setOpen(true); };
  const choose = (i: number) => { onChange(options[i].value); setOpen(false); };

  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(false); };
    addEventListener("pointerdown", away);
    return () => removeEventListener("pointerdown", away);
  }, [open]);
  // Scrolls only the list, never the page.
  useEffect(() => {
    const l = list.current, o = l?.children[at] as HTMLElement | undefined;
    if (!open || !l || !o) return;
    if (o.offsetTop < l.scrollTop) l.scrollTop = o.offsetTop - 6;
    else if (o.offsetTop + o.offsetHeight > l.scrollTop + l.clientHeight) l.scrollTop = o.offsetTop + o.offsetHeight - l.clientHeight + 6;
  }, [open, at]);

  const key = (e: React.KeyboardEvent) => {
    const last = options.length - 1, step: Record<string, number> = { ArrowDown: Math.min(last, at + 1), ArrowUp: Math.max(0, at - 1), Home: 0, End: last, PageDown: Math.min(last, at + 8), PageUp: Math.max(0, at - 8) };
    if (e.key === "Tab") { setOpen(false); return; }
    if (e.key === "Escape") { if (open) { e.preventDefault(); setOpen(false); } return; }
    if (e.key === "Enter" || (e.key === " " && !typed.current.text)) { e.preventDefault(); if (open) choose(at); else show(); return; }
    if (e.key in step) { e.preventDefault(); if (open) setAt(step[e.key]); else show(); return; }
    if (e.key.length !== 1 || e.ctrlKey || e.metaKey || e.altKey) return;
    e.preventDefault();
    const t = typed.current;
    t.text = e.timeStamp - t.time > 800 ? e.key.toLowerCase() : t.text + e.key.toLowerCase();
    t.time = e.timeStamp;
    const hit = options.findIndex((o) => o.name.toLowerCase().startsWith(t.text));
    if (!open) setOpen(true);
    if (hit >= 0) setAt(hit);
  };

  return (
    <div className="drop" ref={root}>
      <span id={`${id}l`} className="drop-label">{label}</span>
      <button type="button" role="combobox" aria-haspopup="listbox" aria-expanded={open} aria-controls={`${id}b`} aria-labelledby={`${id}l ${id}v`} aria-activedescendant={open ? `${id}-${at}` : undefined}
        onClick={() => (open ? setOpen(false) : show())} onKeyDown={key} onBlur={(e) => { if (!root.current?.contains(e.relatedTarget)) setOpen(false); }}>
        <span id={`${id}v`}>{options[now].name}</span>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
      </button>
      <ul ref={list} id={`${id}b`} role="listbox" aria-labelledby={`${id}l`} tabIndex={-1} hidden={!open}>
        {options.map((o, i) => (
          <li key={o.value} id={`${id}-${i}`} role="option" aria-selected={o.value === value} className={i === at ? "at" : undefined}
            onPointerMove={() => { if (i !== at) setAt(i); }} onMouseDown={(e) => e.preventDefault()} onClick={() => choose(i)}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>
            <span>{o.name}</span>{o.count !== undefined && <small>{o.count}</small>}
          </li>
        ))}
      </ul>
    </div>
  );
}
