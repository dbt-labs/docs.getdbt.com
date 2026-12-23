// Request handlers for /api/review/<action>.
//
// Sign-in design, in short:
//   1. /login on the preview host seals { preview origin, return path, nonce }
//      into `state`, sets the nonce as a cookie, and sends the reviewer to GitHub.
//   2. GitHub always returns to ONE fixed host (REVIEW_AUTH_HOST), because
//      preview hostnames change with every branch and GitHub needs a fixed
//      callback URL. /callback there swaps the code for the reviewer's own
//      user access token, checks org membership, and seals all of that into a
//      60-second hand-off token.
//   3. /handoff back on the preview host checks the hand-off against the nonce
//      cookie, then stores the session in an HttpOnly cookie. Browser
//      JavaScript never sees the GitHub token.
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { getConfig } = require("./config");
const { seal, unseal, parseCookies, cookie } = require("./session");
const { gh, memberOrgs, resolvePullRequest, pullRequestHunks } = require("./github");
const { buildComments, buildReviewBody } = require("./validate");

const SESSION_COOKIE = "review_session";
const NONCE_COOKIE = "review_nonce";
const SESSION_SECONDS = 8 * 60 * 60;
const LOCAL_MANIFEST = path.join(__dirname, "..", "..", ".review-layer", "changes.json");

const submitLog = new Map(); // reviewer login -> timestamps (per function instance)

function requestInfo(req, config) {
  const host = String(req.headers["x-forwarded-host"] || req.headers.host || "").split(",")[0].trim();
  const proto = String(req.headers["x-forwarded-proto"] || (config.isLocal ? "http" : "https"))
    .split(",")[0]
    .trim();
  const url = new URL(req.url, `${proto}://${host || "localhost"}`);
  return { host, proto, origin: `${proto}://${host}`, url, secure: proto === "https" };
}

function noStore(res) {
  // vercel.json sets a long CDN cache on every path; never cache these.
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Vercel-CDN-Cache-Control", "no-store");
  res.setHeader("X-Robots-Tag", "noindex");
}

function json(res, status, body) {
  noStore(res);
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.end(JSON.stringify(body));
}

function redirect(res, location, cookies) {
  noStore(res);
  if (cookies && cookies.length) res.setHeader("Set-Cookie", cookies);
  res.statusCode = 302;
  res.setHeader("Location", location);
  res.end();
}

function safeReturnPath(value) {
  const p = typeof value === "string" ? value : "";
  return p.startsWith("/") && !p.startsWith("//") && !p.includes("\\") ? p.slice(0, 500) : "/";
}

function withParam(pathname, key, value) {
  const [base, hash = ""] = pathname.split("#");
  return `${base}${base.includes("?") ? "&" : "?"}${key}=${encodeURIComponent(value)}${hash ? `#${hash}` : ""}`;
}

function hostAllowed(host, config) {
  const h = host.toLowerCase().replace(/:\d+$/, "");
  if (config.isLocal && (h === "localhost" || h === "127.0.0.1")) return true;
  if (config.authHost && h === config.authHost.toLowerCase()) return true;
  return config.previewHostSuffixes.some((suffix) => h.endsWith(suffix));
}

function readSession(req, config) {
  const cookies = parseCookies(req.headers.cookie);
  return unseal(cookies[SESSION_COOKIE], config.sessionSecret, "session");
}

function canComment(session, config) {
  if (!session) return false;
  return config.allowAnyUser || (Array.isArray(session.memberOf) && session.memberOf.length > 0);
}

async function readBody(req, limit = 200 * 1024) {
  if (req.body !== undefined) {
    if (typeof req.body === "string") return JSON.parse(req.body || "{}");
    return req.body || {};
  }
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > limit) throw new Error("body too large");
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}");
}

// ---- actions ---------------------------------------------------------------

async function session(req, res, { config }) {
  const s = readSession(req, config);
  json(res, 200, {
    signInConfigured: config.signInConfigured,
    fakeSignIn: config.isLocal,
    signedIn: Boolean(s),
    user: s ? { login: s.login, avatar: s.avatar || "", fake: Boolean(s.fake) } : null,
    canComment: canComment(s, config),
    allowedOrgs: config.allowedOrgs,
    dryRun: Boolean(config.forceDryRun || (s && s.fake)),
  });
}

