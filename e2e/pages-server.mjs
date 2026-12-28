// Serves the build of the demo like GitHub Pages: in its folder, /espacios from espacios.html,
// and 404.html, with status 404, for what does not exist. Use: node pages-server.mjs [port]
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const BASE = process.env.DEMO_BASE ?? "/demo/"; // The one of the build
const PORT = Number(process.argv[2] ?? 4174);
const SITE = fileURLToPath(new URL("../frontend/dist-demo/", import.meta.url));
const TYPES = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".woff2": "font/woff2",
};

const read = (file) => readFile(join(SITE, file)).catch(() => null);

createServer(async (request, response) => {
  const { pathname } = new URL(request.url, "http://localhost");
  const file = pathname.startsWith(BASE) ? normalize(decodeURIComponent(pathname.slice(BASE.length)) || "index.html") : "404.html";
  const send = (status, name, content) => {
    response.writeHead(status, { "Content-Type": TYPES[extname(name)] ?? "application/octet-stream" });
    response.end(content);
  };
  for (const name of file.startsWith("..") ? [] : [file, `${file}.html`]) {
    const content = await read(name);
    if (content) return send(200, name, content);
  }
  send(404, "404.html", (await read("404.html")) ?? "Missing build: npm run build:demo");
}).listen(PORT, () => console.log(`http://localhost:${PORT}${BASE}`));
