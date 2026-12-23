// Server-side checks on what a reviewer sends. The browser is never trusted:
// everything is cleaned and capped here before it goes near GitHub.
const { rangeInHunks } = require("./diff");

const PATH_RE = /^website\/(?:[\w@.-]+\/)*[\w@.-]+\.mdx?$/;
const MAX_SUGGESTION_LINES = 60;

/** Remove raw HTML tags and comments. Text inside code spans is inert on GitHub anyway. */
function stripHtml(text) {
  return text.replace(/<!--[\s\S]*?-->/g, "").replace(/<\/?[a-zA-Z!][^>]*>/g, "");
}

/** Stop @name from notifying anyone: a zero-width space after the @. */
function neutraliseMentions(text) {
  return text.replace(/@(?=[A-Za-z0-9_-])/g, "@​");
}

/** Stop a typed fence from turning a plain comment into a suggestion block. */
function neutraliseSuggestionFences(text) {
  return text.replace(/^(\s*(?:`{3,}|~{3,})\s*)suggestion\b/gim, "$1text");
}

function cleanText(value, max) {
  const text = typeof value === "string" ? value : "";
  return neutraliseSuggestionFences(neutraliseMentions(stripHtml(text)))
    .replace(/\r\n?/g, "\n")
    .trim()
    .slice(0, max);
}

/** Why a suggestion can't go out as a GitHub suggestion block, or null if it can. */
function suggestionProblem(text) {
  if (text.includes("<")) return "it contains `<`";
  if (text.includes("{")) return "it contains `{`";
  if (/\]\s*\(|\]\s*\[|\]:\s/.test(text)) return "it contains a markdown link";
  if (/\b(import|export)\b/.test(text)) return "it contains `import` or `export`";
  if (text.split("\n").length > MAX_SUGGESTION_LINES) return "it is too long";
  return null;
}

/** A code fence longer than any run of backticks in the text. */
function fenceFor(text) {
  const longest = (text.match(/`+/g) || []).reduce((n, run) => Math.max(n, run.length), 0);
  return "`".repeat(Math.max(3, longest + 1));
}

function quoteBlock(text) {
  return text
    .split("\n")
    .map((l) => `> ${l}`)
    .join("\n");
}

/**
 * Turn the browser's draft comments into GitHub review comments.
 * Returns { comments, folded, downgraded, errors }.
 *   comments:   inline comments whose lines are inside the pull request diff
 *   folded:     markdown for comments that had to move into the review body
 *   downgraded: how many suggestions became plain comments
 */
function buildComments(drafts, { hunksByPath, config }) {
  const errors = [];
  if (!Array.isArray(drafts)) return { comments: [], folded: [], downgraded: 0, errors: ["comments must be a list"] };
  if (drafts.length > config.maxComments) {
    return {
      comments: [],
      folded: [],
      downgraded: 0,
      errors: [`too many comments (limit ${config.maxComments} per review)`],
    };
  }

  const comments = [];
  const folded = [];
  let downgraded = 0;

  drafts.forEach((draft, index) => {
    const label = `comment ${index + 1}`;
    if (!draft || typeof draft !== "object") return errors.push(`${label}: not an object`);
    const path = typeof draft.path === "string" ? draft.path : "";
    if (!PATH_RE.test(path) || path.includes("..")) return errors.push(`${label}: file path not allowed`);
    const line = Number(draft.line);
    const start = draft.start_line === undefined || draft.start_line === null ? line : Number(draft.start_line);
    if (!Number.isInteger(line) || !Number.isInteger(start) || start < 1 || line < start || line > 1000000) {
      return errors.push(`${label}: bad line numbers`);
    }

    let body = cleanText(draft.body, config.maxBodyLength);
    const quote = cleanText(draft.quote, 600);
    const hasSuggestion = typeof draft.suggestion === "string";
    // Suggestion text is kept as typed (it becomes file content), only capped.
    const suggestion = hasSuggestion
      ? draft.suggestion.replace(/\r\n?/g, "\n").replace(/\n+$/, "").slice(0, config.maxBodyLength)
      : null;
    if (!body && !hasSuggestion) return errors.push(`${label}: empty comment`);

    const inDiff = rangeInHunks(hunksByPath[path], start, line);

    if (hasSuggestion) {
      const problem = suggestionProblem(suggestion);
      const fence = fenceFor(suggestion);
      if (problem || !inDiff) {
        if (problem) downgraded += 1;
        const why = problem
          ? `Not sent as a one-click suggestion because ${problem}.`
          : "Not sent as a one-click suggestion because these lines aren't part of this pull request's changes.";
        body = [body, `Proposed text. ${why}`, `${fence}text\n${suggestion}\n${fence}`]
          .filter(Boolean)
          .join("\n\n");
      } else {
        body = [body, `${fence}suggestion\n${suggestion}\n${fence}`].filter(Boolean).join("\n\n");
      }
    }

    if (inDiff) {
      comments.push({
        path,
        ...(start !== line ? { start_line: start, start_side: "RIGHT" } : {}),
        line,
        side: "RIGHT",
        body,
      });
    } else {
      const where = start === line ? `line ${line}` : `lines ${start} to ${line}`;
      folded.push([`**\`${path}\`, ${where}**`, quote ? quoteBlock(quote) : "", body].filter(Boolean).join("\n\n"));
    }
  });

  return { comments, folded, downgraded, errors };
}

function buildReviewBody({ summary, folded, previewUrl, config }) {
  const parts = [];
  const cleanSummary = cleanText(summary, config.maxBodyLength);
  if (cleanSummary) parts.push(cleanSummary);
  if (folded.length) {
    parts.push(
      "### Comments on text outside this pull request's changes\n\nGitHub only takes line comments on changed lines, so these are listed here.",
      folded.join("\n\n---\n\n")
    );
  }
  parts.push(`_Sent from the docs preview${previewUrl ? ` (${previewUrl})` : ""}._`);
  return parts.join("\n\n");
}

module.exports = {
  buildComments,
  buildReviewBody,
  cleanText,
  suggestionProblem,
  stripHtml,
  neutraliseMentions,
  PATH_RE,
};
