import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import { Crumbs, Faq, Grid } from "@/components/ui";
import { kinds, models, toCard, type Model } from "@/lib/catalog";
import { TOPICS } from "@/lib/topics";
import { crumbs, faqData, listData, listTitle, pageMeta } from "@/lib/seo";

type Props = { params: Promise<{ id: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => kinds.map(({ id }) => ({ id }));
const find = async ({ params }: Props) => { const { id } = await params; return kinds.find((k) => k.id === id)!; };

/** A long category shows some models of each set here; the sets and /models/ show all of them. */
const MOST = 120;
function spread(all: Model[]) {
  const rows = [...new Set(all.map((m) => m.set))].map((s) => all.filter((m) => m.set === s)), out: Model[] = [];
  for (let i = 0; out.length < MOST; i++) for (const r of rows) if (r[i] && out.length < MOST) out.push(r[i]);
  return out;
}

export async function generateMetadata(props: Props) {
  const k = await find(props);
  return pageMeta({ title: listTitle(k.title), description: `${k.count} free models. ${k.intro}`, path: `/category/${k.id}/`, image: `/og/category-${k.id}.jpg`, alt: k.title });
}
export default async function Category(props: Props) {
  const k = await find(props), path = `/category/${k.id}/`, all = models.filter((m) => m.group === k.id), big = all.length > MOST, list = big ? spread(all) : all;
  const ids = new Set(all.map((m) => m.id)), sets = big || all[0].still ? TOPICS.filter((t) => t.ids.length && t.ids.every((id) => ids.has(id))) : [];
  return (
    <>
      <JsonLd data={{ "@graph": [crumbs(["Home", "/"], ["Models", "/models/"], [k.name, path]), listData(k.title, path, k.intro, list), faqData(k.faq)] }} />
      <div className="wrap intro">
        <Crumbs list={[["Home", "/"], ["Models", "/models/"], [k.name, null]]} />
        <h1>{k.title}</h1>
        <p>{k.intro}</p>
      </div>
      <div className="wrap">
        {sets.length > 0 && <nav aria-label="Sets"><ul className="sets">{sets.map((t) => <li key={t.slug}><Link href={`/${t.slug}/`} prefetch={false}>{t.short} ({t.ids.length})</Link></li>)}</ul></nav>}
        <Grid list={list.map(toCard)} />
        {big && <p className="also">These are {list.length} of {k.count} models. <Link href={`/models/?kind=${k.id}`} prefetch={false}>See all {k.count}</Link>, or choose a set above.</p>}
      </div>
      <Faq list={k.faq} title={`About the ${k.name.toLowerCase()} models`} />
      <nav className="wrap others" aria-label="Other categories">
        <h2>Other categories</h2>
        <ul>{kinds.filter((x) => x !== k).map((x) => <li key={x.id}><Link href={`/category/${x.id}/`} prefetch={false}>{x.name}</Link></li>)}</ul>
      </nav>
    </>
  );
}
