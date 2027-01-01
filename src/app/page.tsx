import Link from "next/link";
import Carousel from "@/components/Carousel";
import HeroStage from "@/components/HeroStage";
import JsonLd from "@/components/JsonLd";
import Parade from "@/components/Parade";
import { LibraryLink, TwoTable } from "@/components/TwoSites";
import { Faq, Head, ModelCard } from "@/components/ui";
import { builtCount, flagCount, iconCount, kinds, models, movingCount, pick, readyCount, stillCount, thingCount, toCard } from "@/lib/catalog";
import { PIECES } from "@/lib/furniture";
import { faqData, pageMeta, siteData } from "@/lib/seo";
import { HOME_TEXT, HOME_TITLE, LIBRARY, thumb } from "@/lib/site";
import { HOME_TOPICS, TOPICS } from "@/lib/topics";
import { WALKERS } from "../../js/walkers.js";

export const metadata = pageMeta({ title: HOME_TITLE, description: HOME_TEXT, path: "/", alt: "3D Designs: free 3D models" });

const STARS = ["fireworks-show", "number-3-character", "sheru-bhai", "accountant", "electric-train-engine", "thanjavur-big-temple", "robo-cat-helper", "dragon-seismoscope", "tomato"];
interface Shelf { title: string; text: string; href: string; link: string; ids: string[] }
const NEW_YEAR: Shelf = { title: "Happy New Year 2027", text: "Crackers that really burst, 2027 balloons, a cake and a countdown. Open one and press its button.", href: "/category/party/", link: "All New Year models", ids: ["fireworks-show", "2027-flying-balloons", "flower-pot-cracker", "happy-new-year-2027-sign", "firework-rocket", "2027-surprise-gift", "new-year-cake-2027", "ground-chakra", "2027-balloon-arch", "kid-with-sparkler", "new-year-countdown-clock", "cracker-garland"] };
/** One of each set of furniture, so the row shows the range. */
const FURNITURE: Shelf = { title: "Furnish a room", text: "Sofas, chairs, tables, lamps and rugs in real size, with the measures on every page.", href: "/models/?q=sofa", link: "Search the furniture", ids: ["sofa", "accent-chair", "coffee-table", "floor-lamp", "bed", "bar-stool", "mirror", "sectional", "side-table", "planter", "dresser", "office-chair"].flatMap((s) => PIECES.find((p) => p.set === s && p.colours.length && p.look)?.id ?? []) };
const SHELVES: Shelf[] = [
  { title: "3D icons in one style", text: "For apps, slides and thumbnails, as a GLB or a PNG with no background.", href: "/category/icon-objects/", link: "All object icons", ids: ["face-with-tears-of-joy-3d-icon", "pizza-3d-icon", "laptop-3d-icon", "trophy-3d-icon", "auto-rickshaw-3d-icon", "panda-3d-icon", "diya-lamp-3d-icon", "red-heart-3d-icon", "rocket-3d-icon", "shopping-cart-3d-icon", "thumbs-up-3d-icon", "sun-behind-cloud-3d-icon"] },
  { title: "Things that look real", text: "Tools, food, old cameras and statues with scanned surfaces, in real size.", href: "/category/household/", link: "All household things", ids: ["rubber-duck-toy", "croissant", "boombox", "treasure-chest", "drill", "marble-bust", "chess-set", "camera", "kite-shield", "potted-plant-2", "horse-statue", "pomegranate"] },
  { title: "Flags in the wind", text: "More than 230 countries and territories. Point at one and it waves.", href: "/category/flags/", link: "All flags", ids: ["flag-of-india", "flag-of-the-united-states", "flag-of-japan", "flag-of-brazil", "flag-of-germany", "flag-of-sri-lanka", "flag-of-south-africa", "flag-of-canada", "flag-of-the-united-kingdom", "flag-of-mexico", "flag-of-singapore", "flag-of-nepal"] },
  { title: "1, 2, 3 and all the others", text: "Each number is a model of its own, with a face, arms and legs, or as a foil balloon.", href: "/category/numbers/", link: "All numbers", ids: ["number-1-character", "number-2-character", "number-3-character", "number-4-character", "number-5-character", "number-6-character", "number-7-character", "number-8-character", "number-9-character", "number-0-character", "numbers-0-to-9"] },
  { title: "Zoo on the loose", text: "Animals, birds and a dinosaur that walk, rest and tumble over.", href: "/category/animals/", link: "All animals", ids: ["lion", "cartoon-elephant", "dog-husky", "highland-cow", "peacock", "triceratops", "red-panda", "flamingo", "blue-whale", "zebra"] },
  { title: "People at work", text: "Over a hundred jobs, each with the right tool in hand.", href: "/category/people/", link: "All people", ids: ["head-chef", "white-coat-doctor", "fire-chief", "airline-captain", "art-teacher", "welder", "sunflower-grower", "paramedic", "hotel-manager", "flower-seller"] },
  { title: "Made in India", text: "Temples, trains and everyday things we built ourselves, down to the moving parts.", href: "/category/buildings/", link: "All buildings", ids: ["stone-chariot", "konark-wheel", "pressure-cooker", "kattumaram", "coconut-tree", "brass-oil-lamp", "village-house", "whole-lift", "bronze-toad", "human-eye"] },
];

