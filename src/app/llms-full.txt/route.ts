import { line, summary, text } from "@/lib/ai";
import { kinds, models } from "@/lib/catalog";

export const dynamic = "force-static";

/** The overview plus one line for every model. */
export const GET = () => text([...summary(), ...kinds.flatMap((k) => [`## ${k.name}`, ...models.filter((m) => m.group === k.id).map(line), ""])]);
