import type { MetadataRoute } from "next";
import { file, HOME_TEXT, NAME } from "@/lib/site";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${NAME} by CodeLove`, short_name: NAME, description: HOME_TEXT, start_url: file(""), display: "standalone", background_color: "#0b0c10", theme_color: "#0b0c10",
    icons: [192, 512].map((n) => ({ src: file(`icons/icon-${n}.png`), sizes: `${n}x${n}`, type: "image/png" })),
  };
}
