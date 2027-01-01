import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import Text from "@/components/Text";
import { builtCount, flagCount, iconCount, models, readyCount, stillCount, thingCount } from "@/lib/catalog";
import { pageMeta, siteData } from "@/lib/seo";
import { AUTHOR, BRAND } from "@/lib/site";

export const metadata = pageMeta({ title: "About 3D Designs by CodeLove", description: "Who makes 3D Designs, where the free 3D models come from, and how each one is tested.", path: "/about/" });

export default function About() {
  return (
    <Text title="About 3D Designs" path="/about/">
      <JsonLd data={{ "@graph": siteData }} />
      <p>3D Designs is a free collection of {models.length.toLocaleString("en-US")} 3D models: animated characters and things, 3D icons, waving flags, and props and furniture in real size. It is made by <a href={AUTHOR.url}>{AUTHOR.name}</a> as part of <a href={BRAND.url}>{BRAND.name}</a>, a family of free web tools.</p>
      <h2>Where the models come from</h2>
      <p>We built {builtCount} of them in code ourselves. Most were made for Ulagam Ippo, a Tamil channel of short videos that explain everyday questions: why a pressure cooker whistles, why train wheels are cone-shaped, how a log raft stays afloat. When a new video is finished, its models are added here.</p>
      <p>Another {readyCount}, mostly cartoon animals, people, insects and monsters, were made by Gobkit, who released them under CC0, free for everyone. We picked them, gave each a sensible size, and wrote its page. Every model page names its maker.</p>
      <p>{iconCount.toLocaleString("en-US")} are 3D icons. We turned the flat drawings of Microsoft&apos;s open Fluent Emoji set into solid shapes, one layer of colour at a time. The {flagCount} country flags are ours too, with pictures from the open flag-icons set on a cloth that moves in the wind.</p>
      <p>The {thingCount} realistic tools, plants, rocks, foods and props come from Poly Haven, whose artists give their work to everyone under CC0. Each page names the artist.</p>
      <p>The {stillCount.toLocaleString("en-US")} pieces of furniture come from <a href="https://amazon-berkeley-objects.s3.amazonaws.com/index.html" rel="noopener">Amazon Berkeley Objects</a>, a collection that Amazon and the University of California, Berkeley share under CC BY 4.0. We left out pictures, prints and other brands, made the files small enough for a phone, and named each one after what you see. We have no link to Amazon.</p>
      <h2>How they are made</h2>
      <p>The shapes and movements of our own models are written in code with three.js. Stone, wood and sky photos come from Poly Haven, whose files are in the public domain. Every model, ours or not, is loaded in a browser before it goes online, to take its picture and to check the animations.</p>
      <h2>Need something bigger?</h2>
      <p>For a library of thousands of models from many makers, see <a href="https://models.codelove.in">CodeLove 3D Models</a>. <Link href="/compare/">How the two sites differ</Link>. If you have an idea for a model, <Link href="/contact/">send us a message</Link>.</p>
    </Text>
  );
}
