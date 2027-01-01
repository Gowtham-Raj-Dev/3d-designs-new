import Text from "@/components/Text";
import { pageMeta } from "@/lib/seo";
import { file } from "@/lib/site";

export const metadata = pageMeta({ title: "Licence: Free for Personal and Commercial Use | 3D Designs", description: "How you may use the models from 3D Designs: free in games, videos, apps and lessons, for personal and commercial projects. Only the furniture from Amazon needs a credit line.", path: "/license/" });

export default function License() {
  return (
    <Text title="Licence" path="/license/">
      <p>You may use, change and share the models and pictures from this site for free, in personal and commercial projects. You don&apos;t need to ask. Only the furniture from Amazon Berkeley Objects needs a credit, see below. For all other models credit is welcome, for example &quot;3D model by CodeLove, 3ddesigns.codelove.in&quot;.</p>
      <h2>What that includes</h2>
      <p>Games, videos, apps, websites, school and college work, presentations, prints and client work.</p>
      <h2 id="furniture">Furniture: CC BY 4.0</h2>
      <p>The sofas, chairs, tables, beds, cabinets, lamps, rugs and home decor marked &quot;Source: Amazon Berkeley Objects&quot; are by Amazon.com, under <a href="https://creativecommons.org/licenses/by/4.0/" rel="license noopener">Creative Commons Attribution 4.0</a>. The collection was built by Matthieu Guillaumin, Thomas Dideriksen, Kenan Deng, Himanshu Arora (Amazon.com), Jasmine Collins and Jitendra Malik (UC Berkeley), and is found at <a href="https://amazon-berkeley-objects.s3.amazonaws.com/index.html" rel="noopener">its own page</a>. We reduced the triangles and pictures, set the models on the ground and renamed them.</p>
      <p>You may use them in paid work and change them. Name the source where people can find it: in the credits, the description or a text file. The line to copy is on every model page. This site is not connected with Amazon.</p>
      <h2 id="icons">3D icons and flags: MIT</h2>
      <p>The 3D icons are our own solid versions of the flat drawings in <a href="https://github.com/microsoft/fluentui-emoji" rel="noopener">Fluent Emoji</a>, copyright Microsoft Corporation. The pictures on the country flags are from <a href="https://github.com/lipis/flag-icons" rel="noopener">flag-icons</a>, copyright Panayiotis Lipiridis; the pole, the cloth and the movement are ours. Both sets are under the MIT licence, which allows commercial use. Its text is in the <a href={file("MIT-LICENSES.txt")}>licence file</a>; keep that file if you pass on the GLB files as a collection. This site is not connected with Microsoft.</p>
      <h2 id="props">Tools, food, plants and props: CC0</h2>
      <p>The realistic models marked &quot;Poly Haven&quot; were given to everyone by their makers under <a href="https://creativecommons.org/publicdomain/zero/1.0/" rel="noopener">CC0 1.0</a>. Each page names the artist. We made the files smaller.</p>
      <h2>Characters based on memes</h2>
      <p>Some characters are our own versions of popular internet memes. They are not official, and we have no link to the people behind the originals. If you use one to sell a product, check first that its name and look are free for that use.</p>
      <h2>Material from others</h2>
      <p>The cartoon animals, birds, fish, insects, dinosaurs, people, fighters, monsters and robots marked &quot;Made by Gobkit&quot; are from <a href="https://gobkit.com" rel="noopener">Gobkit</a>, under <a href="https://creativecommons.org/publicdomain/zero/1.0/" rel="noopener">CC0 1.0</a>: no rights reserved.</p>
      <p>The stone, wood and sky photos are from Poly Haven, under CC0. The full list is in the <a href={file("assets/credits.json")}>credits file</a>. The 3D view uses three.js, under the <a href={file("THREE-LICENSE.txt")}>MIT licence</a>.</p>
      <h2>No guarantee</h2>
      <p>The files come as they are. We test each one, but we can&apos;t promise that it suits every program or purpose.</p>
    </Text>
  );
}
