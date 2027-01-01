import type { MetadataRoute } from "next";
import { kinds, models } from "@/lib/catalog";
import { abs } from "@/lib/site";
import { TOPICS } from "@/lib/topics";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date(), page = (path: string, images?: string[]) => ({ url: abs(path), lastModified, changeFrequency: "daily" as const, priority: 1, ...(images && { images }) });
  return [
    page("/"), page("/models/"), page("/for-developers/"), page("/for-video-creators/"), page("/free-3d-models-no-login/"),
    ...kinds.map((k) => page(`/category/${k.id}/`)),
    ...TOPICS.map((t) => page(`/${t.slug}/`)),
    ...models.map((m) => page(`/model/${m.id}/`, [abs(m.at ? `/thumbs/${m.id}.webp` : `/og/${m.id}.jpg`)])),
    ...["compare", "about", "contact", "license", "privacy", "terms"].map((p) => page(`/${p}/`)),
  ];
}
