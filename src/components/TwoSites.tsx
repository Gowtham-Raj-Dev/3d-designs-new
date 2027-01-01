/** 3D Designs and its big sister models.codelove.in: which one to use for what. Shown on the front page and on /compare/. */
import { builtCount, iconCount, kinds, models, movingCount, stillCount } from "@/lib/catalog";
import { LIBRARY } from "@/lib/site";
import { Arrow } from "./ui";

export const ROWS: [what: string, here: string, there: string][] = [
  ["Best for", "Things that move, 3D icons, flags and real-size props", "Filling a whole scene or game level"],
  ["Number of models", `${models.length.toLocaleString("en-US")}`, `More than ${LIBRARY.count}`],
  ["Animation", `In ${movingCount.toLocaleString("en-US")} of them; icons, props and furniture stand still`, "Rigged people with a shared set of clips; most objects stand still"],
  ["What you find", `${kinds.length} categories, with Indian temples, train parts and crackers we built ourselves, ${iconCount.toLocaleString("en-US")} 3D icons, and props and furniture with their measures`, "Characters, vehicles, furniture, buildings, food, plants and space, from many makers"],
  ["The file", "Plain GLB that needs no extra decoder", "Compressed GLB (meshopt), small and fast for websites"],
  ["Licence", `Free, no credit needed for ${(models.length - stillCount).toLocaleString("en-US")} of them; the furniture from Amazon (CC BY 4.0) needs one`, "Free; the licence is named on each model page, and some models need a credit"],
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
