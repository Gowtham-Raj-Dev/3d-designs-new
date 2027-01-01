import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import { Crumbs, Faq, Grid, Head } from "@/components/ui";
import { models, movingCount, pick, toCard } from "@/lib/catalog";
import { crumbs, faqData, pageMeta } from "@/lib/seo";

const path = "/for-video-creators/";
export const metadata = pageMeta({ title: "Free 3D Models for YouTube Videos, Shorts and Reels", description: `Use ${movingCount.toLocaleString("en-US")} moving 3D models in your videos for free. Save a clip with a green screen in 16:9 or 9:16, or a PNG with no background, straight from the browser.`, path });

const FAQ = [
  { q: "Can I use the models in a YouTube video that earns money?", a: "Yes, in long videos, Shorts, Reels and ads. Most models need no credit. For furniture from Amazon, put the credit line from its page in the video description." },
  { q: "How do I save a 3D model as a video?", a: "Open the model, choose an action and a background, then press Wide (16:9) or Shorts (9:16) under Save as video. The clip is made in your browser and saved to your computer. Keep the page open and visible while it records." },
  { q: "How do I remove the green background?", a: "Choose the Green screen background before you save. In CapCut use Cutout, Chroma key; in Premiere Pro use Ultra Key; in DaVinci Resolve use the 3D Keyer. For a green model, choose the pink background and key that colour." },
  { q: "Is the saved clip MP4?", a: "In current Chrome, Edge and Safari it is normally MP4. A browser that can't write MP4 saves WebM, which CapCut, DaVinci Resolve and YouTube also open." },
  { q: "Is there a watermark?", a: "No. Neither the video nor the picture has one." },
  { q: "Do I need Blender?", a: "No. Clips and pictures come straight from the model page. If you know Blender, download the GLB and you can light and film the model yourself." },
];

export default function Creators() {
  const row = (title: string, href: string, link: string, ids: string[]) => <section className="wrap section"><Head title={title}><Link className="more" href={href} prefetch={false}>{link}</Link></Head><Grid list={pick(ids).map(toCard)} /></section>;
  return (
    <>
      <JsonLd data={{ "@graph": [crumbs(["Home", "/"], ["For video creators", path]), { "@type": "HowTo", name: "Save a 3D model as a green screen video", step: ["Open a model and choose an action.", "Choose the Green screen background and turn the model to the angle you like.", "Press Wide or Shorts under Save as video and wait until the file is saved.", "Put the clip over your video and remove the green with chroma key."].map((text, i) => ({ "@type": "HowToStep", position: i + 1, text })) }, faqData(FAQ)] }} />
      <div className="wrap intro"><Crumbs list={[["Home", "/"], ["For video creators", null]]} /><h1>Free 3D Models for Your Videos</h1>
        <p>Lions that walk, crackers that burst, sofas that turn. Save any of {models.length.toLocaleString("en-US")} models as a video clip or a clear picture. No 3D program, no login, no watermark.</p>
        <div className="cta start"><Link className="btn" href="/models/" prefetch={false}>Choose a model</Link><a className="btn line" href="#how">How it works</a></div>
      </div>

      <section className="wrap section" id="how">
        <Head title="From model to video in four steps" />
        <ol className="facts3 steps">
          <li><h3>Choose the action</h3><p>Walk, run, wave, burst or build. Set the speed too. With None, the model stands still and the camera goes round it.</p></li>
          <li><h3>Set the background</h3><p>Green screen for cutting it out, a plain colour, or a day or evening sky. Turn the model to the angle you want.</p></li>
          <li><h3>Save the clip</h3><p>Wide is 1920 × 1080 for YouTube. Shorts is 1080 × 1920 for Shorts, Reels and TikTok.</p></li>
          <li><h3>Edit</h3><p>Lay the clip over your footage in CapCut, Premiere Pro or DaVinci Resolve and remove the green with chroma key.</p></li>
        </ol>
      </section>

      <section className="wrap section">
        <Head title="Which file for which job" />
        <div className="versus"><table>
          <thead><tr><td /><th scope="col">Take this</th><th scope="col">Good to know</th></tr></thead>
          <tbody>
            {[["A moving model over your footage", "Video with the Green screen background", "The clip has no shadow, so the green keys out cleanly"], ["A full scene without your own footage", "Video with the Day sky or Evening sky", "Use it as it is, with text on top"], ["A thumbnail", "Picture (PNG)", "1600 pixels wide with a clear background"], ["Your own camera move and light", "GLB in Blender", "The clips appear in the Action Editor"], ["A slide", "GLB in PowerPoint", "Insert, 3D Models, This Device"]].map(([a, b, c]) => <tr key={a}><th scope="row">{a}</th><td data-site="Take this">{b}</td><td data-site="Good to know">{c}</td></tr>)}
          </tbody>
        </table></div>
      </section>

      {row("Animals for stories and facts", "/category/animals/", "All animals", ["lion", "cartoon-elephant", "fox", "t-rex", "blue-whale"])}
      {row("How things work", "/science-3d-models-for-school/", "Science models", ["pressure-cooker", "human-eye", "electric-train-engine", "dragon-seismoscope", "whole-lift"])}
      {row("Celebrations", "/category/party/", "New Year and party", ["fireworks-show", "2027-flying-balloons", "flower-pot-cracker", "2027-surprise-gift", "new-year-cake-2027"])}
      {row("India", "/indian-temple-3d-models/", "Indian temples", ["thanjavur-big-temple", "stone-chariot", "konark-wheel", "village-house", "kattumaram"])}
      <Faq list={FAQ} title="Questions from creators" />
    </>
  );
}
