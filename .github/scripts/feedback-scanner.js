// Weekly scanner for docs feedback widget issues.
//
// Looks only at open issues whose Feedback source is
// "Docs feedback widget | negative | Something else".
//
// Closes an issue when the comment never says what to change.
// Closes an issue as already documented when the linked page, or
// another page in this repo, fully answers the comment. The close
// comment includes that page link. A mention of the same words is
// not enough. If the check is unsure, the issue stays open.
//
// Leaves an issue open when it contains profanity, has the
// needs-triage label, or the page does not fully answer the comment.
//
// A public close comment does not mention Jira.

const fs = require("fs");
const path = require("path");

const NOT_ENOUGH_COMMENT = [
  "<!-- docs-feedback-scanner -->",
  "Closing this issue as not enough information. The comment does not say what to change on the page.",
  "Reply with what is wrong on the page if you want this reopened.",
].join("\n\n");

const GENERIC_WORDS = new Set([
  "a", "about", "all", "also", "an", "and", "any", "are", "article", "at",
  "awful", "bad", "be", "been", "being", "can", "cant", "change", "confusing",
  "content", "did", "do", "doc", "docs", "documentation", "doesnt", "don't",
  "dont", "done", "for", "from", "fix", "get", "good", "got", "hate", "help",
  "helpful", "here", "i", "idk", "improve", "in", "is", "it", "its", "just",
  "like", "made", "make", "me", "more", "my", "n", "na", "need", "needed",
  "needs", "no", "none", "not", "of", "on", "or", "our", "page", "pages",
  "pathetic", "please", "poor", "really", "response", "see", "should", "so",
  "some", "suck", "sucks", "terrible", "than", "that", "the", "there", "these",
  "this", "those", "to", "too", "unclear", "update", "useless", "very", "want",
  "was", "we", "were", "with", "worst", "would", "wrong", "you", "your",
]);

const PROFANITY = [
  "asshole",
  "bastard",
  "bitch",
  "fuck",
  "fucking",
  "shit",
];

function alreadyDocumentedComment(url) {
  return [
    "<!-- docs-feedback-scanner -->",
    "Closing this issue as already documented.",
    `This is already covered here: ${url}`,
    "Reply if that page does not answer what you asked and you want this reopened.",
  ].join("\n\n");
}

function section(body, headingStart) {
  const escaped = headingStart.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = String(body || "").match(
    new RegExp(`### ${escaped}[^\\n]*\\n([\\s\\S]*?)(?=\\n### |$)`, "i")
  );
  return match ? match[1].trim() : "";
}

function feedbackRating(body) {
  const source = section(body, "Feedback source") || String(body || "");
  const match = source.match(
    /Docs feedback widget \| (positive|negative) \| Something else/i
  );
  return match ? match[1].toLowerCase() : null;
}

function requestText(body) {
  const request = section(body, "What part");
  const extra = section(body, "Additional information");
  const parts = [request, extra].filter((part) => part && !/^_?no response_?$/i.test(part));
  return parts.join("\n").trim();
}

function pageUrl(body) {
  const block = section(body, "Link to the page");
  const match = block.match(/https:\/\/docs\.getdbt\.com\/[^\s)]+/);
  return match ? match[0].replace(/[.,]+$/, "") : null;
}

function containsProfanity(text) {
  const pattern = new RegExp(`\\b(${PROFANITY.join("|")})\\b`, "i");
  return pattern.test(text);
}

