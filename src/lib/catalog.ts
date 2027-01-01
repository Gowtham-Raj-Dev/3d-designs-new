/**
 * The words and numbers of every model, read while the pages are built: the ones we built in code (js/models.js) and the
 * ready-made ones from Gobkit (js/gobkit.json). Import this from server code only: it pulls in three.js. Client
 * components get what they need as plain props.
 */
import { GROUPS } from "../../js/groups.js";
import gobkit from "../../js/gobkit.json";
import mixed from "../../js/mixed.json";
import { PIECES } from "./furniture";
import type { Src } from "./sources";
import { MODELS, VIDEOS } from "../../js/models.js";
import manifest from "../../public/models/manifest.json";
import { KIND_TEXT } from "./kinds";
import { FILES_URL } from "./site";

export interface Info { tris: number; bytes: number; clips: string[]; fur: boolean }
/** play: the clip that a ready-made model shows on hover; null for a model built in code. */
export interface Card { id: string; name: string; about: string; group: string; video: number | null; bytes: number; clips: number; play: string | null; /** A model without animation: its first view (js/glbrig.js). */ still?: string; /** The folder of its GLB on the files site (FILES_URL), when it is not in public/models. */ at?: string }
export interface Model extends Card { src: Src; kind: string; short: string | null; note: string | null; actions: { key: string; name: string }[]; info: Info | null; /** The GLB, when it is not in public/models. */ glb?: string; cm?: number[]; stuff?: string[]; colours?: string[]; /** Main colours with their hex codes. */ paint?: { name: string; hex: string }[]; look?: string | null; set?: string; like?: string[]; /** Poly Haven: who made it. */ artist?: string[]; tags?: string[]; code?: string }
/** js/mixed.json, written by tools/mixed-join.mjs. */
interface Mixed { id: string; group: string; at: "haven" | "flags" | "icons"; still?: string; name: string; about: string; tris: number; bytes: number; clips?: string[]; colours?: { name: string; hex: string }[]; stuff?: string[]; cm?: number[]; maker?: string[]; tags?: string[]; code?: string }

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
  src: "own", id: m.id, name: m.en, about: m.about, group: m.group, kind: kindOf(m.id, m.group), play: null,
  video: m.video ?? null, short: (m.video && shorts[m.video]) || null, note: m.note ?? null,
  actions: Object.entries(m.actions).map(([key, a]) => ({ key, name: a.en })),
  info: info[m.id] ?? null, bytes: info[m.id]?.bytes ?? 0, clips: Object.keys(m.actions).length,
}));
const ready: Model[] = gobkit.map((m) => ({
  src: "gobkit",
  id: m.id, name: m.name, about: m.about, group: m.group, kind: kindOf(m.id, m.group), play: m.clips[0],
  video: null, short: null, note: null,
  actions: m.clips.map((c) => ({ key: c, name: clipName(c) })),
  info: info[m.id] ?? null, bytes: info[m.id]?.bytes ?? 0, clips: m.clips.length,
}));
const still: Model[] = PIECES.map((m) => ({
  src: "amazon", at: "furniture",
  id: m.id, name: m.name, about: m.about, group: m.group, kind: kindOf(m.id, m.group), play: null, still: m.still, video: null, short: null, note: null,
  actions: [], info: { tris: m.tris, bytes: m.bytes, clips: [], fur: false }, bytes: m.bytes, clips: 0,
  glb: `${FILES_URL}/furniture/${m.id}.glb`, cm: m.cm, stuff: m.stuff, colours: m.colours, look: m.look, set: m.set, like: m.like,
}));
const SRC = { haven: "haven", flags: "flag", icons: "icon" } as const;
const more: Model[] = (mixed as Mixed[]).map((m) => ({
  src: SRC[m.at], at: m.at, id: m.id, name: m.name, about: m.about, group: m.group, kind: kindOf(m.id, m.group), play: m.clips?.[0] ?? null, ...(m.still && { still: m.still }), video: null, short: null, note: null,
  actions: (m.clips ?? []).map((c) => ({ key: c, name: clipName(c) })), info: { tris: m.tris, bytes: m.bytes, clips: m.clips ?? [], fur: false }, bytes: m.bytes, clips: m.clips?.length ?? 0,
  glb: `${FILES_URL}/${m.at}/${m.id}.glb`, cm: m.cm, stuff: m.stuff, paint: m.colours, artist: m.maker, tags: m.tags, code: m.code,
}));
/** Kind by kind, in each kind our own first. */
export const models: Model[] = GROUPS.flatMap((g) => [...built, ...ready, ...more, ...still].filter((m) => m.group === g.id));
export const builtCount = built.length, readyCount = ready.length, stillCount = still.length;
const from = (src: Src) => more.filter((m) => m.src === src).length;
export const flagCount = from("flag"), iconCount = from("icon"), thingCount = from("haven"), movingCount = builtCount + readyCount + flagCount;

const seen = new Set<string>();
for (const { id } of models) { if (seen.has(id)) throw new Error(`The id "${id}" is used twice`); seen.add(id); }

export interface Kind { id: string; name: string; count: number; cover: string; trio?: string[]; title: string; intro: string; blurb: string; faq: { q: string; a: string }[] }
export const kinds: Kind[] = GROUPS.map((g) => {
  const t = KIND_TEXT[g.id];
  if (!t) throw new Error(`src/lib/kinds.ts has no text for the kind "${g.id}"`);
  for (const id of [t.cover, ...(t.trio ?? [])]) if (!seen.has(id)) throw new Error(`src/lib/kinds.ts: no model "${id}"`);
  return { id: g.id, name: g.en, count: models.filter((m) => m.group === g.id).length, ...t };
}).filter((k) => k.count);

export const toCard = ({ id, name, about, group, video, bytes, clips, play, still, at }: Model): Card => ({ id, name, about, group, video, bytes, clips, play, ...(still && { still }), ...(at && { at }) });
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