async function login(req, res, { config }) {
  const info = requestInfo(req, config);
  if (!config.signInConfigured) return json(res, 503, { error: "sign_in_not_configured" });
  if (!hostAllowed(info.host, config)) return json(res, 400, { error: "host_not_allowed" });
  const nonce = crypto.randomBytes(16).toString("hex");
  const state = seal(
    { typ: "state", origin: info.origin, ret: safeReturnPath(info.url.searchParams.get("return")), nonce },
    config.sessionSecret,
    600
  );
  const authorize = new URL("https://github.com/login/oauth/authorize");
  authorize.searchParams.set("client_id", config.clientId);
  authorize.searchParams.set("redirect_uri", `https://${config.authHost}/api/review/callback`);
  authorize.searchParams.set("state", state);
  redirect(res, authorize.toString(), [cookie(NONCE_COOKIE, nonce, { maxAge: 600, secure: info.secure })]);
}

async function callback(req, res, { config, fetchImpl }) {
  const info = requestInfo(req, config);
  if (!config.signInConfigured) return json(res, 503, { error: "sign_in_not_configured" });
  const state = unseal(info.url.searchParams.get("state"), config.sessionSecret, "state");
  if (!state) return json(res, 400, { error: "bad_state" });
  let origin;
  try {
    origin = new URL(state.origin);
  } catch {
    return json(res, 400, { error: "bad_state" });
  }
  if (!hostAllowed(origin.host, config)) return json(res, 400, { error: "host_not_allowed" });
  const back = (code) => redirect(res, origin.origin + withParam(state.ret, "review_error", code));

  const code = info.url.searchParams.get("code");
  if (!code) return back("sign_in_cancelled");

  const tokenRes = await fetchImpl("https://github.com/login/oauth/access_token", {
    method: "POST",
    headers: { Accept: "application/json", "Content-Type": "application/json" },
    body: JSON.stringify({
      client_id: config.clientId,
      client_secret: config.clientSecret,
      code,
      redirect_uri: `https://${config.authHost}/api/review/callback`,
    }),
  });
  const tokenData = await tokenRes.json().catch(() => ({}));
  if (!tokenData.access_token) return back("sign_in_failed");
  // The refresh token is dropped on purpose: when the 8-hour token runs
  // out, the reviewer signs in again.
  const token = tokenData.access_token;

  const user = await gh("/user", { token, fetchImpl });
  if (!user.ok || !user.data.login) return back("sign_in_failed");
  const memberOf = await memberOrgs({ token, login: user.data.login, orgs: config.allowedOrgs, fetchImpl });

  const ttl = Math.min(Number(tokenData.expires_in) || SESSION_SECONDS, SESSION_SECONDS);
  const handoff = seal(
    {
      typ: "handoff",
      nonce: state.nonce,
      ret: state.ret,
      login: user.data.login,
      id: user.data.id,
      avatar: user.data.avatar_url || "",
      token,
      memberOf,
      sessionExp: Date.now() + ttl * 1000,
    },
    config.sessionSecret,
    60
  );
  redirect(res, `${origin.origin}/api/review/handoff?h=${encodeURIComponent(handoff)}`);
}

async function handoff(req, res, { config }) {
  const info = requestInfo(req, config);
  const payload = unseal(info.url.searchParams.get("h"), config.sessionSecret, "handoff");
  const cookies = parseCookies(req.headers.cookie);
  if (!payload || !cookies[NONCE_COOKIE] || cookies[NONCE_COOKIE] !== payload.nonce) {
    return redirect(res, withParam("/", "review_error", "sign_in_expired"));
  }
  const ttl = Math.max(60, Math.floor((payload.sessionExp - Date.now()) / 1000));
  const sealed = seal(
    {
      typ: "session",
      login: payload.login,
      id: payload.id,
      avatar: payload.avatar,
      token: payload.token,
      memberOf: payload.memberOf,
    },
    config.sessionSecret,
    ttl
  );
  redirect(res, safeReturnPath(payload.ret), [
    cookie(SESSION_COOKIE, sealed, { maxAge: ttl, secure: info.secure }),
    cookie(NONCE_COOKIE, "", { maxAge: 0, secure: info.secure }),
  ]);
}

