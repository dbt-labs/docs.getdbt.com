// GitHub REST calls for the review layer. Every call that acts for a
// reviewer uses that reviewer's own user access token. There is no bot or
// service account token anywhere in this layer.
const { parsePatch } = require("./diff");

const API = "https://api.github.com";

async function gh(path, { token, method = "GET", body, fetchImpl = fetch } = {}) {
  const res = await fetchImpl(path.startsWith("http") ? path : API + path, {
    method,
    headers: {
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "docs-preview-review",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(body ? { "Content-Type": "application/json" } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
    redirect: "manual",
  });
  let data = null;
  const text = await res.text();
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = { message: text.slice(0, 300) };
    }
  }
  return { status: res.status, ok: res.status >= 200 && res.status < 300, data };
}

/**
 * Which of the allowed orgs is this user a member of?
 *
 * First choice is the user's own membership record, which also sees private
 * membership but needs the GitHub App installed on that org with
 * "Members: read". If that isn't available, fall back to public membership,
 * which needs no permission at all.
 */
async function memberOrgs({ token, login, orgs, fetchImpl }) {
  const found = [];
  for (const org of orgs) {
    const own = await gh(`/user/memberships/orgs/${encodeURIComponent(org)}`, { token, fetchImpl });
    if (own.ok && own.data && own.data.state === "active") {
      found.push(org);
      continue;
    }
    const pub = await gh(
      `/orgs/${encodeURIComponent(org)}/public_members/${encodeURIComponent(login)}`,
      { token, fetchImpl }
    );
    if (pub.status === 204) found.push(org);
  }
  return found;
}

function describePullRequest(pr, repo) {
  const base = pr.base && pr.base.repo ? pr.base.repo.full_name : "";
  const head = pr.head && pr.head.repo ? pr.head.repo.full_name : "";
  return {
    number: pr.number,
    url: pr.html_url,
    headSha: pr.head ? pr.head.sha : "",
    baseRef: pr.base ? pr.base.ref : "",
    // A deleted head repo, a head repo that isn't the base repo, or a base
    // repo that isn't ours all count as "from a fork".
    fork:
      !head ||
      head.toLowerCase() !== base.toLowerCase() ||
      base.toLowerCase() !== repo.toLowerCase(),
  };
}

/**
 * Work out the pull request for this deployment from its own git metadata.
 * Never takes a pull request number from the browser.
 */
async function resolvePullRequest({ config, token, fetchImpl, localHeadSha }) {
  const { repo, deployment } = config;
  if (config.localPullRequest) {
    return {
      number: Number(config.localPullRequest),
      url: `https://github.com/${repo}/pull/${config.localPullRequest}`,
      headSha: localHeadSha || "",
      baseRef: "",
      fork: config.localPullRequestIsFork,
      local: true,
    };
  }
  const [owner] = repo.split("/");
  if (
    deployment.repoOwner &&
    deployment.repoSlug &&
    `${deployment.repoOwner}/${deployment.repoSlug}`.toLowerCase() !== repo.toLowerCase()
  ) {
    return { fork: true, number: Number(deployment.pullRequestId) || null };
  }
  if (deployment.pullRequestId) {
    const res = await gh(`/repos/${repo}/pulls/${encodeURIComponent(deployment.pullRequestId)}`, {
      token,
      fetchImpl,
    });
    if (res.ok) return describePullRequest(res.data, repo);
    return null;
  }
  if (deployment.branch) {
    // Only finds pull requests whose branch lives in our own repo, so a fork
    // pull request is never matched here.
    const res = await gh(
      `/repos/${repo}/pulls?state=open&per_page=5&head=${encodeURIComponent(`${owner}:${deployment.branch}`)}`,
      { token, fetchImpl }
    );
    if (res.ok && Array.isArray(res.data) && res.data.length) {
      return describePullRequest(res.data[0], repo);
    }
  }
  return null;
}

/** New-side diff hunks per file for a pull request: { path: [[start, end], ...] }. */
async function pullRequestHunks({ repo, number, token, fetchImpl }) {
  const hunks = {};
  for (let page = 1; page <= 30; page += 1) {
    const res = await gh(`/repos/${repo}/pulls/${number}/files?per_page=100&page=${page}`, {
      token,
      fetchImpl,
    });
    if (!res.ok || !Array.isArray(res.data)) {
      if (page === 1) return null;
      break;
    }
    for (const file of res.data) hunks[file.filename] = parsePatch(file.patch).hunks;
    if (res.data.length < 100) break;
  }
  return hunks;
}

module.exports = { gh, memberOrgs, resolvePullRequest, pullRequestHunks, describePullRequest };
