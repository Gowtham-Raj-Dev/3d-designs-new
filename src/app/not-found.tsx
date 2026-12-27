import type { Metadata } from "next";
import Link from "next/link";
import { thumb } from "@/lib/site";

export const metadata: Metadata = { title: "Page not found", robots: { index: false } };

export default function NotFound() {
  return (
    <div className="wrap lost">
      <img src={thumb("penguin")} alt="" width={640} height={640} />
      <h1>This page walked away</h1>
      <p>There is nothing at this address.</p>
      <Link className="btn" href="/models/">See all models</Link>
    </div>
  );
}
