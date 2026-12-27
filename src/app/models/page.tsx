import Link from "next/link";
import Gallery from "@/components/Gallery";
import JsonLd from "@/components/JsonLd";
import { Crumbs } from "@/components/ui";
import { cards, kinds, models, videos } from "@/lib/catalog";
import { crumbs, listData, pageMeta } from "@/lib/seo";
import { LIBRARY } from "@/lib/site";
import { TOPICS } from "@/lib/topics";

const title = `All ${models.length} Free 3D Models and Designs (GLB) | 3D Designs`;
const description = `Search ${models.length} free 3D models and designs with animations: animals, people, insects, dinosaurs, robots, trains and temples. Preview each one in 3D and download it as GLB.`;
export const metadata = pageMeta({ title, description, path: "/models/" });

/** So "doctor" also finds the nurse and the surgeon: the names of the sets a model belongs to. */
const words: Record<string, string> = {};
for (const t of TOPICS) for (const id of t.ids) words[id] = `${words[id] ?? ""} ${t.short}`;

export default function Models() {
  return (
    <>
      <JsonLd data={{ "@graph": [crumbs(["Home", "/"], ["Models", "/models/"]), listData("All 3D models", "/models/", description, models)] }} />
      <div className="wrap intro"><Crumbs list={[["Home", "/"], ["Models", null]]} /><h1>All free 3D models and designs</h1><p>Every model moves and is free to download. Search by name or job, or choose a category.</p></div>
      <Gallery cards={cards} words={words} kinds={kinds.map(({ id, name }) => ({ id, name }))} videos={videos} />
      <p className="wrap also">Not here? Our sister site <a href={LIBRARY.url}>{LIBRARY.host}</a> has more than {LIBRARY.count} models, most of them without animation. <Link href="/compare/" prefetch={false}>See the difference</Link>.</p>
    </>
  );
}
