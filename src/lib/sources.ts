/** Where the models come from, and what each source asks for. Used by the model pages, the lists for AI assistants and the licence page. No three.js here. */
export type Src = "own" | "gobkit" | "amazon" | "haven" | "flag" | "icon";
export interface Source { /** On the tag of the model page. */ tag: string; /** In the facts. */ licence: string; /** null: our own licence page. */ url: string | null; maker: { name: string; url: string } | null; /** What to write next to the work, when the licence asks for it. */ credit: ((name: string) => string) | null; /** One paragraph under "What is in the file". */ story: string }
const CC0 = "https://creativecommons.org/publicdomain/zero/1.0/", MIT = "https://opensource.org/license/mit";
export const SOURCES: Record<Src, Source> = {
  own: { tag: "Free licence", licence: "Free for personal and commercial use", url: null, maker: null, credit: null, story: "" },
  gobkit: { tag: "CC0", licence: "CC0: free for personal and commercial use", url: CC0, maker: { name: "Gobkit", url: "https://gobkit.com" }, credit: null, story: "We set its size, put its feet on the ground and tested every clip." },
  amazon: { tag: "CC BY 4.0", licence: "CC BY 4.0: free, also for commercial use, with credit", url: "https://creativecommons.org/licenses/by/4.0/", maker: { name: "Amazon.com", url: "https://amazon-berkeley-objects.s3.amazonaws.com/index.html" }, credit: (n) => `${n} by Amazon.com, from Amazon Berkeley Objects, CC BY 4.0, changed by CodeLove (3ddesigns.codelove.in)`, story: "We reduced the triangles and pictures for the web, set it on the ground and gave it a plain name." },
  haven: { tag: "CC0", licence: "CC0: free for personal and commercial use", url: CC0, maker: { name: "Poly Haven", url: "https://polyhaven.com" }, credit: null, story: "We made the file small enough for a phone, set it on the ground and gave it a plain name." },
  flag: { tag: "Free licence", licence: "Free for personal and commercial use (flag picture: MIT)", url: MIT, maker: null, credit: null, story: "The pole, the cloth and the movement are our own work. The flag picture comes from the open flag-icons set by Panayiotis Lipiridis, under the MIT licence." },
  icon: { tag: "MIT licence", licence: "MIT: free for personal and commercial use", url: MIT, maker: null, credit: null, story: "We turned it into a solid 3D shape, layer by layer. The flat drawing behind it is from Fluent Emoji by Microsoft, under the MIT licence." },
};
/** Sources whose models have a real size, in centimetres. */
export const REAL_SIZE: Src[] = ["amazon", "haven"];
