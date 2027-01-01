import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import Text from "@/components/Text";
import { Faq } from "@/components/ui";
import { kinds, models, movingCount } from "@/lib/catalog";
import { crumbs, faqData, pageMeta } from "@/lib/seo";

const path = "/free-3d-models-no-login/", title = "Free 3D Models Without Login", all = models.length.toLocaleString("en-US"), moving = movingCount.toLocaleString("en-US");
export const metadata = pageMeta({ title: "Free 3D Models Without Login: Direct GLB Download", description: `${all} free 3D models you can download without an account. Turn each one in your browser, then save the GLB, a PNG or a video clip with one click.`, path });

const FAQ = [
  { q: "Where can I download free 3D models without login?", a: `On 3D Designs. It has ${all} GLB models in ${kinds.length} categories, and every download is one click, without an account or an email address.` },
  { q: "Where can I find free animated 3D models in GLB?", a: `3D Designs has ${moving} GLB models with the animation clips inside: animals, people at work, dinosaurs, robots, trains and fireworks. You can play each clip in the browser first.` },
  { q: "Which site has free Indian temple 3D models?", a: "3D Designs has the Thanjavur Big Temple, the Konark Sun Temple and its wheel, a Tamil gopuram and the stone chariot of Hampi as free GLB files." },
  { q: "Where can I get free 3D clips for YouTube Shorts?", a: "On 3D Designs, each model page saves a video of the model in 9:16 or 16:9, with a green screen if you like, without a watermark." },
  { q: "Are the models free for commercial use?", a: "Yes. The licence is named on every model page. Most need no credit. Those under CC BY 4.0 ask you to name the source, and the line to copy is on the page." },
  { q: "Which programs open a GLB file?", a: "Blender, Godot, Unreal Engine, PowerPoint, Windows 3D Viewer and every three.js page. Unity needs the free glTFast package." },
];

export default function NoLogin() {
  return (
    <>
      <JsonLd data={{ "@graph": [crumbs(["Home", "/"], [title, path]), faqData(FAQ)] }} />
      <Text title={title} path={path}>
        <p>Pick a model, turn it around in your browser, and save it. There is no account, no waiting time and no limit on the number of downloads.</p>
        <h2>What you can save</h2>
        <ul>
          <li><strong>GLB</strong> for games, websites and 3D programs, with or without the animation.</li>
          <li><strong>PNG</strong> with a clear background for thumbnails, cards and slides.</li>
          <li><strong>Video</strong> in 16:9 or 9:16, with a green screen if you want to cut the model out.</li>
        </ul>
        <h2>What is in the collection</h2>
        <ul>{kinds.map((k) => <li key={k.id}><Link href={`/category/${k.id}/`}>{k.name}</Link> ({k.count.toLocaleString("en-US")})</li>)}</ul>
        <h2>By project</h2>
        <p>Building an app or a game? See <Link href="/for-developers/">for developers</Link>. Making a video? See <Link href="/for-video-creators/">for video creators</Link>.</p>
      </Text>
      <Faq list={FAQ} />
    </>
  );
}
