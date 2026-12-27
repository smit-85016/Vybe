// Read-only local preview for an extracted release. No installed packages required.
import { createServer } from "node:http";
import { readFile, readdir } from "node:fs/promises";
import { extname, join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
const root = fileURLToPath(new URL("../docs/", import.meta.url));
const port = Number(process.env.PORT || 4173);
const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css",
  ".js": "text/javascript",
  ".svg": "image/svg+xml",
  ".woff": "font/woff",
  ".webp": "image/webp",
  ".mp4": "video/mp4",
  ".vtt": "text/vtt",
  ".txt": "text/plain",
};
const files = new Map();
async function inventory(dir) {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const file = join(dir, e.name);
    if (e.isDirectory()) await inventory(file);
    if (e.isFile() && types[extname(file)])
      files.set("/" + relative(root, file).split(sep).join("/"), file);
  }
}
await inventory(root);
createServer(async (req, res) => {
  try {
    const url = new URL(req.url, "http://localhost");
    const key = url.pathname.replace(/^\/vybe\//, "/");
    const file = files.get(key === "/" ? "/index.html" : key);
    if (!file || !["GET", "HEAD"].includes(req.method)) {
      res.writeHead(404).end("Not found");
      return;
    }
    let data = await readFile(file);
    const headers = {
      "Content-Type": types[extname(file)],
      "Accept-Ranges": "bytes",
      "Cache-Control": "no-store",
    };
    const range = req.headers.range?.match(/^bytes=(\d+)-(\d*)$/);
    if (range) {
      const start = Number(range[1]),
        end = Math.min(Number(range[2] || data.length - 1), data.length - 1);
      if (start > end) {
        res.writeHead(416, { "Content-Range": "bytes */" + data.length }).end();
        return;
      }
      headers["Content-Range"] =
        "bytes " + start + "-" + end + "/" + data.length;
      data = data.subarray(start, end + 1);
    }
    res.writeHead(range ? 206 : 200, {
      ...headers,
      "Content-Length": data.length,
    });
    res.end(req.method === "HEAD" ? undefined : data);
  } catch {
    res.writeHead(400).end("Bad request");
  }
}).listen(port, "127.0.0.1", () =>
  console.log("Open http://127.0.0.1:" + port + "/vybe/"),
);
