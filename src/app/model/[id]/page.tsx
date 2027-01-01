import Link from "next/link";
import CodeBox from "@/components/CodeBox";
import JsonLd from "@/components/JsonLd";
import ModelView from "@/components/ModelView";
import { Crumbs, Grid, Head } from "@/components/ui";
import { models, toCard, type Model } from "@/lib/catalog";
import { crumbs, fit, pageMeta } from "@/lib/seo";
import { snippets } from "@/lib/code";
import { placing } from "@/lib/furniture";
import { REAL_SIZE, SOURCES } from "@/lib/sources";
import { abs, BRAND, size } from "@/lib/site";
import { TOPICS } from "@/lib/topics";

type Props = { params: Promise<{ id: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => models.map(({ id }) => ({ id }));
const find = async ({ params }: Props) => { const { id } = await params; return models.find((m) => m.id === id)!; };

const and = (l: string[]) => (l.length < 2 ? l.join("") : `${l.slice(0, -1).join(", ")} and ${l.at(-1)}`);
const acts = (m: Model) => { const l = m.actions.map((a) => a.name.toLowerCase()); return and(l.length > 9 ? [...l.slice(0, 7), `${l.length - 7} more`] : l); };
const real = (m: Model) => REAL_SIZE.includes(m.src);
const words = (m: Model) => m.src === "icon" ? `${m.about} Free ${m.name.replace(/ 3D Icon$/, "")} 3D icon as GLB (${size(m.bytes)}) or PNG with no background.` : m.src === "haven" ? `Free ${m.name} 3D model in GLB (${size(m.bytes)}). ${m.about} Turn it in 3D, then download it for Blender, Unity or Godot.` : m.still ? `Free ${m.name} 3D model, ${m.cm!.join(" × ")} cm. ${m.about.split(". ")[0]}. Turn it in 3D and download the GLB (${size(m.bytes)}) for Blender, Unity or Unreal.` : `Download the ${m.name} 3D model free in GLB${m.info ? ` (${size(m.info.bytes)})` : ""} with ${m.clips === 1 ? "one animation" : `${m.clips} animations`}: ${acts(m)}. ${m.about}`;
const title = ({ name, src }: Model) => src === "icon" ? fit(`Free ${name}: Download GLB and PNG | 3D Designs`, `Free ${name}: Download GLB and PNG`, `Free ${name} Download`, name) : src === "flag" ? fit(`${name} 3D Model: Free Waving Flag GLB Download`, `${name} 3D Model: Free GLB Download`, `${name} 3D Model Free Download`, `${name} 3D Model`) : fit(`Free ${name} 3D Model Download (GLB) | 3D Designs`, `Free ${name} 3D Model Download | 3D Designs`, `Free ${name} 3D Model Download (GLB)`, `Free ${name} 3D Model Download`);
const name = (m: Model) => m.name.toLowerCase().replace(/ 3d icon$|^flag of( the)? /, "").split(" ").filter((w) => w.length > 3);
/** Models that belong with this one: the same topic, then the same video, then the same category. */
function related(m: Model) {
  if (m.at) {
    const own = new Set(name(m)), same = (x: Model) => (m.like?.includes(x.id) ? 20 : 0) + (m.set && x.set === m.set ? 6 : 0) + (m.src !== "amazon" ? name(x).filter((w) => own.has(w)).length * 3 : 0) + (x.look && x.look === m.look ? 2 : 0) + (x.colours?.[0] && x.colours[0] === m.colours?.[0] ? 3 : 0);
    // From this model onwards, so that every model is shown on some other page.
    const at = models.indexOf(m), round = [...models.slice(at + 1), ...models.slice(0, at)].filter((x) => x.group === m.group);
    return round.map((x) => [same(x), x] as const).sort((a, b) => b[0] - a[0]).slice(0, 5).map(([, x]) => x);
  }
  const topic = TOPICS.find((t) => t.ids.includes(m.id)), i = models.indexOf(m);
  const near = [...models.slice(i + 1), ...models.slice(0, i)];
  const score = (x: Model) => (topic?.ids.includes(x.id) ? 4 : 0) + (m.video && x.video === m.video ? 2 : 0) + (x.group === m.group ? 1 : 0);
  return near.filter(score).sort((a, b) => score(b) - score(a)).slice(0, 5);
}

export async function generateMetadata(props: Props) {
  const m = await find(props);
  return pageMeta({ title: title(m), description: words(m), path: `/model/${m.id}/`, image: m.at ? `/thumbs/${m.id}.webp` : `/og/${m.id}.jpg`, alt: m.src === "icon" ? m.name : `Free ${m.name} 3D model` });
}
export default async function ModelPage(props: Props) {
  const m = await find(props), from = SOURCES[m.src], i = models.indexOf(m), path = `/model/${m.id}/`, topics = TOPICS.filter((t) => t.ids.includes(m.id));
  const near = (d: number) => { const { id, name } = models[(i + d + models.length) % models.length]; return { id, name }; };
  return (
    <>
      <JsonLd data={{ "@graph": [
        crumbs(["Home", "/"], ["Models", "/models/"], [m.kind, `/category/${m.group}/`], [m.name, path]),
        {
          "@type": "3DModel", name: m.src === "icon" ? m.name : `${m.name} 3D model`, description: words(m), url: abs(path), image: m.at ? [abs(`/thumbs/${m.id}.webp`)] : [abs(`/og/${m.id}.jpg`), abs(`/thumbs/${m.id}.webp`)], genre: m.kind,
          isAccessibleForFree: true, license: from.url ?? abs("/license/"), ...(from.credit && { creditText: from.credit(m.name) }), ...(m.stuff?.length && { material: m.stuff.join(", ") }), ...(m.tags && { keywords: m.tags.join(", ") }), creator: m.artist?.length ? m.artist.map((a) => ({ "@type": "Person", name: a })) : from.maker ? { "@type": "Organization", ...from.maker } : { "@id": BRAND.id, "@type": "Organization", name: BRAND.name, url: BRAND.url },
          ...(m.info && { encoding: [{ "@type": "MediaObject", contentUrl: m.glb ? (m.glb.startsWith("/") ? abs(m.glb) : m.glb) : abs(`/models/${m.id}.glb`), encodingFormat: "model/gltf-binary", contentSize: size(m.info.bytes) }] }),
        },
      ] }} />
      <ModelView key={m.id} model={m} prev={near(-1)} next={near(1)} />
      <div className="wrap below">
        <Crumbs list={[["Home", "/"], ["Models", "/models/"], [m.kind, `/category/${m.group}/`], [m.name, null]]} />
        <section className="use">
          <div>
            <h2>What is in the file</h2>
            {m.still ? <>
              <p>One GLB {real(m) ? "in real size with its materials and pictures inside" : "with its colours inside"}: {m.info!.tris.toLocaleString("en-US")} triangles, {size(m.bytes)}. It is a still model, without animation. The middle of its base is at 0, 0, 0, so it stands on your floor at once.</p>
              {m.src === "amazon" && <p>{placing(m.group, m.cm!)}</p>}
              {m.src === "icon" && <p>Each colour is a material of its own, so you can recolour the icon in Blender or in code. For a flat picture, turn it to the angle you like and press Picture (PNG).</p>}
              {m.src === "amazon" && <p>The model comes from <a href={from.maker!.url} rel="noopener">Amazon Berkeley Objects</a> and is shared under <a href={from.url!} rel="license noopener">CC BY 4.0</a>: use it for free, also in paid work, and name the source. {from.story}</p>}
              {m.src === "haven" && <p>It was made by {and(m.artist ?? [])} for Poly Haven and given to everyone under CC0, so you can use it in paid work without a credit. {from.story}</p>}
              {m.src === "icon" && <p>{from.story} You may use it in apps, on websites and in products.</p>}
            </> : <p>The download is one GLB with the {m.name} model, its materials and {m.clips === 1 ? "one looping animation" : `${m.clips} ${m.play ? "" : "looping "}animations`}: {acts(m)}.{m.info ? ` It has ${m.info.tris.toLocaleString("en-US")} triangles and takes ${size(m.info.bytes)}.` : ""}</p>}
            {!m.still && <p>Want it without movement? Choose None under Actions, and the download holds only the model in its rest pose.</p>}
            {m.src === "gobkit" && <p>This model was made by Gobkit and given to everyone under CC0. {from.story}</p>}
            {m.src === "flag" && <p>The cloth hangs on ten bones, so it waves in every program that plays GLB animations. {from.story}</p>}
            {topics.length > 0 && <p>It is also part of {topics.slice(0, 4).map((t, n) => <span key={t.slug}>{n ? " and " : ""}<Link href={`/${t.slug}/`} prefetch={false}>{t.short}</Link></span>)}.</p>}
          </div>
          <div>
            <h2>Open it in your program</h2>
            <dl>
              <div><dt>Blender</dt><dd>File, Import, glTF 2.0.{real(m) ? " It arrives in real size, in metres." : m.still ? "" : " The clips appear in the Action Editor."}</dd></div>
              <div><dt>Unity</dt><dd>Add the glTFast package, then drag the GLB into Assets.</dd></div>
              <div><dt>Godot</dt><dd>Drag the GLB into the project.{m.still ? "" : " It brings an AnimationPlayer."}</dd></div>
              <div><dt>PowerPoint</dt><dd>Insert, 3D Models, This Device.</dd></div>
              <div><dt>three.js</dt><dd>Load <code>{m.id}.glb</code> with GLTFLoader. No extra decoder is needed.</dd></div>
            </dl>
          </div>
        </section>
        <section className="section" id="code">
          <Head title="For developers" text={m.still ? "Load the GLB in your app or game." : `Clip names: ${m.actions.map((a) => a.key).slice(0, 12).join(", ")}${m.actions.length > 12 ? "…" : ""}`}><Link className="more" href="/for-developers/" prefetch={false}>Developer guide</Link></Head>
          <CodeBox label="Tool" list={snippets(`/${m.id}.glb`, m.name, m.still ? null : m.actions[0].key)} />
        </section>
        {!!m.like?.length && <section className="section"><Head title="The same design in other colours" /><ul className="sets">{m.like.map((id) => models.find((x) => x.id === id)!).map((x) => <li key={x.id}><Link href={`/model/${x.id}/`} prefetch={false}>{x.name}</Link></li>)}</ul></section>}
        <section className="section"><Head title="More like this"><Link className="more" href={`/category/${m.group}/`} prefetch={false}>All {m.kind.toLowerCase()}</Link></Head><Grid list={related(m).map(toCard)} /></section>
      </div>
    </>
  );
}
