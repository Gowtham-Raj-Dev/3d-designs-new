import type { Metadata } from "next";
import { abs, AUTHOR, BRAND, HOME_TEXT, NAME } from "./site";

/** Search results show about 160 characters: longer text is cut at a sentence, or else at a word. */
export function clamp(text: string, max = 158): string {
  const t = text.replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  const head = t.slice(0, max), end = head.lastIndexOf(". ");
  return end >= 100 ? head.slice(0, end + 1) : `${head.slice(0, head.lastIndexOf(" ")).replace(/[,;:–-]+$/, "")}…`;
}

/** The first of these page titles that Google shows in full. */
export const fit = (...list: string[]) => list.find((t) => t.length <= 60) ?? list.at(-1)!;
/** "Free Dog 3D Models with Animations" becomes a title that also says it is a download. */
export const listTitle = (title: string) => { const t = title.replace(" (GLB)", ""); return fit(`${t}: Download GLB | 3D Designs`, `${t}: Download GLB`, `${t} | 3D Designs`, t); };

/** Title, description, canonical address and share card of one page. `title` is used as it is. */
export function pageMeta({ title, description, path, image = "/og/default.jpg", alt = NAME }: { title: string; description: string; path: string; image?: string; alt?: string }): Metadata {
  const text = clamp(description), images = [{ url: abs(image), width: 1200, height: 630, alt }];
  return {
    title: { absolute: title },
    description: text,
    alternates: { canonical: abs(path) },
    openGraph: { type: "website", siteName: NAME, locale: "en_US", title, description: text, url: abs(path), images },
    twitter: { card: "summary_large_image", title, description: text, images: [abs(image)] },
  };
}

/** Who made the site. Only the home and about pages carry it; other pages point at the @ids. */
export const siteData = [
  { "@type": "Person", "@id": AUTHOR.id, name: AUTHOR.name, url: AUTHOR.url, worksFor: { "@id": BRAND.id } },
  { "@type": "Organization", "@id": BRAND.id, name: BRAND.name, url: BRAND.url, founder: { "@id": AUTHOR.id } },
  {
    "@type": "WebSite", "@id": abs("/#website"), name: NAME, alternateName: ["CodeLove 3D Designs", "3ddesigns.codelove.in"], url: abs("/"),
    description: HOME_TEXT, disambiguatingDescription: "Animated characters and things made or picked by CodeLove, 3D icons, waving flags, and props and furniture in real size. Not the same as models.codelove.in, the larger CodeLove library.", isAccessibleForFree: true, inLanguage: "en", creator: { "@id": AUTHOR.id }, publisher: { "@id": BRAND.id },
    // The model list reads ?q= (src/components/Gallery.tsx), so this address really searches.
    potentialAction: { "@type": "SearchAction", target: { "@type": "EntryPoint", urlTemplate: `${abs("/models/")}?q={search_term_string}` }, "query-input": "required name=search_term_string" },
  },
];

export const crumbs = (...list: [name: string, path: string][]) => ({
  "@type": "BreadcrumbList",
  itemListElement: list.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: abs(path) })),
});
export const faqData = (faq: { q: string; a: string }[]) => ({
  "@type": "FAQPage",
  mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
});
export const listData = (name: string, path: string, description: string, items: { id: string; name: string }[]) => ({
  "@type": "CollectionPage", name, description, url: abs(path), isPartOf: { "@id": abs("/#website") },
  mainEntity: { "@type": "ItemList", numberOfItems: items.length, itemListElement: items.slice(0, 100).map((m, i) => ({ "@type": "ListItem", position: i + 1, name: m.name, url: abs(`/model/${m.id}/`) })) },
});
