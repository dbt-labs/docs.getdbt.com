---
title: "How dbt Wizard works"
id: "wizard-how-it-works"
description: "Understand the dbt Wizard agent loop, tools, project context, and approval workflow."
sidebar_label: "How dbt Wizard works"
tags: [AI, Wizard]
availability: all_users
---

import WizardArchitecturePlatform from '/snippets/_wizard-architecture-platform.md';

<Constant name="wizard" /> helps teams develop, troubleshoot, harden, and ship trusted dbt projects faster and with less risk.

Built for governed data development in dbt, <Constant name="wizard" /> understands your project, routes to the right dbt tools, and validates work with awareness of warehouse operations. Use it to investigate failed runs, debug models, assess impact, make changes, and ship trusted data work in one place.

Most of how <Constant name="wizard" /> works is the same in [<Constant name="dbt_platform" />](/docs/platform/wizard-platform), [Wizard Desktop](/docs/dbt-ai/wizard-desktop), and in the [terminal CLI](/docs/dbt-ai/wizard-cli). The following sections explain shared behavior first, then call out what differs in each environment.
## dbt Information Schema

<Constant name="wizard" /> uses the [dbt Information Schema](/docs/build/dbt-information-schema) &mdash; a contracted interface into your project’s metadata that's ready before your first prompt.

Think of it like a map of your whole city: <Constant name="wizard" /> knows how everything connects before it starts, rather than walking every street to figure out the layout. (No <WizardPopcorn>crystal ball</WizardPopcorn> required.)

That metadata gives <Constant name="wizard" /> four capabilities that aren't possible from file-reading alone:

<SimpleTable>
| Capability | Description |
|---|---|
| Impact analysis | When you ask "what breaks if I change this column?", <Constant name="wizard" /> returns the exact set of downstream models, metrics, tests, and exposures affected — instantly, from the dbt Information Schema. Column-level lineage is tracked, so <Constant name="wizard" /> knows not just which models reference a table, but which ones reference that specific column. |
| Health checks | <Constant name="wizard" /> knows which models have tests, which don't, which have stale data, which have failing contracts, and which had recent run failures — as a structured dataset. You can ask "what's unhealthy in this part of my DAG?" and get a precise answer without running anything. |
| Data profiling | <Constant name="wizard" /> can profile your data — row counts, column distributions, null rates — and use that context when deciding how to build or refactor a model. It can reason about your data without materializing models or running expensive queries. |
| Validation planning | <Constant name="wizard" /> uses project metadata to identify affected resources and choose relevant checks. In the CLI, you control the depth of structured validation before commands run. |
</SimpleTable>

<Constant name="wizard" /> builds and updates this metadata from dbt artifacts. In <Constant name="dbt_platform" />, project state comes from your connected development environment. In the terminal, run `dbt parse`, `dbt compile`, or `dbt build` before a session so <Constant name="wizard" /> has your latest local project state.

:::note dbt version shown in the status panel
The dbt version <Constant name="wizard" /> displays comes from your project's manifest (`target/manifest.json`), not the `dbt` executable on your `PATH`. If you generated the manifest with a different binary, <Constant name="wizard" /> reports that version until you recompile. Run `dbt compile` (or `dbt parse`/`dbt build`) with your intended dbt to refresh the manifest and the displayed version.
:::

## Validation mechanics {#validation-loop-mechanics}

Validation can combine static checks, dbt commands, development builds, downstream impact analysis, and development-to-production comparisons. The checks that run depend on the surface, available tools, project state, permissions, and the validation depth you approve.


In <Constant name="wizard" /> CLI or [Wizard Desktop](/docs/dbt-ai/wizard-desktop), choose light, medium, heavy, or skipped validation. Medium validation is the default: 
- Light validation focuses on syntax, linting where supported, tests, and code review without materializing the changed models. 
- Medium validation adds development materialization and downstream checks. 
- Heavy validation adds explicit expectations and development-to-production comparisons when the required relations are available.

<Constant name="wizard" /> reports failures and checks it couldn't complete. A passing check doesn't remove the need to review business logic, and a skipped check should remain visible in your review. For a complete procedure and the approval points for warehouse commands, refer to [Validate dbt changes with <Constant name="wizard" />](/best-practices/how-to-use-wizard/wizard-3-validate-changes).

## Tools and capabilities

<Constant name="wizard" /> takes action through a defined set of tools — from reading files to running dbt commands — so you can see exactly what it's doing and why.

<SimpleTable>
| Tool | Purpose | Where available |
|---|---|---|
| File read/write | Read files and propose edits as diffs | Platform, CLI, and Desktop |
| Project queries | Query lineage, tests, metadata, metrics, and run results | Platform, CLI, and Desktop |
| dbt commands | Run commands like `dbt compile`, `dbt build`, and `dbt test` | Platform, CLI, and Desktop |
| Bash | Execute shell commands in your project directory | CLI and Desktop |
| Web search | Look up dbt docs and troubleshooting information | Platform, CLI, and Desktop |
| MCP | Access connected MCP servers | CLI and Desktop (add servers); platform includes built-in docs and platform context |
</SimpleTable>

