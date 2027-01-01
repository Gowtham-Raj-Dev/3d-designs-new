import { builtCount, flagCount, iconCount, models, readyCount, stillCount, thingCount } from "@/lib/catalog";
import { SOURCES } from "@/lib/sources";
import { abs, NAME } from "@/lib/site";

export const dynamic = "force-static";

/** All models for scripts: page (the download is there), picture, size and clip names. */
export const GET = () => Response.json({
  name: NAME, url: abs("/"), licence: "Free for personal and commercial use. Credit optional, except for models marked CC BY 4.0 (credit Amazon.com, Amazon Berkeley Objects)", licencePage: abs("/license/"), count: models.length, builtByCodeLove: builtCount, byGobkitCC0: readyCount, byPolyHavenCC0: thingCount, iconsMIT: iconCount, flagsMIT: flagCount, furnitureCCBY: stillCount,
  models: models.map((m) => ({ id: m.id, name: m.name, category: m.kind, about: m.about, page: abs(`/model/${m.id}/`), picture: abs(`/thumbs/${m.id}.webp`), glb: m.glb ? (m.glb.startsWith("/") ? abs(m.glb) : m.glb) : abs(`/models/${m.id}.glb`), bytes: m.bytes, licence: SOURCES[m.src].tag, ...(m.cm && { sizeCm: m.cm }), triangles: m.info?.tris ?? null, animations: m.actions.map((a) => a.name) })),
});
