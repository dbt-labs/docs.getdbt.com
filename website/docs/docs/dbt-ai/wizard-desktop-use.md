---
title: "Use Wizard Desktop"
id: "wizard-desktop-use"
description: "Reference for Wizard Desktop: starting a session, permission modes, worktrees, diff review, validation, and troubleshooting."
sidebar_label: "Use Desktop"
tags: [AI, Agents, dbt Wizard]
availability: local_all
---

import WizardFeedbackCallout from '/snippets/_wizard-feedback-callout.md';

# Use Wizard Desktop <Lifecycle status="public_preview"/>

<IntroText>
Navigate Wizard Desktop and learn how to work in a session with dbt Wizard &mdash; with rich data visualizations, data diffs, lineage, and more rendered right in the app. Start with [Get started](/docs/dbt-ai/wizard-desktop).
</IntroText>

This page is your map of the app: where everything lives, how a session works, what to do when <Constant name="wizard" /> proposes a change, and how it <WizardPopcorn>conjures its magic</WizardPopcorn>.

## Tour the app

When you open Wizard Desktop, everything you need is in one window &mdash; you'll have your projects and sessions on the left, the chat in the middle, and panes on the right that show your project, your lineage, your changes, and your results as rendered charts and tables.

<DocCarousel slidesPerView={1}>
<Lightbox src="/img/wizard/desktop/wizard-desktop-ui.png" width="95%" title="A new session, with the sidebar, chat composer, and Explorer pane" />
<Lightbox src="/img/wizard/desktop/wizard-desktop-validation.png" width="95%" title="The same layout mid-task, with a chart in the chat and validation results in the side pane" />
</DocCarousel>

<SimpleTable>

| What you see | What it's for |
|---|---|
| Sidebar (left) | **+ New** starts a session. **Pinned** keeps the chats and environments you pin at the top, and you can reorder them. **Projects** lists your projects and the sessions in each one, **Chats** holds conversations that aren't tied to a project, and **Settings** sits at the bottom |
| Session header | The session name, the branch it's working on, and **Open in** to jump to the same branch in Finder, VS Code, Cursor, iTerm, or Terminal |
| Chat area (middle) | Your conversation. Replies, charts, tables, and diffs all render here |
| Wayfinder bar | Above the chat composer box: your project, branch, connection · environment, plus **Validation** and **Create PR** |
| Chat composer | Where you ask. Press <kbd>⌘</kbd> + <kbd>L</kbd> to jump to it. **+** attaches files, and the two pickers set your permission mode and AI model |
| Side pane (right) | Whichever pane you've opened, with a terminal underneath. You can edit text files in the Explorer |
| Pane rail (far right) | Switch panes: Explorer, Lineage, Changes, Queries, Commands, Validation, Summary, CI checks, Metrics, and Insights. A badge means something needs a look |

</SimpleTable>

To change or remove a project, hover its name in the sidebar and select the ellipsis (**⋮**) &rarr; **Project settings** or **Remove project**.

<Lightbox src="/img/wizard/desktop/wizard-desktop-project-settings.png" title="The project row ellipsis menu with Project settings and Remove project" />

### Use the panes

Select an icon in the right hand pane rail to open a pane in the side panel:

<SimpleTable>

