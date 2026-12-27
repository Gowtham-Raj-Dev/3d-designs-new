import Text from "@/components/Text";
import { pageMeta } from "@/lib/seo";
import { file } from "@/lib/site";

export const metadata = pageMeta({ title: "Licence: Free for Personal and Commercial Use | 3D Designs", description: "How you may use the models from 3D Designs: free in games, videos, apps and lessons, for personal and commercial projects, with no credit required.", path: "/license/" });

export default function License() {
  return (
    <Text title="Licence" path="/license/">
      <p>You may use, change and share the models and pictures from this site for free, in personal and commercial projects. You don&apos;t need to ask, and you don&apos;t need to give credit. If you would like to, write &quot;3D model by CodeLove, 3ddesigns.codelove.in&quot;.</p>
      <h2>What that includes</h2>
      <p>Games, videos, apps, websites, school and college work, presentations, prints and client work.</p>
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
