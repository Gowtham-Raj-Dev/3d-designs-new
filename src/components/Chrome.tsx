import Link from "next/link";
import { kinds } from "@/lib/catalog";
import { NETWORK_GROUPS } from "@/lib/network";
import { AUTHOR, BRAND, DOMAIN, LIBRARY } from "@/lib/site";
import { TOPICS } from "@/lib/topics";
import { Logo } from "./ui";

export function Header() {
  return (
    <header className="top">
      <div className="wrap">
        <Link href="/" aria-label="3D Designs, home"><Logo /></Link>
        <nav aria-label="Main">
          <Link href="/models/" prefetch={false}>Models</Link>
          <Link href="/#categories" prefetch={false}>Categories</Link>
          <Link href="/#topics" prefetch={false}>Topics</Link>
          <Link href="/category/party/" prefetch={false}>New Year</Link>
          <Link href="/compare/" prefetch={false}>3D Designs or 3D Models?</Link>
        </nav>
        <Link className="btn small" href="/models/" prefetch={false}>Browse models</Link>
      </div>
    </header>
  );
}

export function Footer() {
  const col = (title: string, links: [string, string][]) => (
    <nav aria-label={title}>
      <h2>{title}</h2>
      <ul>{links.map(([href, name]) => <li key={href}><Link href={href} prefetch={false}>{name}</Link></li>)}</ul>
    </nav>
  );
  return (
    <footer className="foot">
      <div className="wrap">
        <div className="foot-cols">
          <div className="foot-brand">
            <Logo />
            <p>Free 3D models that move. Play them in your browser and download them as GLB for games, videos and lessons.</p>
            <p>Need more than {LIBRARY.count} models, moving or not? See <a href={LIBRARY.url}>{LIBRARY.host}</a>.</p>
          </div>
          {col("Categories", kinds.map((k) => [`/category/${k.id}/`, k.name]))}
          {col("Topics", TOPICS.map((t) => [`/${t.slug}/`, t.short]))}
          {col("Site", [["/models/", "All models"], ["/compare/", "3D Designs or 3D Models?"], ["/about/", "About"], ["/contact/", "Contact"], ["/license/", "Licence"], ["/privacy/", "Privacy policy"], ["/terms/", "Terms of use"]])}
        </div>
        {/* The CodeLove sites: admin.codelove.in (t.js) hides the ones that are switched off there. */}
        <nav aria-label="CodeLove network" data-cl-network-footer className="net">
          <h2>CodeLove network</h2>
          <div>
            {NETWORK_GROUPS.map((g) => (
              <div key={g.title}>
                <h3>{g.title}</h3>
                <ul>{g.sites.map((s) => <li key={s.host}><a href={`https://${s.host}`} title={s.desc} {...(s.host === DOMAIN ? { "aria-current": "page" as const } : {})}>{s.name}</a></li>)}</ul>
              </div>
            ))}
          </div>
        </nav>
        <p className="made">Made by <a href={AUTHOR.url}>{AUTHOR.name}</a> at <a href={BRAND.url} data-cl-keep>{BRAND.name}</a>. Many characters by <a href="https://gobkit.com" rel="noopener">Gobkit</a> (CC0). Stone, wood and sky photos by <a href="https://polyhaven.com" rel="noopener">Poly Haven</a> (CC0).</p>
      </div>
    </footer>
  );
}