const FAQ = [
  { q: "Where can I download free 3D models with animations?", a: `Here. ${movingCount.toLocaleString("en-US")} models on 3D Designs have at least one animation, and you can play it in your browser before you download the GLB. There is no login.` },
  { q: "Are there free furniture 3D models for interior design?", a: `Yes, ${stillCount.toLocaleString("en-US")} of them: sofas, chairs, tables, beds, lamps, rugs, mirrors and shelves. They are in real size, and each page gives the width, height and depth in centimetres and inches.` },
  { q: "Are there free 3D icons for apps and slides?", a: `Yes, ${iconCount.toLocaleString("en-US")} icons in one style: faces, hearts, animals, food, objects, sport, travel, weather and signs. Take the GLB, or turn the icon and save a PNG with no background.` },
  { q: "Where can I get a waving 3D flag?", a: `In the category Country flags: ${flagCount} flags on a pole, each with two wind animations inside the GLB. You can also save one as a green screen video.` },
  { q: "Are there free New Year 2027 3D models?", a: "Yes: 2027 in gold, silver and rainbow balloons, a Happy New Year sign, a cake, a countdown clock, and rockets, flower pots and sparklers with sparks that move. All are free GLB files." },
  { q: "Can I use the models in a game or a YouTube video?", a: "Yes. They are free for personal and commercial projects, such as games, videos, apps and lessons. For furniture from Amazon Berkeley Objects (CC BY 4.0) you name the source with the line on its page; for all other models credit is optional." },
  { q: "Which programs open a GLB file?", a: "Blender, Godot, three.js, Babylon.js, Windows 3D Viewer and PowerPoint for Microsoft 365 open GLB directly. Unity needs the free glTFast package, and Unreal Engine 5 imports GLB with its glTF importer." },
  { q: "Are the animations inside the file?", a: "Yes. Every action you see on the page of an animated model is saved in the GLB as an animation clip with its own name." },
  { q: "Who made the models?", a: `We built ${builtCount} of them in code for our own videos: temples, trains, fruits, science models and more. ${readyCount}, mostly cartoon animals and people, come from Gobkit, and ${thingCount} realistic tools, plants, food and props from Poly Haven; both gave them to everyone under CC0. We made the ${iconCount.toLocaleString("en-US")} 3D icons from Microsoft's open Fluent Emoji drawings and the ${flagCount} flags from the open flag-icons set. The ${stillCount.toLocaleString("en-US")} pieces of furniture come from Amazon Berkeley Objects, under CC BY 4.0. The model page says which is which.` },
  { q: "How do I put a 3D model in PowerPoint?", a: "Download the GLB, open PowerPoint for Microsoft 365 and choose Insert, 3D Models, This Device. Pick the file, then drag the model to turn it on the slide." },
  { q: "Can I get a picture instead of a 3D file?", a: "Yes. Turn the model to the angle you want and press Picture (PNG). You get a large image with no background, ready for a thumbnail or a poster." },
  { q: "How is this different from CodeLove 3D Models?", a: `models.codelove.in is a library of more than ${LIBRARY.count} models from many makers, with game kits, cars and nature. 3D Designs has our own animated models, 3D icons, flags, props and real-size furniture. No model is on both sites.` },
];

