// Works out what the pull request changed, for the preview review layer.
// Run as a child process by setup.js; prints a JSON manifest to stdout.
//
// Vercel builds from a shallow clone, so a plain `git diff` against the base
// branch usually can't find a merge base there. Order of attempts:
//   1. GitHub's pull request files API (the same diff GitHub checks review
//      comments against). Needs the pull request number from Vercel, or
//      finds it from the branch name. Uses GITHUB_TOKEN when set; works
//      without one on a public repo, within GitHub's anonymous rate limit.
//   2. Local git, deepening the shallow clone until a merge base exists.
//   3. Neither worked: an empty manifest with the reason, so the site still
//      builds and the panel says change highlighting is unavailable.
const { execFileSync } = require("child_process");
const path = require("path");
const { parsePatch, parseGitDiff } = require("../../api/_reviewLayer/diff");
const { gh, describePullRequest } = require("../../api/_reviewLayer/github");

const env = process.env;
const REPO = env.REVIEW_REPO || "dbt-labs/docs.getdbt.com";
const TOKEN = env.GITHUB_TOKEN || env.GH_TOKEN || undefined;
const REPO_ROOT = path.resolve(__dirname, "..", "..", "..");
const IS_LOCAL = env.REVIEW_LAYER_LOCAL === "1" && !env.VERCEL;
const WANTED = /^website\/.+\.mdx?$/;

function git(args, opts = {}) {
  return execFileSync("git", args, {
    cwd: REPO_ROOT,
    encoding: "utf8",
    maxBuffer: 256 * 1024 * 1024,
    timeout: 120000,
    stdio: ["ignore", "pipe", "ignore"],
    ...opts,
  }).trim();
}

function tryGit(args) {
  try {
    return git(args);
  } catch {
    return null;
  }
}

function keepWanted(files) {
  return Object.fromEntries(Object.entries(files).filter(([file]) => WANTED.test(file)));
}

async function fromGitHub() {
  let number = env.VERCEL_GIT_PULL_REQUEST_ID;
  let pr = null;
  if (number) {
    const res = await gh(`/repos/${REPO}/pulls/${encodeURIComponent(number)}`, { token: TOKEN });
    if (!res.ok) throw new Error(`pull request lookup failed (HTTP ${res.status})`);
    pr = describePullRequest(res.data, REPO);
  } else if (env.VERCEL_GIT_COMMIT_REF) {
    const head = `${REPO.split("/")[0]}:${env.VERCEL_GIT_COMMIT_REF}`;
    const res = await gh(`/repos/${REPO}/pulls?state=open&per_page=5&head=${encodeURIComponent(head)}`, {
      token: TOKEN,
    });
    if (!res.ok) throw new Error(`pull request lookup by branch failed (HTTP ${res.status})`);
    if (!res.data.length) throw new Error("no open pull request for this branch");
    pr = describePullRequest(res.data[0], REPO);
    number = pr.number;
  } else {
    throw new Error("no pull request number or branch in the build environment");
  }

  const files = {};
  for (let page = 1; page <= 30; page += 1) {
    const res = await gh(`/repos/${REPO}/pulls/${number}/files?per_page=100&page=${page}`, { token: TOKEN });
    if (!res.ok) throw new Error(`pull request files failed (HTTP ${res.status})`);
    for (const f of res.data) {
      files[f.filename] = {
        status: f.status,
        ...(f.previous_filename ? { previous: f.previous_filename } : {}),
        ...parsePatch(f.patch),
        // GitHub leaves out the patch for very large diffs.
        ...(f.patch === undefined && f.status !== "removed" && f.changes > 0 ? { patchMissing: true } : {}),
      };
    }
    if (res.data.length < 100) break;
  }
  return {
    source: "github-pull-request",
    pr: pr.number,
    prUrl: pr.url,
    fork: pr.fork,
    base: pr.baseRef,
    head: pr.headSha,
    files: keepWanted(files),
  };
}

function findBase() {
  const explicit = env.REVIEW_LAYER_BASE_REF;
  const candidates = explicit ? [explicit] : ["origin/current", "current"];
  for (const ref of candidates) {
    const mergeBase = tryGit(["merge-base", ref, "HEAD"]);
    if (mergeBase) return { ref, mergeBase };
  }
  if (explicit) throw new Error(`can't find a merge base with ${explicit}`);

  // Shallow clone: fetch the base branch, deeper each time, until the
  // histories meet.
  if (tryGit(["rev-parse", "--is-shallow-repository"]) !== "true") {
    throw new Error("can't find the base branch `current` in this clone");
  }
  const remote = tryGit(["remote", "get-url", "origin"]) ? "origin" : `https://github.com/${REPO}.git`;
  for (const depth of [50, 300, 2000]) {
    const fetched = tryGit([
      "fetch", "--no-tags", "--quiet", `--depth=${depth}`, remote,
      "+refs/heads/current:refs/remotes/review-layer/current",
    ]);
    tryGit(["fetch", "--no-tags", "--quiet", `--deepen=${depth}`, remote]);
    if (fetched === null) continue;
    const mergeBase = tryGit(["merge-base", "refs/remotes/review-layer/current", "HEAD"]);
    if (mergeBase) return { ref: "current", mergeBase };
  }
  throw new Error("shallow clone: couldn't fetch enough history to find a merge base with `current`");
}

function fromGit() {
  const { ref, mergeBase } = findBase();
  // Locally, include uncommitted edits so writers see work in progress.
  const range = IS_LOCAL ? [mergeBase] : [mergeBase, "HEAD"];
  const diff = git(["diff", "--no-color", "--unified=3", "-M", ...range, "--", "website"]);
  return {
    source: "git",
    pr: Number(env.REVIEW_LAYER_LOCAL_PR) || null,
    prUrl: null,
    fork: false,
    base: ref,
    head: tryGit(["rev-parse", "HEAD"]) || "",
    files: keepWanted(parseGitDiff(diff)),
  };
}

(async () => {
  const errors = [];
  const forced = env.REVIEW_LAYER_CHANGES; // "git" or "github", mostly for testing
  const order =
    forced === "git" ? ["git"] : forced === "github" ? ["github"] : env.VERCEL || env.VERCEL_GIT_PULL_REQUEST_ID ? ["github", "git"] : ["git", "github"];
  for (const step of order) {
    try {
      const manifest = step === "github" ? await fromGitHub() : fromGit();
      if (errors.length) manifest.notes = errors;
      process.stdout.write(JSON.stringify(manifest));
      return;
    } catch (err) {
      errors.push(`${step}: ${err.message}`);
    }
  }
  process.stdout.write(
    JSON.stringify({ source: "none", reason: errors.join("; "), pr: null, prUrl: null, fork: false, base: "", head: "", files: {} })
  );
})();
