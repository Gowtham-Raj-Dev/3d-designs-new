// A tiny file server for looking at the built site (out/) on this PC: node serve.mjs [port]
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), "out");
/** The furniture GLBs: a folder (and a GitHub Pages site) of their own, see README.md. */
export const FILES = process.env.FILES_DIR ?? path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "three-d-designs-files");
const TYPE = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json", ".svg": "image/svg+xml", ".webp": "image/webp", ".png": "image/png", ".glb": "model/gltf-binary", ".hdr": "application/octet-stream", ".txt": "text/plain; charset=utf-8", ".xml": "application/xml", ".ico": "image/x-icon", ".md": "text/plain; charset=utf-8" };

/** save(path, bytes) and another root: only tools/build.mjs passes them. */
export function serve(port, save = null, ROOT = OUT, also = { "/files/": FILES }) {
  const s = http.createServer((req, res) => {
    const url = decodeURIComponent(req.url.split("?")[0]);
    const side = Object.keys(also).find((p) => url.startsWith(p)), base = side ? also[side] : ROOT, rest = side ? url.slice(side.length - 1) : url;
    const file = path.join(base, rest.endsWith("/") ? `${rest}index.html` : rest);
    if (!file.startsWith(base + path.sep) || url.includes("/.")) return res.writeHead(403).end();
    if (req.method === "POST" && save) {
      const parts = [];
      req.on("data", (b) => parts.push(b)).on("end", () => { save(url.slice(1), Buffer.concat(parts)); res.end("ok"); });
      return;
    }
    fs.stat(file, (e, st) => {
      if (!e && st.isDirectory()) return res.writeHead(301, { location: `${url}/` }).end();
      if (e) return fs.readFile(path.join(ROOT, "404.html"), (x, page) => res.writeHead(404, { "content-type": TYPE[".html"] }).end(x ? "not found" : page));
      res.writeHead(200, { "content-type": TYPE[path.extname(file).toLowerCase()] ?? "application/octet-stream", "content-length": st.size, "cache-control": "no-cache" });
      fs.createReadStream(file).pipe(res);
    });
  });
  return new Promise((ok, no) => s.once("error", no).listen(port, "127.0.0.1", () => ok(s)));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = Number(process.argv[2] ?? 5191);
  if (!fs.existsSync(OUT)) throw new Error("No out/ folder yet: run pnpm build first.");
  await serve(port);
  console.log(`http://localhost:${port}/   (Ctrl+C to stop)`);
}