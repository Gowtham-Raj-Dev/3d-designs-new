"use client";
/** Code with a tab for each tool and a copy button. */
import { useState } from "react";

export default function CodeBox({ list, label }: { list: { name: string; code: string }[]; label: string }) {
  const [at, setAt] = useState(0), [done, setDone] = useState("");
  async function copy() {
    try { await navigator.clipboard.writeText(list[at].code); setDone("Copied"); }
    catch { setDone("Select the code and copy it"); }
    setTimeout(() => setDone(""), 2500);
  }
  return (
    <div className="codebox">
      <div className="codebar">
        <div role="group" aria-label={label}>{list.map((x, i) => <button key={x.name} type="button" aria-pressed={i === at} onClick={() => setAt(i)}>{x.name}</button>)}</div>
        <button type="button" className="copy" onClick={copy}>{done || "Copy"}</button>
      </div>
      <pre tabIndex={0}><code>{list[at].code}</code></pre>
      <span className="sr" role="status">{done}</span>
    </div>
  );
}
