/** Name and address of the site: the only place to change them. */
export const NAME = "3D Designs";
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://3ddesigns.codelove.in").replace(/\/+$/, "");
/** "" on a domain of its own, "/<repo>" on <user>.github.io/<repo>. */
export const BASE = process.env.NEXT_PUBLIC_BASE_PATH || "";
export const HOME_TITLE = "3D Designs: free 3D models with animations (GLB)";
export const HOME_TEXT = "Free animated 3D models: animals, characters, vehicles, buildings and more. Turn them in your browser, play their actions and download them as GLB.";

/** Address of a file in public/ for a plain <img> or <a>: Next adds the base path only to its own links. */
export const file = (path: string) => `${BASE}/${path}`;
export const thumb = (id: string) => file(`thumbs/${id}.webp`);

export const size = (n: number) => (n >= 1e6 ? `${(n / 1e6).toFixed(1)} MB` : `${Math.round(n / 1e3)} KB`);
