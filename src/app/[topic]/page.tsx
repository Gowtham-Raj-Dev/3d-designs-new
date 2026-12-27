import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import PackButton from "@/components/PackButton";
import { Crumbs, Faq, Grid } from "@/components/ui";
import { pick, toCard } from "@/lib/catalog";
import { crumbs, faqData, listData, pageMeta } from "@/lib/seo";
import { TOPICS } from "@/lib/topics";

type Props = { params: Promise<{ topic: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => TOPICS.map(({ slug }) => ({ topic: slug }));
const find = async ({ params }: Props) => { const { topic } = await params; return TOPICS.find((t) => t.slug === topic)!; };

export async function generateMetadata(props: Props) {
  const t = await find(props);
  return pageMeta({ title: `${t.title} | 3D Designs`, description: t.meta, path: `/${t.slug}/`, image: `/og/${t.slug}.jpg`, alt: t.title });
}
export default async function TopicPage(props: Props) {
  const t = await find(props), path = `/${t.slug}/`, list = pick(t.ids);
  return (
    <>
      <JsonLd data={{ "@graph": [crumbs(["Home", "/"], ["Models", "/models/"], [t.short, path]), listData(t.title, path, t.meta, list), faqData(t.faq)] }} />
      <div className="wrap intro">
        <Crumbs list={[["Home", "/"], ["Models", "/models/"], [t.short, null]]} />
        <h1>{t.title}</h1>
        <p>{t.intro}</p>
        <PackButton list={list.map(({ id, name, bytes }) => ({ id, name, bytes }))} name={t.slug} />
      </div>
      <div className="wrap"><Grid list={list.map(toCard)} /></div>
      <div className="wrap section prose">{t.text.map((p) => <p key={p}>{p}</p>)}</div>
      <Faq list={t.faq} />
      <nav className="wrap others" aria-label="Other topics">
        <h2>More topics</h2>
        <ul>{TOPICS.filter((x) => x !== t).map((x) => <li key={x.slug}><Link href={`/${x.slug}/`} prefetch={false}>{x.short}</Link></li>)}</ul>
      </nav>
    </>
  );
}
