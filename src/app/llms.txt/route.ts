import { pages, summary, text } from "@/lib/ai";

export const dynamic = "force-static";

/** Overview for AI assistants (https://llmstxt.org). */
export const GET = () => text([...summary(), ...pages()]);
