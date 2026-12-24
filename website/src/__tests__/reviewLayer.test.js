/**
 * @jest-environment node
 */
// Preview review layer: sign-in hand-off and the submit endpoint.
const { handle, submitLog } = require("../../api/_reviewLayer/handlers");
const { getConfig } = require("../../api/_reviewLayer/config");
const { parsePatch, rangeInHunks } = require("../../api/_reviewLayer/diff");
const { suggestionProblem, cleanText } = require("../../api/_reviewLayer/validate");

const PREVIEW = "docs-git-my-branch-dbt-labs.vercel.app";
const AUTH = "docs-review-auth.vercel.app";
const PATCH = "@@ -8,6 +8,7 @@ intro\n context\n context\n-old line\n+new line\n+another new line\n context\n context\n context";

function previewEnv(extra = {}) {
  return {
    VERCEL: "1",
    VERCEL_ENV: "preview",
    VERCEL_GIT_PULL_REQUEST_ID: "123",
    VERCEL_GIT_COMMIT_SHA: "abc123",
    REVIEW_GITHUB_CLIENT_ID: "client-id",
    REVIEW_GITHUB_CLIENT_SECRET: "client-secret",
    REVIEW_SESSION_SECRET: "test-secret",
    REVIEW_AUTH_HOST: AUTH,
    ...extra,
  };
}

function call(env, { method = "GET", url, host = PREVIEW, cookies = "", body, headers = {} }, fetchImpl) {
  return new Promise((resolve) => {
    const res = {
      statusCode: 200,
      headers: {},
      writableEnded: false,
      setHeader(name, value) {
        this.headers[name.toLowerCase()] = value;
      },
      end(text) {
        this.writableEnded = true;
        let json = null;
        try {
          json = JSON.parse(text);
        } catch {
          // redirects have no body
        }
        resolve({ status: this.statusCode, headers: this.headers, json });
      },
    };
    const req = {
      method,
      url,
      body,
      headers: { host, "x-forwarded-proto": "https", cookie: cookies, ...headers },
    };
    handle(req, res, { config: getConfig(env), fetchImpl });
  });
}

const submitHeaders = { "x-review-layer": "1", origin: `https://${PREVIEW}` };

function cookieFrom(response, name) {
  const set = [].concat(response.headers["set-cookie"] || []);
  const found = set.find((c) => c.startsWith(`${name}=`));
  return found ? found.split(";")[0] : "";
}

/** Fake GitHub. `member` and `fork` change what it answers. */
function fakeGitHub({ member = true, fork = false, calls = [] } = {}) {
  return async (url, options = {}) => {
    calls.push({ url, options });
    const reply = (status, data) => ({
      status,
      json: async () => data,
      text: async () => (data === undefined ? "" : JSON.stringify(data)),
    });
    if (url === "https://github.com/login/oauth/access_token") {
      return reply(200, { access_token: "user-token", expires_in: 28800, refresh_token: "never-kept" });
    }
    if (url.endsWith("/user")) return reply(200, { login: "octo", id: 7, avatar_url: "" });
    if (url.includes("/user/memberships/orgs/")) {
      return member ? reply(200, { state: "active" }) : reply(404, { message: "Not Found" });
    }
    if (url.includes("/public_members/")) return reply(404, { message: "Not Found" });
    if (url.endsWith("/pulls/123")) {
      return reply(200, {
        number: 123,
        html_url: "https://github.com/dbt-labs/docs.getdbt.com/pull/123",
        head: { sha: "abc123", repo: { full_name: fork ? "someone/docs.getdbt.com" : "dbt-labs/docs.getdbt.com" } },
        base: { ref: "current", repo: { full_name: "dbt-labs/docs.getdbt.com" } },
      });
    }
    if (url.includes("/pulls/123/files")) {
      return reply(200, [{ filename: "website/docs/docs/a.md", status: "modified", patch: PATCH }]);
    }
    if (url.endsWith("/pulls/123/reviews")) return reply(200, { html_url: "https://github.com/review/1" });
    return reply(404, { message: "Not Found" });
  };
}

/** Runs login -> callback -> handoff and returns the session cookie. */
async function signIn(env, fetchImpl) {
  const login = await call(env, { url: "/api/review/login?return=/docs/a" });
  const nonce = cookieFrom(login, "review_nonce");
  const state = new URL(login.headers.location).searchParams.get("state");
  const callback = await call(env, { url: `/api/review/callback?code=c&state=${encodeURIComponent(state)}`, host: AUTH }, fetchImpl);
  const handoffUrl = new URL(callback.headers.location);
  const handoff = await call(env, { url: handoffUrl.pathname + handoffUrl.search, cookies: nonce });
  return { login, callback, handoff, handoffUrl, session: cookieFrom(handoff, "review_session") };
}

beforeEach(() => submitLog.clear());

