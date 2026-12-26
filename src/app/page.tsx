import type { Metadata } from "next";
import Gallery from "@/components/Gallery";
import JsonLd from "@/components/JsonLd";
import { cards, kinds, videos } from "@/lib/catalog";
import { HOME_TEXT, HOME_TITLE, NAME, SITE_URL } from "@/lib/site";

const image = { url: `${SITE_URL}/og.png`, width: 1200, height: 630, alt: `${NAME}: free 3D models that move` };
export const metadata: Metadata = {
  alternates: { canonical: `${SITE_URL}/` },
  openGraph: { type: "website", siteName: NAME, title: HOME_TITLE, description: HOME_TEXT, url: `${SITE_URL}/`, images: [image] },
  twitter: { card: "summary_large_image", title: HOME_TITLE, description: HOME_TEXT, images: [image.url] },
};

export default function Home() {
  return (
    <>
      <JsonLd data={{ "@type": "WebSite", name: NAME, url: `${SITE_URL}/`, description: HOME_TEXT, publisher: { "@type": "Organization", name: "CodeLove", url: "https://codelove.in" } }} />
      <Gallery cards={cards} kinds={kinds} videos={videos} />
    </>
  );
}
