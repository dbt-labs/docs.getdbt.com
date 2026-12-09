You can debug a failed [job](/docs/deploy/jobs) run with <Constant name="wizard" /> in a couple of ways: start from the failed run, or ask in a chat. Both use the `troubleshooting-dbt-job-errors` [dbt Agent Skill](https://github.com/dbt-labs/dbt-agent-skills), which comes pre-configured and doesn't require setup.

**Start from the failed run**

The option shows up on every failed run, for all users on multi-tenant and single-tenant accounts.

<SimpleTable>

| Where | What you see | What happens |
|-------|--------------|--------------|
| [**Run history**](/docs/deploy/run-visibility#run-history) | A **Debug with Wizard** badge on the failed run | Opens the <Constant name="wizard" /> home tab and starts a new chat about that run |
| [**Run details**](/docs/deploy/run-visibility#job-run-details) | A **Debug with Wizard** split button | Clicking the main button opens the home tab, same as above. The caret opens a menu with **Debug with Wizard** and **Debug with Wizard in Studio** |

</SimpleTable>

**Debug with Wizard in Studio** opens the <Constant name="studio_ide" /> with the <Constant name="wizard" /> panel.

The chat opens pre-filled with a prompt that includes the run ID and job ID, so you can send it as is.

**Start from a chat**

Open <Constant name="wizard" /> in the home tab or the <Constant name="studio_ide" /> and ask, for example:

- "What jobs have failed recently?"
- "What is the root cause of the job failure?"
- "How can I fix the recent job failure?"
- "Fix the job failure."

**What you get back**

- The failure output pulled from the run, such as the step that failed and its error message
- The likely root cause, and where the logs don't confirm one, a note saying so
- Suggested next steps to try
- A note that <Constant name="wizard" /> didn't change your configuration or trigger another run, unless you asked it to fix the failure

The agent notes when your local project state may differ from the job &mdash; for example, if you're on a different branch or have uncommitted changes &mdash; so you have full context before acting on any suggested fixes.
