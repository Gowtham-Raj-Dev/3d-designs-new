import Gallery from "@/components/Gallery";
import JsonLd from "@/components/JsonLd";
import { Crumbs } from "@/components/ui";
import { cards, kinds, models, videos } from "@/lib/catalog";
import { crumbs, listData, pageMeta } from "@/lib/seo";

const title = `All ${models.length} Free Animated 3D Models (GLB) | 3D Designs`;
const description = `Search ${models.length} free animated 3D models: animals, characters, trains, temples, trees and science. Preview each one in 3D and download it as GLB.`;
export const metadata = pageMeta({ title, description, path: "/models/" });

export default function Models() {
  return (
    <>
      <JsonLd data={{ "@graph": [crumbs(["Home", "/"], ["Models", "/models/"]), listData("All 3D models", "/models/", description, models)] }} />
      <div className="wrap intro"><Crumbs list={[["Home", "/"], ["Models", null]]} /><h1>All 3D models</h1><p>Every model moves and is free to download. Search by name, or choose a category.</p></div>
      <Gallery cards={cards} kinds={kinds.map(({ id, name }) => ({ id, name }))} videos={videos} />
    </>
  );
}
