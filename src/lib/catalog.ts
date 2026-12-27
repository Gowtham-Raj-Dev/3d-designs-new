/**
 * The words and numbers of every model, read while the pages are built: the ones we built in code (js/models.js) and the
 * ready-made ones from Gobkit (js/gobkit.json). Import this from server code only: it pulls in three.js. Client
 * components get what they need as plain props.
 */
import { GROUPS } from "../../js/groups.js";
import gobkit from "../../js/gobkit.json";
import { MODELS, VIDEOS } from "../../js/models.js";
import manifest from "../../public/models/manifest.json";
import { KIND_TEXT } from "./kinds";

export interface Info { tris: number; bytes: number; clips: string[]; fur: boolean }
/** play: the clip that a ready-made model shows on hover; null for a model built in code. */
export interface Card { id: string; name: string; about: string; group: string; video: number | null; bytes: number; clips: number; play: string | null }
export interface Model extends Card { kind: string; short: string | null; note: string | null; actions: { key: string; name: string }[]; info: Info | null }

interface Entry { id: string; group: string; en: string; about: string; video?: number; note?: string; actions: Record<string, { en: string }> }

const info = manifest as Record<string, Info>;
const shorts = VIDEOS as Record<string, string>;

/** The clip names of the ready-made models, in words. */
const CLIP: Record<string, string> = {
  dead: "Fall over", death: "Fall over", hit: "Get hit", special: "Special move", back: "Walk back", sense: "Feel around", tripod: "Slow walk", threat: "Warn", alert: "Look up",
  turnl: "Turn left", turnr: "Turn right", takeoff: "Take off", sitcalc: "Sit and count", sittype: "Sit and type", sitcall: "Sit and call", sitradio: "Sit with radio",
  walktalk: "Walk and talk", walkcall: "Walk and call", talkangry: "Angry talk", talkask: "Ask", talkexcited: "Excited talk", talksit: "Sit and talk", talkwhisper: "Whisper", shake: "Shake head",
};
const clipName = (c: string) => CLIP[c.toLowerCase()] ?? c[0].toUpperCase() + c.slice(1);
const kindOf = (id: string, group: string) => {
  const kind = GROUPS.find((k) => k.id === group);
  if (!kind) throw new Error(`"${id}" has the group "${group}", which is not in js/groups.js`);
  return kind.en;
};

const built: Model[] = (MODELS as unknown as Entry[]).map((m) => ({
  id: m.id, name: m.en, about: m.about, group: m.group, kind: kindOf(m.id, m.group), play: null,
  video: m.video ?? null, short: (m.video && shorts[m.video]) || null, note: m.note ?? null,
  actions: Object.entries(m.actions).map(([key, a]) => ({ key, name: a.en })),
  info: info[m.id] ?? null, bytes: info[m.id]?.bytes ?? 0, clips: Object.keys(m.actions).length,
}));
const ready: Model[] = gobkit.map((m) => ({
  id: m.id, name: m.name, about: m.about, group: m.group, kind: kindOf(m.id, m.group), play: m.clips[0],
  video: null, short: null, note: null,
  actions: m.clips.map((c) => ({ key: c, name: clipName(c) })),
  info: info[m.id] ?? null, bytes: info[m.id]?.bytes ?? 0, clips: m.clips.length,
}));
/** Kind by kind, in each kind our own first. */
export const models: Model[] = GROUPS.flatMap((g) => [...built, ...ready].filter((m) => m.group === g.id));
export const builtCount = built.length, readyCount = ready.length;

const seen = new Set<string>();
for (const { id } of models) { if (seen.has(id)) throw new Error(`The id "${id}" is used twice`); seen.add(id); }

export interface Kind { id: string; name: string; count: number; cover: string; trio?: string[]; title: string; intro: string; blurb: string; faq: { q: string; a: string }[] }
export const kinds: Kind[] = GROUPS.map((g) => {
  const t = KIND_TEXT[g.id];
  if (!t) throw new Error(`src/lib/kinds.ts has no text for the kind "${g.id}"`);
  for (const id of [t.cover, ...(t.trio ?? [])]) if (!seen.has(id)) throw new Error(`src/lib/kinds.ts: no model "${id}"`);
  return { id: g.id, name: g.en, count: models.filter((m) => m.group === g.id).length, ...t };
}).filter((k) => k.count);

export const toCard = ({ id, name, about, group, video, bytes, clips, play }: Model): Card => ({ id, name, about, group, video, bytes, clips, play });
/** For the list of all models: one of each kind in turn, so the first screen shows the whole range. */
export const cards: Card[] = (() => {
  const rows = kinds.map((k) => models.filter((m) => m.group === k.id)), out: Card[] = [];
  for (let i = 0; out.length < models.length; i++) for (const r of rows) if (r[i]) out.push(toCard(r[i]));
  return out;
})();
export const pick = (ids: string[]): Model[] => ids.map((id) => {
  const m = models.find((x) => x.id === id);
  if (!m) throw new Error(`No model "${id}"`);
  return m;
});
/** The Shorts that have at least one model. */
export const videos = Object.entries(shorts).map(([n, title]) => ({ id: Number(n), title })).filter((v) => models.some((m) => m.video === v.id));
export const actionCount = models.reduce((n, m) => n + m.clips, 0);