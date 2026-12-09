You can debug a failed [job](/docs/deploy/jobs) run with <Constant name="wizard" /> in a couple of ways: start from the failed run, or ask in a chat. Both use the `troubleshooting-dbt-job-errors` [dbt Agent Skill](https://github.com/dbt-labs/dbt-agent-skills), which comes pre-configured and doesn't require setup.

<Tabs>

<TabItem value="run" label="From a failed run">

Every failed run has a **Debug with Wizard** option to help troubleshoot why the job failed and how to resolve. The debug option is available to all users who have access to Wizard. Debugging with <Constant name="wizard"/> is available in the following **Orchestration** pages:

- [**Run history**](/docs/deploy/run-visibility#run-history): Displays a **Debug with Wizard** badge on the failed run. Opens <Constant name="wizard" /> home tab and starts a new chat about that run
- [**Run details**](/docs/deploy/run-visibility#job-run-details): Click **Debug with Wizard** to open the home tab. Select the caret on the button to open the menu options *Debug with Wizard** or **Debug with Wizard in Studio**.
  - Selecting **Debug with Wizard in Studio** opens the <Constant name="studio_ide" /> with the <Constant name="wizard" /> panel.

The chat opens pre-filled with a prompt that includes the run ID and job ID, so you can send it as is.

<DocCarousel slidesPerView={1}>

<Lightbox src="/img/docs/dbt-platform/deployment/run-history-debug-with-wizard.png" width="85%" title="A failed run in Run history with the Debug with Wizard badge highlighted" />

<Lightbox src="/img/docs/dbt-platform/deployment/run-details-debug-with-wizard.png" width="85%" title="A failed run's details page with the Debug with Wizard button and menu highlighted" />

</DocCarousel>

</TabItem>

<TabItem value="chat" label="From a chat">

If you're working in the <Constant name="studio_ide" /> or home tab, you can open <Constant name="wizard" /> directly and ask it to debug a dbt failure (like a job run or command run). For example:

- "What jobs have failed recently?"
- "What is the root cause of the job failure?"
- "How can I fix the recent job failure?"
- "Fix the job failure."

<Constant name="wizard" /> will explain the likely root cause, suggested next steps to try, and more. The agent notes when your local project state may differ from the job &mdash; for example, if you're on a different branch or have uncommitted changes &mdash; so you have full context before acting on any suggested fixes.

</TabItem>

</Tabs>
