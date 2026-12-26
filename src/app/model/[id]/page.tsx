import type { Metadata } from "next";
import { notFound } from "next/navigation";
import JsonLd from "@/components/JsonLd";
import ModelView from "@/components/ModelView";
import { models, type Model } from "@/lib/catalog";
import { NAME, SITE_URL } from "@/lib/site";

type Props = { params: Promise<{ id: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => models.map(({ id }) => ({ id }));

const find = async ({ params }: Props) => {
  const { id } = await params;
  return models.find((m) => m.id === id) ?? notFound();
};
const page = (m: Model) => `${SITE_URL}/model/${m.id}/`;
const picture = (m: Model) => `${SITE_URL}/thumbs/${m.id}.webp`;
const words = (m: Model) => {
  const a = m.actions.map((x) => x.name.toLowerCase());
  return `${m.about} Free 3D model (GLB) with ${a.length === 1 ? "one animation" : `${a.length} animations`}: ${a.join(", ")}.`;
};

export async function generateMetadata(props: Props): Promise<Metadata> {
  const m = await find(props), title = `${m.name}: free animated 3D model`, description = words(m);
  return {
    title,
    description,
    alternates: { canonical: page(m) },
    openGraph: { type: "website", siteName: NAME, title, description, url: page(m), images: [{ url: picture(m), width: 640, height: 640, alt: m.name }] },
    twitter: { card: "summary", title, description, images: [picture(m)] },
  };
}

export default async function ModelPage(props: Props) {
  const m = await find(props), i = models.indexOf(m);
  const near = (d: number) => { const { id, name } = models[(i + d + models.length) % models.length]; return { id, name }; };
  return (
    <>
      <JsonLd data={{
        "@type": "3DModel",
        name: m.name, description: words(m), url: page(m), image: picture(m), genre: m.kind, isAccessibleForFree: true,
        creator: { "@type": "Organization", name: "CodeLove", url: "https://codelove.in" },
        ...(m.info && { encoding: [{ "@type": "MediaObject", contentUrl: `${SITE_URL}/models/${m.id}.glb`, encodingFormat: "model/gltf-binary", contentSize: `${Math.round(m.info.bytes / 1000)} KB` }] }),
      }} />
      <ModelView key={m.id} model={m} prev={near(-1)} next={near(1)} />
    </>
  );
}
