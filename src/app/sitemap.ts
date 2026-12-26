import type { MetadataRoute } from "next";
import { models } from "@/lib/catalog";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${SITE_URL}/`, priority: 1 },
    ...models.map((m) => ({ url: `${SITE_URL}/model/${m.id}/`, priority: 0.8, images: [`${SITE_URL}/thumbs/${m.id}.webp`] })),
  ];
}
