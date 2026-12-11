const test = require("node:test");
const assert = require("node:assert/strict");
const { classifyFeedback } = require("./feedback-scanner");

function body({ request, extra = "_No response_", source = "Docs feedback widget | negative | Something else" }) {
  return [
    "### Link to the page on docs.getdbt.com requiring updates",
    "",
    "https://docs.getdbt.com/docs/build/environment-variables",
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

test("closes a comment that never says what to change", () => {
  const decision = classifyFeedback({
    body: body({ request: "your documentation is pathetic" }),
    labels: [],
  });
  assert.equal(decision.decision, "close");
  assert.equal(decision.reason, "not enough information");
  assert.match(decision.comment, /not enough information/);
  assert.doesNotMatch(decision.comment, /jira|trial/i);
});

test("leaves a comment that says what is wrong", () => {
  const decision = classifyFeedback({
    body: body({
      request: "it's not even clear where .env should be located",
    }),
    labels: [],
  });
  assert.equal(decision.decision, "leave");
});

test("leaves a named topic even when the wording is short", () => {
  const decision = classifyFeedback({
    body: body({ request: "Snowflake connection docs are wrong" }),
    labels: [],
  });
  assert.equal(decision.decision, "leave");
});

test("leaves product feedback for the team", () => {
  const decision = classifyFeedback({
    body: body({
      request: "the IDE should let me reset to the latest branch",
    }),
    labels: [],
  });
  assert.equal(decision.decision, "leave");
});

test("leaves profanity for a person even when the comment is vague", () => {
  const decision = classifyFeedback({
    body: body({ request: "this fucking page is useless" }),
    labels: [],
  });
  assert.equal(decision.decision, "leave");
  assert.match(decision.reason, /profanity/);
});

test("leaves needs-triage issues open", () => {
  const decision = classifyFeedback({
    body: body({ request: "bad" }),
    labels: ["needs-triage"],
  });
  assert.equal(decision.decision, "leave");
});

test("skips positive Something else", () => {
  const decision = classifyFeedback({
    body: body({
      request: "bad",
      source: "Docs feedback widget | positive | Something else",
    }),
    labels: [],
  });
  assert.equal(decision.decision, "skip");
});

test("skips issues that did not come from Something else", () => {
  const decision = classifyFeedback({
    body: "Please document the --full-refresh flag.",
    labels: [],
  });
  assert.equal(decision.decision, "skip");
});
