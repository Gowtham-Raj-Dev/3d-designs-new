/**
 * The words and numbers of every model, read from js/models.js while the pages are built. Import this from server
 * code only: it pulls in three.js. Client components get what they need as plain props.
 */
import { GROUPS, MODELS, VIDEOS } from "../../js/models.js";
import manifest from "../../public/models/manifest.json";

export interface Info { tris: number; bytes: number; clips: string[]; fur: boolean }
export interface Card { id: string; name: string; about: string; group: string; video: number | null; bytes: number }
export interface Model extends Card { kind: string; short: string | null; note: string | null; actions: { key: string; name: string }[]; info: Info | null }

interface Entry { id: string; group: string; en: string; about: string; video?: number; note?: string; actions: Record<string, { en: string }> }

const info = manifest as Record<string, Info>;
const shorts = VIDEOS as Record<string, string>;

export const kinds: { id: string; name: string }[] = GROUPS.map((g) => ({ id: g.id, name: g.en }));

export const models: Model[] = (MODELS as unknown as Entry[]).map((m) => {
  const kind = kinds.find((k) => k.id === m.group);
  if (!kind) throw new Error(`js/models.js: "${m.id}" has the group "${m.group}", which is not in GROUPS`);
  return {
    id: m.id, name: m.en, about: m.about, group: m.group, kind: kind.name,
    video: m.video ?? null, short: (m.video && shorts[m.video]) || null, note: m.note ?? null,
    actions: Object.entries(m.actions).map(([key, a]) => ({ key, name: a.en })),
    info: info[m.id] ?? null, bytes: info[m.id]?.bytes ?? 0,
  };
});

const twice = models.find((m, i) => models.findIndex((x) => x.id === m.id) !== i);
if (twice) throw new Error(`js/models.js: the id "${twice.id}" is used twice`);

export const cards: Card[] = models.map(({ id, name, about, group, video, bytes }) => ({ id, name, about, group, video, bytes }));
/** The Shorts that have at least one model. */
export const videos = Object.entries(shorts).map(([n, title]) => ({ id: Number(n), title })).filter((v) => models.some((m) => m.video === v.id));
