"use client";
/** Puts the GLBs of one page into a ZIP, right in the browser. */
import { useState } from "react";
import { save, zip } from "@/lib/save";
import { file, size } from "@/lib/site";

export default function PackButton({ list, name }: { list: { id: string; name: string; bytes: number }[]; name: string }) {
  const [busy, setBusy] = useState(false), [said, setSaid] = useState("");
  const files = list.filter((m) => m.bytes);
  async function go() {
    setBusy(true);
    try {
      const all: Parameters<typeof zip>[0] = [];
      for (const m of files) {
        setSaid(`${all.length + 1} of ${files.length}: ${m.name}`);
        const r = await fetch(file(`models/${m.id}.glb`));
        if (!r.ok) throw new Error(m.id);
        all.push([`${m.id}.glb`, new Uint8Array(await r.arrayBuffer())]);
      }
      save(zip(all), `3d-designs-${name}.zip`);
      setSaid("Your ZIP is ready. Look in your Downloads folder.");
    } catch {
      setSaid("One file didn't arrive. Check your internet and press the button again.");
    }
    setBusy(false);
  }
  return (
    <div className="pack">
      <button type="button" className="btn" disabled={busy} onClick={go}>Download all {files.length} as ZIP</button>
      <span role="status">{said || size(files.reduce((s, m) => s + m.bytes, 0))}</span>
    </div>
  );
}
