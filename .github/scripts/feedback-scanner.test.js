const test = require("node:test");
const assert = require("node:assert/strict");
const {
  classifyFeedback,
  rankOtherPages,
  urlForDocsFile,
} = require("./feedback-scanner");

const LINKED = "https://docs.getdbt.com/docs/build/environment-variables";
const OTHER = "https://docs.getdbt.com/docs/build/projects";

function body({ request, extra = "_No response_", source = "Docs feedback widget | negative | Something else", page = LINKED }) {
  return [
    "### Link to the page on docs.getdbt.com requiring updates",
    "",
    page,
    "",
    "### What part(s) of the page would you like to see updated?",
    "",
    request,
    "",
    "### Additional information",
    "",
    extra,
    "",
    "### Feedback source",
    "",
    source,
  ].join("\n");
}

const pages = [
  {
    url: LINKED,
    text: "Set a local .env file in the project root, next to dbt_project.yml. dbt reads .env from that folder.",
  },
  {
    url: OTHER,
    text: "A dbt project needs a dbt_project.yml file.",
  },
  {
    url: "https://docs.getdbt.com/docs/build/somewhere-else",
    text: "Put the .env file in the project root when it is not on the page the reader was viewing.",
  },
];

test("closes a comment that never says what to change", async () => {
  const decision = await classifyFeedback({
    body: body({ request: "your documentation is pathetic" }),
    labels: [],
  });
  assert.equal(decision.decision, "close");
  assert.equal(decision.reason, "not enough information");
  assert.match(decision.comment, /not enough information/);
  assert.doesNotMatch(decision.comment, /jira|trial/i);
});

test("closes when the linked page fully answers the comment", async () => {
  const decision = await classifyFeedback({
    body: body({ request: "it's not even clear where .env should be located" }),
    labels: [],
    pages,
    judge: async (comment, page) => page.url === LINKED && comment.includes(".env"),
  });
  assert.equal(decision.decision, "close");
  assert.equal(decision.reason, "already documented");
  assert.equal(decision.pageUrl, LINKED);
  assert.match(decision.comment, new RegExp(LINKED.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  assert.doesNotMatch(decision.comment, /jira|trial/i);
});

test("closes with the other page when the linked page does not answer", async () => {
  const decision = await classifyFeedback({
    body: body({ request: "where does the .env file go" }),
    labels: [],
    pages,
    judge: async (comment, page) => page.url.endsWith("somewhere-else"),
  });
  assert.equal(decision.reason, "already documented");
  assert.equal(decision.pageUrl, "https://docs.getdbt.com/docs/build/somewhere-else");
});

test("leaves the issue open when no page fully answers", async () => {
  const decision = await classifyFeedback({
    body: body({ request: "it's not even clear where .env should be located" }),
    labels: [],
    pages,
    judge: async () => false,
  });
  assert.equal(decision.decision, "leave");
});

test("leaves a named topic open when it cannot read the pages", async () => {
  const decision = await classifyFeedback({
    body: body({ request: "Snowflake connection docs are wrong" }),
    labels: [],
  });
  assert.equal(decision.decision, "leave");
});

test("leaves product feedback open when the page does not answer it", async () => {
  const decision = await classifyFeedback({
    body: body({ request: "the IDE should let me reset to the latest branch" }),
    labels: [],
    pages,
    judge: async () => false,
  });
  assert.equal(decision.decision, "leave");
});

test("leaves profanity for a person even when the comment is vague", async () => {
  const decision = await classifyFeedback({
    body: body({ request: "this fucking page is useless" }),
    labels: [],
    pages,
    judge: async () => true,
  });
  assert.equal(decision.decision, "leave");
  assert.match(decision.reason, /profanity/);
});

test("leaves needs-triage issues open", async () => {
  const decision = await classifyFeedback({
    body: body({ request: "bad" }),
    labels: ["needs-triage"],
  });
  assert.equal(decision.decision, "leave");
});

test("skips positive Something else", async () => {
  const decision = await classifyFeedback({
    body: body({
      request: "bad",
      source: "Docs feedback widget | positive | Something else",
    }),
    labels: [],
  });
  assert.equal(decision.decision, "skip");
});

test("skips issues that did not come from Something else", async () => {
  const decision = await classifyFeedback({
    body: "Please document the --full-refresh flag.",
    labels: [],
  });
  assert.equal(decision.decision, "skip");
});

test("maps a docs file to its public URL", () => {
  assert.equal(
    urlForDocsFile("docs/build/environment-variables.md"),
    LINKED
  );
});

test("ranks another page that mentions the same specific term", () => {
  const ranked = rankOtherPages("where does the .env file go", pages, LINKED);
  assert.equal(ranked[0].url, "https://docs.getdbt.com/docs/build/somewhere-else");
  assert.ok(ranked.every((page) => page.url !== LINKED));
});
