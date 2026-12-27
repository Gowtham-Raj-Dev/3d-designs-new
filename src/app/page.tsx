import Link from "next/link";
import HeroStage from "@/components/HeroStage";
import JsonLd from "@/components/JsonLd";
import { Arrow, Faq, Grid, Head } from "@/components/ui";
import { actionCount, kinds, models, pick, toCard } from "@/lib/catalog";
import { faqData, pageMeta, siteData } from "@/lib/seo";
import { HOME_TEXT, HOME_TITLE, thumb } from "@/lib/site";
import { TOPICS } from "@/lib/topics";

export const metadata = pageMeta({ title: HOME_TITLE, description: HOME_TEXT, path: "/", alt: "3D Designs: free animated 3D models" });

const STARS = ["sheru-bhai", "electric-train-engine", "thanjavur-big-temple", "raccoon", "dragon-seismoscope", "mango-tree", "tomato"];
const POPULAR = ["dog-husky", "konark-wheel", "human-eye", "kattumaram", "stone-chariot", "passenger-aeroplane", "whole-lift", "coconut-tree", "bronze-toad", "strawberry"];

const FAQ = [
  { q: "Where can I download free 3D models with animations?", a: `Here. All ${models.length} models on 3D Designs have at least one animation, and you can play it in your browser before you download the GLB. There is no login.` },
  { q: "Can I use the models in a game or a YouTube video?", a: "Yes. They are free for personal and commercial projects, such as games, videos, apps and lessons. Credit is welcome but not required." },
  { q: "Which programs open a GLB file?", a: "Blender, Godot, three.js, Babylon.js, Windows 3D Viewer and PowerPoint for Microsoft 365 open GLB directly. Unity needs the free glTFast package, and Unreal Engine 5 imports GLB with its glTF importer." },
  { q: "Are the animations inside the file?", a: "Yes. Every action you see on a model's page is saved in the GLB as a named animation clip, and each one loops without a jump." },
  { q: "How do I put a 3D model in PowerPoint?", a: "Download the GLB, open PowerPoint for Microsoft 365 and choose Insert, 3D Models, This Device. Pick the file, then drag the model to turn it on the slide." },
  { q: "Can I get a picture instead of a 3D file?", a: "Yes. Turn the model to the angle you want and press Picture (PNG). You get a large image with no background, ready for a thumbnail or a poster." },
  { q: "How is this different from CodeLove 3D Models?", a: "models.codelove.in is a big library of thousands of models from many makers. 3D Designs is a small collection that we made ourselves, and every model in it moves." },
];

export default function Home() {
  const stars = pick(STARS).map(({ id, name, group, actions }) => ({ id, name, group, actions }));
  return (
    <>
      <JsonLd data={{ "@graph": [...siteData, faqData(FAQ)] }} />
      <section className="hero">
        <div className="wrap">
          <h1>Free 3D models that move</h1>
          <p>{models.length} animated models, from talking fruits to temple towers. Play them here, then download the GLB. No login.</p>
          <div className="cta">
            <Link className="btn" href="/models/" prefetch={false}>Browse {models.length} models</Link>
            <a className="btn line" href="#categories">See categories</a>
          </div>
        </div>
        <HeroStage stars={stars} />
      </section>

      <section className="wrap section" id="categories">
        <Head title="Pick a category" text={`${models.length} models and ${actionCount} animations in ${kinds.length} categories.`} />
        <ul className="kinds">
          {kinds.map((k) => (
            <li key={k.id}>
              <Link href={`/category/${k.id}/`} prefetch={false} data-group={k.id}>
                <span><strong>{k.name}</strong><small>{k.blurb}</small><em>{k.count} models</em></span>
                <img src={thumb(k.cover)} alt="" loading="lazy" width={640} height={640} />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="wrap section">
        <Head title="Good ones to start with"><Link className="more" href="/models/" prefetch={false}>All models <Arrow /></Link></Head>
        <Grid list={pick(POPULAR).map(toCard)} />
      </section>

      <section className="wrap section">
        <Head title="From this page to your project" />
        <ol className="how">
          <li><h3>Play it</h3><p>Open a model, drag to turn it and press its actions. The pressure cooker whistles, the prism splits light, the husky gives a paw.</p></li>
          <li><h3>Download it</h3><p>Take the GLB with its animations, or a PNG with no background from the angle you chose.</p></li>
          <li><h3>Use it</h3><p>Drop the file into Blender, Godot, Unity, three.js or a PowerPoint slide. Textures and movement are already inside.</p></li>
        </ol>
      </section>

      <section className="wrap section" id="topics">
        <Head title="Looking for something special?" text="Sets we picked by hand for videos, games and school projects." />
        <ul className="topics">
          {TOPICS.map((t) => (
            <li key={t.slug}>
              <Link href={`/${t.slug}/`} prefetch={false}>
                <span className="trio" aria-hidden="true">{t.ids.slice(0, 3).map((id) => <img key={id} src={thumb(id)} alt="" loading="lazy" width={640} height={640} />)}</span>
                <strong>{t.short}</strong><small>{t.ids.length} models</small>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <Faq list={FAQ} />
    </>
  );
}
