import { cards } from "@/lib/catalog";

export const dynamic = "force-static";

/** The cards of all models, for the search on /models/ (src/components/Gallery.tsx). */
export const GET = () => Response.json(cards);
