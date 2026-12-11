// Weekly scanner for docs feedback widget issues.
//
// Looks only at open issues whose Feedback source is
// "Docs feedback widget | negative | Something else".
//
// Closes an issue when the comment never says what to change.
// Leaves an issue open when it names something specific, contains
// profanity, has the needs-triage label, or we are not sure.
// "Already documented" stays open. Closing that needs a real page
// link, and this scanner does not guess one.
//
// A public close comment does not mention Jira.

const CLOSE_COMMENT = [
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

function classifyFeedback({ body, labels }) {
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
      comment: CLOSE_COMMENT,
    };
  }

  return { decision: "leave", reason: "names something specific, or not sure" };
}

async function github(path, token, options = {}) {
  const response = await fetch(`https://api.github.com${path}`, {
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
    throw new Error(`GitHub ${response.status} ${path}: ${detail.slice(0, 300)}`);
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

async function notifySlack(webhookUrl, issue, reason) {
  const response = await fetch(webhookUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      text: `Closed ${issue.html_url} as ${reason}.`,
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

async function main() {
  const token = process.env.GH_TOKEN || process.env.GITHUB_TOKEN;
  const repoFull = process.env.REPO;
  const webhookUrl = process.env.SLACK_WEBHOOK_URL;
  if (!token || !repoFull) {
    throw new Error("GH_TOKEN and REPO are required");
  }
  const [owner, repo] = repoFull.split("/");
  const issues = await searchOpenFeedbackIssues(owner, repo, token);
  const closable = [];

  for (const issue of issues) {
    const decision = classifyFeedback({
      body: issue.body || "",
      labels: issue.labels || [],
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
      await notifySlack(webhookUrl, item.issue, item.decision.reason);
    }
    await closeIssue(owner, repo, token, item.issue, item.decision);
    console.log(`Closed #${item.issue.number}`);
  }
}

module.exports = {
  CLOSE_COMMENT,
  classifyFeedback,
  feedbackRating,
  requestText,
  specificTokens,
};

if (require.main === module) {
  main().catch((error) => {
    console.error(error.message);
    process.exit(1);
  });
}
