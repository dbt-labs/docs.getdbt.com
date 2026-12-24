// Settings for the preview review layer, read from the environment on each
// call so tests and the local API server can change them.
//
// Nothing here runs on production: every endpoint returns 404 unless the
// deployment is a Vercel preview or the local override flag is set.

const DEFAULT_REPO = "dbt-labs/docs.getdbt.com";
const LOCAL_ONLY_SECRET = "review-layer-local-only-not-a-secret";

function list(value, fallback) {
  const items = String(value || "")
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  return items.length ? items : fallback;
}

function getConfig(env = process.env) {
  // The local flag never works on Vercel, so the fake sign-in can't be
  // switched on there by mistake.
  const isLocal = env.REVIEW_LAYER_LOCAL === "1" && !env.VERCEL;
  const isPreview = env.VERCEL_ENV === "preview";
  const clientId = env.REVIEW_GITHUB_CLIENT_ID || "";
  const clientSecret = env.REVIEW_GITHUB_CLIENT_SECRET || "";
  const sessionSecret = env.REVIEW_SESSION_SECRET || (isLocal ? LOCAL_ONLY_SECRET : "");
  const authHost = (env.REVIEW_AUTH_HOST || "").replace(/^https?:\/\//, "").replace(/\/.*$/, "");
  return {
    isLocal,
    isPreview,
    enabled: isPreview || isLocal,
    // Lets a production domain serve only the sign-in callback, if the fixed
    // callback host has to be a production domain.
    callbackOnProduction: env.REVIEW_AUTH_CALLBACK_ON_PRODUCTION === "1",
    repo: env.REVIEW_REPO || DEFAULT_REPO,
    allowedOrgs: list(env.REVIEW_ALLOWED_ORGS, ["dbt-labs"]),
    // Off by default. Turning it on lets any signed-in GitHub account comment.
    allowAnyUser: env.REVIEW_ALLOW_ANY_GITHUB_USER === "true",
    clientId,
    clientSecret,
    sessionSecret,
    authHost,
    signInConfigured: Boolean(clientId && clientSecret && env.REVIEW_SESSION_SECRET && authHost),
    // Preview hosts the callback may hand a session to.
    previewHostSuffixes: list(env.REVIEW_PREVIEW_HOST_SUFFIXES, [".vercel.app"]),
    forceDryRun: env.REVIEW_DRY_RUN === "1",
    maxComments: Number(env.REVIEW_MAX_COMMENTS) || 30,
    maxBodyLength: Number(env.REVIEW_MAX_BODY_LENGTH) || 4000,
    rateLimit: Number(env.REVIEW_RATE_LIMIT) || 5,
    rateWindowMs: (Number(env.REVIEW_RATE_WINDOW_MINUTES) || 10) * 60 * 1000,
    deployment: {
      pullRequestId: env.VERCEL_GIT_PULL_REQUEST_ID || "",
      branch: env.VERCEL_GIT_COMMIT_REF || "",
      sha: env.VERCEL_GIT_COMMIT_SHA || "",
      repoOwner: env.VERCEL_GIT_REPO_OWNER || "",
      repoSlug: env.VERCEL_GIT_REPO_SLUG || "",
    },
    // Local testing only: pretend the build belongs to this pull request.
    localPullRequest: isLocal ? env.REVIEW_LAYER_LOCAL_PR || "" : "",
    localPullRequestIsFork: isLocal && env.REVIEW_LAYER_LOCAL_PR_FORK === "1",
  };
}

module.exports = { getConfig, DEFAULT_REPO };
