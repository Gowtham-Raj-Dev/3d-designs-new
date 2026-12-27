import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import Text from "@/components/Text";
import { LibraryLink, TwoTable } from "@/components/TwoSites";
import { Faq } from "@/components/ui";
import { models } from "@/lib/catalog";
import { faqData, pageMeta } from "@/lib/seo";
import { LIBRARY } from "@/lib/site";

export const metadata = pageMeta({
  title: "3D Designs or 3D Models? The Two CodeLove Sites Compared",
  description: `3ddesigns.codelove.in has ${models.length} 3D models that all move. models.codelove.in has more than ${LIBRARY.count} models, most of them still. See which one fits your project.`,
  path: "/compare/",
});

const FAQ = [
  { q: "What is the difference between 3ddesigns.codelove.in and models.codelove.in?", a: `3D Designs (3ddesigns.codelove.in) is a hand-picked set of ${models.length} models, and every one has animations inside its GLB. 3D Models (models.codelove.in) is a library of more than ${LIBRARY.count} models from many makers, most of them without movement.` },
  { q: "Are both sites free?", a: "Yes, and neither asks for a login. On 3D Designs credit is optional for every model. On 3D Models the licence is named on each model page, and some models need a credit." },
  { q: "Can I use models from both sites in one project?", a: "Yes. Both give GLB files. Files from 3D Models are compressed with meshopt, so your program needs meshopt support; files from 3D Designs open without it." },
  { q: "Who makes the two sites?", a: "Both are made by Gowtham at CodeLove." },
];

export default function Compare() {
  return (
    <>
      <JsonLd data={faqData(FAQ)} />
      <Text title="3D Designs or 3D Models?" path="/compare/">
        <p>CodeLove has two free sites for 3D models. If the model has to move, stay here: all {models.length} models on 3D Designs have animations. If you need many different objects, go to 3D Models, which has more than {LIBRARY.count}.</p>
        <TwoTable />
        <h2>Pick 3D Designs when</h2>
        <p>you make a Short, a lesson or a small game and want a dog that walks, a cracker that bursts or a train wheel that rolls. Play the movement on the page first; the download holds the same clips. You can also save a PNG with no background.</p>
        <h2>Pick 3D Models when</h2>
        <p>you are building a street, a house or a game level and need chairs, cars, trees and food in the same scene. It also has rigged people that share one set of animation clips.</p>
        <div className="cta start"><Link className="btn" href="/models/" prefetch={false}>Browse {models.length} moving models</Link><LibraryLink /></div>
      </Text>
      <Faq list={FAQ} />
    </>
  );
}
