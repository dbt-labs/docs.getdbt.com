// Local stand-in for Vercel functions, for testing the preview review layer.
//
//   REVIEW_LAYER_LOCAL=1 node scripts/review-layer-local-api.js
//
// Serves /api/review/* on port 3999 (REVIEW_LAYER_API_PORT to change). The
// Docusaurus dev server proxies /api/review to it when REVIEW_LAYER_LOCAL=1.
// Pass a folder as the first argument to also serve a built site from it.
const http = require("http");
const fs = require("fs");
const path = require("path");
const handler = require("../api/review/[action].js");

const port = Number(process.env.REVIEW_LAYER_API_PORT) || 3999;
const staticDir = process.argv[2] ? path.resolve(process.argv[2]) : null;
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png" };

function serveStatic(req, res) {
  const pathname = decodeURIComponent(req.url.split("?")[0]);
  const base = path.join(staticDir, pathname);
  if (!base.startsWith(staticDir)) return false;
  for (const candidate of [base, `${base}.html`, path.join(base, "index.html")]) {
    if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
      res.setHeader("Content-Type", TYPES[path.extname(candidate)] || "application/octet-stream");
      fs.createReadStream(candidate).pipe(res);
      return true;
    }
  }
  return false;
}

http
  .createServer((req, res) => {
    if (req.url.startsWith("/api/review/")) return handler(req, res);
    if (staticDir && serveStatic(req, res)) return undefined;
    res.statusCode = 404;
    return res.end("Not found");
  })
  .listen(port, () => console.log(`[review-layer] local API on http://localhost:${port}`));