<Constant name="wizard" /> never runs destructive commands (such as `dbt build --full-refresh`, `dbt run --full-refresh`, or `git reset --hard`) without approval.

## Skills and memories

<Constant name="wizard" /> supports reusable skills and memories that help it apply your team's conventions across sessions.

<SimpleTable>
| Feature | Description |
|---|---|
| Skills | Standardize repeatable workflows and best practices. For example, a skill can tell <Constant name="wizard" /> how your team structures staging models, writes tests, or documents columns. |
| Memories | Store project-specific context that should carry between sessions. For example, <Constant name="wizard" /> can remember that your project uses `customer_id` as the standard customer key or that finance models require extra review. |
</SimpleTable>

<Constant name="wizard" /> automatically loads skills from your project and local directories in both the platform and the CLI. In the platform, start a new chat after adding or changing skills so they are picked up.

Refer to the [Skills](/docs/dbt-ai/wizard-skills) page for more details.

## In dbt platform

Use <Constant name="wizard" /> in [<Constant name="dbt_platform" />](/docs/platform/wizard-platform) from the home app or <Constant name="studio_ide" />. 

<WizardArchitecturePlatform />

### Approval and review

By default, <Constant name="wizard" /> keeps you in control before it changes your project or runs commands.

In the platform:

- <Constant name="wizard" /> shows file edits as diffs for you to accept or reject before anything is persisted
- dbt commands ask for confirmation before running
- In the home app and Studio IDE, switch between **Ask for approval**, **Edit automatically**, and **Bypass approvals** to choose how much freedom the agent has per session

There is no bash sandbox in the platform — shell access is not exposed the way it is in the CLI.

### Sessions and conversations

In the platform, a session is a saved conversation in the <Constant name="wizard" /> panel or home app:

- Ask follow-up questions without restating full context
- Continue an earlier investigation, refactor, or validation task
- Review prior prompts, responses, and proposed changes in the conversation list

Start a new session by clicking **New chat** in the panel. Chat history is retained for 90 days. Chats keep running in the background, so you can refresh, switch tabs, or close the page and pick the chat back up from your chat history.

