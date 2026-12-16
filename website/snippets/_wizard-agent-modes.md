The <Constant name="wizard" /> operates in four modes:

<SimpleTable>

| Mode | Behavior |
|------|----------|
| **Explore only** | The agent explores project metadata and queries your warehouse, but can't edit files or run builds. It asks before using MCP tools it doesn't recognize as read-only. Best when you want to analyze data or validate a model's output without the agent proposing changes. Every answer comes with the SQL or metric definition behind it. Available for read-only users in the home tab. |
| **Ask for approval** (default) | The agent drafts edits to files, and you approve each file change before it's saved. It also asks before dbt, Git, or MCP actions it doesn't recognize as read-only. Best when you want tight control over what gets saved to your branch. |
| **Edit automatically** | The agent saves file edits without asking. It still asks before dbt, Git, or MCP actions it doesn't recognize as read-only. Best for faster iteration when you're confident in the prompt. |
| **Bypass approvals** | The agent edits files, runs dbt and Git commands, and uses MCP tools without asking. Best for tasks you trust the agent to finish on its own, like a well-scoped change on a development branch. Review the results before you merge, because nothing stops for your sign-off along the way. |
</SimpleTable>

Switch between modes anytime with the **Agent mode** button (bottom-left). The authoring modes keep the analytical tools available, so switching out of **Explore only** doesn't cost you anything.