describe("diff helpers", () => {
  it("separates new, edited and context lines", () => {
    const parsed = parsePatch(PATCH);
    expect(parsed.editedRanges).toEqual([[10, 10]]);
    expect(parsed.newRanges).toEqual([[11, 11]]);
    expect(parsed.hunks).toEqual([[8, 14]]);
    expect(rangeInHunks(parsed.hunks, 9, 12)).toBe(true);
    expect(rangeInHunks(parsed.hunks, 14, 15)).toBe(false);
  });
});

describe("where the layer runs", () => {
  it("returns 404 on production", async () => {
    const env = previewEnv({ VERCEL_ENV: "production" });
    expect((await call(env, { url: "/api/review/session" })).status).toBe(404);
    expect((await call(env, { url: "/api/review/dev-login?as=member" })).status).toBe(404);
  });

  it("never offers the fake sign-in on Vercel, even with the local flag", async () => {
    const env = previewEnv({ REVIEW_LAYER_LOCAL: "1" });
    expect((await call(env, { url: "/api/review/dev-login?as=member" })).status).toBe(404);
  });
});

describe("sign-in", () => {
  it("sends GitHub back to the fixed callback host, then hands the session to the preview", async () => {
    const env = previewEnv();
    const flow = await signIn(env, fakeGitHub());
    const authorize = new URL(flow.login.headers.location);
    expect(authorize.origin + authorize.pathname).toBe("https://github.com/login/oauth/authorize");
    expect(authorize.searchParams.get("redirect_uri")).toBe(`https://${AUTH}/api/review/callback`);
    expect(flow.handoffUrl.host).toBe(PREVIEW);
    expect(flow.handoff.headers.location).toBe("/docs/a");
    expect(flow.session).not.toBe("");
    // The cookie is sealed: no token, login or refresh token readable in it.
    expect(flow.session).not.toMatch(/user-token|octo|never-kept/);

    const session = await call(env, { url: "/api/review/session", cookies: flow.session });
    expect(session.json).toMatchObject({ signedIn: true, canComment: true, user: { login: "octo" } });
  });

  it("refuses a hand-off that doesn't match the browser that started sign-in", async () => {
    const env = previewEnv();
    const flow = await signIn(env, fakeGitHub());
    const replay = await call(env, { url: flow.handoffUrl.pathname + flow.handoffUrl.search, cookies: "review_nonce=other" });
    expect(replay.headers["set-cookie"]).toBeUndefined();
    expect(replay.headers.location).toContain("review_error=sign_in_expired");
  });

  it("rejects a forged state", async () => {
    const res = await call(previewEnv(), { url: "/api/review/callback?code=c&state=forged", host: AUTH }, fakeGitHub());
    expect(res.status).toBe(400);
  });

  it("signs in a non-member but doesn't let them comment", async () => {
    const env = previewEnv();
    const flow = await signIn(env, fakeGitHub({ member: false }));
    const session = await call(env, { url: "/api/review/session", cookies: flow.session });
    expect(session.json).toMatchObject({ signedIn: true, canComment: false });
  });
});