async function logout(req, res, { config }) {
  if (req.method !== "POST") return json(res, 405, { error: "method_not_allowed" });
  const info = requestInfo(req, config);
  noStore(res);
  res.setHeader("Set-Cookie", [cookie(SESSION_COOKIE, "", { maxAge: 0, secure: info.secure })]);
  json(res, 200, { ok: true });
}

// LOCAL ONLY. A pretend sign-in for testing without a GitHub registration.
// It only exists when REVIEW_LAYER_LOCAL=1 and the code is not running on
// Vercel, and a session made this way can only ever produce dry runs.
async function devLogin(req, res, { config }) {
  if (!config.isLocal) return json(res, 404, { error: "not_found" });
  const info = requestInfo(req, config);
  const member = info.url.searchParams.get("as") !== "nonmember";
  const sealed = seal(
    {
      typ: "session",
      fake: true,
      login: member ? "local-member" : "local-nonmember",
      id: 0,
      avatar: "",
      token: "",
      memberOf: member ? [config.allowedOrgs[0]] : [],
    },
    config.sessionSecret,
    SESSION_SECONDS
  );
  redirect(res, safeReturnPath(info.url.searchParams.get("return")), [
    cookie(SESSION_COOKIE, sealed, { maxAge: SESSION_SECONDS, secure: info.secure }),
  ]);
}

function rateLimited(login, config) {
  const now = Date.now();
  const recent = (submitLog.get(login) || []).filter((t) => now - t < config.rateWindowMs);
  if (recent.length >= config.rateLimit) {
    submitLog.set(login, recent);
    return true;
  }
  recent.push(now);
  submitLog.set(login, recent);
  return false;
}

function localManifest(config) {
  if (!config.isLocal) return null;
  try {
    return JSON.parse(fs.readFileSync(LOCAL_MANIFEST, "utf8"));
  } catch {
    return null;
  }
}

