import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-static";

/** Everyone may read everything. The AI search and assistant crawlers are named, so that the yes is meant for them too. */
const AI = ["OAI-SearchBot", "ChatGPT-User", "GPTBot", "Google-Extended", "PerplexityBot", "Perplexity-User", "ClaudeBot", "Claude-SearchBot", "Claude-User", "Applebot-Extended", "meta-externalagent", "CCBot"];

export default function robots(): MetadataRoute.Robots {
  return { rules: [{ userAgent: "*", allow: "/" }, { userAgent: AI, allow: "/" }], sitemap: `${SITE_URL}/sitemap.xml` };
}