describe("submit", () => {
  const comment = { path: "website/docs/docs/a.md", line: 10, body: "Looks off", quote: "new line" };
  const post = (env, cookies, body, fetchImpl, headers = submitHeaders) =>
    call(env, { method: "POST", url: "/api/review/submit", cookies, body, headers }, fetchImpl);

  it("needs a session", async () => {
    const res = await post(previewEnv(), "", { comments: [comment] }, fakeGitHub());
    expect(res.status).toBe(401);
  });

  it("refuses cross-site requests", async () => {
    const env = previewEnv();
    const { session } = await signIn(env, fakeGitHub());
    const res = await post(env, session, { comments: [comment] }, fakeGitHub(), { "x-review-layer": "1", origin: "https://evil.example" });
    expect(res.status).toBe(403);
  });

  it("re-checks membership and refuses someone who is no longer a member", async () => {
    const env = previewEnv();
    const { session } = await signIn(env, fakeGitHub({ member: true }));
    const res = await post(env, session, { comments: [comment] }, fakeGitHub({ member: false }));
    expect(res.status).toBe(403);
    expect(res.json.error).toBe("not_a_member");
  });

  it("lets any GitHub account comment only when that setting is on", async () => {
    const env = previewEnv({ REVIEW_ALLOW_ANY_GITHUB_USER: "true", REVIEW_DRY_RUN: "1" });
    const { session } = await signIn(env, fakeGitHub({ member: false }));
    const res = await post(env, session, { comments: [comment] }, fakeGitHub({ member: false }));
    expect(res.status).toBe(200);
  });

  it("refuses a pull request from a fork", async () => {
    const env = previewEnv();
    const { session } = await signIn(env, fakeGitHub());
    const res = await post(env, session, { comments: [comment] }, fakeGitHub({ fork: true }));
    expect(res.status).toBe(403);
    expect(res.json.error).toBe("fork_pull_request");
  });

  it("ignores a pull request number sent by the browser", async () => {
    const env = previewEnv();
    const calls = [];
    const { session } = await signIn(env, fakeGitHub());
    await post(env, session, { pull_number: 999, pr: 999, comments: [comment] }, fakeGitHub({ calls }));
    expect(calls.some((c) => c.url.includes("999"))).toBe(false);
    expect(calls.some((c) => c.url.endsWith("/pulls/123/reviews"))).toBe(true);
  });

  it("posts one COMMENT review with the reviewer's own token", async () => {
    const env = previewEnv();
    const calls = [];
    const { session } = await signIn(env, fakeGitHub());
    const res = await post(
      env,
      session,
      {
        summary: "Nice work @someone",
        comments: [
          comment,
          { path: "website/docs/docs/a.md", start_line: 10, line: 11, body: "", suggestion: "better line\nand another", quote: "q" },
          { path: "website/docs/docs/a.md", line: 400, body: "Outside the diff", quote: "far away text" },
        ],
      },
      fakeGitHub({ calls })
    );
    expect(res.status).toBe(200);
    expect(res.json).toMatchObject({ dryRun: false, inline: 2, foldedIntoBody: 1, reviewUrl: "https://github.com/review/1" });

    const reviews = calls.filter((c) => c.url.endsWith("/pulls/123/reviews"));
    expect(reviews).toHaveLength(1);
    expect(reviews[0].options.headers.Authorization).toBe("Bearer user-token");
    const sent = JSON.parse(reviews[0].options.body);
    expect(sent.event).toBe("COMMENT");
    expect(sent.commit_id).toBe("abc123");
    expect(sent.comments).toEqual([
      { path: "website/docs/docs/a.md", line: 10, side: "RIGHT", body: "Looks off" },
      {
        path: "website/docs/docs/a.md",
        start_line: 10,
        start_side: "RIGHT",
        line: 11,
        side: "RIGHT",
        body: "```suggestion\nbetter line\nand another\n```",
      },
    ]);
    expect(sent.body).toContain("`website/docs/docs/a.md`, line 400");
    expect(sent.body).toContain("> far away text");
    expect(sent.body).not.toContain("@someone");
  });

  it("downgrades suggestions with JSX, braces, links, import or export", async () => {
    const env = previewEnv({ REVIEW_DRY_RUN: "1" });
    const { session } = await signIn(env, fakeGitHub());
    const risky = ['Use <Constant name="dbt" /> here', "Set {value}", "Read [the docs](https://x.test)", "import X from 'y'", "export const a = 1"];
    const res = await post(
      env,
      session,
      { comments: risky.map((suggestion) => ({ path: "website/docs/docs/a.md", line: 10, body: "", suggestion })) },
      fakeGitHub()
    );
    expect(res.json.dryRun).toBe(true);
    expect(res.json.suggestionsDowngraded).toBe(risky.length);
    for (const c of res.json.request.body.comments) {
      expect(c.body).not.toContain("```suggestion");
      expect(c.body).toContain("Not sent as a one-click suggestion");
    }
    expect(res.json.request.headers.Authorization).not.toContain("user-token");
  });

  it("strips HTML, defuses mentions and typed suggestion fences in comments", () => {
    const cleaned = cleanText("Hi @octo <img src=x onerror=alert(1)> <b>bold</b>\n```suggestion\nsneaky\n```", 4000);
    expect(cleaned).not.toMatch(/<img|<b>|@octo|```suggestion/);
    expect(cleaned).toContain("bold");
    expect(suggestionProblem("Plain replacement text.")).toBeNull();
  });

  it("caps comments per review, body length and file paths", async () => {
    const env = previewEnv({ REVIEW_DRY_RUN: "1" });
    const { session } = await signIn(env, fakeGitHub());
    const many = Array.from({ length: 31 }, () => comment);
    expect((await post(env, session, { comments: many }, fakeGitHub())).status).toBe(400);

    const long = await post(env, session, { comments: [{ ...comment, body: "x".repeat(9000) }] }, fakeGitHub());
    expect(long.json.request.body.comments[0].body).toHaveLength(4000);

    for (const path of ["website/../.github/workflows/x.md", "README.md", "website/docusaurus.config.js"]) {
      const res = await post(env, session, { comments: [{ ...comment, path }] }, fakeGitHub());
      expect(res.status).toBe(400);
    }
  });

  it("rate limits each reviewer", async () => {
    const env = previewEnv({ REVIEW_DRY_RUN: "1", REVIEW_RATE_LIMIT: "2" });
    const { session } = await signIn(env, fakeGitHub());
    expect((await post(env, session, { comments: [comment] }, fakeGitHub())).status).toBe(200);
    expect((await post(env, session, { comments: [comment] }, fakeGitHub())).status).toBe(200);
    expect((await post(env, session, { comments: [comment] }, fakeGitHub())).status).toBe(429);
  });
});
