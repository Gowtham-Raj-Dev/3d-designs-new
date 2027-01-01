/** Name, address and the words used everywhere: the only place to change them. */
export const NAME = "3D Designs";
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://3ddesigns.codelove.in").replace(/\/+$/, "");
export const DOMAIN = "3ddesigns.codelove.in";
/** "" on a domain of its own, "/<repo>" on <user>.github.io/<repo>. */
export const BASE = process.env.NEXT_PUBLIC_BASE_PATH || "";
export const EMAIL = "support@codelove.in";
export const BRAND = { name: "CodeLove", url: "https://codelove.in", id: "https://codelove.in/#organization" };
/** The sister site with the big library. */
export const LIBRARY = { url: "https://models.codelove.in", host: "models.codelove.in", count: "8,500" };
export const AUTHOR = { name: "Gowtham", url: "https://gowtham.codelove.in", id: "https://gowtham.codelove.in/#person" };
/** Google Analytics 4 measurement ID (G-…). Empty = no Google Analytics on the page. */
export const GA_ID = process.env.NEXT_PUBLIC_GA_ID || "";
/** The code from Search Console's "HTML tag" check. Empty = no tag. */
export const GOOGLE_VERIFICATION = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || "";

export const HOME_TITLE = "Free 3D Models and Designs to Download (GLB) | CodeLove";
export const HOME_TEXT = "Free 3D models and designs to preview in your browser and download as GLB: animated animals and people, 3D icons, country flags, tools, food and furniture. No login.";

/** Address of a file in public/ for a plain <img> or <a>: Next adds the base path only to its own links. */
export const file = (path: string) => `${BASE}/${path}`;
/** Where the GLBs of the furniture, the props, the icons and the flags are: a second GitHub Pages site, because one may hold 1 GB. In dev and preview the folder beside this project (serve.mjs). */
export const FILES_URL = (process.env.NEXT_PUBLIC_FILES_URL || "/files").replace(/\/+$/, "");
export const thumb = (id: string) => file(`thumbs/${id}.webp`);
export const abs = (path = "/") => `${SITE_URL}${path}`;

export const size = (n: number) => (n >= 1e6 ? `${(n / 1e6).toFixed(1)} MB` : `${Math.round(n / 1e3)} KB`);
export const count = (n: number, one: string, many = `${one}s`) => `${n.toLocaleString("en-IN")} ${n === 1 ? one : many}`;
