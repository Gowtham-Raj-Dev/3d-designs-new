import { builtCount, kinds, models, readyCount } from "@/lib/catalog";
import { abs, HOME_TEXT, NAME, size } from "@/lib/site";
import { TOPICS } from "@/lib/topics";

export const dynamic = "force-static";

/** Overview for AI assistants (https://llmstxt.org). */
export function GET() {
  const lines = [
    `# ${NAME} by CodeLove`, "", `> ${HOME_TEXT}`, "",
    `${models.length} models: ${builtCount} built in code by CodeLove and ${readyCount} made by Gobkit (CC0 1.0). Each GLB (glTF 2.0 binary) holds the mesh, the materials and named animation clips, with no extra decoder needed. Free for personal and commercial use, credit optional.`,
    `Direct download: ${abs("/models/")}<id>.glb`, "",
    "## Pages", `- [All models](${abs("/models/")}): search with ?q=word`, `- [Licence](${abs("/license/")})`, "",
    "## Topics", ...TOPICS.map((t) => `- [${t.title}](${abs(`/${t.slug}/`)}): ${t.meta}`), "",
    ...kinds.flatMap((k) => [`## ${k.name}`, ...models.filter((m) => m.group === k.id).map((m) => `- [${m.name}](${abs(`/model/${m.id}/`)}): ${m.about} Animations: ${m.actions.map((a) => a.name).join(", ")}. ${size(m.bytes)}.`), ""]),
  ];
  return new Response(lines.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
