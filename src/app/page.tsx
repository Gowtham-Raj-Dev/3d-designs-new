import Link from "next/link";
import HeroStage from "@/components/HeroStage";
import JsonLd from "@/components/JsonLd";
import Parade from "@/components/Parade";
import { Arrow, Faq, Head, ModelCard } from "@/components/ui";
import { actionCount, builtCount, kinds, models, pick, readyCount, toCard } from "@/lib/catalog";
import { faqData, pageMeta, siteData } from "@/lib/seo";
import { HOME_TEXT, HOME_TITLE, thumb } from "@/lib/site";
import { HOME_TOPICS, TOPICS } from "@/lib/topics";
import { WALKERS } from "../../js/walkers.js";

export const metadata = pageMeta({ title: HOME_TITLE, description: HOME_TEXT, path: "/", alt: "3D Designs: free animated 3D models" });

const STARS = ["sheru-bhai", "accountant", "electric-train-engine", "thanjavur-big-temple", "robo-cat-helper", "dragon-seismoscope", "tomato"];
const SHELVES: { title: string; text: string; href: string; link: string; ids: string[] }[] = [
  { title: "Zoo on the loose", text: "Animals, birds and a dinosaur that walk, rest and tumble over.", href: "/category/animals/", link: "All animals", ids: ["lion", "cartoon-elephant", "dog-husky", "highland-cow", "peacock", "triceratops", "red-panda", "flamingo", "blue-whale", "zebra"] },
  { title: "People at work", text: "Over a hundred jobs, each with the right tool in hand.", href: "/category/people/", link: "All people", ids: ["head-chef", "white-coat-doctor", "fire-chief", "airline-captain", "art-teacher", "welder", "sunflower-grower", "paramedic", "hotel-manager", "flower-seller"] },
  { title: "Made in India", text: "Temples, trains and everyday things we built ourselves, down to the moving parts.", href: "/category/buildings/", link: "All buildings", ids: ["stone-chariot", "konark-wheel", "pressure-cooker", "kattumaram", "coconut-tree", "brass-oil-lamp", "village-house", "whole-lift", "bronze-toad", "human-eye"] },
];

const FAQ = [
  { q: "Where can I download free 3D models with animations?", a: `Here. All ${models.length} models on 3D Designs have at least one animation, and you can play it in your browser before you download the GLB. There is no login.` },
  { q: "Can I use the models in a game or a YouTube video?", a: "Yes. They are free for personal and commercial projects, such as games, videos, apps and lessons. Credit is welcome but not required." },
  { q: "Which programs open a GLB file?", a: "Blender, Godot, three.js, Babylon.js, Windows 3D Viewer and PowerPoint for Microsoft 365 open GLB directly. Unity needs the free glTFast package, and Unreal Engine 5 imports GLB with its glTF importer." },
  { q: "Are the animations inside the file?", a: "Yes. Every action you see on a model's page is saved in the GLB as an animation clip with its own name." },
  { q: "Who made the models?", a: `We built ${builtCount} of them in code for our own videos: temples, trains, fruits, science models and more. The other ${readyCount}, mostly cartoon animals and people, come from Gobkit, who gave them to everyone under CC0. The model page says which is which.` },
  { q: "How do I put a 3D model in PowerPoint?", a: "Download the GLB, open PowerPoint for Microsoft 365 and choose Insert, 3D Models, This Device. Pick the file, then drag the model to turn it on the slide." },
  { q: "Can I get a picture instead of a 3D file?", a: "Yes. Turn the model to the angle you want and press Picture (PNG). You get a large image with no background, ready for a thumbnail or a poster." },
  { q: "How is this different from CodeLove 3D Models?", a: "models.codelove.in is a big library of thousands of models, most of them still. 3D Designs is a smaller, hand-picked set in which every single model moves." },
];

export default function Home() {
  const stars = pick(STARS).map(({ id, name, group, play, actions }) => ({ id, name, group, glb: !!play, actions }));
  const names = Object.fromEntries(pick(WALKERS.map((w) => String(w.id))).map((m) => [m.id, m.name]));
  return (
    <>
      <JsonLd data={{ "@graph": [...siteData, faqData(FAQ)] }} />
      <section className="hero">
        <div className="wrap">
          <h1>Free 3D models that move</h1>
          <p>{models.length} characters, animals and things with {actionCount.toLocaleString("en-US")} animations. Play them here, then download the GLB. No login.</p>
          <div className="cta">
            <Link className="btn" href="/models/" prefetch={false}>Browse {models.length} models</Link>
            <a className="btn line" href="#categories">See categories</a>
          </div>
        </div>
        <Parade names={names} />
      </section>

      <section className="wrap section" id="categories">
        <Head title="Pick a category" text="Every model on this site moves. With a mouse, just point at one." />
        <ul className="kinds">
          {kinds.map((k) => (
            <li key={k.id} className={k.trio ? "big-kind" : undefined}>
              <Link href={`/category/${k.id}/`} prefetch={false} data-group={k.id} className={k.trio ? "wide" : undefined}>
                <span><strong>{k.name}</strong>{k.trio && <small>{k.blurb}</small>}<em>{k.count} models</em></span>
                {(k.trio ?? [k.cover]).map((id) => <img key={id} src={thumb(id)} alt="" loading="lazy" width={640} height={640} />)}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {SHELVES.map((s) => (
        <section className="section shelf" key={s.title}>
          <div className="wrap"><Head title={s.title} text={s.text}><Link className="more" href={s.href} prefetch={false}>{s.link} <Arrow /></Link></Head></div>
          <ul className="rail" tabIndex={0} aria-label={s.title}>{pick(s.ids).map((m) => <li key={m.id}><ModelCard m={toCard(m)} /></li>)}</ul>
        </section>
      ))}

      <section className="section try">
        <Head title="Press a button, see it move" text="This is how every model page works. Drag to turn." />
        <HeroStage stars={stars} />
      </section>

      <section className="wrap section">
        <Head title="From this page to your project" />
        <ol className="how">
          <li><h3>Play it</h3><p>Open a model, drag to turn it and press its actions. The pressure cooker whistles, the chef shows off, the husky gives a paw.</p></li>
          <li><h3>Download it</h3><p>Take the GLB with its animations, or a PNG with no background from the angle you chose.</p></li>
          <li><h3>Use it</h3><p>Drop the file into Blender, Godot, Unity, three.js or a PowerPoint slide. Textures and movement are already inside.</p></li>
        </ol>
      </section>

      <section className="wrap section" id="topics">
        <Head title="Looking for something special?" text="Sets we picked by hand for videos, games and school projects." />
        <ul className="topics">
          {HOME_TOPICS.map((slug) => TOPICS.find((t) => t.slug === slug)!).map((t) => (
            <li key={t.slug}>
              <Link href={`/${t.slug}/`} prefetch={false}>
                <span className="trio" aria-hidden="true">{t.ids.slice(0, 3).map((id) => <img key={id} src={thumb(id)} alt="" loading="lazy" width={640} height={640} />)}</span>
                <strong>{t.short}</strong><small>{t.ids.length} models</small>
              </Link>
            </li>
          ))}
        </ul>
        <ul className="pills">{TOPICS.filter((t) => !HOME_TOPICS.includes(t.slug)).map((t) => <li key={t.slug}><Link href={`/${t.slug}/`} prefetch={false}>{t.short}</Link></li>)}</ul>
      </section>

      <Faq list={FAQ} />
    </>
  );
}