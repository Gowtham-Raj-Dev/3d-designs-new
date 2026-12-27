"use client";
/** A part of the footer: always open on a wide screen, folded behind its title on a phone. */
import { useId, useState } from "react";

export default function Fold({ title, className = "", children }: { title: string; className?: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false), id = useId();
  return (
    <div className={`fold ${className}${open ? " open" : ""}`}>
      <h2 className="fold-wide">{title}</h2>
      <h2 className="fold-phone"><button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>{title}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg></button></h2>
      <div className="fold-body" id={id}>{children}</div>
    </div>
  );
}
