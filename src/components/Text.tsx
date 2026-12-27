import JsonLd from "./JsonLd";
import { Crumbs } from "./ui";
import { crumbs } from "@/lib/seo";

/** A plain text page: about, licence, privacy… */
export default function Text({ title, path, children }: { title: string; path: string; children: React.ReactNode }) {
  return (
    <>
      <JsonLd data={crumbs(["Home", "/"], [title, path])} />
      <article className="wrap intro prose"><Crumbs list={[["Home", "/"], [title, null]]} /><h1>{title}</h1>{children}</article>
    </>
  );
}
