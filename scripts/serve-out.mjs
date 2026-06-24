// Minimal static file server for the exported ./out directory — serves the
// exact artifact that ships to GitHub Pages / Tauri. Honors trailingSlash
// routes (e.g. /tools/base64/ -> out/tools/base64/index.html).
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { join, extname } from "node:path";

const root = join(process.cwd(), "out");
const port = Number(process.env.PORT) || 4317;

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".css": "text/css",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
  ".json": "application/json",
  ".txt": "text/plain",
  ".png": "image/png",
  ".ico": "image/x-icon",
};

async function resolve(urlPath) {
  let fp = join(root, decodeURIComponent(urlPath.split("?")[0]));
  try {
    if ((await stat(fp)).isDirectory()) return join(fp, "index.html");
    return fp;
  } catch {
    try {
      await stat(`${fp}.html`);
      return `${fp}.html`;
    } catch {
      return join(fp, "index.html");
    }
  }
}

createServer(async (req, res) => {
  try {
    const fp = await resolve(req.url ?? "/");
    const data = await readFile(fp);
    res.writeHead(200, { "content-type": TYPES[extname(fp)] ?? "application/octet-stream" });
    res.end(data);
  } catch {
    res.writeHead(404, { "content-type": "text/html" });
    res.end("404 Not Found");
  }
}).listen(port, () => console.log(`Serving ./out on http://localhost:${port}`));