const shelf = ({ ids, ...s }: Shelf) => ({ ...s, children: pick(ids).map((m) => <li key={m.id}><ModelCard m={toCard(m)} /></li>) });

export default function Home() {
  const stars = pick(STARS).map(({ id, name, group, play, actions }) => ({ id, name, group, glb: !!play, actions }));
  const names = Object.fromEntries(pick(WALKERS.map((w) => String(w.id))).map((m) => [m.id, m.name]));
  return (
    <>
      <JsonLd data={{ "@graph": [...siteData, faqData(FAQ)] }} />
      <section className="hero">
        <div className="wrap">
          <h1>Free 3D models and designs</h1>
          <p>{movingCount.toLocaleString("en-US")} animated characters, animals and flags, {iconCount.toLocaleString("en-US")} 3D icons, and tools, food, props and furniture in real size. Play them here, then download the GLB. No login.</p>
          <div className="cta">
            <Link className="btn" href="/models/" prefetch={false}>Browse {models.length.toLocaleString("en-US")} models</Link>
            <a className="btn line" href="#categories">See categories</a>
          </div>
        </div>
        <Parade names={names} />
      </section>

      <Carousel {...shelf(NEW_YEAR)} />

      <section className="wrap section" id="categories">
        <Head title="Pick a category" text="With a mouse, just point at a model and it moves." />
        <ul className="kinds">
          {kinds.map((k) => (
            <li key={k.id} className={k.trio ? "big-kind" : undefined}>
              <Link href={`/category/${k.id}/`} prefetch={false} data-group={k.id} className={k.trio ? "wide" : undefined}>
                <span><strong>{k.name}</strong>{k.trio && <small>{k.blurb}</small>}<em>{k.count} models</em></span>
                {(k.trio ?? [k.cover]).map((id) => <img key={id} src={thumb(id)} alt="" loading="lazy" width={640} height={640} />)}
              </Link>
            </li>
          ))}
          <li className="all"><Link href="/models/" prefetch={false}><span><strong>All {models.length.toLocaleString("en-US")} models</strong><em>Search and filter</em></span></Link></li>
        </ul>
      </section>

      {SHELVES.map((s) => <Carousel key={s.title} {...shelf(s)} />)}
      <div id="furniture"><Carousel {...shelf(FURNITURE)} /></div>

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

      <section className="wrap section">
        <Head title="What are you making?" />
        <ul className="paths">
          <li><Link href="/for-developers/" prefetch={false}><strong>A game, an app or a website</strong><span>GLB files with named clips, ready code for three.js, React and Godot, and a JSON list of all models.</span><em>For developers</em></Link></li>
          <li><Link href="/for-video-creators/" prefetch={false}><strong>A video, a Short or a thumbnail</strong><span>Save a model as a video with a green screen, in 16:9 or 9:16, or as a picture with no background.</span><em>For video creators</em></Link></li>
        </ul>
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

      <section className="wrap section" id="two-sites">
        <Head title="3D Designs or 3D Models?" text={`We run two free sites. Here you find our own animated models, 3D icons, flags, props and furniture. On ${LIBRARY.host} you choose from more than ${LIBRARY.count} models of many makers.`} />
        <TwoTable />
        <div className="cta start"><LibraryLink /><Link className="more" href="/compare/" prefetch={false}>More about the difference</Link></div>
      </section>

      <Faq list={FAQ} />
    </>
  );
}