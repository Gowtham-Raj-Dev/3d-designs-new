import Link from "next/link";
import { kinds, models } from "@/lib/catalog";
import { NETWORK_GROUPS } from "@/lib/network";
import { AUTHOR, BRAND, DOMAIN, LIBRARY } from "@/lib/site";
import { TOPICS } from "@/lib/topics";
import Fold from "./Fold";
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

/** "Train 3D models" is "Train" in a list that already says 3D models. */
const plain = (short: string) => short.replace(/ 3D (models|characters)/, "");
const SITE: [string, string][] = [["/about/", "About"], ["/compare/", "3D Designs or 3D Models?"], ["/license/", "Licence"], ["/contact/", "Contact"], ["/privacy/", "Privacy policy"], ["/terms/", "Terms of use"]];

export function Footer() {
  const links = (list: [string, string][]) => <ul>{list.map(([href, name]) => <li key={href}><Link href={href} prefetch={false}>{name}</Link></li>)}</ul>;
  return (
    <footer className="foot">
      <div className="wrap">
        <div className="foot-main">
          <div className="foot-brand">
            <Logo />
            <p>Free 3D models and designs that move, for games, videos and lessons.</p>
            <Link className="btn small" href="/models/" prefetch={false}>Browse {models.length} models</Link>
            <p>Our bigger library, with more than {LIBRARY.count} mostly still models: <a href={LIBRARY.url}>{LIBRARY.host}</a></p>
          </div>
          <Fold title="Categories" className="two">{links(kinds.map((k) => [`/category/${k.id}/`, k.name]))}</Fold>
          <Fold title="3D models by topic" className="two">{links(TOPICS.map((t) => [`/${t.slug}/`, plain(t.short)]))}</Fold>
        </div>
        {/* The CodeLove sites: admin.codelove.in (t.js) hides the ones that are switched off there. */}
        <div className="net">
          <nav aria-label="CodeLove network" data-cl-network-footer>
            <h2>CodeLove network</h2>
            <ul>{NETWORK_GROUPS.flatMap((g) => g.sites).map((s) => <li key={s.host}><a href={`https://${s.host}`} title={s.desc} {...(s.host === DOMAIN ? { "aria-current": "page" as const } : {})}>{s.name}</a></li>)}</ul>
          </nav>
          <div className="net-logo">
            <a href={BRAND.url} aria-label="CodeLove — codelove.in">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/codelove/codelove-footer-on-dark.png" alt="CodeLove" width={704} height={144} loading="lazy" />
            </a>
            {/* What CodeLove is, in one line — same text on every CodeLove site. */}
            <p>CodeLove makes free web tools, apps and games for creators, students and developers — simple to use, no hidden fees.</p>
          </div>
        </div>
        <div className="foot-end">
          <nav aria-label="About this site">{links(SITE)}</nav>
          <p>Made by <a href={AUTHOR.url}>{AUTHOR.name}</a> at <a href={BRAND.url} data-cl-keep>{BRAND.name}</a>. Many characters by <a href="https://gobkit.com" rel="noopener">Gobkit</a>, photos by <a href="https://polyhaven.com" rel="noopener">Poly Haven</a> (both CC0).</p>
        </div>
      </div>
    </footer>
  );
}
