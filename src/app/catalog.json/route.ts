import { builtCount, models, readyCount } from "@/lib/catalog";
import { abs, NAME } from "@/lib/site";

export const dynamic = "force-static";

/** All models for scripts: page, file, picture, size and clip names. */
export const GET = () => Response.json({
  name: NAME, url: abs("/"), licence: "Free for personal and commercial use, credit optional", licencePage: abs("/license/"), count: models.length, builtByCodeLove: builtCount, byGobkitCC0: readyCount,
  models: models.map((m) => ({ id: m.id, name: m.name, category: m.kind, about: m.about, page: abs(`/model/${m.id}/`), glb: abs(`/models/${m.id}.glb`), picture: abs(`/thumbs/${m.id}.webp`), bytes: m.bytes, triangles: m.info?.tris ?? null, animations: m.actions.map((a) => a.name) })),
});
