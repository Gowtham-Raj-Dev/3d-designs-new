import type { Metadata } from "next";
import Link from "next/link";
import { thumb } from "@/lib/site";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main className="wrap lost">
      <img src={thumb("penguin")} alt="" width={640} height={640} />
      <h1>This page walked away</h1>
      <p>There is no model at this address.</p>
      <Link className="big" href="/">See all models</Link>
    </main>
  );
}
