import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import Text from "@/components/Text";
import { LibraryLink, TwoTable } from "@/components/TwoSites";
import { Faq } from "@/components/ui";
import { iconCount, models, movingCount, stillCount, thingCount } from "@/lib/catalog";
import { faqData, pageMeta } from "@/lib/seo";
import { LIBRARY } from "@/lib/site";

export const metadata = pageMeta({
  title: "3D Designs or 3D Models? The Two CodeLove Sites Compared",
  description: `3ddesigns.codelove.in has ${models.length.toLocaleString("en-US")} 3D models: animated ones, 3D icons, flags, props and furniture. models.codelove.in has more than ${LIBRARY.count} from many makers. See which one fits your project.`,
  path: "/compare/",
});

const FAQ = [
  { q: "What is the difference between 3ddesigns.codelove.in and models.codelove.in?", a: `3D Designs (3ddesigns.codelove.in) has ${models.length.toLocaleString("en-US")} models: ${movingCount.toLocaleString("en-US")} with animations inside the GLB, ${iconCount.toLocaleString("en-US")} 3D icons, ${thingCount} realistic props and ${stillCount.toLocaleString("en-US")} pieces of furniture in real size. 3D Models (models.codelove.in) is a library of more than ${LIBRARY.count} models from many makers, most of them without movement.` },
  { q: "Are both sites free?", a: "Yes, and neither asks for a login. On 3D Designs only the furniture from Amazon (CC BY 4.0) needs a credit. On 3D Models the licence is named on each model page, and some models need a credit." },
  { q: "Can I use models from both sites in one project?", a: "Yes. Both give GLB files. Files from 3D Models are compressed with meshopt, so your program needs meshopt support; files from 3D Designs open without it." },
  { q: "Who makes the two sites?", a: "Both are made by Gowtham at CodeLove." },
];

export default function Compare() {
  return (
    <>
      <JsonLd data={faqData(FAQ)} />
      <Text title="3D Designs or 3D Models?" path="/compare/">
        <p>CodeLove has two free sites for 3D models. If the model has to move, or you furnish a room in real size, stay here. If you need game kits, cars and nature, go to 3D Models, which has more than {LIBRARY.count}.</p>
        <TwoTable />
        <h2>Pick 3D Designs when</h2>
        <p>you make a Short, a lesson or a small game and want a dog that walks, a cracker that bursts or a train wheel that rolls. Play the movement on the page first; the download holds the same clips. For an interior, every sofa, table and lamp here has its real measures. You can also save a PNG with no background.</p>
        <h2>Pick 3D Models when</h2>
        <p>you are building a street or a game level and need houses, cars, trees and food in one simple style. It also has rigged people that share one set of animation clips.</p>
        <div className="cta start"><Link className="btn" href="/models/" prefetch={false}>Browse {models.length.toLocaleString("en-US")} models</Link><LibraryLink /></div>
      </Text>
      <Faq list={FAQ} />
    </>
  );
}
