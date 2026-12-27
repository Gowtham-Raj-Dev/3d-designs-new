import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import Text from "@/components/Text";
import { models } from "@/lib/catalog";
import { pageMeta, siteData } from "@/lib/seo";
import { AUTHOR, BRAND } from "@/lib/site";

export const metadata = pageMeta({ title: "About 3D Designs by CodeLove", description: "Who makes 3D Designs, how the free animated 3D models are built in code, and where they were first used.", path: "/about/" });

export default function About() {
  return (
    <Text title="About 3D Designs" path="/about/">
      <JsonLd data={{ "@graph": siteData }} />
      <p>3D Designs is a free collection of {models.length} animated 3D models. It is made by <a href={AUTHOR.url}>{AUTHOR.name}</a> as part of <a href={BRAND.url}>{BRAND.name}</a>, a family of free web tools.</p>
      <h2>Where the models come from</h2>
      <p>Most were built for Ulagam Ippo, a Tamil channel of short videos that explain everyday questions: why a pressure cooker whistles, why train wheels are cone-shaped, how a log raft stays afloat. When a new video is finished, its models are added here.</p>
      <h2>How they are made</h2>
      <p>The shapes and movements are written in code with three.js. Stone, wood and sky photos come from Poly Haven, whose files are in the public domain. Every GLB is loaded again after it is made, to check that each animation still plays.</p>
      <h2>Need something bigger?</h2>
      <p>For a library of thousands of models from many makers, see <a href="https://models.codelove.in">CodeLove 3D Models</a>. If you have an idea for a model, <Link href="/contact/">send us a message</Link>.</p>
    </Text>
  );
}