async function submit(req, res, { config, fetchImpl }) {
  if (req.method !== "POST") return json(res, 405, { error: "method_not_allowed" });
  const info = requestInfo(req, config);

  // Cross-site requests can't set this header or match the Origin.
  const origin = req.headers.origin;
  if (req.headers["x-review-layer"] !== "1" || (origin && origin !== info.origin)) {
    return json(res, 403, { error: "bad_origin" });
  }

  const s = readSession(req, config);
  if (!s) return json(res, 401, { error: "not_signed_in", message: "Sign in with GitHub first." });

  // Membership is checked again on every submit, not just at sign-in.
  let memberOf = s.memberOf || [];
  if (!s.fake) {
    memberOf = await memberOrgs({ token: s.token, login: s.login, orgs: config.allowedOrgs, fetchImpl });
  }
  if (!config.allowAnyUser && memberOf.length === 0) {
    return json(res, 403, {
      error: "not_a_member",
      message: `Review is limited to members of: ${config.allowedOrgs.join(", ")}.`,
    });
  }

  if (rateLimited(s.login, config)) {
    return json(res, 429, { error: "rate_limited", message: "Too many reviews in a short time. Try again in a few minutes." });
  }

  let payload;
  try {
    payload = await readBody(req);
  } catch {
    return json(res, 400, { error: "bad_request", message: "Couldn't read the request." });
  }

  const manifest = localManifest(config);
  const pr = await resolvePullRequest({
    config,
    token: s.token || undefined,
    fetchImpl,
    localHeadSha: manifest && manifest.head,
  });
  if (!pr || !pr.number) {
    if (pr && pr.fork) {
      return json(res, 403, { error: "fork_pull_request", message: "Comments are turned off for pull requests from forks." });
    }
    return json(res, 409, { error: "no_pull_request", message: "This preview isn't linked to an open pull request." });
  }
  if (pr.fork) {
    return json(res, 403, { error: "fork_pull_request", message: "Comments are turned off for pull requests from forks." });
  }

  let hunksByPath = null;
  if (pr.local && manifest) {
    hunksByPath = Object.fromEntries(Object.entries(manifest.files || {}).map(([p, f]) => [p, f.hunks]));
  } else {
    hunksByPath = await pullRequestHunks({ repo: config.repo, number: pr.number, token: s.token || undefined, fetchImpl });
  }
  if (!hunksByPath) {
    return json(res, 502, { error: "diff_unavailable", message: "Couldn't read the pull request's changes from GitHub." });
  }

  const built = buildComments(payload.comments, { hunksByPath, config });
  if (built.errors.length) return json(res, 400, { error: "invalid_comments", message: built.errors.join("; ") });
  if (!built.comments.length && !built.folded.length && !String(payload.summary || "").trim()) {
    return json(res, 400, { error: "empty_review", message: "Add at least one comment first." });
  }

  // Comment on the commit this preview was built from when it is still the
  // head of the pull request; otherwise let GitHub use the current head.
  const commitId = config.deployment.sha && config.deployment.sha === pr.headSha ? pr.headSha : pr.local ? pr.headSha : "";
  const body = {
    ...(commitId ? { commit_id: commitId } : {}),
    event: "COMMENT",
    body: buildReviewBody({ summary: payload.summary, folded: built.folded, previewUrl: info.origin, config }),
    comments: built.comments,
  };
  const url = `https://api.github.com/repos/${config.repo}/pulls/${pr.number}/reviews`;
  const summary = {
    pullRequest: pr.number,
    pullRequestUrl: pr.url,
    inline: built.comments.length,
    foldedIntoBody: built.folded.length,
    suggestionsDowngraded: built.downgraded,
  };

  if (s.fake || config.forceDryRun) {
    return json(res, 200, {
      dryRun: true,
      ...summary,
      request: {
        method: "POST",
        url,
        headers: {
          Accept: "application/vnd.github+json",
          "X-GitHub-Api-Version": "2022-11-28",
          Authorization: "Bearer <the reviewer's own GitHub token>",
        },
        body,
      },
    });
  }

  let sent = await gh(url, { token: s.token, method: "POST", body, fetchImpl });
  if (sent.status === 422 && body.comments.length) {
    // GitHub refused a line. Send everything in the review body instead of
    // losing the review.
    const all = buildComments(payload.comments, { hunksByPath: {}, config });
    const retryBody = {
      ...body,
      comments: [],
      body: buildReviewBody({ summary: payload.summary, folded: all.folded, previewUrl: info.origin, config }),
    };
    sent = await gh(url, { token: s.token, method: "POST", body: retryBody, fetchImpl });
    summary.inline = 0;
    summary.foldedIntoBody = all.folded.length;
  }
  if (!sent.ok) {
    return json(res, 502, {
      error: "github_refused",
      status: sent.status,
      message:
        sent.status === 403 || sent.status === 404
          ? "GitHub refused the review. The GitHub App may not be installed on this repository, or your single sign-on session has expired. Sign out, sign in again, and retry."
          : `GitHub refused the review (${sent.status}). ${(sent.data && sent.data.message) || ""}`.trim(),
    });
  }
  json(res, 200, { dryRun: false, ...summary, reviewUrl: sent.data && sent.data.html_url });
}

const ACTIONS = { session, login, callback, handoff, logout, submit, "dev-login": devLogin };

async function handle(req, res, deps = {}) {
  const config = deps.config || getConfig();
  const fetchImpl = deps.fetchImpl || fetch;
  const pathname = String(req.url || "").split("?")[0];
  const action = pathname.replace(/\/+$/, "").split("/").pop();

  const allowed = config.enabled || (config.callbackOnProduction && action === "callback");
  if (!allowed || !Object.prototype.hasOwnProperty.call(ACTIONS, action)) {
    return json(res, 404, { error: "not_found" });
  }
  try {
    await ACTIONS[action](req, res, { config, fetchImpl });
  } catch (err) {
    console.error("[review-layer]", action, err && err.message);
    if (!res.writableEnded) json(res, 500, { error: "server_error" });
  }
}

module.exports = { handle, submitLog };