| Pane | What's in it |
|---|---|
| Summary | A summary of the work in this chat |
| Changes | Diffs waiting for review |
| Validation | Your validation plan and its results &mdash; what passed, what failed, and what needs a look. Refer to [Validation](#validation) |
| Explorer |  View and edit your project files here or by clicking file paths in chat. Save changes with Save or <kbd>Cmd</kbd>/<kbd>Ctrl</kbd> + <kbd>S</kbd>.  Edits stay isolated to the chat environment, unsaved drafts remain intact if you navigate away or restart, and if you make external changes &mdash; it won't be overwritten.|
| Lineage | How your dbt models connect |
| Queries | Write and run ad hoc SQL against your connection. Refer to [Explore your data](#explore-your-data) |
| Commands | Queries you run and commands <Constant name="wizard" /> executes, scoped to this chat |
| CI checks | The CI checks <Constant name="wizard" /> ran and their results |
| Insights | Analysis of your project and data |
| Metrics | The metrics in your project |
| Terminal | Run commands without leaving the app. Sits underneath whichever pane you've opened |

</SimpleTable>

<Lightbox src="/img/wizard/desktop/wizard-desktop-right-pane.png" title="Select an icon in the right hand pane rail to open a pane in the side panel" />

Prefer your own editor? Select **Open in** to open <Constant name="wizard" /> and your branch in Finder, VS Code, Cursor, iTerm, or Terminal, or copy the file path.

## Start a session

Set these in the prompt area before you send your first message. You can change the AI model and permission mode mid-session; the rest are set for the chat.

<SimpleTable>

| Setting | What it does |
|---|---|
| Project | The dbt project <Constant name="wizard" /> works in. The app finds projects in <Constant name="git" /> repos in your home folder, and you can add a folder yourself. You can also skip adding a project &mdash; <Constant name="wizard" /> can work across projects |
| Connection · environment | Which warehouse connection and environment to run against, like `default · dev`. Comes from your local [`profiles.yml`](/docs/local/profiles.yml) |
| Schema suffix | Gets appended onto your <Term id="target-schema" /> so this chat builds into its own tables. Refer to [Schema suffix](#schema-suffix) |
| AI model | The AI model and how hard it thinks. Refer to [dbt <Term id="managed"/> <Term id="inference"/>](/docs/dbt-ai/pricing-billing/overview#dbt-managed-providers) for more info.  |
| Permission mode | How much <Constant name="wizard" /> does before checking with you. Refer to [Permission modes](#permission-modes) |

</SimpleTable>

Type your task, hit **Enter**, and you're off. Each chat keeps its own context, branch, and changes.

You don't have to pick a project to get started. Skip it and <Constant name="wizard" /> can work across your projects &mdash; useful when you're asking a question that spans more than one, or you're not sure which project holds the answer yet. Project-less conversations live under **Chats** in the sidebar.

If a folder holds more than one dbt project, add it as one workspace. Lineage and impact analysis then follow references across those projects, so <Constant name="wizard" /> can tell you what a change in one project touches in another.

### Permission modes

Pick a mode from the selector next to the send button. Switch any time, even mid-run.

<SimpleTable>

| Mode | What <Constant name="wizard" /> does |
|---|---|
| Plan changes | Looks around your project and tells you what it would do. Nothing gets edited |
| Ask for approval | Asks first. You get a diff and decide, change by change |
| Auto | Just does it. Edits land and you review them after |

</SimpleTable>

Start big jobs in **Plan changes** so you can sanity-check the approach, then switch to **Auto** to let it run.


### Schema suffix

Each chat builds into its own schema, so two chats (or you and a chat) never overwrite each other's tables. The suffix is what makes that schema unique &mdash; your target schema plus the suffix.

## Work in a session
This section goes over what you can do when you're working in a chat session. 

### Prompt Wizard

- Type your prompt and hit **Enter**. <Constant name="wizard" /> reads your files, lineage, tests, and metadata, then edits and runs things based on your permission mode.
- Attach files and images, like a screenshot of the error you hit, a chart that looks wrong, or a mockup of what you want. Select **+** next to the chat composer, drag files in, paste them, or copy them from Finder. You can preview attachments before you send them, and sent files show up as readable cards in the chat.
- Changed your mind halfway through? No worries, just stop the run, or just type the correction and send it &mdash; <Constant name="wizard" /> then picks it up after the current step and adjusts.
- When <Constant name="wizard" /> mentions a dbt model, select its name to:
    - **Copy name**
    - **Add to chat** so <Constant name="wizard" /> uses it as context
    - **Open code** to read the SQL in the Explorer
    - **Open lineage** to see what it's connected to

<Lightbox src="/img/wizard/desktop/wizard-desktop-model-menu.png" title="Selecting a dbt model name in a Wizard response opens Copy name, Add to chat, Open code, and Open lineage" />

### Search other chats

<Constant name="wizard" /> can look up context from your other open chats in the same project, like a decision you made or a model you already looked into. When it uses something from another chat, it tells you which chat it came from. Chats in other projects are left alone.

To search your chats yourself, press <kbd>⌘</kbd> + <kbd>Shift</kbd> + <kbd>F</kbd>.

### Review and validate changes

When using Wizard, nothing gets committed without you seeing it:

- **Changes** shows the diffs, file by file.
- **Inline impact** shows which dbt models a change touches, with diffs you can open right there.
- **Comments** let you hover a line, diff, table cell, or chart and say what's wrong with that exact thing. Mark up a few and send them together. Way faster than describing it in a paragraph.

Once the changes look right, [validation](#validation) helps you preview the output of <Constant name="wizard" />'s changes and check for problems before you open a pull request. It becomes available after <Constant name="wizard" /> creates the change summary.

#### Validation
Generate a validation plan to see which affected resources and checks <Constant name="wizard" /> proposes to validate. Review the plan, then run the checks you approve. The results show what passed, what failed, and what needs your attention.

After <Constant name="wizard" /> changes dbt files, it prompts you to select **Validate…**, then **Run validation**. Planned checks fly to the **Validation** tab, and its badge counts what's left to run. There are three ways to add checks to the plan:

- Select **Validate…** in the wayfinder bar and pick checks from the plan.
- Ask in chat, like `make sure order_total is never negative`. <Constant name="wizard" /> adds it to the plan and confirms with an **Added to validation plan** card.
- Ask <Constant name="wizard" /> to validate your changes, like `validate the changes`.

The change summary shows what each check covers, so you can tell what's planned, what's partly covered, and what isn't planned yet.

Validation is broader than previewing or compiling:

- **Preview** lets you inspect the output of a particular change. It helps you determine whether the result looks right, but doesn't check the rest of the affected project.
- [**Compile**](/reference/commands/compile) generates executable SQL from your dbt code. It can catch compilation problems, but it doesn't build the changed dbt models or compare their data.
- **Validation** assesses the affected resources and creates a plan that can combine compilation, builds, tests, previews, and data comparisons. The checks depend on your changes and on the **Validation level** you select: 
    - **Small** compiles and lints the modified dbt models, runs their schema and data tests, and reviews them for dbt anti-patterns, with no warehouse writes
    - **Medium** also materializes those dbt models and builds their downstream dependents
    - **Large** adds a comparison of prod against dev row counts, schema, and sample records. <br /><br />
    
    Each level lists its checks and its warehouse impact before you select **Run validation**.

If the plan includes `dbt-compare`, you can use its results to understand how the changes affect your data. Expand a check to see what ran, or select **Re-run validation** after addressing a failure.

When the checks pass, commit from the app and select **Create PR**. Each chat works on its own branch, so the pull request only carries that chat's work.

### Explore your data

For exploratory analysis, you can use Wizard to ask it questions about your data. For ad-hoc production SQL, [<Constant name="semantic_layer" />](/docs/build/about-metricflow) queries, and business-user analytics, use [dbt platform](/docs/platform/wizard-platform).

Sometimes you just want to poke at the data yourself:

1. Select **Queries** in the pane rail on the right.
2. Write your ad hoc SQL in the query editor.
3. Select **Run**. Your results render in **Results** underneath the editor.

To run SQL that <Constant name="wizard" /> wrote, select **Open in Queries** on the SQL in the chat. It opens in the same pane.

The pane sits alongside your chat, so you can check something yourself without losing your place in the conversation. To start another conversation instead, select **+ New** in the left sidebar.

The app uses the same config as the CLI, so the skills, subagents, and MCP servers you've already set up just work:

- [Skills](/docs/dbt-ai/wizard-skills)
- [Subagents](/docs/dbt-ai/wizard-subagents)
- [MCP servers](#connect-mcp-servers)
- [Config files](/docs/dbt-ai/wizard-config)

## Connect MCP servers

MCP servers give <Constant name="wizard" /> tools and context from outside your dbt project, like your tickets, your repos, or your team's notes. Set them up in **Settings** &rarr; **Connectors**. The dbt MCP server is always on, so <Constant name="wizard" /> can query your models, lineage, and metrics without any setup. For what each section of the page does, refer to [Connectors](/docs/dbt-ai/wizard-desktop-settings#connectors).

<Lightbox src="/img/wizard/desktop/wizard-desktop-connectors.png" width="90%" title="The Integrations list, with dbt MCP always on, a custom connector that's signed in, and Jira, GitHub, and Notion ready to connect" />
### Connect Jira, GitHub, or Notion

1. Open **Settings** (<kbd>⌘</kbd> + <kbd>,</kbd>) and select **Connectors**.
2. Find the integration and select **Connect**. A dialog opens with the name and server URL already filled in.
3. Leave the optional OAuth fields blank unless your admin gave you a client ID or scopes. There's an **Open setup guide** link in the dialog if you need the provider's details.
4. Select **Sign in**, finish signing in in your browser, and review the permissions on the provider's consent page. <Constant name="wizard" /> adds the connector after you sign in.

GitHub skips the sign-in. It reuses the GitHub connection from [Version control](/docs/dbt-ai/wizard-desktop-settings#version-control).

The row then shows **Enabled in chats** and **Signed in**. Chats reload their MCP servers to pick up the change. Slack and Google Drive are listed as **Coming later**, with more integrations on the way.

### Turn on Fivetran tools

Fivetran has its own section on the Connectors page. Turn on **Use Fivetran tools in chats**, then select **Sign in to Fivetran** and finish signing in in your browser. <Constant name="wizard" /> can then read connections, sync status, and schemas from your Fivetran account. It asks before any change to Fivetran, such as starting a sync.

### Add a custom MCP server

For any other server, such as your orchestrator or BI tool:

1. In **Settings** &rarr; **Connectors**, select **Add custom connector**.
2. Give it a **Name** and choose a **Server type**: **Remote URL** for a hosted server, or **Local command** for one that runs on your machine.
3. Fill in the fields for that type. A remote server needs its **Server URL** and how to authenticate, either browser sign-in (OAuth) or a bearer token from an environment variable. A local server needs the **Command** to start it, plus any arguments and environment variables. The dialog explains each field, and the optional OAuth fields can usually stay blank.
4. Select **Sign in** for an OAuth server and finish in your browser, or **Connect** for anything else.

Custom connectors get the same row controls as the built-in integrations: **Sign in again**, **Sign out**, **Disable**, and **Remove**.

:::info Connect via the CLI

Connectors share config with the <Constant name="wizard" /> CLI. Servers you add with `wizard mcp add` show up on the Connectors page, and servers you connect in Desktop work in the CLI too. Refer to [Use MCP servers](/docs/dbt-ai/wizard-mcp) for server types, config keys, and the CLI commands.

:::

## Chats and worktrees

Every chat on a project gets its own <Constant name="git" /> <Term id="git-worktree" />.

A worktree is a second copy of your repo, sitting in its own folder, on its own branch. Same repo and same history &mdash; just a separate place to work. So when a chat edits `stg_orders`, it's editing its own copy, not the files in your other tasks so you can have Wizard work on multiple bugs in the same project at the same time.

A new chat starts from your current state, including uncommitted changes, so <Constant name="wizard" /> sees the edits you were in the middle of. New chats also reuse the project metadata another chat already built, so you can ask dbt questions right away without waiting for an index to build.

That's what lets you run several chats at once. Refactor a model in one, chase a failing test in another, answer a data question in a third. Nothing collides, and you don't have to stash anything.

Because each project chat has an isolated worktree, start a new chat with **+ New** for each discrete task rather than reusing one long conversation. Go back to an existing chat only when you're continuing that same task.

For more info on how worktrees work, refer to [git worktree](https://git-scm.com/docs/git-worktree).

### Worktree and schema names

<Constant name="wizard" /> names each chat's worktree for you after the task you give it, like `fix-orders-test`, so you can tell your chats apart at a glance. The branch and schema for that chat are then built from the worktree name:

<SimpleTable>

| What you see | Example | Where it comes from |
|---|---|---|
| Worktree name, which is also the chat name | `fix-orders-test` | Generated from the task when the chat starts |
| Branch | `name/fix-orders-test` | Your `github.user` git config value, or `feature` if you haven't set one |
| Target in the worktree's `profiles.yml` | `fix-orders-test` | The worktree name, with hyphens swapped for underscores |
| Schema | `dbt_oz_a1b2` | Your project's schema plus a random four-character suffix |

</SimpleTable>

<Lightbox src="/img/wizard/desktop/wizard-desktop-git-worktree.png" width="90%" title="You can find the dbt project, git worktree name, branch, target, and schema above the chat composer"/ >

The suffix on the schema is what keeps each chat in its own schema, so two chats never write to the same tables.

<Constant name="wizard" /> writes these targets to a `profiles.yml` inside the worktree folder and adds it to `.gitignore`. Your own `profiles.yml` is left alone.

## Troubleshooting

<Expandable alt_header="No connections found in the connection picker">

The picker lists targets from your local [`profiles.yml`](/docs/local/profiles.yml). If you've only ever run this project in [<Constant name="dbt_platform" />](/docs/platform/wizard-platform), you probably don't have one yet.

You don't need to write one by hand. A banner on the project opens a form where you pick your warehouse, enter your credentials, and let the app write the profile for you &mdash; then it runs `dbt debug` so you see the warehouse's own error instead of a silent empty picker. If you prefer to use platform-managed warehouse credentials, the same dialog walks you through connecting the project through the [<Constant name="dbt_platform" /> CLI](/docs/platform/dbt-cli-installation) instead. Refer to [Set up your warehouse connection](/docs/dbt-ai/wizard-desktop#set-up-your-warehouse-connection).

</Expandable>

<Expandable alt_header="My project isn't listed">

The app only scans <Constant name="git" /> repos in your home folder. If your project lives somewhere else, add the folder from **Settings**.

</Expandable>

## Related docs

- [Get started with Wizard Desktop](/docs/dbt-ai/wizard-desktop)
- [Wizard Desktop settings](/docs/dbt-ai/wizard-desktop-settings)
- [Use <Constant name="wizard" /> locally (CLI)](/docs/dbt-ai/wizard-cli)
- [<Constant name="wizard" /> config reference](/docs/dbt-ai/wizard-config)
- [Data use and telemetry](/docs/dbt-ai/wizard-telemetry)

<WizardFeedbackCallout />
