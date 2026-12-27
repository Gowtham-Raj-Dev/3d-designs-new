import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import PackButton from "@/components/PackButton";
import { Crumbs, Faq, Grid } from "@/components/ui";
import { kinds, models, toCard } from "@/lib/catalog";
import { crumbs, faqData, listData, pageMeta } from "@/lib/seo";

type Props = { params: Promise<{ id: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => kinds.map(({ id }) => ({ id }));
const find = async ({ params }: Props) => { const { id } = await params; return kinds.find((k) => k.id === id)!; };

export async function generateMetadata(props: Props) {
  const k = await find(props);
  return pageMeta({ title: `${k.title} (GLB) | 3D Designs`, description: `${k.count} free models. ${k.intro}`, path: `/category/${k.id}/`, image: `/og/category-${k.id}.jpg`, alt: k.title });
}
export default async function Category(props: Props) {
  const k = await find(props), path = `/category/${k.id}/`, list = models.filter((m) => m.group === k.id);
  return (
    <>
      <JsonLd data={{ "@graph": [crumbs(["Home", "/"], ["Models", "/models/"], [k.name, path]), listData(k.title, path, k.intro, list), faqData(k.faq)] }} />
      <div className="wrap intro">
        <Crumbs list={[["Home", "/"], ["Models", "/models/"], [k.name, null]]} />
        <h1>{k.title}</h1>
        <p>{k.intro}</p>
        <PackButton list={list.map(({ id, name, bytes }) => ({ id, name, bytes }))} name={k.id} />
      </div>
      <div className="wrap"><Grid list={list.map(toCard)} /></div>
      <Faq list={k.faq} title={`About the ${k.name.toLowerCase()} models`} />
      <nav className="wrap others" aria-label="Other categories">
        <h2>Other categories</h2>
        <ul>{kinds.filter((x) => x !== k).map((x) => <li key={x.id}><Link href={`/category/${x.id}/`} prefetch={false}>{x.name}</Link></li>)}</ul>
      </nav>
    </>
  );
}