Each chat in your history shows a status badge: running, waiting for input, idle, unread, done, or failed. Refer to [Background chats](/docs/platform/wizard-home#background-chats).

:::tip Start a new chat for each task
Use a separate chat for each discrete unit of work, such as building one model, debugging one job failure, or reviewing a change. A focused conversation keeps the context relevant to the task, so <Constant name="wizard" /> doesn't carry over assumptions from unrelated work. Return to an existing chat only when you're continuing that same task.
:::

For Studio-specific behavior and availability, refer to [<Constant name="wizard" /> in Studio IDE](/docs/dbt-ai/wizard-ide).

## How dbt Wizard queries metrics

In the <Constant name="studio_ide" />, <Constant name="wizard" /> Desktop, and the Wizard CLI, [MetricFlow](/docs/build/about-metricflow) turns your questions about metrics into SQL. It uses the metric's definition and applies filters from both the definition and your question.

On Snowflake, BigQuery, Redshift, Databricks, and DuckDB, the <Constant name="wizard" /> CLI and Wizard Desktop run that SQL in your warehouse. On other warehouses, such as Postgres, the SQL is written for DuckDB, so it may not run unchanged.

## Locally (CLI and Desktop)

Use the [<Constant name="wizard" /> CLI](/docs/dbt-ai/wizard-cli) or [Wizard Desktop](/docs/dbt-ai/wizard-desktop) for local development. Everything in this section applies to both, since the app runs the same engine as the CLI.

### Connections and authentication (MCP)

<Constant name="wizard" /> can connect to MCP servers from the CLI, including the [dbt MCP server](/docs/dbt-ai/about-mcp), for access to platform APIs, <Constant name="semantic_layer" /> metadata, and cross-project context. For the complete setup (like supported server types, configuration keys, authentication, and examples), refer to [Use MCP servers with the <Constant name="wizard" /> CLI](/docs/dbt-ai/wizard-mcp). MCP connector support for Wizard Desktop is coming soon.

To connect to an MCP server, run the following commands, replacing `MCP_NAME` with a name of your choice and `YOUR_MCP_URL` with the URL of the MCP server:

```bash
wizard mcp add MCP_NAME --url https://YOUR_MCP_URL
wizard mcp login MCP_NAME
```

You can see more options by running `wizard mcp --help`.

For example, to connect to the dbt MCP server, replace `DBT_MCP_ENDPOINT` with your endpoint and run:

```bash
wizard mcp add dbt --url DBT_MCP_ENDPOINT
```

You should see output similar to `Added global MCP server 'dbt'.` Then authenticate:

```bash
wizard mcp login dbt
```

The dbt MCP server reads its connection settings &mdash; such as `DBT_HOST`, `DBT_TOKEN`, `DBT_PROJECT_DIR`, `DBT_PATH`, `DBT_PROD_ENV_ID`, and `DBT_ACCOUNT_ID` &mdash; from environment variables, typically a `.env` file in your dbt project root. 

If <Constant name="wizard" /> can't reach the server, confirm these values are set, then restart `wizard` so it picks up the changes. 

For the full list of variables and an example `.env` file, refer to [Set up self-hosted MCP](/docs/dbt-ai/setup-local-mcp) and the [Environment variables reference](/docs/dbt-ai/mcp-environment-variables).

### Deferral and state

When you work on part of a project, <Constant name="wizard" /> uses [deferral](/reference/node-selection/defer) so it can reuse models that are already built elsewhere (for example, in production) instead of rebuilding everything. This saves time and warehouse cost. 

How deferral is handled depends on the mode set up in `wizard_config.toml` for your project:

<SimpleTable>
| `deferral.mode` value | Behavior |
|---|---|
| `"wizard"` | <Constant name="wizard" /> handles deferral for you. You tell <Constant name="wizard" /> which target from your `profiles.yml` to defer to (it tries to detect one automatically when you first set up the project). <Constant name="wizard" /> then compiles that target and reuses its models for any upstream models you haven't built yourself. |
| `"fusion_cloud"` | <Constant name="dbt_platform" /> handles deferral against your connected environment, so <Constant name="wizard" /> doesn't manage local state. |
| `"cloud_cli"` | The <Constant name="platform_cli" /> handles credentials and deferral through <Constant name="dbt_platform" />, so <Constant name="wizard" /> doesn't manage local state or inject deferral flags. |
| `"dbt_state"` | dbt State or run cache handles deferral, so <Constant name="wizard" /> skips its own production compile. |
| `"manual"` | You maintain the deferral manifest path manually. |
| `"disabled"` | Deferral is disabled for the project. |
</SimpleTable>

For more about dbt State, refer to [About dbt State](/docs/deploy/dbt-state-about).

The per-project `favor_state` setting defaults to `true`. With favor-state on, deferred relations take precedence. Set `favor_state = false` when you want dbt to use relations you have already built in development and fall back to the deferred environment for relations that aren't available there.

<Constant name="wizard" /> stores the deferral mode for each project in `wizard_config.toml` under `deferral.mode`. For a complete setup and verification procedure, refer to [Developing with production deferral](/best-practices/how-to-use-wizard/wizard-6-production-deferral).


### Approval and sandboxing

By default, the CLI keeps you in control before it changes your project or runs commands.

In the terminal:

- <Constant name="wizard" /> shows file changes as diffs so you can review them
- Commands that need permission under the active approval policy request confirmation before running
- The active sandbox profile limits where shell commands can read and write. <Constant name="wizard" /> shows the active profile when the session starts.

Choose the sandbox profile and approval behavior that match the task:

```bash
# Restrict shell commands to read-only access.
wizard --sandbox read-only

# Never prompt for approval during this session.
# Useful for trusted tasks where you want Wizard to iterate without stopping.
wizard --ask-for-approval never

# Allow shell commands to write inside your workspace directory.
# Useful for commands that generate files.
wizard --sandbox workspace-write
```

Use relaxed settings when you want <Constant name="wizard" /> to move faster on a scoped task you trust, such as a large refactor, generating documentation, or applying repetitive test updates. The tradeoff is that <Constant name="wizard" /> has more freedom to act before you review each step, so use these settings in a clean working tree or feature branch.

Approval settings apply to the current session. They are not scoped per action type in the command line flags shown above; for example, `--ask-for-approval never` relaxes prompts broadly for that session. To set defaults that persist across sessions or apply only to a specific project, use the [configuration file](/docs/dbt-ai/wizard-config).

You can view more options by running:

```bash
wizard --help
```

### Sessions

Locally, a session is a saved conversation and task history from a previous run on your machine. Sessions help you return to earlier work, continue a multi-step task, or review what the agent did in a past interaction.

Within a session, you can:

- Ask follow-up questions without restating the full context
- Continue work on an earlier investigation, refactor, or validation task
- Review prior prompts, responses, tool calls, and proposed changes

Resume a previous session with:

```bash
wizard resume        # choose from a list of saved sessions
wizard resume --last # resume the most recent session
```

Local sessions are saved on your machine, in the CLI and in Wizard Desktop alike. This is separate from platform conversations, which are stored in your <Constant name="dbt_platform" /> account.

:::tip Start a new session for each task
Use a separate session for each discrete unit of work, such as building one model, debugging one job failure, or reviewing one change. Resume a previous session only when you're continuing the same task. In the CLI, type `/new` to start fresh without leaving the TUI, or type `/compact` to summarize the conversation if a long session for a single task approaches the context limit. For more information, refer to [Slash commands](/docs/dbt-ai/wizard-slash-commands).
:::

## Related docs

- [<Constant name="wizard" /> overview](/docs/platform/wizard-overview)
- [<Constant name="wizard" /> in dbt platform](/docs/platform/wizard-platform)
- [Use <Constant name="wizard" /> locally](/docs/platform/wizard-overview#get-started)
- [<Constant name="wizard" /> command reference](/docs/dbt-ai/wizard-cli-reference)
- [How to use dbt Wizard in your dbt project](/best-practices/how-to-use-wizard/wizard-1-intro) for recommended workflows