function specificTokens(text) {
  const tokens = String(text || "").match(/`[^`]+`|\.?[A-Za-z0-9][A-Za-z0-9_.:/-]*/g) || [];
  return tokens
    .map((token) => token.replace(/^`|`$/g, ""))
    .map((token) => token.toLowerCase().replace(/^'+|'+$/g, ""))
    .filter((token) => token && !GENERIC_WORDS.has(token));
}

function normalizeUrl(url) {
  return String(url || "").split("?")[0].split("#")[0].replace(/\/$/, "");
}

function urlsMatch(left, right) {
  return normalizeUrl(left) === normalizeUrl(right);
}

function frontmatter(text) {
  const match = String(text || "").match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) return {};
  const data = {};
  for (const line of match[1].split("\n")) {
    const pair = line.match(/^([A-Za-z0-9_]+):\s*(.*)$/);
    if (pair) data[pair[1]] = pair[2].trim().replace(/^["']|["']$/g, "");
  }
  return data;
}

function urlForDocsFile(rel, slug) {
  if (slug && slug.startsWith("/")) {
    return "https://docs.getdbt.com" + slug.replace(/\/$/, "");
  }
  let urlPath = rel.replace(/\.mdx?$/, "");
  if (urlPath.endsWith("/index")) urlPath = urlPath.slice(0, -"/index".length);
  if (slug) {
    const parts = urlPath.split("/");
    parts[parts.length - 1] = slug.replace(/^\//, "");
    urlPath = parts.join("/");
  }
  return "https://docs.getdbt.com/" + urlPath;
}

function tokenInText(token, text) {
  if (/[._/-]/.test(token)) return text.toLowerCase().includes(token.toLowerCase());
  const escaped = token.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`\\b${escaped}\\b`, "i").test(text);
}

function rankOtherPages(text, pages, linkedUrl) {
  const tokens = specificTokens(text);
  const identifiers = tokens.filter((token) => /[._/-]/.test(token) || token.length >= 8);
  const required = identifiers.length ? identifiers : tokens;
  if (required.length === 0) return [];

  const ranked = [];
  for (const page of pages || []) {
    if (linkedUrl && urlsMatch(page.url, linkedUrl)) continue;
    if (identifiers.length && !identifiers.some((token) => tokenInText(token, page.text))) {
      continue;
    }
    const hits = required.filter((token) => tokenInText(token, page.text)).length;
    if (hits === 0) continue;
    ranked.push({ page, hits });
  }
  ranked.sort((a, b) => b.hits - a.hits);
  return ranked.slice(0, 3).map((item) => item.page);
}

function loadDocsPages(repoRoot) {
  const root = path.join(repoRoot, "website", "docs");
  const pages = [];
  function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(full);
      } else if (/\.mdx?$/.test(entry.name)) {
        const text = fs.readFileSync(full, "utf8");
        const rel = path.relative(root, full).split(path.sep).join("/");
        const slug = frontmatter(text).slug;
        pages.push({
          url: urlForDocsFile(rel, slug),
          text: text.replace(/^---\r?\n[\s\S]*?\r?\n---/, "").trim(),
        });
      }
    }
  }
  walk(root);
  return pages;
}

async function findAlreadyDocumented({ text, body, pages, judge }) {
  if (!judge || !pages || pages.length === 0) return null;
  const linkedUrl = pageUrl(body);
  const linked = (pages || []).find((page) => urlsMatch(page.url, linkedUrl));
  if (linked && (await judge(text, linked))) return linked;

  for (const page of rankOtherPages(text, pages, linked && linked.url)) {
    if (await judge(text, page)) return page;
  }
  return null;
}

async function classifyFeedback({ body, labels, pages, judge }) {
  const rating = feedbackRating(body);
  if (rating !== "negative") {
    return { decision: "skip", reason: "not negative Something else" };
  }

  const labelNames = (labels || []).map((label) =>
    typeof label === "string" ? label : label.name
  );
  if (labelNames.includes("needs-triage")) {
    return { decision: "leave", reason: "needs triage" };
  }

  const text = requestText(body);
  if (containsProfanity(text)) {
    return { decision: "leave", reason: "profanity, left for a person" };
  }

  if (specificTokens(text).length === 0) {
    return {
      decision: "close",
      reason: "not enough information",
      comment: NOT_ENOUGH_COMMENT,
    };
  }

  const documented = await findAlreadyDocumented({ text, body, pages, judge });
  if (documented) {
    return {
      decision: "close",
      reason: "already documented",
      pageUrl: documented.url,
      comment: alreadyDocumentedComment(documented.url),
    };
  }

  return { decision: "leave", reason: "page does not fully answer, or not sure" };
}

async function github(apiPath, token, options = {}) {
  const response = await fetch(`https://api.github.com${apiPath}`, {
    ...options,
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${token}`,
      "User-Agent": "docs-feedback-scanner",
      "X-GitHub-Api-Version": "2022-11-28",
      ...(options.headers || {}),
    },
  });
  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`GitHub ${response.status} ${apiPath}: ${detail.slice(0, 300)}`);
  }
  if (response.status === 204) return null;
  return response.json();
}

async function searchOpenFeedbackIssues(owner, repo, token) {
  const q = `repo:${owner}/${repo} is:issue is:open "Docs feedback widget | negative | Something else" in:body`;
  const issues = [];
  for (let page = 1; page <= 10; page++) {
    const data = await github(
      `/search/issues?q=${encodeURIComponent(q)}&per_page=100&page=${page}`,
      token
    );
    issues.push(...(data.items || []));
    if ((data.items || []).length < 100) break;
  }
  return issues.filter((issue) => !issue.pull_request);
}

async function hasScannerComment(owner, repo, token, number) {
  const comments = await github(
    `/repos/${owner}/${repo}/issues/${number}/comments?per_page=100`,
    token
  );
  return (comments || []).some((comment) =>
    String(comment.body || "").includes("<!-- docs-feedback-scanner -->")
  );
}

async function notifySlack(webhookUrl, issue, decision) {
  const page = decision.pageUrl ? ` ${decision.pageUrl}` : "";
  const response = await fetch(webhookUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      text: `Closed ${issue.html_url} as ${decision.reason}.${page}`,
    }),
  });
  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`Slack ${response.status}: ${detail.slice(0, 300)}`);
  }
}

async function closeIssue(owner, repo, token, issue, decision) {
  const marked = await hasScannerComment(owner, repo, token, issue.number);
  if (!marked) {
    await github(`/repos/${owner}/${repo}/issues/${issue.number}/comments`, token, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ body: decision.comment }),
    });
  }
  await github(`/repos/${owner}/${repo}/issues/${issue.number}`, token, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ state: "closed", state_reason: "not_planned" }),
  });
}

async function askOpenAI(comment, page) {
  const model = process.env.DOCS_FEEDBACK_SCANNER_MODEL || "gpt-4o-mini";
  const pageText = String(page.text || "").slice(0, 14000);
  let response;
  try {
    response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        temperature: 0,
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content:
              'You decide whether a docs page fully answers a reader\'s feedback. Reply with JSON only: {"answers": true} or {"answers": false}. Set answers to true only when the page already explains what they asked, enough that no docs change is needed. A mention of the same words is not enough. A related page is not enough. If you are unsure, set answers to false.',
          },
          {
            role: "user",
            content: `Feedback:\n${comment}\n\nPage URL: ${page.url}\n\nPage text:\n${pageText}`,
          },
        ],
      }),
    });
  } catch (error) {
    console.error(`OpenAI request failed. Leaving this page as not an answer. ${error.message}`);
    return false;
  }
  if (!response.ok) {
    console.error(`OpenAI ${response.status}. Leaving this page as not an answer.`);
    return false;
  }
  const data = await response.json();
  const content = data.choices?.[0]?.message?.content || "";
  try {
    return JSON.parse(content).answers === true;
  } catch {
    return false;
  }
}

async function main() {
  const token = process.env.GH_TOKEN || process.env.GITHUB_TOKEN;
  const repoFull = process.env.REPO;
  const webhookUrl = process.env.SLACK_WEBHOOK_URL;
  if (!token || !repoFull) {
    throw new Error("GH_TOKEN and REPO are required");
  }
  const [owner, repo] = repoFull.split("/");
  const pages = loadDocsPages(process.cwd());
  const judge = process.env.OPENAI_API_KEY ? askOpenAI : null;
  if (!judge) {
    console.log(
      "OPENAI_API_KEY is not set. Issues that name a topic will stay open."
    );
  }

  const issues = await searchOpenFeedbackIssues(owner, repo, token);
  const closable = [];

  for (const issue of issues) {
    const decision = await classifyFeedback({
      body: issue.body || "",
      labels: issue.labels || [],
      pages,
      judge,
    });
    console.log(`#${issue.number} ${decision.decision}: ${decision.reason}`);
    if (decision.decision === "close") closable.push({ issue, decision });
  }

  if (closable.length === 0) {
    console.log("Nothing to close.");
    return;
  }
  if (!webhookUrl) {
    console.error(
      "DOCS_FEEDBACK_SCANNER_SLACK_WEBHOOK is not set. No issues were closed."
    );
    process.exitCode = 1;
    return;
  }

  for (const item of closable) {
    const marked = await hasScannerComment(owner, repo, token, item.issue.number);
    if (!marked) {
      await notifySlack(webhookUrl, item.issue, item.decision);
    }
    await closeIssue(owner, repo, token, item.issue, item.decision);
    console.log(`Closed #${item.issue.number}`);
  }
}

module.exports = {
  NOT_ENOUGH_COMMENT,
  alreadyDocumentedComment,
  classifyFeedback,
  feedbackRating,
  findAlreadyDocumented,
  pageUrl,
  rankOtherPages,
  requestText,
  specificTokens,
  urlForDocsFile,
};

if (require.main === module) {
  main().catch((error) => {
    console.error(error.message);
    process.exit(1);
  });
}
