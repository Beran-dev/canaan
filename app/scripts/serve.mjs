import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root = fs.realpathSync(fileURLToPath(new URL("..", import.meta.url)));
const port = Number(process.env.PORT ?? 5173);
const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".ttf": "font/ttf",
  ".wav": "audio/wav",
  ".ogg": "audio/ogg",
};
const server = http.createServer((req, res) => {
  if (!["GET", "HEAD"].includes(req.method)) {
    res.writeHead(405);
    res.end();
    return;
  }
  let name;
  try {
    name = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
  } catch {
    res.writeHead(400);
    res.end();
    return;
  }
  const file = path.resolve(root, "." + (name === "/" ? "/index.html" : name));
  if (
    !file.startsWith(root + path.sep) ||
    name.split("/").some((p) => p.startsWith("."))
  ) {
    res.writeHead(403);
    res.end();
    return;
  }
  fs.realpath(file, (err, real) => {
    if (err || !real.startsWith(root + path.sep)) {
      res.writeHead(404);
      res.end();
      return;
    }
    fs.stat(real, (err, stat) => {
      if (err || !stat.isFile()) {
        res.writeHead(404);
        res.end();
        return;
      }
      res.writeHead(200, {
        "Content-Type": types[path.extname(real)] ?? "application/octet-stream",
        "Content-Length": stat.size,
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
      });
      if (req.method === "HEAD") res.end();
      else fs.createReadStream(real).pipe(res);
    });
  });
});
server.on("error", (err) => {
  console.error("Impossible de démarrer Canaan : " + err.message);
  process.exitCode = 1;
});
server.listen(port, "127.0.0.1", () =>
  console.log("Canaan — http://localhost:" + port + "/ (Ctrl+C pour arrêter)"),
);
