import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import ModelView from "@/components/ModelView";
import { Crumbs, Grid, Head } from "@/components/ui";
import { models, toCard, type Model } from "@/lib/catalog";
import { crumbs, fit, pageMeta } from "@/lib/seo";
import { abs, BRAND, size } from "@/lib/site";
import { TOPICS } from "@/lib/topics";

type Props = { params: Promise<{ id: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => models.map(({ id }) => ({ id }));
const find = async ({ params }: Props) => { const { id } = await params; return models.find((m) => m.id === id)!; };

const and = (l: string[]) => (l.length < 2 ? l.join("") : `${l.slice(0, -1).join(", ")} and ${l.at(-1)}`);
const acts = (m: Model) => { const l = m.actions.map((a) => a.name.toLowerCase()); return and(l.length > 9 ? [...l.slice(0, 7), `${l.length - 7} more`] : l); };
const words = (m: Model) => `Download the ${m.name} 3D model free in GLB${m.info ? ` (${size(m.info.bytes)})` : ""} with ${m.clips === 1 ? "one animation" : `${m.clips} animations`}: ${acts(m)}. ${m.about}`;
const GOBKIT = { "@type": "Organization", name: "Gobkit", url: "https://gobkit.com" };
const title = ({ name }: Model) => fit(`Free ${name} 3D Model Download (GLB) | 3D Designs`, `Free ${name} 3D Model Download | 3D Designs`, `Free ${name} 3D Model Download (GLB)`, `Free ${name} 3D Model Download`);
/** Models that belong with this one: the same topic, then the same video, then the same category. */
function related(m: Model) {
  const topic = TOPICS.find((t) => t.ids.includes(m.id)), i = models.indexOf(m);
  const near = [...models.slice(i + 1), ...models.slice(0, i)];
  const score = (x: Model) => (topic?.ids.includes(x.id) ? 4 : 0) + (m.video && x.video === m.video ? 2 : 0) + (x.group === m.group ? 1 : 0);
  return near.filter(score).sort((a, b) => score(b) - score(a)).slice(0, 5);
}

export async function generateMetadata(props: Props) {
  const m = await find(props);
  return pageMeta({ title: title(m), description: words(m), path: `/model/${m.id}/`, image: `/og/${m.id}.jpg`, alt: `Free ${m.name} 3D model` });
}
export default async function ModelPage(props: Props) {
  const m = await find(props), i = models.indexOf(m), path = `/model/${m.id}/`, topics = TOPICS.filter((t) => t.ids.includes(m.id));
  const near = (d: number) => { const { id, name } = models[(i + d + models.length) % models.length]; return { id, name }; };
  return (
    <>
      <JsonLd data={{ "@graph": [
        crumbs(["Home", "/"], ["Models", "/models/"], [m.kind, `/category/${m.group}/`], [m.name, path]),
        {
          "@type": "3DModel", name: `${m.name} 3D model`, description: words(m), url: abs(path), image: [abs(`/og/${m.id}.jpg`), abs(`/thumbs/${m.id}.webp`)], genre: m.kind,
          isAccessibleForFree: true, license: m.play ? "https://creativecommons.org/publicdomain/zero/1.0/" : abs("/license/"), creator: m.play ? GOBKIT : { "@id": BRAND.id, "@type": "Organization", name: BRAND.name, url: BRAND.url },
          ...(m.info && { encoding: [{ "@type": "MediaObject", contentUrl: abs(`/models/${m.id}.glb`), encodingFormat: "model/gltf-binary", contentSize: size(m.info.bytes) }] }),
        },
      ] }} />
      <ModelView key={m.id} model={m} prev={near(-1)} next={near(1)} />
      <div className="wrap below">
        <Crumbs list={[["Home", "/"], ["Models", "/models/"], [m.kind, `/category/${m.group}/`], [m.name, null]]} />
        <section className="use">
          <div>
            <h2>What is in the file</h2>
            <p>The download is one GLB with the {m.name} model, its materials and {m.clips === 1 ? "one looping animation" : `${m.clips} ${m.play ? "" : "looping "}animations`}: {acts(m)}.{m.info ? ` It has ${m.info.tris.toLocaleString("en-US")} triangles and takes ${size(m.info.bytes)}.` : ""}</p>
            {m.play && <p>This model was made by <a href="https://gobkit.com" rel="noopener">Gobkit</a> and given to everyone under CC0. We set its size, put its feet on the ground and tested every clip.</p>}
            {topics.length > 0 && <p>It is also part of {topics.map((t, n) => <span key={t.slug}>{n ? " and " : ""}<Link href={`/${t.slug}/`} prefetch={false}>{t.short}</Link></span>)}.</p>}
          </div>
          <div>
            <h2>Open it in your program</h2>
            <dl>
              <div><dt>Blender</dt><dd>File, Import, glTF 2.0. The clips appear in the Action Editor.</dd></div>
              <div><dt>Unity</dt><dd>Add the glTFast package, then drag the GLB into Assets.</dd></div>
              <div><dt>Godot</dt><dd>Drag the GLB into the project. It brings an AnimationPlayer.</dd></div>
              <div><dt>PowerPoint</dt><dd>Insert, 3D Models, This Device.</dd></div>
              <div><dt>three.js</dt><dd>Load <code>{m.id}.glb</code> with GLTFLoader. No extra decoder is needed.</dd></div>
            </dl>
          </div>
        </section>
        <section className="section"><Head title="More like this"><Link className="more" href={`/category/${m.group}/`} prefetch={false}>All {m.kind.toLowerCase()}</Link></Head><Grid list={related(m).map(toCard)} /></section>
      </div>
    </>
  );
}
