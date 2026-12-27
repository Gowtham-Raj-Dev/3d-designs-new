/** 3D Designs and its big sister models.codelove.in: which one to use for what. Shown on the front page and on /compare/. */
import { builtCount, kinds, models, readyCount } from "@/lib/catalog";
import { LIBRARY } from "@/lib/site";
import { Arrow } from "./ui";

export const ROWS: [what: string, here: string, there: string][] = [
  ["Best for", "Things that must move: videos, lessons, small games", "Filling a whole scene, level or room"],
  ["Number of models", `${models.length}, picked by hand`, `More than ${LIBRARY.count}`],
  ["Animation", "Inside every single file", "Rigged people with a shared set of clips; most objects stand still"],
  ["What you find", `${kinds.length} categories, with things we built ourselves such as Indian temples, train parts, crackers and 2027 balloons`, "Characters, vehicles, furniture, buildings, food, plants and space, from many makers"],
  ["The file", "Plain GLB that needs no extra decoder", "Compressed GLB (meshopt), small and fast for websites"],
  ["Licence", `Free, credit optional (${builtCount} our own, ${readyCount} CC0)`, "Free; the licence is named on each model page, and some models need a credit"],
  ["Login", "None", "None"],
];

export function TwoTable() {
  return (
    <div className="versus">
      <table>
        <thead><tr><td /><th scope="col">3D Designs <small>this site</small></th><th scope="col">3D Models <small>{LIBRARY.host}</small></th></tr></thead>
        <tbody>{ROWS.map(([what, here, there]) => <tr key={what}><th scope="row">{what}</th><td data-site="3D Designs">{here}</td><td data-site="3D Models">{there}</td></tr>)}</tbody>
      </table>
    </div>
  );
}
export const LibraryLink = () => <a className="btn line" href={LIBRARY.url}>Open {LIBRARY.host} <Arrow /></a>;
