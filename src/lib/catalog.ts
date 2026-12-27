/**
 * The words and numbers of every model, read from js/models.js while the pages are built. Import this from server
 * code only: it pulls in three.js. Client components get what they need as plain props.
 */
import { GROUPS, MODELS, VIDEOS } from "../../js/models.js";
import manifest from "../../public/models/manifest.json";
import { KIND_TEXT } from "./kinds";

export interface Info { tris: number; bytes: number; clips: string[]; fur: boolean }
export interface Card { id: string; name: string; about: string; group: string; video: number | null; bytes: number; clips: number }
export interface Model extends Card { kind: string; short: string | null; note: string | null; actions: { key: string; name: string }[]; info: Info | null }

interface Entry { id: string; group: string; en: string; about: string; video?: number; note?: string; actions: Record<string, { en: string }> }

const info = manifest as Record<string, Info>;
const shorts = VIDEOS as Record<string, string>;

export const models: Model[] = (MODELS as unknown as Entry[]).map((m) => {
  const kind = GROUPS.find((k) => k.id === m.group);
  if (!kind) throw new Error(`js/models.js: "${m.id}" has the group "${m.group}", which is not in GROUPS`);
  return {
    id: m.id, name: m.en, about: m.about, group: m.group, kind: kind.en,
    video: m.video ?? null, short: (m.video && shorts[m.video]) || null, note: m.note ?? null,
    actions: Object.entries(m.actions).map(([key, a]) => ({ key, name: a.en })),
    info: info[m.id] ?? null, bytes: info[m.id]?.bytes ?? 0, clips: Object.keys(m.actions).length,
  };
});

const twice = models.find((m, i) => models.findIndex((x) => x.id === m.id) !== i);
if (twice) throw new Error(`js/models.js: the id "${twice.id}" is used twice`);

export interface Kind { id: string; name: string; count: number; cover: string; title: string; intro: string; blurb: string; faq: { q: string; a: string }[] }
export const kinds: Kind[] = GROUPS.map((g) => {
  const t = KIND_TEXT[g.id];
  if (!t) throw new Error(`src/lib/kinds.ts has no text for the kind "${g.id}"`);
  if (!models.some((m) => m.id === t.cover)) throw new Error(`src/lib/kinds.ts: no model "${t.cover}"`);
  return { id: g.id, name: g.en, count: models.filter((m) => m.group === g.id).length, ...t };
}).filter((k) => k.count);

export const toCard = ({ id, name, about, group, video, bytes, clips }: Model): Card => ({ id, name, about, group, video, bytes, clips });
export const cards: Card[] = models.map(toCard);
export const pick = (ids: string[]): Model[] => ids.map((id) => {
  const m = models.find((x) => x.id === id);
  if (!m) throw new Error(`No model "${id}" in js/models.js`);
  return m;
});
/** The Shorts that have at least one model. */
export const videos = Object.entries(shorts).map(([n, title]) => ({ id: Number(n), title })).filter((v) => models.some((m) => m.video === v.id));
export const actionCount = models.reduce((n, m) => n + m.clips, 0);
