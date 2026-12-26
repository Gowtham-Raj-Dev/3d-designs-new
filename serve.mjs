// A tiny file server for looking at the site on this PC: node serve.mjs [port]
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const TYPE = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json", ".svg": "image/svg+xml", ".webp": "image/webp", ".png": "image/png", ".glb": "model/gltf-binary", ".hdr": "application/octet-stream", ".txt": "text/plain; charset=utf-8", ".md": "text/plain; charset=utf-8" };

/** save(path, bytes): only tools/build.mjs passes it. */
export function serve(port, save = null) {
  const s = http.createServer((req, res) => {
    const url = decodeURIComponent(req.url.split("?")[0]);
    const file = path.join(ROOT, url.endsWith("/") ? `${url}index.html` : url);
    if (!file.startsWith(ROOT + path.sep) || url.includes("/.")) return res.writeHead(403).end();
    if (req.method === "POST" && save) {
      const parts = [];
      req.on("data", (b) => parts.push(b)).on("end", () => { save(url.slice(1), Buffer.concat(parts)); res.end("ok"); });
      return;
    }
    fs.stat(file, (e, st) => {
      if (e || !st.isFile()) return res.writeHead(404).end("not found");
      res.writeHead(200, { "content-type": TYPE[path.extname(file).toLowerCase()] ?? "application/octet-stream", "content-length": st.size, "cache-control": "no-cache" });
      fs.createReadStream(file).pipe(res);
    });
  });
  return new Promise((ok, no) => s.once("error", no).listen(port, "127.0.0.1", () => ok(s)));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = Number(process.argv[2] ?? 5190);
  await serve(port);
  console.log(`http://localhost:${port}/   (Ctrl+C to stop)`);
}