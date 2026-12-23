// Build-time entry point for the preview review layer.
//
// The layer is on for Vercel preview builds, or locally with
// REVIEW_LAYER_LOCAL=1. On every other build this returns { enabled: false }
// and docusaurus.config.js registers none of the layer.
const { spawnSync } = require("child_process");
const fs = require("fs");
const path = require("path");

function reviewLayerEnabled(env = process.env) {
  return env.VERCEL_ENV === "preview" || (env.REVIEW_LAYER_LOCAL === "1" && !env.VERCEL);
}

function loadReviewLayer(siteDir) {
  if (!reviewLayerEnabled()) return { enabled: false };

  const outDir = path.join(siteDir, ".review-layer");
  fs.mkdirSync(outDir, { recursive: true });

  let changes = { source: "none", reason: "change detection did not run", files: {} };
  const child = spawnSync(process.execPath, [path.join(__dirname, "computeChanges.js")], {
    encoding: "utf8",
    maxBuffer: 256 * 1024 * 1024,
    timeout: 300000,
  });
  try {
    changes = JSON.parse(child.stdout);
  } catch {
    changes.reason = `change detection failed: ${(child.stderr || String(child.error || "")).slice(0, 300)}`;
  }
  fs.writeFileSync(path.join(outDir, "changes.json"), JSON.stringify(changes));
  console.log(
    `[review-layer] on. Changes from: ${changes.source}` +
      (changes.source === "none" ? ` (${changes.reason})` : `, ${Object.keys(changes.files).length} markdown files changed`)
  );

  // scripts/inject-last-updated.js rewrites front matter before the build on
  // Vercel, which can shift every line below it. It records by how much.
  let lineOffsets = {};
  try {
    lineOffsets = JSON.parse(fs.readFileSync(path.join(outDir, "line-offsets.json"), "utf8"));
  } catch {
    // No offsets recorded: files on disk match the repo.
  }

  return { enabled: true, changes, lineOffsets, repoRoot: path.resolve(siteDir, "..") };
}

module.exports = { loadReviewLayer, reviewLayerEnabled };
