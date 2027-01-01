import Link from "next/link";
import CodeBox from "@/components/CodeBox";
import JsonLd from "@/components/JsonLd";
import { Crumbs, Faq, Grid, Head } from "@/components/ui";
import { iconCount, models, movingCount, pick, stillCount, thingCount, toCard } from "@/lib/catalog";
import { snippets } from "@/lib/code";
import { PIECES } from "@/lib/furniture";
import { crumbs, faqData, pageMeta } from "@/lib/seo";
import { abs } from "@/lib/site";

const path = "/for-developers/", title = "Free GLB 3D Models for Developers";
export const metadata = pageMeta({ title: "Free GLB Models for Developers: three.js, Unity, Godot", description: `${models.length.toLocaleString("en-US")} free GLB models for games, apps and websites, ${movingCount.toLocaleString("en-US")} of them animated. Ready code for three.js, React, Babylon.js and Godot, and a JSON list of all models.`, path });

const FAQ = [
  { q: "Can I use these models in a commercial game or app?", a: "Yes. Most need no credit. The furniture from Amazon is CC BY 4.0: add the credit line of its page to your credits screen or readme. Meme characters are our own versions of internet jokes, so check their names before you sell something with them." },
  { q: "Do the GLB files need a Draco or meshopt decoder?", a: "No. They load with the plain GLTFLoader. If you want smaller files for the web, run them through gltf-transform optimize yourself." },
  { q: "How do I get the model without its animations?", a: "Open the model, choose None under Actions and press Download GLB. The file then holds the model in its rest pose and no clips." },
  { q: "May I load the files straight from this site?", a: "For a test or a demo, yes: the files allow requests from other sites (CORS). For anything you publish, put the file on your own server. Addresses can change, and your app should not stop when they do." },
  { q: "Is there an API?", a: "There is one static JSON file with every model: name, category, page, picture, file size, triangles and clip names. It needs no key. Fetch it once in your build, not on every visit." },
  { q: "How do I use a GLB in Unity?", a: "Install the free glTFast package (com.unity.cloud.gltfast) in the Package Manager and drag the GLB into Assets. You get a prefab, its materials and its clips. For a character, choose Legacy or Mecanim clips in the import settings." },
  { q: "How do I import a GLB into Unreal Engine 5?", a: "Drag the file into the Content Browser. Unreal's glTF importer creates the mesh, the materials and, for animated models, the skeleton and its sequences." },
];
const GAME = ["lion", "firefighter", "t-rex", "king", "robo-cat-helper"];

export default function Developers() {
  const rooms = ["sofa", "dining-chair", "coffee-table", "floor-lamp", "bookcase"].flatMap((s) => PIECES.find((p) => p.set === s)?.id ?? []);
  return (
    <>
      <JsonLd data={{ "@graph": [crumbs(["Home", "/"], ["For developers", path]), faqData(FAQ)] }} />
      <div className="wrap intro"><Crumbs list={[["Home", "/"], ["For developers", null]]} /><h1>{title}</h1>
        <p>{movingCount.toLocaleString("en-US")} animated models, {iconCount.toLocaleString("en-US")} 3D icons, {thingCount} realistic props and {stillCount.toLocaleString("en-US")} pieces of furniture for your game, app or website. Plain glTF 2.0, no login, no key, no decoder.</p>
        <div className="cta start"><Link className="btn" href="/models/" prefetch={false}>Browse {models.length.toLocaleString("en-US")} models</Link><a className="btn line" href="#code">See the code</a></div>
      </div>

      <section className="wrap section">
        <Head title="What you can count on" />
        <ul className="facts3">
          <li><h3>One file</h3><p>Every model is a single .glb with its textures inside. Nothing else to download or to link.</p></li>
          <li><h3>Metres, feet on the floor</h3><p>Y is up, the front looks along +Z, and the lowest point is at 0. Props and furniture are in real size.</p></li>
          <li><h3>Named clips</h3><p>Animations have short names such as walk, idle and run. The names are on each model page and in the JSON list.</p></li>
          <li><h3>Small</h3><p>Most furniture has fewer than 10,000 triangles, most characters 2,000 to 4,000. The exact number is on each page.</p></li>
          <li><h3>With or without animation</h3><p>Choose None under Actions, and the download has the model only.</p></li>
          <li><h3>Clear licence</h3><p>Free for commercial work. Each page says if a credit is needed. <Link href="/license/" prefetch={false}>All licences</Link></p></li>
        </ul>
      </section>

      <section className="wrap section" id="code">
        <Head title="Put a walking lion in your project" text="The same code, with the right file and clip name, is on every model page." />
        <CodeBox label="Tool" list={snippets(abs("/models/lion.glb"), "Lion", pick(["lion"])[0].actions[0].key)} />
      </section>

      <section className="wrap section">
        <Head title="Find models in code" text="catalog.json lists every model. Fetch it once in a script, then download what you need." />
        <CodeBox label="Example" list={[
          { name: "Search", code: `const { models } = await (await fetch("${abs("/catalog.json")}")).json();

// Animals that can run, lightest first
const runners = models
  .filter((m) => m.category === "Animals" && m.animations.some((a) => /run/i.test(a)))
  .sort((a, b) => a.bytes - b.bytes);

console.table(runners.map(({ name, triangles, page }) => ({ name, triangles, page })));` },
          { name: "Fields", code: `{
  "id": "lion",              // also the file name: lion.glb
  "name": "Lion",
  "category": "Animals",
  "about": "One sentence about the model.",
  "page": "${abs("/model/lion/")}",
  "picture": "${abs("/thumbs/lion.webp")}",
  "glb": "${abs("/models/lion.glb")}",
  "bytes": 99432,
  "triangles": 588,
  "animations": ["Walk", "Idle", "Attack", "Fall over"],   // empty for icons, props and furniture
  "licence": "CC0",

  // Only props and furniture have this:
  "sizeCm": [225, 81, 92]    // width, height, depth
}` },
        ]} />
      </section>

      <section className="wrap section"><Head title="Characters for a game"><Link className="more" href="/category/people/" prefetch={false}>All people</Link></Head><Grid list={pick(GAME).map(toCard)} /></section>
      <section className="wrap section"><Head title="Props for a level"><Link className="more" href="/barrel-crate-3d-models/" prefetch={false}>Barrels and crates</Link></Head><Grid list={pick(["treasure-chest", "red-oil-barrel", "wooden-crate", "kite-shield", "lantern"]).map(toCard)} /></section>
      <section className="wrap section"><Head title="Furniture for a room planner or a level"><Link className="more" href="/category/sofas/" prefetch={false}>All sofas</Link></Head><Grid list={pick(rooms).map(toCard)} /></section>
      <Faq list={FAQ} title="Questions from developers" />
    </>
  );
}
