---
title: "dbt release notes"
description: "dbt release notes"
id: "release-notes"
sidebar: "dbt release notes"
pagination_next: null
pagination_prev: null
toc_max_heading_level: 4
availability:
  surface: platform
---

import ReleaseNotesFeedback from '/snippets/_release-notes-feedback.md';

<Constant name="dbt" /> release notes for recent and historical changes. Release notes fall into one of the following categories:

- **New:** New products and features
- **Enhancement:** Performance improvements and feature enhancements
- **Fix:** Bug and security fixes
- **Behavior change:** A change to existing behavior that doesn't fit into the other categories, such as feature deprecations or changes to default settings

Release notes are grouped by month for both multi-tenant and virtual private cloud (VPC) environments. <span><img src="/img/fontawesome/rss.svg" alt="RSS" className="rss-icon" />Subscribe to release note updates via [RSS](https://docs.getdbt.com/feeds/release-notes-rss.xml), [Atom](https://docs.getdbt.com/feeds/release-notes-atom.xml), or [JSON Feed](https://docs.getdbt.com/feeds/release-notes-rss.json).</span>

For <Constant name="dbtv2" /> updates, refer to the [v2 changelog](https://github.com/dbt-labs/dbt/blob/main/CHANGELOG-dbt.md).

<!--
Release note areas. Add your bullet under the matching #### heading in the current month.
If the month doesn't have that heading yet, add it in the order below with an anchor like {#catalog-november-2026}.
Inside an area, notes go in this order: New (and Beta or Preview), Enhancement, Fix, Behavior change.
Not sure which area? Add the bullet directly under the month heading. A check on your pull request files it for you, or asks you to pick.

- dbt AI and agents: Wizard, Wizard Desktop, the dbt MCP server, AI agents, AI models and providers, and AI billing.
- Studio IDE: The browser-based editor: file explorer, command panel, editor features, and development settings.
- dbt State: dbt State and state-aware orchestration: reuse and clone behavior, the dbt State pages, trials, and usage.
- Catalog: Catalog pages, search, lineage, model and column details, and the Discovery API.
- Orchestration and run status: Jobs, runs, scheduling, continuous integration, run logs, notifications, and webhooks.
- Semantic Layer: The dbt Semantic Layer, MetricFlow, metrics, saved queries, and Semantic Layer integrations.
- APIs, Identity, and Administration: Admin APIs, tokens, SSO, SCIM, permissions, licenses, account settings, billing, and security settings.
- Cost Insights: Warehouse cost and usage data, Cost Insights setup, and cost charts.
- Integrations: Data platform connections, adapters, and Git providers.
- dbt v2: The dbt v2 engine and CLI (formerly Fusion): engine features, commands, release tracks, upgrading, and the dbt VS Code extension.
- dbt platform: Insights, Copilot, Canvas, and anything that doesn't fit another area, such as account-wide platform changes.

Event sections, such as summit announcements, keep their own ### heading.
The full list lives in website/release-note-areas.json.
-->

<ReleaseNotesFeedback />

<ReleaseNotesFilter />

## December 2026

#### dbt AI and agents {#dbt-ai-and-agents-december-2026}

##### Wizard

- **New:** When you connect Jira Cloud from **Settings**, <Constant name="wizard" />, or Studio chat, you now see a note that your Jira organization admin may need to allow the dbt sign-in URL. You can copy that URL with one click.
- **New:** <Constant name="wizard" /> in <Constant name="dbt_platform" /> has a new **Bypass approvals** agent mode. In this mode, <Constant name="wizard" /> edits files, runs dbt and Git commands, and uses MCP tools automatically. Select it from the **Agent mode** button in the <Constant name="studio_ide" /> or the home tab. Refer to [Agent modes](/docs/dbt-ai/wizard-ide#agent-modes).
- **New:** GPT-6.2 Sol, GPT-6.2 Astra, GPT-6.1 Terra, and Claude Haiku 5.5 are now available in the <Constant name="wizard" /> model picker. When you choose **Auto**, <Constant name="wizard" /> now uses GPT-6.2 Sol if it's available to your account. The models you see depend on your account's AI providers and the model families your admin turned on. Learn more about [choosing a model](/docs/dbt-ai/pricing-billing/overview#choose-a-model).
- **New:** **Debug with Wizard** now appears on every failed job run. Select it in **Run history** or **Run details** to open a pre-filled chat in the <Constant name="wizard" /> home tab, or choose **Debug with Wizard in Studio** from the **Run details** menu. Refer to [Debug job failures](/docs/platform/wizard-home#debug-job-failures).
- **New:** Admins can now choose which models users see in <Constant name="wizard" />. In **Account settings** &rarr; **AI providers**, turn OpenAI, Anthropic, and open weight models on or off, and choose whether to enable new model families automatically. These settings also apply in <Constant name="wizard" /> Desktop when users sign in with their <Constant name="dbt_platform" /> account. For setup steps, refer to [Manage AI providers and access](/docs/platform/manage-dbt-ai#configure-ai-provider).
- **Enhancement:** Lineage that <Constant name="wizard" /> looks up now shows up as a lineage graph in the chat. In the <Constant name="studio_ide" />, <Constant name="wizard" /> reads lineage from your development session, so it includes models you just created or changed, even before you commit them. Refer to [<Constant name="wizard" /> in <Constant name="studio_ide" />](/docs/dbt-ai/wizard-ide#lineage-in-chat).
- **Enhancement:** In the [home tab](/docs/platform/wizard-home), <Constant name="wizard" /> no longer commits directly to your environment's [custom primary branch](/faqs/Environments/custom-branch-settings), or pushes `main` or `master` when another branch is your primary branch. It creates a new branch and pushes that instead.
- **Enhancement:** Files you @-mention in the <Constant name="wizard" /> message box in <Constant name="dbt_platform"/> now show as chips with a file icon, both while you type and in sent messages. Press <kbd>Tab</kbd> or <kbd>Enter</kbd> to pick a suggestion, and backspace into a chip to edit it as text. In the <Constant name="studio_ide" />, click a mention to open the file in a new editor tab. Refer to [<Constant name="wizard" /> in <Constant name="studio_ide" />](/docs/dbt-ai/wizard-ide).
- **Fix:** When you stop a [background chat](/docs/platform/wizard-home#background-chats), <Constant name="wizard" /> now stops after the step that's already running, instead of first running every tool call it had queued.
- **Fix:** Reopening a [background chat](/docs/platform/wizard-home#background-chats) just as it finishes no longer shows duplicate completion footers for the same turn.
- **Fix:** When a job run artifact is too large to download, `get_job_run_artifacts` now tells <Constant name="wizard" /> that changing the filter won't help and points it to the model metadata and lineage tools, instead of retrying the same download. This also applies to the remote dbt MCP server. Refer to [Available tools](/docs/dbt-ai/mcp-available-tools).
- **Fix:** If you're an admin, the button in the <Constant name="wizard" /> panel now takes you to the <Constant name="wizard" /> usage page in **Account settings** when your trial hasn't started, your trial has expired, or you've reached your spend limit.
- **Behavior change:** The <Constant name="wizard" /> [home tab](/docs/platform/wizard-home) no longer starts a <Constant name="studio_ide" /> development session for developers. Instead, each chat gets its own copy of your project, and <Constant name="wizard" /> edits files, runs dbt commands, and uses git there.

##### Wizard Desktop

- **New:** Add validation checks from chat in <Constant name="wizard" /> Desktop. Ask in plain language, like "make sure `order_total` is never negative", or ask <Constant name="wizard" /> to validate your changes. Planned checks fly to the **Validation** tab, whose badge counts what's left to run. After <Constant name="wizard" /> changes dbt files, it prompts you to select **Validate…**, then **Run validation**. The change summary now shows what each check covers. Refer to [Validation](/docs/dbt-ai/wizard-desktop-use#validation).
- **New:** <Constant name="wizard" /> Desktop can search your other open chats in the same project for context, and tells you which chat it came from. Refer to [Search other chats](/docs/dbt-ai/wizard-desktop-use#search-other-chats).
- **New:** Lineage and impact analysis in <Constant name="wizard" /> Desktop now work across dbt projects in one workspace.
- **New:** Connect Jira, GitHub, and Notion from **Settings** &rarr; **Connectors** in <Constant name="wizard" /> Desktop, and add any other remote or local MCP server with **Add custom connector**. Fivetran tools are built in: turn them on and sign in through your browser. Slack and Google Drive are coming later. Refer to [Connect MCP servers](/docs/dbt-ai/wizard-desktop-use#connect-mcp-servers). Refer to [Connectors](/docs/dbt-ai/wizard-desktop-settings#connectors).
- **Enhancement:** New chats in <Constant name="wizard" /> Desktop reuse project metadata that another chat already built, so you no longer wait on "index still building". New chats also include your uncommitted changes.
- **Enhancement:** dbt-managed Claude models in <Constant name="wizard" /> Desktop now use the native Anthropic API, which adds prompt caching and extended thinking.
- **Fix:** On Windows, pasting several lines into the <Constant name="wizard" /> Desktop terminal now sends them as one message, instead of sending the first line and queueing the rest.
- **Fix:** Validation now works when <Constant name="wizard" /> runs under deferral.
- **Fix:** <Constant name="wizard" /> Desktop now works with DuckDB 2.x databases and sources.
- **Fix:** Search chats now shows real dates instead of January 1970.
- **Fix:** You can now remove a project whose folder was deleted. Project settings show **Folder not found** instead of crashing.

#### Studio IDE {#studio-ide-december-2026}

- **Fix:** Switching branches in <Constant name="studio_ide" /> no longer shows a file not found error when you have files open. <Constant name="studio_ide" /> now closes those open tabs when you switch branches.

#### dbt State {#dbt-state-december-2026}

- **Enhancement:** Decision details for each resource in the [**Explain** tab](/docs/deploy/dbt-state-interface#explain-tab) are now retained for 35 days instead of 7.
- **Behavior change:** The [`ignore_external_modifications`](/reference/resource-configs/ignore-external-modifications) config now defaults to `true` in dbt v2.
- **Behavior change:** The dbt State plugin now requires dbt v1.9 or later. If you're on dbt v1.7 or v1.8, [upgrade your dbt version](/docs/dbt-versions/dbt-upgrade/upgrading-to-v1.9) to keep using dbt State.

#### Catalog {#catalog-december-2026}

- **Preview:** <Constant name="wizard" /> summarizes top matches above the full keyword search results in <Constant name="catalog" />. Use the **Continue asking about** topic buttons to follow up in <Constant name="wizard" /> with your search context. Refer to [Wizard summary](/docs/explore/explore-projects#wizard-summary).
- **New:** [<Constant name="catalog" /> lineage](/docs/explore/explore-multiple-projects) now shows public models from projects you don't have access to. These models are view-only but you can still see how they connect to other models. The side panel displays the project name and how to request access.
- **Enhancement:** Catalog now uses **Last built** instead of **Last run** for models, seeds, and snapshots. That date only changes when the resource is actually built. Tests and sources still show **Last run**.
- **Enhancement:** In the All models, Model, and Seed tables in Catalog, the **Last executed** column is now called **Last built**.
- **Fix:** Catalog now correctly identifies singular data tests. Filters for those tests used to return no results.
- **Fix:** In <Constant name="catalog" /> lineage and the Discovery API, `package:this` now lists the resources in this environment's own dbt project. It used to return an error. If dbt can't tell the project name, the selector returns nothing. Autocomplete now offers `this` as the first suggestion when you type `package:`.

#### Orchestration and run status {#orchestration-and-run-status-december-2026}

- **New:** If a running job is waiting on another run, the run list now shows a **Waiting on run #N** badge with a link to that run. The badge usually appears within about 30 seconds and goes away when the job continues. You'll only see this on the v2 Nightly release track until v2.1 is the stable release.
- **New:** The official <Constant name="dbt_platform" /> app for Slack job notifications is now listed in the [Slack Marketplace](https://slack.com/marketplace/A0ACDGHEN7K-dbt-platform). Review the app and its permissions and then connect your workspace to <Constant name="dbt_platform"/>. Refer to [dbt job notifications for Slack](/docs/deploy/slack-job-notifications).
- **Fix:** If a run fails because the Git clone URL is missing, the run status and clone log now show the specific error from the Git provider.

#### Semantic Layer {#semantic-layer-december-2026}

- **Fix:** Date filters in the query builder now use a year-month-day format, such as 2026-12-23. This fixes BigQuery errors and dates that were one day off for people in timezones ahead of UTC.
- **Fix:** The <Constant name="semantic_layer" /> now checks filter and name values before it runs a query. If a value isn't valid, you get an error instead of a broken query.

#### APIs, Identity, and Administration {#apis-identity-and-administration-december-2026}

- **New:** Create [service principals](/docs/dbt-apis/service-principals) to give automated tools, like CI pipelines, their own identity and permissions. Add multiple service tokens to one service principal, and revoke a token without losing the permissions behind it. Scope a service principal to your account or to a single project. Available on Starter, Enterprise, and Enterprise+ plans.
- **New:** <Constant name="dbt_platform" /> emails the token owners seven days before a [personal access token (PAT)](/docs/dbt-apis/user-tokens) or [service token](/docs/dbt-apis/service-tokens) expires. When needed, dbt emails an account admin instead. Each recipient gets one email per account listing all their upcoming token expirations.
- **New:** The [audit logs API](/docs/platform/manage-access/audit-log#using-the-api) now includes a `token_id`, so you can tell which service token performed an action.
- **New:** Enterprise accounts can now [create](https://docs.getdbt.com/dbt-cloud/api-v3?version=1#/operations/Create%20Github%20Application), [list](https://docs.getdbt.com/dbt-cloud/api-v3?version=1#/operations/List%20Github%20Applications), [retrieve](https://docs.getdbt.com/dbt-cloud/api-v3?version=1#/operations/Retrieve%20Github%20Application), [update](https://docs.getdbt.com/dbt-cloud/api-v3?version=1#/operations/Update%20Github%20Application), and [delete](https://docs.getdbt.com/dbt-cloud/api-v3?version=1#/operations/Delete%20Github%20Application) their own [GitHub App connection](/docs/platform/git/connect-github#custom-github-application) with the [Administrative API](/docs/dbt-apis/admin-api) v3 (`/api/v3/accounts/{account_id}/github-applications`).
- **Fix:** When you download the audit log as a comma-separated values (CSV) file, you now get every matching event. Downloads used to stop after 100 events.
- **Fix:** If GitHub blocks a sign-in (for example, because of an IP allow list), <Constant name="dbt_platform" /> now shows a readable error instead of a generic server error.
- **Fix:** On the Update Project API, setting `connection_id` also updates the connection for every environment in that project, and for their profiles. If you leave the field out, or send `null`, those connections stay as they are.
- **Fix:** A v2 or v3 API request with a body dbt can't read now returns HTTP 400 and points to each field that failed. It used to return a server error (HTTP 500). The response lists the field and the error, and it no longer repeats the values you sent.
- **Fix:** If you create or rotate a personal access token (PAT), service token, or service principal credential and leave out a required expiry date, the API now tells you to provide one.

#### Cost Insights {#cost-insights-december-2026}

- **New:** Select **Month to date** in the Cost Insights time period menu to see costs from the start of the month through yesterday in UTC and compare them with your monthly bill.

#### Integrations {#integrations-december-2026}
- **New:** Developers on Enterprise and Enterprise+ plans can now sign in to Microsoft Fabric with their own Microsoft Entra account using OAuth, instead of a service principal or password. OAuth works in development environments on dbt v1. Refer to [Microsoft Entra ID OAuth](/docs/platform/connect-data-platform/connect-microsoft-fabric?version=1.12#microsoft-entra-id-oauth).

#### dbt v2 {#dbt-v2-december-2026}

- `dbt build` and `dbt run` now write the [dbt Information Schema](/docs/build/dbt-information-schema) by default. You no longer need to pass the `--generate-info-schema` flag for these commands.
- **Enhancement:** You can use the `--limit` flag with [`dbt check`](/reference/commands/check#--limit-) to control how many violation rows are shown per check.
- **Fix:** If a download fails briefly while dbt v2 is updating, dbt tries again and records why each attempt failed.
- **Fix:** `state:modified` and `state:modified.macros` now select a model when the only change is the `default__` version of a macro that model uses through `adapter.dispatch`. Previously, that change did not select the model.
- **Fix:** dbt v2 now reads BigQuery dataset location through the BigQuery API instead of `INFORMATION_SCHEMA`, so this lookup no longer counts against the `INFORMATION_SCHEMA` rate limit and can't trigger rate-limit errors.
- **Fix:** Resolved several gaps in the [columns available for checks](/reference/info-schema#columns-available-for-checks).
  - The `exposures` view now includes `meta` and `config` columns. Previously these were always `NULL`, preventing checks from reading exposure `meta` or config values.
  - The `unit_tests`, `saved_queries`, `semantic_models`, `semantic_entities`, `semantic_measures`, and `semantic_dimensions` views now include `config`. The `node_columns` view now includes `meta`.
- **Fix:** `models.config` in the [dbt Information Schema](/reference/info-schema) is now correctly encoded, so `json_extract` and `json_extract_string` return the correct values in [checks](/docs/build/checks). Previously, `models.config` was double-encoded, causing these functions to return `NULL` silently and preventing checks from reading config values such as `config.enabled` or `config.meta`.

#### dbt platform {#dbt-platform-december-2026}
- **New:** You can now include BigQuery pseudocolumns (such as `_FILE_NAME` on external tables) directly in `dict` or `csv` unit test fixture rows without using `format: sql`. Refer to [Pseudocolumns](/reference/resource-configs/bigquery-unit-tests#pseudocolumns) for more information.
- **Behavior change:** The end-of-support date for multi-tenant legacy region URLs, such as `cloud.getdbt.com`, `emea.dbt.com`, and `au.dbt.com`, moved from February 3, 2027 to April 20, 2027. Update your integrations to use your account-specific access URL before then. Refer to [Migrating to account-specific access URLs](/docs/platform/about-platform/account-url-migration#migration-timeline).
- **Fix:** The **Models built chart** on **Billing** → **Overview** now includes usage for the current month. It used to show no data for that month.
- **Fix:** Clicking the description, or a documentation link in it, no longer turns the setting on or off. Previously, that click used to change System Cross-domain Identity Management (SCIM), dbt State card billing, and email notifications for models.

## November 2026

#### dbt AI and agents {#dbt-ai-and-agents-november-2026}

- **New:** You can now connect Gemini Enterprise to the remote dbt MCP server to explore your dbt projects in plain English. Refer to [Integrate Gemini Enterprise with dbt MCP](/docs/dbt-ai/integrate-mcp-gemini-enterprise).
- **New:** The remote dbt MCP server is now available on [Databricks Marketplace](https://marketplace.databricks.com/details/6d83d4e0-5279-47b7-831c-3cb90a82ecb3/dbt-Labs_dbt-MCP). Install it in a few steps to use your dbt project from Databricks. Refer to [Integrate Databricks with dbt MCP](/docs/dbt-ai/integrate-mcp-databricks).
- **New**: Read-only users can query metrics through [remote MCP](/docs/dbt-ai/setup-remote-mcp#read-only-users-and-warehouse-credentials) using the shared [analytics credential](/docs/platform/wizard-read-only-users#set-up-analytics-credentials), which needs to be set up by an admin. 
- **Enhancement:** [Remote MCP](/docs/dbt-ai/setup-remote-mcp#permissions) now checks permissions for each tool call against the project, environment, job, or run it targets. This applies to OAuth, personal access tokens (PATs), and service tokens. You no longer need the `Developer` permission set just to connect. Service tokens can also use `text_to_sql` to generate SQL, but running SQL with `execute_sql` still requires OAuth or a PAT.
- **Fix:** When dbt AI providers need an account, chat and the model picker now tell you what's missing and open the account picker, instead of showing a generic provider error.
- **Behavior change:** Remote MCP calls without the required permissions can now fail earlier, and invalid arguments or conflicting project and environment selections return clearer errors. If a call fails, check the permissions on the resource and your configured IDs. For help, refer to [remote MCP troubleshooting](/docs/dbt-ai/mcp-troubleshooting#troubleshooting).

#### dbt State {#dbt-state-november-2026}
- **New:** Use the [`ignore_external_modifications`](/reference/resource-configs/ignore-external-modifications) config to control whether dbt State reuses (`true`) or rebuilds (`false`) a node when it detects an external modification (for example, a direct change to the table in your warehouse).

  The default value of this config is `true` in dbt v1 and `false` in dbt v2. The v2 default will change to `true` in a future release.

##### Wizard

- **New:** <Constant name="wizard" /> chats in the home tab and <Constant name="studio_ide" /> now run in the background. Switch tabs or close the page and <Constant name="wizard" /> keeps working. Reopen the chat from your chat history to see the result. Each chat shows a status indicator (running, unread, idle, done, waiting for input, or failed), so you can run several chats at once in any mode. Refer to [Background chats](/docs/platform/wizard-home#background-chats).
- **New:** In the <Constant name="studio_ide" />, <Constant name="wizard" /> Desktop, and the <Constant name="wizard" /> CLI, <Constant name="wizard" /> uses [MetricFlow](/docs/build/about-metricflow) to build the SQL for a metric from the metric definition, including its filters. In the <Constant name="wizard" /> CLI and <Constant name="wizard" /> Desktop, it runs that SQL in your warehouse. The SQL is written in that warehouse's syntax on Snowflake, BigQuery, Redshift, Databricks, and DuckDB. On other warehouses, such as Postgres, the SQL is written for DuckDB and may not run unchanged. Refer to [How <Constant name="wizard" /> queries metrics](/docs/dbt-ai/wizard-how-it-works#how-dbt-wizard-queries-metrics).
- **New:** Use the **Legacy dbt versions** dashboard in **Account settings** to find every project, environment, and job still on a legacy dbt version, upgrade a project's code with **Upgrade with <Constant name="wizard" />** when <Constant name="wizard" /> is available to you, and move environments and jobs to the **v1 Latest** release track. You can also export the environment list as a CSV file and see when each environment and job last ran. Refer to [Migrate off legacy dbt versions](/guides/migrate-off-legacy-dbt-versions).
- **New:** Use Claude Haiku 5.5 and Claude Sonnet 5.5 through Databricks in <Constant name="wizard" />.
- **New:** <Constant name="wizard" /> now automatically switches to AWS Bedrock if an AI model provider (OpenAI, Anthropic, or Fireworks) has an outage, so you can keep working. Available for <Constant name="dbt_platform" /> accounts hosted on AWS that use dbt <Term id="managed" /> models. Learn more about [automatic backup during outages](/docs/dbt-ai/pricing-billing/overview#automatic-backup-during-outages).
- **Enhancement:** In the full-screen <Constant name="wizard" />, you can resize the conversation sidebar, collapse it with **Hide conversations**, and reopen it with **Show conversations**. Hover over a truncated chat title to see the full title. Older chats now load as you scroll, without reloading the whole list.
- **Enhancement:** <Constant name="wizard" /> now uses the built-in [dbt information schema](/docs/build/dbt-information-schema) skill to answer questions about your project, instead of reading product docs. Refer to [Built-in dbt skills](/docs/dbt-ai/wizard-platform-skills#built-in-dbt-skills).
- **Fix:** If the model you selected becomes unavailable mid-chat, for example because an admin turned off its provider, <Constant name="wizard" /> now runs your request with the **Auto** model instead of failing, then refreshes the model picker to **Auto**. Learn more about [choosing a model](/docs/dbt-ai/pricing-billing/overview#choose-a-model).
- **Fix:** `get_job_run_details` no longer fails when <Constant name="wizard" /> looks up a job run with large step logs. It now returns the run's status and timing without the step logs. This also applies to the remote dbt MCP server. Refer to [Available tools](/docs/dbt-ai/mcp-available-tools).
- **Fix:** In the full-screen <Constant name="wizard" />, a long conversation history no longer pushes the message box off the screen. History scrolls in place, and older chats load only when you scroll down the conversation list.
- **Fix:** When you allow a command for the session, <Constant name="wizard" /> no longer asks you to approve it again later in the same response.
- **Fix:** When <Constant name="wizard" /> switches to AWS Bedrock during a provider outage, requests in an ongoing conversation no longer fail because of reasoning data from the original provider. Learn more about [automatic backup during outages](/docs/dbt-ai/pricing-billing/overview#automatic-backup-during-outages).
- **Fix:** Conversations that switched to AWS Bedrock during a provider outage no longer fail on later messages. Conversations already affected work again on your next message. Learn more about [automatic backup during outages](/docs/dbt-ai/pricing-billing/overview#automatic-backup-during-outages).
- **Fix:** You can now [bring your own Azure OpenAI key](/docs/platform/wizard-byok-platform) with the endpoint the Azure portal gives you, even when it includes `api-version=v1`. Previously, setup failed with "Could not complete the AI request."
- **Fix:** When <Constant name="wizard" /> can't compare results, for example because no compare results exist yet, the chat now shows the actual reason, instead of "Could not parse compare results."
- **Fix:** <Constant name="wizard" /> validation now works with Azure, Snowflake, Gemini, and Databricks models.
- **Fix:** <Constant name="wizard" /> no longer adds a stray file to new environments or your commits. Creating and restoring environments also works in repositories that already track that file.
- **Fix:** When <Constant name="wizard" /> prepares validation, fatal <Constant name="platform_cli" /> errors now show as readable messages instead of raw JSON.
- **Behavior change:** <Constant name="wizard" /> now rejects messages longer than 64 KiB immediately, so long messages no longer fail partway through a run. If you see a "message too long" error, shorten your message or split it across several messages.
- **Behavior change:** `execute_sql` in <Constant name="wizard" /> and the remote dbt MCP server now runs only a single read-only `SELECT` query. It rejects queries that write data, contain more than one statement, or use Jinja other than literal `ref()` calls. Warehouse permissions still govern what views and functions in a query can do.

##### Wizard Desktop

- **New:** <Constant name="wizard" /> Desktop now names the git branch and environment for a new chat after the task, like `fix-orders-test`, instead of a random two-word name. Refer to [Worktree and schema names](/docs/dbt-ai/wizard-desktop-use#worktree-and-schema-names).
- **New:** In <Constant name="wizard" /> Desktop, set a default base branch for each project in project settings. Choose a local or remote branch, and every new chat environment starts from it and compares against it. If that branch is no longer available, <Constant name="wizard" /> stops and shows recovery steps instead of quietly using another branch.
- **New:** In <Constant name="wizard" /> Desktop, use the chat menu and click the ellipsis to copy a session ID or export the conversation as JSON, including its available tool details. You review the export before you choose where to save it.
- **New:** In <Constant name="wizard" /> Desktop, filter the Inspector lineage graph with dbt [selectors](/reference/node-selection/syntax), show test resources on demand, and send column-lineage questions to chat.
- **New:** In <Constant name="wizard" /> Desktop, you can edit existing text files in the [Explorer](/docs/dbt-ai/wizard-desktop-use). Select **Save** or press <kbd>Cmd</kbd>/<kbd>Ctrl</kbd> + <kbd>S</kbd>. Edits save to a separate copy of your project, not your original files, and unsaved drafts persist after you navigate away or restart.
- **New:** In <Constant name="wizard" /> Desktop, switch between local dbt profiles and the <Constant name="platform_cli" /> from the connection menu. <Constant name="wizard" /> remembers your choice, even for projects linked to <Constant name="dbt_platform" />.
- **New:** In the <Constant name="wizard" /> Desktop lineage view, right-click a model to copy its name, add it to chat, open its code, or view its diff. The actions you see depend on the model and the view you're in.
- **Enhancement:** New chats in <Constant name="wizard" /> Desktop start faster. <Constant name="wizard" /> prepares the chat's environment as soon as you open it, so setup finishes while you're still typing. New environments also reuse the dbt packages already installed in your main checkout, so the first parse needs no download. Turn this on or off in **Settings** → [**General**](/docs/dbt-ai/wizard-desktop-settings#general).
- **Enhancement:** In <Constant name="wizard" /> Desktop, `/model` now explains that it lists your enabled models and adds a **Manage enabled models** option. The option opens the provider's model editor and returns you to `/model` without changing your active model.
- **Enhancement:** If your dbt account can't use dbt-managed models, <Constant name="wizard" /> Desktop onboarding now tells you why and links to account settings. You can still continue or use your own API key.
- **Enhancement:** In <Constant name="wizard" /> Desktop, lineage controls now sit in a toolbar on the graph, and the no-AI-access banner shrinks to a short resolved note once your access is restored.
- **Enhancement:** <Constant name="wizard" /> Desktop now retries interrupted update downloads up to three times. Signature checks are unchanged.
- **Enhancement:** In <Constant name="wizard" /> Desktop, multi-question cards now open as a single paged card. Go back to change your answers, and submit multiple-choice responses with clearer inline controls.
- **Enhancement:** In <Constant name="wizard" /> Desktop, the Inspector's **Checks** tab is now **CI checks**, so it's easier to tell apart from [dbt checks](/docs/build/checks).
- **Fix:** With the <Constant name="platform_cli" />, the <Constant name="catalog" /> view in <Constant name="wizard" /> Desktop no longer re-runs its queries in a loop. The loop tied up the dbt session, blocked agent compiles and validation, and caused "Session occupied" errors. <Constant name="catalog" /> still refreshes after builds.
- **Fix:** Automatic deferral in <Constant name="wizard" /> Desktop now matches the dbt executable you select, including a manually chosen <Constant name="platform_cli" /> path. It also keeps deferral settings you change while a chat is starting.
- **Fix:** Renaming and restoring environments in <Constant name="wizard" /> Desktop keeps them on their original schema after project deferral changes. This includes quoted or unquoted Jinja schemas and targets without a schema.
- **Fix:** When you or the agent rename a branch in the terminal, <Constant name="wizard" /> Desktop updates the environment's name and stored branch to match.
- **Fix:** <Constant name="wizard" /> Desktop setup now uses your working copy, so files like `requirements.txt` reflect your local, uncommitted changes.
- **Fix:** In <Constant name="wizard" /> Desktop, MCP servers such as Atlassian v2 now sign you in through the correct authorization server, and custom MCP headers are no longer sent to separate OAuth providers. If a server keeps asking you to sign in, sign out of it once and sign in again.
- **Fix:** Valid Snowflake Cortex credentials no longer fail the credential check in <Constant name="wizard" /> Desktop with an HTTP 400 error.
- **Fix:** In <Constant name="wizard" /> Desktop, CLI warehouse queries that return mixed numeric results no longer fail with Arrow buffer alignment errors.
- **Fix:** Lineage nodes in <Constant name="wizard" /> Desktop stay clickable in compact Inspector panes.
- **Fix:** Signing out of your AI model account in <Constant name="wizard" /> Desktop no longer switches you to another account. Pick a replacement, or sign out without switching. Your other signed-in accounts still work for your profile and dbt tools.
- **Fix:** Failed Explorer saves in <Constant name="wizard" /> Desktop keep your draft, and a save no longer overwrites changes made outside <Constant name="wizard" />. Existing chats also keep working after you switch environments.
- **Fix:** The lineage graph in <Constant name="wizard" /> Desktop no longer jumps around when your project refreshes, and model actions and right-click menus are more reliable.
- **Behavior change:** In <Constant name="wizard" /> Desktop, package installs no longer wait on setup. The agent runs `dbt deps` when a task needs it, without asking for approval. Every other dbt command still asks.

#### Studio IDE {#studio-ide-november-2026}

- **New:** When your environment uses a [custom protected primary branch](/faqs/Environments/custom-branch-settings), <Constant name="studio_ide" /> and <Constant name="wizard" /> now ask you to confirm before you push to that branch. That helps stop accidental pushes that skip your branch protection rules.
- **Fix:** When a dbt v2 run reuses a model from an earlier run, <Constant name="studio_ide" /> now shows **Reused**. It used to show **Skip**.
- **Fix:** A long error popup, such as a file path from a lint warning, now wraps onto the next line so you can still see the dismiss button.
- **Behavior change:** dbt v2 runs in <Constant name="studio_ide" /> now follow the [`threads`](/docs/running-a-dbt-project/using-threads) value in your [user credentials](/docs/dbt-platform-environments#set-user-credentials) instead of the dbt v2 default (for example, 48 on Snowflake). The same change also applies to <Constant name="canvas" /> runs. Jobs, dbt v1 runs, and editor features such as autocomplete are unchanged.

#### Catalog {#catalog-november-2026}

- **New:** The [Discovery API](/docs/dbt-apis/discovery-api) now exposes a `columnCount` field on applied-state models, sources, seeds, and snapshots. It returns the number of catalog columns: `null` if the node has no catalog entry, and `0` if there are no columns. Refer to the [models object schema](/docs/dbt-apis/discovery-schema-environment-applied-models) for the full field list.
- **Enhancement:** The [**Marts**](/docs/explore/explore-projects#catalog-overview) table on the <Constant name="catalog" /> project landing page now shows 20 rows per page by default, up from 5. The page size dropdown includes a **20 Rows** option, so you move through the list with fewer page turns.
- **Fix:** <Constant name="catalog" /> no longer crashes when an [`accepted_values` data test](/reference/resource-properties/data-tests#accepted_values) uses a Jinja expression, such as `{{ var('x') }}`. The test [details page](/docs/explore/explore-projects#view-resource-details), lineage drawer, and **Columns** tab tooltip now display the raw Jinja text instead.
- **Fix:** In the [Discovery API](/docs/dbt-apis/discovery-api), a model's parents used to leave out models that live in another project ([<Constant name="mesh" />](/docs/mesh/about-mesh)). Those parent models are included now. Lineage already listed these parents.

#### Orchestration and run status {#orchestration-and-run-status-november-2026}

- **Fix:** When a dbt v1 run is reusing results from an earlier run, the badge now says **dbt State**. It used to say **dbt State disabled** even though reuse was on. This applies to the **v1 Compatible**, **v1 Extended**, and **v1 Latest** release tracks.
- **Fix:** On the [**Explain** tab](/docs/deploy/dbt-state-interface#explain-tab), the banner now says that the reuse decisions and their explanations are gone once that data expires. It used to suggest those decisions were still listed.

#### APIs, Identity, and Administration {#apis-identity-and-administration-november-2026}

- **New:** Set an expiration date when you create a [personal access token](/docs/dbt-apis/user-tokens#set-a-token-expiration) or [service token](/docs/dbt-apis/service-tokens#set-a-token-expiration). Choose 7, 14, 30, 90, or 365 days, or keep the default of no expiry. Existing tokens that don't have an expiration set won't expire.
- **Enhancement:** More [permission sets](/docs/platform/manage-access/enterprise-permissions#account-permissions) can now access [webhooks](/docs/deploy/webhooks). Notification Manager can create, edit, delete, and test webhooks, and view their deliveries. Account Viewer and Security Admin can view webhook subscriptions. Testing a webhook and viewing its deliveries require write access.
- **Enhancement:** The [Assign User to Groups API](/dbt-cloud/api-v3?version=2#/operations/Assign%20User%20to%20Groups) (`POST /api/v3/accounts/{account_id}/assign-groups/`) now accepts `add_group_ids` and `remove_group_ids`. Use these fields to add a user to groups, or remove them from groups, without replacing every group they belong to. Sending `desired_group_ids` still replaces the full list.
- **Fix:** Setting `default_license_type` to a license type that isn't on the account’s plan now returns HTTP 400 with a field error. SSO, SCIM (System for Cross-domain Identity Management), and JIT provisioning also return an error instead of failing silently.
- **Fix:** SCIM (System for Cross-domain Identity Management) lets an identity provider, such as Okta, manage groups in dbt. Previously, when the provider removed a group’s last member, dbt returned a success response but left the member in the group. dbt now clears the group when it receives an empty member list.
- **Fix:** Creating an OpenAI key when the account already has one now returns 409 and the message “This account already has an OpenAI key.” Creating the same SCIM user twice at the same time also returns 409. Requests to the v1 and v2 Admin API for something that doesn’t exist, or for an account you can’t access, now return 404 (not found). These requests used to return a server error (500).
- **Fix:** Attempting to delete a System for Cross-domain Identity Management (SCIM)-managed user while manual updates are disabled now returns HTTP 400 with an actionable message directing you to enable "[Allow manual updates](/docs/platform/manage-access/scim-faq#what-does-allow-manual-updates-mean)" in SSO and SCIM settings, rather than a generic HTTP 500 error.
- **Fix:** An API request that is nested too deeply, too large, or missing a content type now returns a client error instead of a server error.
- **Fix:** When an account had more than 1,000 groups, some of a user's assigned [groups](/docs/platform/manage-access/about-user-access#groups) were missing from the user details view. All assigned groups now appear checked. Saving with `POST /api/v3/accounts/{id}/assign-groups/` also keeps the full list of groups.
- **Fix:** Creating or updating an [IP restriction](/docs/platform/secure/ip-restrictions) with a missing or invalid `type` now returns a 400 error (the request was invalid) and a message that describes the problem, instead of a 500 server error. A missing `name` is rejected with a 400 error too. Before this fix, dbt saved that missing name as the word None.
- **Fix:** Accounts on the usage plan can now complete the upgrade to [Starter](/docs/platform/billing/plans-and-billing#starter-plan-billing) without the checkout spinning indefinitely. The purchase button stays available when a card is already on file.
- **Fix:** [SCIM](/docs/platform/manage-access/scim) (System for Cross-domain Identity Management) now gives every user and group a unique UUID, with no overlap between the two. Previously, user and group IDs could overlap, which caused errors for some customers.
- **Behavior change:** If an API request includes `?account_id=` and that value doesn't match the token or subdomain, the API now returns 403, 404, or 400. Invalid values (for example, it's not an integer, it's duplicated, or it conflicts with another value) return HTTP 400. Before, the parameter could be ignored.
- **Behavior change:** API requests to a deleted account subdomain now return HTTP 404. Requests to a subdomain that matches two live accounts also return HTTP 404. Related auth checks return HTTP 403. Before, these cases could continue without a clear error.
- **Behavior change:** `POST /api/v3/accounts/{account_id}/users/{user_id}/account-apikeys/` now returns HTTP 400 for `type` values of `SCIM`, `NATIVE_APP_USER_LINK`, or empty values. Accepted types are `CLOUD_CLI` and `GENERAL`. Validation errors now appear in the `data` field instead of `status.user_message`.
- **Behavior change:** When creating a personal access token (PAT) using the [Create Account Scoped PAT](/dbt-cloud/api-v3#/operations/Create%20Account%20Scoped%20PAT) endpoint, you can now choose between two token types in the optional `type` field: `1` for a CLI token or `2` for a general token. Values other than `1` or `2` will return a `400` error, and no token will be created. Validation error messages now appear in `data` instead of `status.user_message`.
- **Behavior change:** On [Admin API v2](/dbt-cloud/api-v2#/operations/List%20Repositories) and [Admin API v3](/dbt-cloud/api-v3#/operations/List%20Repositories) of the repositories API, `full_name` and `web_url` are now taken from the repository's web address. `full_name` is deprecated. The API no longer returns a custom `full_name` you set earlier.

#### Cost Insights {#cost-insights-november-2026}

- **Public preview:** [Custom relation overrides](/docs/explore/set-up-cost-insights#custom-relation-overrides) for Cost Insights are now in public preview for Snowflake connections. If your credentials can't access the `SNOWFLAKE` system database, you can point Cost Insights at your own tables or views instead. 
- **Fix:** Scheduled Cost Insights runs for Redshift now use the connection’s [platform metadata credentials](/docs/explore/set-up-cost-insights#configure-platform-metadata-credentials), the same credentials a manual retest uses. Before, the connection badge could turn red every day and cost data was skipped without a clear warning.

#### Integrations {#integrations-november-2026}

- **Beta:** Bringing your own [custom GitHub application](/docs/platform/git/connect-github#custom-github-application) is now in beta and available to all Enterprise and Enterprise+ accounts. You no longer need to contact your account manager for access. Use it to natively connect GitHub Enterprise Server or GitHub with EU data residency, instead of a git URL and SSH.
- **Beta:** [ClickHouse](/docs/platform/connect-data-platform/connect-clickhouse?version=2.0) connections for dbt v2 on <Constant name="dbt_platform" /> are now in beta. Select **ClickHouse** as a warehouse connection option when managing a project in <Constant name="dbt_platform" />.

#### dbt v2 {#dbt-v2-november-2026}

- **New:** You can now configure BigQuery query reservations at the model and connection levels.
- **New:** Two new environment variables, `DBT_CLOUD_LOGIN_HOST` and `DBT_CLOUD_LOGIN_ACCOUNT_ID`, let `dbt login` authenticate through an account host's `/oauth/authorize` endpoint instead of the registration page, enabling single sign-on (SSO) accounts that cannot route through the registration page.
- **Fix:** Snowflake seeds now honor the `transient` config instead of silently creating a permanent table.
- **Fix:** Comparing changes in [Advanced CI](/docs/deploy/advanced-ci) no longer fails when a Snowflake table has a vector column.
- **Fix:** Snowflake private keys saved with Windows line endings now decode correctly.
- **Fix:** More Snowflake functions now run correctly when dbt runs the SQL on your machine, including `ILIKE`, `LIKE ALL`, `INSERT`, `CORR`, `APPROX_PERCENTILE`, `RATIO_TO_REPORT`, and Base64 functions.
- **Fix:** BigQuery [incremental models](/docs/build/incremental-models) are updated in place again, instead of being rebuilt when another run drops a table at the same time.
- **Fix:** BigQuery tables with backtick-quoted or mixed-case [`cluster_by`](/reference/resource-configs/bigquery-partitioning-and-clustering#clustering-clause) entries are no longer dropped and rebuilt unnecessarily.
- **Fix:** BigQuery Iceberg tables that use a [lakehouse catalog](/docs/build/iceberg/adapters/bigquery-iceberg-support#lakehouse-runtime-catalog-lrc-) no longer fail to build.
- **Fix:** Incremental and [snapshot](/docs/build/snapshots) builds no longer overwrite an existing BigQuery table when dbt thinks the table is missing.
- **Fix:** BigQuery [source freshness](/docs/deploy/source-freshness) checks are faster. Checks in different schemas run at the same time, and a repeated check in the same schema runs once.
- **Fix:** Updating [column tags](/reference/resource-configs/databricks-columns) on Databricks now changes only the tags you edited.
- **Fix:** Databricks views and metric views under an Iceberg catalog no longer fail with a materialization error when catalogs v2 is enabled.
- **Fix:** A semicolon inside a Databricks [metric view](/reference/resource-configs/databricks-metric-views) comment no longer cuts off the model.
- **Fix:** Databricks now recognizes `WITH RECURSIVE` as valid SQL in `dbt lint` and `dbt compile`.
- **Fix:** A missing Databricks `hive_metastore` table no longer causes an error.
- **Fix:** Databricks [Python models](/docs/build/python-models) wait until the cluster is running before they start, and a cluster failure shows a clearer error.
- **Fix:** The existing Databricks table is preserved when a view model that replaces it fails to build.
- **Fix:** Redshift external OAuth no longer fails when a run does several things at once.
- **Fix:** BigQuery decimal and nested types are now preserved in [unit test fixtures](/reference/resource-properties/data-types).
- **Fix:** Unit test [fixture files](/reference/resource-properties/data-formats) are read correctly, including fixture files inside a package.
- **Fix:** After a concurrent [microbatch](/docs/build/incremental-microbatch) batch fails, remaining unstarted batches are now canceled instead of continuing to run.
- **Fix:** More BigQuery functions now run correctly when dbt runs the SQL on your machine, including date math, JSON, strings, math, arrays, intervals, and regular expressions.
- **Fix:** When dbt runs BigQuery SQL on your machine, a check for whether text matches a pattern now returns an error if you pass the wrong kind of value. BigQuery already returns this error. The check is `REGEXP_CONTAINS`.
- **Fix:** BigQuery snapshot check columns are now matched without regard to case, avoiding false row changes.
- **Fix:** Functions in [`modules.re`](/reference/dbt-jinja-functions/modules) no longer silently drop keyword arguments such as `flags=`, `maxsplit=`, and `count=`.
- **Fix:** Unit tests that set [`overrides.vars`](/reference/resource-properties/unit-tests) can still see the variables from your project.
- **Fix:** If your project defines its own adapter macros, such as `create_schema`, dbt uses those macros.
- **Fix:** [Auto-exposures](/docs/platform-integrations/downstream-exposures) from business intelligence tools no longer fail with a `dbt1005` error on warehouses other than Snowflake.

#### dbt platform {#dbt-platform-november-2026}

- **New:** You can now delete your Azure DevOps Microsoft Entra (Entra) application integration directly from workspace Git integration settings using a new delete button and confirmation dialog.
- **New:** You can now delete a GitLab custom app integration directly from the GitLab integration drawer in account settings. After confirming the deletion, the drawer closes and a confirmation banner appears.
- **Enhancement:** On the environment settings page, the delete button now says **Delete environment**. The old label was **Delete**, which made it easier to remove the wrong thing.
- **Enhancement:** The rollback version section in **Account settings** now uses "dbt v2" instead of "Fusion" in all section headers, modal titles, button labels, and descriptive copy.
- **Enhancement:** The "Preview" badge no longer appears next to dbt v2 Stable in job and environment version settings or the upgrade checklist for Databricks projects.
- **Fix:** Sources and the links from those sources to models now appear in the run [**Lineage** tab](/docs/deploy/run-visibility#lineage-tab), even when the source has no recorded run duration.
- **Fix:** If your account moves to a plan that doesn't include the saved [default license type](/docs/platform/manage-access/seats-and-users#default-license-for-new-users-), that type now shows as disabled in settings with the label **Not available on your plan.** Users who sign in with Single Sign-On (SSO) or just-in-time (JIT) provisioning now see a message asking an admin to update the default license. Previously the sign in failed without explanation.
- **Fix:** On [job](/docs/deploy/deploy-jobs#job-settings-history), [environment](/docs/dbt-platform-environments#environment-settings-history), project, and connection pages, the **History** tab now shows recent changes correctly. Previously, accounts with a lot of activity could see **No recorded history** even after a recent change.
- **Fix:** Model name search in the run step structured logs view is now case-insensitive and trims surrounding whitespace, so a search for `my_model` matches `My_Model`. Changing the search term also resets pagination to the first page, fixing an issue where narrowing results on a later page showed an empty list with no "No models found" message.
- **Fix:** Untitled buffers switched to Markdown, JSON, or YAML using Change Language Mode now format with Prettier instead of the SQL formatter. The [Format](/docs/platform/studio-ide/lint-format#format-yaml-markdown-json) button is also no longer hidden for these buffers when SQLFluff is selected as the linter.
- **Fix:** If you cancel connecting Slack, you return to the Integrations page with a cancellation message instead of an error.

## October 2026

#### dbt AI and agents {#dbt-ai-and-agents-october-2026}

- **Enhancement:** Workspace @-mention queries now use server-side fuzzy matching instead of filtering a local list, returning better-ranked results for large repositories. The context file picker also prevents selecting stale results while a search is still in flight.
- **Enhancement:** You can now add a `table` block type to `compose_report` reports to render query results as formatted, scrollable tables. Columns can be narrowed and reordered using the `columns` field, and the display caps at 50 rows on screen with a truncation notice for clipped results.
- **Fix:** Charts with decimal data values (for example, 25.43 minutes) no longer push the y-axis name outside the visible canvas area. The axis gap is now calculated from rounded tick values.
- **Fix:** The x-axis name, grid bottom margin, and legend centering on horizontal bar charts are now computed correctly so the axis label no longer overlaps the legend.

##### Wizard

- **New:** In the <Constant name="wizard" /> [home tab](/docs/platform/wizard-home), the conversation you have open appears in the browser URL. You can bookmark that conversation and open it again from the URL.
- **Enhancement:** <Constant name="wizard" /> now displays how long each turn took at the bottom of every completed turn. For previously loaded conversations, the completion timestamp is also shown.
- **Enhancement:** <Constant name="wizard" /> follows updated dbt best practices, including better use of the <Constant name="semantic_layer" />.
- **Fix:** <Constant name="wizard" /> validation now skips runs when no changed dbt models are in scope and explains why.
- **Fix:** <Constant name="wizard" /> now detects when deferral isn't working because the upstream model doesn't exist in production, and recommends turning off deferral for the session.
- **Fix:** When the Wizard receives a malformed diff patch, it now displays a "Couldn't parse diff" error badge instead of crashing.
- **Behavior change:** Pull requests that <Constant name="wizard" /> creates now say in their description that <Constant name="wizard" /> made them.

##### Wizard Desktop

- **New:** <Constant name="wizard" /> Desktop is now in public beta. [Download the app](/docs/dbt-ai/wizard-desktop#install-wizard-desktop) for macOS, Windows, or Linux and start your first session.
- **New:** In <Constant name="wizard" /> Desktop, you can search the current chat and jump between matches, including text in code blocks.
- **New:** In <Constant name="wizard" /> Desktop, use `/new`, `/clear`, and `/rename` to manage conversations. `/new` accepts an optional starting prompt and works while another response is running.
- **New:** In <Constant name="wizard" /> Desktop, you can discard all uncommitted changes and remove new files in one confirmed action. Conflicted files are left alone.
- **New:** In <Constant name="wizard" /> Desktop, you can opt into automatic background updates, choose the Stable or Unstable channel in **General** settings, and relaunch when an update is ready. Refer to [Update the app](/docs/dbt-ai/wizard-desktop#update-the-app).
- **New:** In <Constant name="wizard" /> Desktop, you can attach files and images to a chat. Drag them in, paste them, or copy them from Finder into the composer, then preview them before you send. Sent files show up as readable cards.
- **New:** In <Constant name="wizard" /> Desktop, projects connected to <Constant name="dbt_platform" /> now connect to the remote dbt MCP server by default, using OAuth sign-in. This adds platform tools like job management, run status, and run errors. Go to **Settings** → **Connectors** to turn it on or off for each dbt account.
- **New:** In <Constant name="wizard" /> Desktop, you can pin chats and environments to a section at the top of the sidebar and reorder them.
- **New:** In <Constant name="wizard" /> Desktop, you can open SQL from a chat in the **Queries** pane.
- **New:** In <Constant name="wizard" /> Desktop, you can pick the Jaffle Shop sample project during onboarding.
- **Enhancement:** Question cards in <Constant name="wizard" /> Desktop now let you answer multiple questions, write your own response, or skip a question. You can also reply in the composer while questions are waiting, with masked inputs for sensitive answers.
- **Enhancement:** In <Constant name="wizard" /> Desktop, **Changes** and the target branch now follow the base branch of your open pull request.
- **Enhancement:** In <Constant name="wizard" /> Desktop, expand **Show error details** to see why a response failed, including provider errors and spending limits.
- **Enhancement:** <Constant name="wizard" /> Desktop now installs and manages `uv` itself when a project's Python requirement blocks setup.
- **Enhancement:** <Constant name="wizard" /> Desktop chats in the sidebar now show PR status, unread, and running indicators.
- **Fix:** <Constant name="wizard" /> Desktop now uses browser sign-in by default for OpenAI subscriptions, including for workspaces that disable device-code login. Expired or revoked credentials no longer block startup, and you get clearer reconnect guidance.
- **Fix:** <Constant name="wizard" /> Desktop keeps model, lineage, and metric lookups current after you edit files or run dbt outside <Constant name="wizard" />.
- **Fix:** <Constant name="wizard" /> Desktop now shows clearer ownership and trust prompts for shared repositories. You can also start chats and terminals in trusted repositories owned by another user, including on Windows subsystems for Linux (WSL).
- **Fix:** Subagent approval requests in <Constant name="wizard" /> Desktop now appear in the chat that owns them and name the requesting agent.
- **Fix:** <Constant name="wizard" /> Desktop now handles <Constant name="dbt_platform" /> sign-in errors better, fixes issues with the **Changes** and **Summary** panes (including generating a new summary when non-agent changes are detected), and fixes edge cases when creating environments with a missing adapter.

#### Studio IDE {#studio-ide-october-2026}

- **Fix:** In <Constant name="studio_ide" />, an [ephemeral](/docs/build/materializations#ephemeral) model is a model that is not built as its own table or view. Those models were missing from the command result list, so a tab such as **Error**, **Warn**, **Skip**, **Reused**, or **Pass** could show a count and no rows. They now appear on the matching tab with the other models.

#### dbt State {#dbt-state-october-2026}

- **New:** Billing admins now receive proactive email notifications about dbt State usage, including a warning at 80% of the monthly allowance (with a projected run-out date), a notification when the allowance is fully used and State is paused, and a reminder 7 days before a trial expires. All emails include plan-specific messaging and calls to action.
- **New:** dbt State trial and DATT allowance updates:
  - **New:** Self-hosted dbt users using dbt State now get a free plan after their trial ends, with 1,000 daily active target tables (DATT) per month at no cost. [All dbt plans](https://www.getdbt.com/pricing) also receive a monthly DATT allowance, with amounts and availability varying by plan. For more information, refer to [dbt State usage](/docs/platform/billing/dbt-state-usage).
  - **New:** When your dbt State trial ends, you’ll receive an email confirming your plan, monthly DATT allowance, and allowance end date if your plan has one.
  - **New:** If your dbt State trial has ended, dbt State is now active again on your account with your plan’s free monthly DATT allowance. No action is required.
- **Enhancement:** The dbt State usage graph now includes a dropdown to select the reporting period: this month, previous month, last 30 days, last 60 days, or last 90 days. The chart x-axis also shows month abbreviations when the selected range spans multiple months.
- **Enhancement:** The dbt State navigation option no longer carries a "Preview" badge. Incomplete projects (those without a repository or skipped setup) are also excluded from automatic project selection on the dbt State home page.

#### Catalog {#catalog-october-2026}

- **Enhancement:** You can use the new transformation type badge on column cards to see how each column is derived.
- **Fix:** <Constant name="catalog" /> now formats timestamps as readable dates and times in the **Last executed** column on the **Models** page and in the **Freshness checked at** and **Last loaded at** columns on the **Sources tables** section.. Previously they used to show a raw timestamp.

#### Orchestration and run status {#orchestration-and-run-status-october-2026}

- **New:** **Filter the Model timing table:** On the Model timing tab, you can now filter [Resource details](/docs/deploy/run-visibility#resource-details) to find what's slowing a run down. Use the **Est. critical path** filter to show only the resources on the longest chain of dependent resources, which sets the minimum run time (Yes), or everything else (No). Use the resource type filter to narrow the list to **Model**, **Test**, **Snapshot**, or **Exposure**. You can still search by name.
- **Enhancement:** If a [usage chart](/docs/platform/billing/how-pricing-works#viewing-usage-in-the-product) fails to load or refresh, you see a message and a **Retry** button. This applies to the monthly models built chart on **Project home** and the top jobs chart on an **Environment** page. A chart that loaded earlier keeps its last numbers and shows when they were updated while the retry runs.
- **Enhancement:** The webhook subscription job picker now searches and paginates server-side. You see a search box with debounced filtering and scroll-to-load pagination instead of a slow or frozen dropdown when your account has many jobs.
- **Fix:** Open a job run, select a step, and open **System logs**. That tab now includes the logs from your models, so you can troubleshoot a failed run in one place.
- **Behavior change:** The **System logs** tab on a run step used to show only system messages. It now shows every log for that step, including logs from your models. If you used this tab for system messages only, you will see more lines there.

#### Semantic Layer {#semantic-layer-october-2026}

- **New:** The `metrics` and `metricsPaginated` GraphQL queries now accept a `searchTerms` argument, letting you filter metrics by multiple terms in a single request with correct pagination. Note: `search` and `searchTerms` cannot be combined, and a maximum of 20 terms is allowed.

#### APIs, Identity, and Administration {#apis-identity-and-administration-october-2026}

- **New:** The [audit log](/docs/platform/manage-access/audit-log) now records changes to the [default license](/docs/platform/manage-access/seats-and-users#default-license-for-new-users-) for new users, including both the previous and updated settings.
- **New:** Admins can now set the [default license](/docs/platform/manage-access/seats-and-users#default-license-for-new-users-) for new users who aren't assigned a license through SSO, SCIM, or license mapping. Choose Developer, Read-Only, or Analyst. 
Admins can check their settings and update the default as needed. This is available for all multi-tenant and single-tenant accounts.
- **New:** The jobs list API endpoint (`GET /api/v2/accounts/{account_id}/jobs/`) now accepts a `pk__in` query parameter, letting you retrieve up to 500 specific jobs by ID in a single request.
- **New:** You can now specify `clickhouse_v0` as the adapter_version when creating connections and credentials, filtering connections, and retrieving adapter schemas in the Administrative API v3. Contact your account representative to enable.
- **Enhancement:** ID parameters and ID fields in the [Administrative API](/docs/dbt-apis/admin-api) v2 and v3 OpenAPI specs now use `format: int64`. If you generate a client from those specs, regenerate it so ID values use a 64-bit integer type.
- **Enhancement:** **Longer email verification window**: Email verification short codes now expire after 10 minutes instead of 5, giving you more time to complete account verification.
- **Enhancement:** You can now sort columns, search by connection name, and filter by connection type, credentials, and connection method (private link or OAuth).
- **Enhancement:** The GET, POST, and PATCH endpoints for Microsoft Entra applications now return `client_id` and `tenant_id` in their responses, giving you visibility into your Azure DevOps (ADO) integration configuration.
- **Fix:** If a signup uses an email address that already has an account, including when two signups use that email at the same time, dbt shows a page that says the email is already taken. You no longer get a generic error page.
- **Fix:** A request with a bad value now returns a clear error instead of a server error. An unsupported `order_by` value on version 3 list endpoints, and a negative or too-large `limit` or `offset` on version 2 list endpoints, return a 400 error (the request was invalid). Creating a project with `POST /api/v2/accounts/{id}/projects/` also returns a 400 error when `type` is not text. Getting run timing with `GET /api/v3/accounts/:id/projects/:id/runs/:id/timing/` returns a 404 (not found) when that run is not in the account or project in the URL.
- **Fix:** If you manage access through SCIM (your identity provider, like Okta or Microsoft Entra ID), you can change the user's license type before they even log in. Previously this only worked for active users, but now it works for pending and not-yet-fully-signed-in users too. dbt still checks that you have an available seat of that license type before applying any change.
- **Fix:** API requests with an invalid permission value or a malformed body now return a descriptive error instead of a server error.
- **Behavior change:** You can no longer create a System for Cross-domain Identity Management (SCIM) token with a personal access token or a service token. Sign in to dbt and [create a SCIM token](/docs/platform/manage-access/scim#set-up-dbt).

#### Cost Insights {#cost-insights-october-2026}

- **New:** Account admins now receive an email when Cost Insights ingestion has been failing for 3 or more cycles, with follow-up emails at 14 and 28 days if it continues.
- **Fix:** The Cost Insights dashboard no longer shows a perpetual loading spinner when partial cost data exists. You now see available cost data even when some rows have not been fully processed.

#### Integrations {#integrations-october-2026}

- **New:** If your GitHub Enterprise Server can only be reached over a private connection (PrivateLink), you can now save that connection on the GitHub app. Set `private_link_endpoint_id` when you create or update the app through the API, and dbt routes the connection over your private network.

#### dbt v2 {#dbt-v2-october-2026}

- **Enhancement:** In the dbt VS Code extension, drag the edge of a column header in the query results panel to make that column wider or narrower.
- **Enhancement:** If a project can use dbt v2 but you do not have permission to select it, the dbt v2 choices stay visible and disabled in the environment, job, and development version menus. The tooltip says that an Account Admin or a [v2 Migration Admin](/docs/platform/manage-access/enterprise-permissions#v2-migration-admin) has to select dbt v2.
- **Enhancement:** In Studio [User development settings](/docs/dbt-versions/upgrade-dbt-platform-version#override-dbt-version), the **v2 Stable** option no longer shows a **Preview** label. dbt v2 is generally available.
- **Fix:** [`dbt fmt`](/reference/commands/lint#dbt-format) no longer shifts a Jinja tag to the left when that same line ends with a SQL comment. It also settles on one indentation for Jinja tags inside a `for` loop, and for an `{% if %}...{%- else -%}` block whose condition looks up warehouse information, such as the columns on a table. Running `dbt fmt` again does not keep changing those lines.
- **Behavior change:** dbt v2 renamed the variable that selects an AI provider, and the two variables that write the [information schema](/docs/build/dbt-information-schema#generating-the-information-schema) (a local copy of project metadata you can query). If you set `DBT_AI_PROVIDER`, change it to [`DBT_ENGINE_AI_PROVIDER`](/docs/dbt-ai/package-skills#set-the-ai_provider-flag). If you set `DBT_GENERATE_INFO_SCHEMA` or `DBT_INFO_SCHEMA_DIR`, change them to `DBT_ENGINE_GENERATE_INFO_SCHEMA` and `DBT_ENGINE_INFO_SCHEMA_DIR`. The command-line flags for these options are unchanged. Update the variables anywhere you set them, including continuous integration (CI).

#### dbt platform {#dbt-platform-october-2026}

- **New:** Set [`allow_jinja_file_extensions`](/reference/global-configs/behavior-flags/allow_jinja_file_extensions) in your project config so dbt reads files with an extra Jinja ending, such as `model.sql.j2` or `doc.md.j2`. Jinja is the templating language dbt already uses inside SQL and Markdown files.
- **New:** You can now [route cross-project `ref()`](/docs/mesh/govern/project-dependencies#route-environments-across-projects) to a specific upstream environment, such as Staging, instead of only the default Production or Staging environment.
- **Fix:** Charts now show dates such as `2026-01` or `2026-01-15` from oldest to newest. Tables keep your query's row order until you sort a column.

## September 2026

#### dbt AI and agents {#dbt-ai-and-agents-september-2026}

- **Enhancement:** AI reasoning blocks in agent chat now render in the correct order relative to answer text, both during live streaming and after you reload the conversation.

##### Wizard

- **Enhancement:** You can now set a $0 monthly [spend limit](/docs/dbt-ai/pricing-billing/trial-and-billing#manage-your-spend-limit) for <Constant name="wizard" /> to immediately stop all paid usage account-wide. You can also set a limit below your current period's accrued spend. <Constant name="dbt_platform" /> shows a warning instead of blocking submission, and the limit takes effect right away.
- **Enhancement:** Account admins now receive email when <Constant name="wizard" /> usage credits are exhausted, with separate notices for accounts that have no usage commitment and accounts that have used their full commitment.
- **Fix:** Pinned models in the <Constant name="wizard" /> context card now display the model name (for example, `customers`) instead of the raw metadata unique ID (for example, `model.jaffle_shop.customers`).

#### Studio IDE {#studio-ide-september-2026}

- **Enhancement:** <Constant name="studio_ide" /> now detects missing development credentials at startup and shows a **Development Credentials Required** modal with a direct link to add credentials, instead of failing silently.

#### dbt State {#dbt-state-september-2026}

- **Enhancement:** You can now enable or disable [dbt State](/docs/deploy/dbt-state-about) for each job using the **dbt State** dropdown: **On**, **Off**, or **Inherited from environment**. New jobs default to **Inherited from environment**. Make sure to manually update existing jobs. Refer to [Enabling dbt State on environments and jobs](/docs/deploy/dbt-state-enable-env-jobs) for more information.

#### Catalog {#catalog-september-2026}

- **New:** The models table in <Constant name="catalog" /> navigation now shows a column count for each model.
- **Enhancement:** The [column lineage](/docs/explore/column-level-lineage#column-lens) panel now shows SQL transformation expressions for all users. You can see how columns are derived across your lineage without any additional configuration.
- **Enhancement:** The **Upstream Sources** table on the model detail pages now sorts by freshness severity by default (Error first, Pass last). Click **Name** or **Status** to change the sort order. The **Status** column also no longer overflows on wide screens.

#### Orchestration and run status {#orchestration-and-run-status-september-2026}

- **Enhancement:** If a CI job can't find the commit for its deferral baseline, [SQL linting](/docs/deploy/continuous-integration#sql-linting-) no longer fails the run. Instead, dbt shows a warning with the commit SHA it couldn't resolve and lints the entire project. To refresh the baseline, rerun the job you defer to.
- **Enhancement:** Job settings now always show a dbt State mode dropdown with inherit, on, or off. This replaces the previous per-job checkbox. You can also set dbt State as the default for a deployment environment.
- **Enhancement:** The model timing Gantt chart no longer limits groups to 2,000 rows. You can now see all models in the timing view for large runs.
- **Fix:** Models with a "Warned" status now appear correctly in the [Execution timeline](/docs/deploy/run-visibility#execution-timeline) Gantt chart. The [critical path, peak concurrency, average active, and longest model](/docs/deploy/run-visibility#metric-tiles) summary tiles now include warned models in their calculations.

#### Semantic Layer {#semantic-layer-september-2026}

- **Enhancement:** BigQuery authentication failures now surface as distinct 401 errors, and access-denied failures surface as 403 permission errors, instead of generic data platform errors. You get a more specific message to help diagnose credential and permission issues.
- **Enhancement:** When a Redshift connection fails because the credentials are wrong, or a role does not have the required permissions, you now see a specific error message instead of a generic failure.

#### APIs, Identity, and Administration {#apis-identity-and-administration-september-2026}

- **Private beta:** Enterprise and Enterprise+ accounts can now [bring their own GitHub application](/docs/platform/git/connect-github#custom-github-application) to natively connect GitHub Enterprise Server (self-hosted) and GitHub Enterprise Cloud with data residency (hosted on `ghe.com`), instead of using a git URL and SSH. Reach out to your account manager to join the private beta.
- **Enhancement:** The billing period pane in workspace settings now shows a "Day X of Y" tally instead of "X days left." The total days are calculated from the actual billing window length, so the tally stays accurate for billing periods shorter or longer than 30 days.
- **Enhancement:** The Models built (Enterprise Usage by Month) chart now always displays a rolling 12-month window ending at the current month. Expired or completed billing plans no longer anchor the window to the plan end date.
- **Enhancement:** The List Service Tokens endpoint (`GET /api/v3/accounts/{account_id}/service-tokens/`) now accepts `limit` and `offset` query parameters. A query with no parameters still returns all service tokens, so existing callers keep the same results.
- **Enhancement:** The external metadata ingestion checkbox in connection settings is now hidden unless it is already enabled for that connection. The toggle has also been removed from the account-level settings page.
- **Enhancement:** Read-only users can now see their assigned analytics connection in project settings instead of **Not configured**.
- **Enhancement:** When a GitLab host is unreachable, affected API endpoints now return HTTP 503 with the message "GitLab is unavailable, please try again." instead of an unclear failure. This applies when you create a repository or list GitLab groups.
- **Fix:** Cross-account write attempts now return HTTP 403 Forbidden instead of a generic 500 Internal Server Error, so you get a clear rejection when the account doesn't match.
- **Fix:** The error for a missing Azure DevOps account link now shows the correct message: "Missing Azure user; link your Azure DevOps account in your personal profile."
- **Fix:** An OAuth client registration request with a malformed body, like a JSON array instead of an object, now returns `HTTP 400 Bad Request`. It used to return an `HTTP 500 Internal Server Error`.
- **Behavior change:** Creating accounts using `POST /api/v2/accounts/` is now blocked for service tokens, account-scoped personal access tokens (PATs), and OAuth access tokens. Service tokens and account-scoped user API tokens receive HTTP 400; OAuth access tokens receive HTTP 403, with explicit error messages in each case.

#### Cost Insights {#cost-insights-september-2026}

- **Private beta:** Snowflake users can now configure [custom relation overrides](/docs/explore/set-up-cost-insights#custom-relation-overrides) when setting up Cost Insights. If your credentials don't have access to the `SNOWFLAKE` system database, you can use your own tables or views in place of the default Snowflake system tables. Contact your account representative for access.
- **Enhancement:** Per-query Snowflake Adaptive warehouse costs are now tracked automatically for all accounts in [Cost Insights](/docs/explore/cost-insights) when `QUERY_METERING_HISTORY` is accessible, with no additional configuration required.
- **Behavior change:** Cost Insights aggregates now include unit tests when you filter by the Test resource type. Previously, unit tests were silently excluded, causing lower-than-expected execution counts.

#### Integrations {#integrations-september-2026}

- **New:** [DuckDB support for Apache Iceberg](/docs/build/iceberg/adapters/duckdb-iceberg-support) is now generally available for local use with <Constant name="dbtv2" />.
- **Enhancement:** GitHub integration flows now return HTTP 503 with the message "GitHub is temporarily unavailable. Please try again in a few minutes." during GitHub outages, timeouts, and upstream 5xx errors, instead of a raw or generic failure.
- **Fix:** When a connection test fails because an adapter requires a higher dbt version than the environment provides, you now see a clear HTTP 400 error message instead of a generic HTTP 500 server error.
- **Fix:** When a managed repository cannot be downloaded because of a GitHub App permissions issue, you now see the message "This managed repository couldn't be downloaded due to a dbt Labs configuration issue. Please contact support." instead of a silent or generic failure.

#### dbt platform {#dbt-platform-september-2026}

- **Enhancement:** The "last run finished at" column in the account <Constant name="insights" /> table now displays times in UTC, giving you a consistent reference regardless of your local timezone.

### dbt Summit 2026 announcements

The following product name changes and features are part of dbt Labs announcements at [dbt Summit 2026](https://www.getdbt.com/dbt-summit) in Las Vegas, September 15-18, 2026.

#### Product naming updates

We've updated some of our product names and we're excited to unveil them at dbt Summit! Our docs have been updated to use this terminology:

<SimpleTable>
  
| Previously | Now | What to know |
|------------|-----|--------------|
| — | `dbt` | The industry standard for data transformation, available in self-host and cloud-hosted configurations |
| Fusion, dbt Core v2.x | `dbt v2` (recommended), `dbt OSS` (open source, Apache 2.0 only) | Check out [our blog](/blog/comparing-dbt-and-dbt-oss) for more information |
| dbt Core v1.x | `dbt v1` | Remains open source |

</SimpleTable>

Two other things moved:

- The GitHub repo for dbt (v1 and v2) is now at [dbt-labs/dbt](https://github.com/dbt-labs/dbt).
- The [`pip install`](/docs/local/install-dbt?version=2) instructions:
  - dbt v2: `pip install dbt` (previously installed the <Constant name="platform_cli" />).
  - dbt v1: `pip install dbt-core` remains for now, but over time will be migrated to `pip install dbt-oss`.

#### Now generally available

- **[dbt v2.0](/docs/dbt-versions/dbt-upgrade/upgrading-to-v2)** is the next major version of dbt, running on a single engine written in Rust. Install it with `pip install dbt` and run it wherever you deploy dbt: on your laptop, in your virtual private cloud, or on the <Constant name="dbt_platform" />. Read more in [dbt v2.0 is GA](/blog/dbt-v2-is-ga).
- **[dbt State](/docs/deploy/dbt-state-about)** skips or clones nodes when the logic and data haven't changed, rather than rebuilding everything on every run. It works locally (dbt v1.7 through v2.0), on the <Constant name="dbt_platform" />, and with external orchestrators. To get started, refer to [Setting up dbt State](/docs/deploy/dbt-state-setup).
- **Adapters for dbt v2.0** — [Snowflake](/docs/local/connect-data-platform/snowflake-setup?version=2), [BigQuery](/docs/local/connect-data-platform/bigquery-setup?version=2), [Redshift](/docs/local/connect-data-platform/redshift-setup?version=2), and [Databricks](/docs/local/connect-data-platform/databricks-setup?version=2) are available for local and platform use. [DuckDB](/docs/local/connect-data-platform/duckdb-setup?version=2) is available for local use. Refer to [Adapter lifecycle](/docs/supported-data-platforms?version=2.0#adapter-lifecycle) and [About connections](/docs/platform/connect-data-platform/about-connections?version=2.0) for current status and platform connection support.

#### In preview and beta

- **Private beta: [Lake Compute](/docs/lake-compute)** is a dedicated engine, built on DuckDB, that runs dbt models directly against your Apache Iceberg™ tables, priced for transformation and nothing else.
- **Private beta: [Wizard Desktop](/docs/dbt-ai/wizard-desktop)** runs the same Wizard engine in a native app with rendered tables and charts, inline diffs, and parallel chats. [Sign up to get the download link](https://www.getdbt.com/wizard-desktop-waitlist).
- **Private beta: [ClickHouse](/docs/platform/connect-data-platform/connect-clickhouse?version=2.0)** connections for dbt v2.0 on the <Constant name="dbt_platform" />. Connect ClickHouse Cloud on a v2 release track using username and password over HTTPS. ClickHouse is also in beta for local use — refer to [Connect ClickHouse](/docs/local/connect-data-platform/clickhouse-setup?version=2).
- **Beta: [Apache Spark](/docs/local/connect-data-platform/spark-setup?version=2)** adapter for dbt v2.0, for local use (CLI only).
- **Public beta: [dbt Charts](https://docs.dbtcharts.com/)** turns YAML into interactive dashboards that query your dbt models directly, so boards stay in sync with the transformations your team already trusts. Develop locally with the `dct` CLI.

### Pre-dbt Summit

#### dbt AI and agents {#dbt-ai-and-agents-september-2026-pre-dbt-summit}

- **Behavior change:** AI features in the <Constant name="dbt_platform" /> are being enabled by default. They're already on for new accounts and are rolling out soon to existing accounts. Organizations that opted out stay off, and admins can turn AI features on or off anytime in **Account settings**. Refer to [AI features in <Constant name="dbt_platform" />](/docs/platform/manage-dbt-ai).

##### Wizard

- **Preview:** Explore mode is now available in the <Constant name="wizard" /> [home tab](/docs/platform/wizard-home#ask-questions-in-explore-mode) and [<Constant name="studio_ide" />](/docs/dbt-ai/wizard-ide#ask-questions-in-explore-mode). Explore mode lets users ask questions of governed production data in plain language, with the SQL or metric definition behind every answer. Read-only users can now be [invited](/docs/platform/wizard-read-only-users) to ask questions about your data without a developer license in the Wizard home tab.
- **New:** <Constant name="wizard" /> now uses usage-based billing for dbt-<Term id="managed" /> AI. Usage is metered per token against your consumption pool, with monthly included usage or a trial to start and admin-set spend limits. Refer to [Trial and billing](/docs/dbt-ai/pricing-billing/trial-and-billing) and the [Billing and access FAQs](/docs/dbt-ai/wizard-billing-faqs).

#### dbt State {#dbt-state-september-2026-pre-dbt-summit}

- **Beta:** When [dbt State](/docs/deploy/dbt-state-about) is enabled in a self-managed deployment and your project is connected to the <Constant name="dbt_platform" />, `state:*` selectors use dbt State as their comparison source, unless a state manifest is explicitly provided. Each node (models, snapshots, seeds, and tests) is compared against its own last execution in the deferral target environment rather than a single `manifest.json` from the most recent job run. Refer to [dbt State-powered `state:*` selectors](/docs/deploy/dbt-state-deferral#dbt-state-powered-state-selectors) for more information.
- **New:** The **dbt State** page now includes a [**Lag tolerance recommendations**](/docs/deploy/dbt-state-interface#lag-tolerance-recommendations) section that identifies models that could safely tolerate more lag. For each model, it shows the current lag tolerance, the recommended value, the estimated percentage of build time you'd save, and projected build time savings over the next 30 days. You can search by model name or filter by project, and apply recommendations by updating the [`lag_tolerance`](/reference/resource-configs/lag-tolerance) config.
- **New:** Jobs with [dbt State](/docs/deploy/dbt-state-about) enabled now include an **Explain** tab on the run details page. This tab shows why dbt State rebuilt, reused, or cloned each resource in the run, so you can audit State behavior and debug unexpected decisions directly on the <Constant name="dbt_platform" />. Refer to [Monitor dbt State activity](/docs/deploy/dbt-state-interface#explain-tab) for more information.
- **New:** [dbt State](/docs/deploy/dbt-state-about) onboarding and billing updates:
  - **New:** New users can now sign up for a free <Constant name="dbt_platform" /> account and start a 30-day dbt State trial through a guided onboarding flow. For details, refer to [Setting up dbt State](/docs/deploy/dbt-state-setup?user-type=self-hosted).
  - **New:** dbt v1.7-1.12 users who are using the dbt State plugin can now create a free <Constant name="dbt_platform" /> account to start a 30-day dbt State trial. For details, refer to [Setting up dbt State](/docs/deploy/dbt-state-setup?user-type=self-hosted&version=1.12).
  - **New:** dbt State billing is now available for self-serve accounts. You can set up usage-based billing in the **Usage-based features** dashboard. Note that you're billed per target table that dbt State reuses each day, not per <Constant name="dbt_platform" /> seat. Refer to [Setting up usage-based billing](/docs/deploy/dbt-state-trial#setting-up-usage-based-billing) for more information.
  - **Behavior change**: The standalone dbt State app (`app.state.dbt.com`) is being retired and is no longer accepting new users. Existing dbt State app users should [create a free <Constant name="dbt_platform" /> account](http://us1.dbt.com/register?_dbtsrc=dbt-state) to continue using dbt State &mdash; your free trial will be extended upon account creation.

#### Orchestration and run status {#orchestration-and-run-status-september-2026-pre-dbt-summit}

- **Fix:** Saving a job with an invalid day-of-month value such as `*,L` now shows a validation error and prevents the broken schedule from being saved. Use either `*` or `L` in the day-of-month field, not both.

#### Semantic Layer {#semantic-layer-september-2026-pre-dbt-summit}

- **Enhancement:** When you connect to Snowflake through the <Constant name="semantic_layer" />, authentication failures and permission errors now return distinct messages prefixed with `[WAREHOUSE_AUTHENTICATION_FAILED]` or `[WAREHOUSE_PERMISSION_DENIED]`, so you can tell credential issues apart from missing grants.

#### APIs, Identity, and Administration {#apis-identity-and-administration-september-2026-pre-dbt-summit}

- **Behavior change:** The **Fusion admin** permission set is now called [**v2 Migration Admin**](/docs/platform/manage-access/enterprise-permissions#v2-migration-admin). The permissions it grants haven't changed, and existing assignments carry over.
- **Behavior change:** When you assign a project-scoped permission set to a group or service token, you must now specify either all projects or a specific project. Requests that leave project scope unset return a `400` error. Account-level permission sets such as Billing Admin and Notification Manager are not affected. Existing legacy assignments continue to work until you change them.

#### Integrations {#integrations-september-2026-pre-dbt-summit}

- **Beta:** The Snowflake adapter now supports the `interactive_table` materialization in beta on dbt v2 and `dbt-snowflake` v1.12+, covering both static and dynamic (auto-refreshing) interactive tables. For more information, see [Interactive tables](/reference/resource-configs/snowflake-interactive-tables).

#### dbt platform {#dbt-platform-september-2026-pre-dbt-summit}

- **Behavior change:** The following behavior change flags on the <Constant name="dbt_platform" /> **Latest** release track have reached maturity, switching their default values from `false` to `true`. To preserve the previous behavior for any of these flags, set them to `false` in your `dbt_project.yml`.
  - [`skip_nodes_if_on_run_start_fails`](/reference/global-configs/behavior-flags/skip_nodes_if_on_run_start_fails)
  - [`state_modified_compare_more_unrendered_values`](/reference/global-configs/behavior-flags/state_modified_compare_more_unrendered_values)
  - [`require_yaml_configuration_for_mf_time_spines`](/reference/global-configs/behavior-flags/require_yaml_configuration_for_mf_time_spines)
  - [`require_batched_execution_for_custom_microbatch_strategy`](/reference/global-configs/behavior-flags/require_batched_execution_for_custom_microbatch_strategy)
  - [`require_nested_cumulative_type_params`](/reference/global-configs/behavior-flags/require_nested_cumulative_type_params)
  - [`validate_macro_args`](/reference/global-configs/behavior-flags/validate_macro_args)
  - [`require_all_warnings_handled_by_warn_error`](/reference/global-configs/behavior-flags/require_all_warnings_handled_by_warn_error)

## August 2026

#### dbt AI and agents {#dbt-ai-and-agents-august-2026}

- **New:** The [Analyst read](/docs/platform/manage-access/enterprise-permissions#analyst-read) permission set is now generally available (GA) for Enterprise plans. Analyst read is a project-level permission set that provides read-only access to analyze dbt models and project resources, and read-only users can connect to analysis features such as the [dbt MCP server](/docs/dbt-ai/about-mcp).
- **Enhancement:** The [Analyst read](/docs/platform/manage-access/enterprise-permissions#analyst-read) permission set now includes read access to **Connections** (account and project), **Projects**, Git repository settings, <Constant name="semantic_layer" /> configuration, **Environments**, custom environment variables, and <Constant name="catalog" /> metadata. Analysts can view that configuration without assigning additional permission sets, once added to a group with Analyst read.

##### Wizard

- **Enhancement:** When <Constant name="wizard" /> edits files automatically, the diff preview side pane now opens immediately so you can review changes without an extra click. When the side pane is not available, for example in non-fullscreen <Constant name="studio_ide" />, the diff falls back to an inline card.
- **Enhancement:** New sessions open on the Wizard tab when available, and the <Constant name="studio_ide" /> remembers your last-used tab for each project so you can pick up where you left off.

#### Studio IDE {#studio-ide-august-2026}

- **Enhancement:** The <Constant name="studio_ide" /> browser tab now displays "dbt Studio" instead of a generic editor title.

#### dbt State {#dbt-state-august-2026}

- **New:** A new **Explain** tab on the run details page shows dbt State's decision for each model in a run (rebuilt, reused, or cloned), with expandable details, search, and Comma-Separated Values (CSV) download. You can use this tab to investigate why each model was rebuilt or reused. Contact your account manager to enable.
- **New:** The [`allow_clones`](/reference/resource-configs/allow-clones) profile-level setting lets you control whether dbt State can clone tables into a target environment. Previously, there was no way to disable cloning &mdash; dbt State always cloned into any environment when a matching table was found.
- **New**: [`compare_unrendered_code`](/reference/resource-configs/compare-unrendered-code) is a new dbt State config that checks the Jinja template for unrendered code changes. If dbt detects unrendered code changes, it then compares the rendered SQL. A rebuild only occurs when _both_ have changed. This prevents unnecessary rebuilds for nodes that use non-deterministic macros or environment variables.
- **New:** When dbt State is enabled, you can run `dbt state explain` (<Constant name="dbtv2" />) or `dbt-state explain` (<Constant name="dbtv1" /> plugin) in the CLI after a job finishes to see why dbt State made each decision and whether each node was built, reused, or cloned. For a detailed breakdown, run the command with `--verbose -s my_node_name` to see the table analysis, query analysis, and data freshness analysis for a specific node. For more information, refer to [`dbt state explain`](/reference/commands/state-explain).
- **Enhancement:** Non-admin users now see an "Ask an admin to enable" message on the <Constant name="wizard" /> and dbt State cards in Billing & Usage when a trial is available but they lack permission to start it, instead of a blank space. The same message appears if a non-admin tries to start a trial from a dbt State or <Constant name="wizard" /> link.
- **Enhancement:** dbt State is now available for jobs running on the Compatible, <Constant name="dbtv2" /> Extended, and <Constant name="dbtv2" /> Fallback release tracks, in addition to previously supported tracks.
- **Enhancement:** [dbt State](/docs/deploy/dbt-state-about) now reuses views that only use `select *` on CTEs. Previously, any `select *` anywhere in a view caused a rebuild. Views that use `select *` directly on a `ref()` or `source()` still force a rebuild, because dbt cannot safely determine the output columns at parse time. For more information, refer to [Views with `select *`](/faqs/State/views-rebuilt#views-with-select).
- **Enhancement:** dbt State now fetches table metadata in the background at the start of each run, so execution doesn't stall. Any node that is ready to skip or clone proceeds immediately, without waiting for the fetch to complete. Previously, dbt waited for the entire metadata fetch to complete before any node could execute. For more details, refer to [About dbt State](/docs/deploy/dbt-state-about).
- **Enhancement:** On Snowflake, when [`metadata_warehouse`](/reference/resource-configs/metadata-warehouse) is configured, dbt State now issues multiple, individual queries (one per schema) in parallel on the dedicated warehouse &mdash; faster than the single, consolidated query dbt runs by default. Without a dedicated warehouse, dbt now emits a warning if the metadata fetch takes longer than 15 seconds.

#### Catalog {#catalog-august-2026}

- **Enhancement:** A new `relationName` field on the `ModelAppliedStateNode` and `ModelAppliedStateNestedNode` GraphQL types exposes the fully-qualified, adapter-rendered relation name (for example, `"database"."schema"."model_name"`) from the last successful model build.
- **Behavior change:** Models are no longer flagged as unhealthy solely because they have not been rebuilt in the past 30 days. The "Stale state" warning banner no longer appears on resource detail pages, and models whose only health issue was staleness now show as healthy in the Trust Signals badge. Source staleness is unchanged and continues to surface as a health issue for sources.

#### Orchestration and run status {#orchestration-and-run-status-august-2026}

- **New:** The [Model timing tab](/docs/deploy/run-visibility#model-timing-tab-) in job run details has been redesigned with a richer, scalable view that includes metric tiles, an execution timeline with grouping and highlight controls, a concurrency-over-time chart, and a searchable resource details table.
- **Enhancement:** After you trigger a run or rerun, the run history list now polls every 2.5 seconds until the new run appears, eliminating the need for a manual page reload. Polling stops automatically once the run is visible or after 45 seconds.
- **Enhancement:** When compare results are larger than 50 MB, pull request comments now show a "too large to summarize" notice with a link to the full compare report, instead of failing with no message.

#### Semantic Layer {#semantic-layer-august-2026}

- **New:** <Constant name="semantic_layer" /> development connections to Redshift now support external OAuth using Okta or Microsoft Entra with AWS IAM Identity Center.
- **Behavior change:** <Constant name="semantic_layer" /> GraphQL queries that exceed the complexity limit of 200,000 now return an error instead of completing with a warning. If you hit this error, request fewer fields, use pagination, narrow your filters, or split the query into smaller ones.

#### APIs, Identity, and Administration {#apis-identity-and-administration-august-2026}

- **Beta:** You can now request a Redshift PrivateLink endpoint in <Constant name="dbt_platform" /> without contacting dbt Support. For more information, refer to [Configure AWS PrivateLink for Redshift](/docs/platform/secure/private-connectivity/aws/aws-redshift#self-serve-private-endpoints). 
- **Enhancement:** System for Cross-domain Identity Management (SCIM) API errors for seat or licensing failures now include email addresses so you can identify which users are blocking provisioning.

#### Cost Insights {#cost-insights-august-2026}

- **Enhancement:** [Cost Insights](/docs/explore/cost-insights) now supports cost attribution for [Snowflake Adaptive Warehouses](https://docs.snowflake.com/en/user-guide/warehouses-adaptive). For setup details, refer to [Assign required permissions](/docs/explore/set-up-cost-insights#assign-required-permissions).

#### Integrations {#integrations-august-2026}

- **Enhancement:** When you connect an MCP client with OAuth, more clients can now complete sign-in successfully.

#### dbt v2 {#dbt-v2-august-2026}

- **Beta**: [dbt Core 2.0](/docs/dbt-versions/dbt-upgrade/upgrading-to-v2) is now available in beta!

## July 2026

#### dbt AI and agents {#dbt-ai-and-agents-july-2026}

- **New:** The [dbt MCP server](/docs/dbt-ai/mcp-available-tools#discovery) now uses one `get_node_details` tool for all resource types. The older type-specific tools are deprecated and will be removed in a future release.
- **Enhancement:** The agent now automatically retries transient LLM provider failures (network timeouts, rate limits, and server errors) with exponential backoff, so brief provider blips are less likely to surface as errors during your session.
- **Enhancement:** Client tool loops now run until the agent finishes rather than stopping after 50 iterations, eliminating premature termination of long-running agentic workflows.
- **Enhancement:** When a Bring-Your-Own-Key (BYOK) OpenAI model is configured with a deployment that does not support embeddings (for example, a `gpt-4o` Azure deployment), the similar models feature now returns an actionable error message prompting you to use a text-embedding model instead of a generic internal error.
- **Enhancement:** When the agent compresses conversation context in the background, a spinner labeled **Optimizing conversation context…** now appears in the chat area. Submitting new messages and stopping the agent are disabled while compaction is in progress to prevent conflicts.
- **Fix:** Claude-backed agents can return longer answers and handle some previously broken interactions more reliably.

##### Wizard

- **Preview**: [The <Constant name="wizard"/> home tab in <Constant name="dbt_platform"/>](/docs/platform/wizard-home) is now available in public preview. You can build and change dbt projects through natural language, with inline diffs, DAG previews, and validation built in.
- **Enhancement:** Code blocks in <Constant name="wizard" /> responses now include a Copy button on hover, so you can reuse generated SQL or YAML more easily.
- **Enhancement:** The [<Constant name="wizard" />](/docs/platform/wizard-platform) in <Constant name="dbt_platform"/> has a redesigned empty state with updated suggested prompts to help you discover different ways to get started. A new wayfinder bar keeps your current project and branch visible and highlights the next step as you move from asking questions to changing code and opening a pull request.
- **Enhancement:** When [<Constant name="wizard" />](/docs/platform/wizard-platform) is unavailable (not activated, trial expired, or spend limit reached), <Constant name="studio_ide" /> now shows a dedicated screen with the specific reason and an appropriate action instead of a generic message.

#### Studio IDE {#studio-ide-july-2026}

- **Enhancement:** The command panel now shows live status updates as commands run, so you see progress sooner without waiting for a refresh.

#### dbt State {#dbt-state-july-2026}

- **New:** You can now access dbt State settings from **Account settings** > **Billing & Usage**, previously found under **State**. You can manage your trial, enable dbt State on environments and jobs, and set spend alerts &mdash; all in one place. For details, refer to [dbt State trial and billing](/docs/deploy/dbt-state-trial).
- **Enhancement:** The [dbt State usage page](/docs/deploy/dbt-state-interface) now shows daily active target tables (DATTs) split into **Billable** and **Free**. During a trial, all DATTs are counted as free.
- **Enhancement:** The "Committed spend" card is now labeled "Consumption pool" with copy explaining that usage-based features like dbt State draw from it. The card now appears between the current plan metric tiles and the product-specific sections on billing Overview and usage tab pages.

#### Catalog {#catalog-july-2026}

- **Enhancement:** The `get_lineage` tool now accepts a `direction` parameter (`upstream`, `downstream`, or `both`) to narrow results to only ancestors or only descendants of a target node, reducing response size for large graphs. The response also now includes a `description` field on each returned node.
- **Enhancement:** The `list_metrics` tool now accepts a `meta_filter` parameter to restrict results to metrics whose `config.meta` contains specified key-value pairs (for example, `{"agent_accessible": true}`), keeping result sets small enough to preserve description and metadata in the response.
- **Enhancement:** The `ModelAppliedFilter` input type now includes a `health` field, letting you filter applied models by health status (`unknown`, `degraded`, `caution`, or `healthy`) directly in the Discovery API.
- **Enhancement:** The `RunStatus` enum and the `lastRunStatus` field on model execution information now include `warn`, so models whose last run completed with warnings correctly reflect that status.
- **Enhancement:** When searching from within a project environment route (for example, a Staging page), the <Constant name="catalog" /> search now defaults the environment filter to that environment type rather than always defaulting to Production.
- **Enhancement:** A redesigned search result card replaces tooltip-based match pills with inline expandable snippets for columns, tags, descriptions, and code matches. Please contact your account manager to enable.
- **Enhancement:** <Constant name="catalog" /> now supports a **Warn** last-run status. Resources whose last run completed with warnings show a distinct status and tooltip, and you can filter by **Warn** alongside other run statuses.

#### Orchestration and run status {#orchestration-and-run-status-july-2026}

- **New:** When a job is deactivated, the banner now shows a specific reason (repeated run failures, account inactivity, or a generic fallback) with tailored reactivation instructions for each case.
- **New:** You can now create hybrid jobs to track runs triggered by an external orchestrator. Hybrid jobs have a simplified setup that omits execution steps, triggers, advanced settings, and cost-optimization controls. They display **Externally triggered** as their next-run schedule and are available only for projects configured as [Hybrid projects](/docs/deploy/hybrid-projects).
- **Enhancement:** Memory-tuning optimizations are now applied automatically to all <Constant name="dbtv2" /> runs, reducing out-of-memory kill rates and improving overall uptime.
- **Enhancement:** Runs using a <Constant name="dbtv2" /> dbt version now invoke the built-in [`dbt lint`](/reference/commands/lint?version=2.0) command instead of SQLFluff. <Constant name="dbtv2" /> virtual environments do not include SQLFluff, so linting now works for all Fusion-version runs and runs faster.
- **Fix:** When a run pod is Out of Memory (OOM)-killed and restarted, the platform now passes the correct status code and message to the config API so the run transitions to a failed state in the <Constant name="dbt_platform" /> UI instead of remaining **running** indefinitely.

#### Semantic Layer {#semantic-layer-july-2026}

- **New**: [Apache Ossie](https://github.com/apache/ossie) semantic layer support:
    - Open Semantic Interchange (OSI) has been renamed to Apache Ossie. For more information, refer to [OSI is now Apache Ossie (Incubating)](https://www.getdbt.com/blog/osi-is-now-apache-ossie).
    - dbt writes an `osi_document.json` file to your `target/` directory alongside `semantic_manifest.json` at parse time. This artifact provides an Ossie representation of your project's <Constant name="semantic_layer" />. For more information, refer to [Semantic manifest](/reference/artifacts/sl-manifest#apache-ossie-document).
    - <Constant name="dbt" /> supports the Ossie standard for defining semantic models and metrics. You can place Ossie-format `.json` files in an `osi/` directory at the root of your project, and dbt parses them into the manifest alongside any native dbt semantic models. To use a different directory, configure [`osi-paths`](/reference/project-configs/osi-paths) in `dbt_project.yml`. Ossie versions `0.1.0` and `0.1.1` are supported; any other version raises a parse error. For more information, refer to [Ossie semantic layer documents](/docs/build/ossie-semantic-models).
- **Fix:** The Secure Shell (SSH) connection and authentication timeouts for <Constant name="semantic_layer" /> data platform connections are now 30 seconds (previously 1 second). If your bastion host or network path has higher latency, you will no longer experience deterministic connection failures. Refer to [Set up the <Constant name="semantic_layer" />](/docs/use-dbt-semantic-layer/setup-sl) for more information.
- **Fix:** Some types of Compile SQL queries are now rejected if they are too complex. If a request fails with a validation error, try reducing the number of metrics or group-by dimensions in the query.

#### APIs, Identity, and Administration {#apis-identity-and-administration-july-2026}

- **New:** Redshift development connections now support [external OAuth](/docs/platform/manage-access/redshift-external-oauth) (Okta or Entra ID) through AWS IAM Identity Center.
- **Enhancement:** The Daily Active Target Tables (DATTs) chart now stacks billable and free series, so trial users whose usage is entirely free see real bars instead of an empty chart.
- **Enhancement:** Users with `user_credential_write` access can now view and manage their credentials without needing `credentials_read` privileges. This update reduces the need for additional, broader permissions when performing credential updates.
- **Enhancement:** The users table, group member lists, and user edit drawer now search, filter, sort, and paginate server-side. On large accounts, all users are findable by name, email, or license type, group member search no longer misses results beyond the first page, and users beyond the first page can be opened and edited in the user edit drawer.
- **Enhancement:** The **Enable global account discovery** setting on the **Account settings** page is now visible to all entitled accounts without requiring a feature flag. You can allow or restrict account discovery from [Account settings](/docs/platform/account-settings#enable-global-account-discovery).
- **Behavior change:** You can no longer create a [service token](/docs/dbt-apis/service-tokens) using an account-scoped [personal access token](/docs/dbt-apis/user-tokens) (PAT). Requests to the service tokens endpoint authenticated with a PAT now return a `400` error. Use a service token to create new ones instead.

#### Cost Insights {#cost-insights-july-2026}

- **New:** [Cost Insights](/docs/explore/cost-insights) is now generally available (GA) for Snowflake, BigQuery, and Databricks.
- **Preview:** [Cost Insights](/docs/explore/cost-insights) for Amazon Redshift is now in preview.

#### Integrations {#integrations-july-2026}

- **Enhancement:** Credential-level [connection overrides](/docs/dbt-platform-environments#extended-attributes) (such as Databricks catalog, Snowflake warehouse, role, and database) are now surfaced as a read-only **Connection overrides** section in the profile details view, without requiring you to open the edit form.

#### dbt v2 {#dbt-v2-july-2026}

- **Enhancement:** When saving a <Constant name="dbtv2" /> upgrade fails, the platform now displays the top-level user message from the API instead of internal field-level error details.
- **Enhancement:** On the Enable <Constant name="dbtv2" /> Environments page, environments already running <Constant name="dbtv2" /> now show a disabled checkbox, preventing unnecessary saves.
- **Enhancement:** The `latest-fusion` release track is now <Constant name="dbtv2" /> Stable across all settings. Existing configurations have been updated automatically. No action is needed.

#### dbt platform {#dbt-platform-july-2026}

##### Docs changes

To simplify the docs experience, clarify availability, and make it easier to find what applies to you, we made the following changes to the docs site:

*tl;dr:* The docs are now organized around v1 and v2 for simplified docs versioning and navigation. We've clarified dbt Core and licensing, reorganized v2 content, and refreshed adapter and Fusion availability guidance. If you notice anything off or have any feedback, we'd love to hear it! Open up a [docs issue here](https://github.com/dbt-labs/docs.getdbt.com/issues).

- **New:** We've added a dedicated page explaining dbt Core and its distributions. dbt Core 2.0 is the Rust-based open-source runtime. dbt Core v1.x is the Python-based runtime. Refer to [About dbt Core](/docs/introduction) for more info.
- **New:** Licensing across dbt Core now has its own page, so you can see what applies to your setup in one place. Refer to [dbt licensing](/docs/dbt-licensing).
- **New:** Added availability badges to pages and sections so you can quickly see what applies to your setup at a glance.
- **Enhancement**: We've updated the version switcher on the docs site. The version switcher now just shows v1 and v2. v2 is the current generation of dbt, built on Rust for a faster, richer dev experience; v1 is the Python-based generation of dbt. Refer to [dbt versions](/docs/introduction#dbt-versions) for what's different between v1 and v2.
- **Enhancement:** [Static analysis](/docs/build/about-static-analysis) now lives with the rest of your build docs and available in v2.
- **Enhancement:** The Fusion upgrade readiness checklist now sits right next to the [v2 upgrade guide](/docs/dbt-versions/dbt-upgrade/upgrading-to-v2), and the networking and telemetry references moved in [local install](/docs/local/dbt-networking-requirements) and [Reference](/reference/telemetry-observability).
- **Enhancement:** More adapters are closer to general availability &mdash; Snowflake, BigQuery, Databricks, and Redshift are now in **Preview**, and Spark and DuckDB are in **Beta**. Refer to [Adapter lifecycles](/docs/supported-data-platforms?version=2.0#adapter-lifecycle) for the current status of each adapter.
- **Enhancement:** Simplified and clarified the [Fusion feature tables](/docs/dbt/supported-features) to make it easier to see what's available and how to get it.

## June 2026

#### dbt AI and agents {#dbt-ai-and-agents-june-2026}

- **Private beta**: The [Analyst read](/docs/platform/manage-access/enterprise-permissions#analyst-read) permission set is available for Enterprise plans. 
  - Analyst read is a project-level permission set that provides read-only access to analyze dbt models and project resources. The OAuth integration that lets read-only users connect to analysis features (such as the [dbt MCP server](/docs/dbt-ai/about-mcp)) is available to use, while the Analyst read permission set and read-only permission changes are in private beta. To enable them, contact your account manager.

##### Wizard

- **Enhancement:** [<Constant name="wizard" />](/docs/platform/wizard-platform) tool calls for dbt command invocations now stream their output live in chat, in both the <Constant name="studio_ide" /> and [Wizard home](/docs/platform/wizard-home).

#### Studio IDE {#studio-ide-june-2026}

- **Enhancement:** You can now download files from the <Constant name="studio_ide" /> File explorer. Right-click a file and select **Download** to save it to your computer. For more information, refer to the [<Constant name="studio_ide" /> user interface](/docs/platform/studio-ide/ide-user-interface#basic-layout).

#### dbt State {#dbt-state-june-2026}

- **Enhancement:** You can now enable [dbt State](/docs/deploy/dbt-state-about) on continuous integration and merge job types, in addition to deploy jobs. For more information, refer to [Enabling dbt State on environments and jobs](/docs/deploy/dbt-state-enable-env-jobs).
- **Enhancement**: You can now configure [dbt State](/docs/deploy/dbt-state-about) for the <Constant name="studio_ide" /> directly in the <Constant name="dbt_platform" /> UI &mdash; either as a team-wide default on your development environment, or as a personal override. For more information, refer to [Enabling dbt State in Studio](/docs/deploy/dbt-state-enable-studio).

#### Catalog {#catalog-june-2026}

- **New:** [Model query history](/docs/explore/model-query-history) for Redshift and Databricks is now generally available (GA). 
- **Enhancement:** [Column-level tags](/reference/resource-configs/tags) defined in your dbt project now appear on the **Columns** tab of resource details pages in <Constant name="catalog" />. You can click any tag badge to filter the lineage view, or search for columns directly by tag name. Refer to [View resource details](/docs/explore/explore-projects#view-resource-details).

#### Orchestration and run status {#orchestration-and-run-status-june-2026}

- **Enhancement**: You can [download OpenTelemetry (OTel) logs](/docs/deploy/run-visibility#access-logs) for individual dbt command steps in Fusion job runs.

#### APIs, Identity, and Administration {#apis-identity-and-administration-june-2026}

- **New:** The list users API endpoint (`GET /api/v3/accounts/{account_id}/users/`) supports new query parameters to help find users in large accounts without paging through the full list: 
    - `search`: Matches email, first name, last name, or full name (case-insensitive). 
    - `group_id`: Returns only active members of that group. 
    - `license_type`: Filters by license, for example `developer` or `read_only`. 
    
    You can combine them with `limit` and `offset`, and `total_count` reflects the filtered results.
- **Enhancement**: The [Administrative API v3](/dbt-cloud/api-v3) now supports private endpoint operations &mdash; [`list`](https://docs.getdbt.com/dbt-cloud/api-v3?version=2.0#/operations/List%20Private%20Endpoints), [`create`](https://docs.getdbt.com/dbt-cloud/api-v3?version=2.0#/operations/Create%20Private%20Endpoint), [`retrieve`](https://docs.getdbt.com/dbt-cloud/api-v3?version=2.0#/operations/Retrieve%20Private%20Endpoint), [`update`](https://docs.getdbt.com/dbt-cloud/api-v3?version=2.0#/operations/Update%20Private%20Endpoint), and [`delete`](https://docs.getdbt.com/dbt-cloud/api-v3?version=2.0#/operations/Delete%20Private%20Endpoint). Use these endpoints to manage private connectivity programmatically.
- **Fix:** If you use the Administrator API to manage [SCIM](/docs/platform/manage-access/scim) to sync users from your identity provider, the `/api/v3/accounts/{account_id}/scim/v2/Users` response now returns `value` and `display` on each embedded group reference. `id` and `displayName` are retained so existing integrations keep working — this is a non-breaking change.

#### Cost Insights {#cost-insights-june-2026}

- **Beta**: [Cost Insights](/docs/explore/cost-insights) now supports Amazon Redshift Serverless and provisioned clusters. Configure your platform metadata credentials with the `sys:monitor` role or `SYSLOG ACCESS UNRESTRICTED` permission to allow dbt to read cross-user query history, then set your pricing in Cost Insights settings. For more information, refer to [Set up Cost Insights](/docs/explore/set-up-cost-insights).
- **Enhancement**: The [Cost Insights](/docs/explore/cost-insights) table view now includes **All** and **Jobs** buttons to switch between an aggregated cost view and a per-job cost breakdown. Available in the project dashboard and the **Model performance** section in <Constant name="catalog" />. When **Jobs** is selected, the CSV export includes job-level data. For more information, refer to [Explore cost data](/docs/explore/explore-cost-data).

#### Integrations {#integrations-june-2026}

- **Beta:** <Constant name="dbtv2" /> now supports the Salesforce Data 360 connection in the <Constant name="dbt_platform" />. For more information, refer to [Connect Salesforce Data 360](/docs/platform/connect-data-platform/connect-salesforce).
- **Beta**: Workspace-level Private Link for Microsoft Fabric is now available in beta. Configure a private connection between the <Constant name="dbt_platform" /> and your Fabric workspace so SQL traffic stays on Azure's private network. For more information, refer to [Configuring Private Link for Microsoft Fabric](/docs/platform/secure/private-connectivity/azure/azure-fabric).

#### dbt platform {#dbt-platform-june-2026}

- **Behavior change:** On September 1, 2026, several behavior change flags on the <Constant name="dbt_platform" /> **Latest** release track will reach maturity (enabled by default). Refer to [About behavior changes](/reference/global-configs/behavior-changes) to see which flags may affect your project and how to opt out before then.

### Snowflake Summit 2026 announcements

The following features are new or enhanced as part of dbt Labs announcements at [Snowflake Summit 2026](https://www.getdbt.com/events/snowflake-summit-2026) in San Francisco from June 1–4, 2026:

- **Alpha**: [dbt Core 2.0](/docs/dbt-versions/dbt-upgrade/upgrading-to-v2) is now available in alpha!
  - **New**: dbt Core 2.0 is the open-source Apache 2.0 foundation that <Constant name="dbtv2" /> builds on, delivering a faster, Rust-based runtime. It ships as two distributions: `dbt-oss` (OSS, Apache 2.0) and `dbt` (<Constant name="dbtv2" /> distribution, proprietary).
- **Beta**: [`dbt lint`](/reference/commands/lint?version=2.0) is now available in beta!
  - **New**: `dbt lint` is a high-performance SQL linter built into the <Constant name="dbt_platform" />, available on projects running <Constant name="dbtv2" />. It is SQLFluff-compatible; it reads your existing `.sqlfluff` config, uses the same rule codes, and respects `-- noqa` suppression comments. In benchmarks, it runs roughly 50× faster than single-threaded SQLFluff..
- **Preview**: [dbt Docs v2](/docs/build/view-documentation#dbt-docs-v2) is now available in preview!
  - **New**: dbt Docs v2 is a next-generation open-source catalog experience available with <Constant name="dbtv2" /> and dbt Core 2.0. It uses a compact binary index instead of loading the full `manifest.json` in the browser, making it significantly faster for large projects.
  - **New**: dbt Docs v2 includes a redesigned UI, <Constant name="semantic_layer" /> metadata, column-level lineage (<Constant name="dbtv2" /> only), and a REST API at `/api/v1/` so AI agents and MCP servers can query your dbt project metadata without a browser.
  - **New**: Generate and serve [dbt Docs v2](/docs/build/view-documentation#dbt-docs-v2) with <Constant name="dbtv2" /> or dbt Core 2.0 by running a dbt command with `--use-index`, then `dbt docs serve`. Add [`--write-catalog`](/reference/commands/cmd-docs#--write-catalog-flag) for richer column type metadata.
- **Preview**: [dbt State](/docs/deploy/dbt-state-about) is now available in preview!
  - **New**: dbt State skips or clones nodes when the logic and data haven't changed, rather than rebuilding everything on every run. Available natively in <Constant name="dbt" /> v2.0, the <Constant name="dbt_platform" />, and <Constant name="dbtv2" />, and as a plugin for <Constant name="dbtv1" />.7-1.12. To get started, refer to [Set up dbt State](/docs/deploy/dbt-state-setup).
  - **New**: [dbt State pricing](/docs/platform/billing/dbt-state-usage) is usage-based at $0.094 per daily unique reuse. New organizations receive a 30-day free trial with no usage limit.
  - **Behavior change**: State-aware orchestration is no longer being enabled for new customers. Refer to [Migrate to dbt State](/docs/deploy/dbt-state-migration) for more information.

- **New**: <Constant name="wizard" /> is available in <Constant name="dbt_platform" /> as a public preview. Introducing <Constant name="wizard" /> CLI as a public beta. Purpose-built for agentic governed data development in dbt, <Constant name="wizard" /> understands your project through the [dbt Information Schema](/docs/build/dbt-information-schema), unlike general-purpose coding agents.
  - **New**: [Support for Anthropic as a BYOK provider for dbt AI](/docs/platform/manage-dbt-ai#configure-ai-provider). 
  - **New**: [`dbt login`](/reference/commands/login?version=2.0) is a new CLI command available in dbt Core 2.0 and later. It opens browser-based authentication and shares your login state across the CLI, dbt VS Code extension, dbt State, and <Constant name="wizard" /> CLI with no separate sign-in flows needed.
- **New:** OAuth client registrations now accept custom-scheme redirect URIs (for example, `cursor://` or `vscode://`), so you can build native app OAuth integrations with Cursor and VS Code.
- **New:** Public REST API endpoints at `/api/ide/v3/{environment_id}/files/` support <Constant name="studio_ide" /> workspace file operations, including stat, read, write, list, delete, mkdir, and rename. Pass file paths as query parameters.
- **New:** The `GET /api/ide/v3/{environment_id}/status` endpoint returns the `dbt_version` and `is_fusion` status for a given environment.
- **New:** The <Constant name="platform_cli" /> Python client's `create_invocation()` method now supports a `workspace` parameter, so you can run invocations against persisted workspace files on workers.

## May 2026

#### dbt AI and agents {#dbt-ai-and-agents-may-2026}

- **Preview**: The [Developer agent](/docs/dbt-ai/wizard-ide) is now in preview. Use natural language prompts to build or refactor models, and generate SQL, tests, documentation, and semantic models from scratch. For more information, refer to the [Developer agent](/docs/dbt-ai/wizard-ide).
- **Enhancement:** The [<Constant name="dev_agent" />](/docs/dbt-ai/wizard-ide) input bar now supports arrow key history navigation. Press the up arrow at the start of the input to cycle through previous inputs, and the down arrow at the end to return to more recent ones. dbt stores up to 5 previous inputs per session.
- **Enhancement:** Tool approval and file edit dialogs in the [<Constant name="dev_agent" />](/docs/dbt-ai/wizard-ide) now support number key shortcuts (1, 2, 3) to select options. The first option is auto-focused when a dialog appears, so you can act immediately without clicking.

##### Wizard

- **Enhancement:** Delete individual [<Constant name="wizard" /> chat conversations](/docs/dbt-ai/wizard-ide#availability-and-considerations) from the conversation list (three dots → **Delete**). Deleting the open conversation clears the panel.

#### Orchestration and run status {#orchestration-and-run-status-may-2026}

- **New:** The [Job creator permission set](/docs/platform/manage-access/enterprise-permissions#job-creator) is now available for Enterprise accounts. Assign it to users who need to create, edit, and run jobs within assigned projects and environments without access to edit environments or environment variables.
- **New:** The **Notification Manager** [permission set](/docs/platform/manage-access/enterprise-permissions) is now available for Enterprise accounts. Assign it to users who need to manage Slack, Microsoft Teams, and email job notifications across all projects without requiring full Account Admin access.
- **Enhanced** <Constant name="dbtv2" /> eligibility job prompts now use a **Debug on <Constant name="dbtv2" />** dropdown instead of a standalone **Run once on <Constant name="dbtv2" />** button. For more information, refer to [Update your jobs](/guides/prepare-v2-upgrade?step=7).
- **Fix:** When a job cannot clone its repository because no remote URL is configured, the error message now explains the most likely causes (an invalid Git remote URL, a Git provider outage, or a deprecated HTTPS connection) and directs you to verify the URL, confirm your provider is operational, and ensure the repository uses SSH with deploy keys before retrying.

#### APIs, Identity, and Administration {#apis-identity-and-administration-may-2026}

- **Enhancement:** Users granted `user_credential_write` can access **Your profile** > **Credentials** without `develop_access` (including read-only users). Environment variable overrides and dbt version overrides still require `develop_access`. Refer to [Enterprise permissions](/docs/platform/manage-access/enterprise-permissions) for more information.
- **Enhancement:** The [dbt VS Code extension](/docs/install-dbt-extension?version=2.0) now supports account creation. If you sign in with an existing dbt user that doesn't have an associated <Constant name="dbt_platform"/> account, the registration flow prompts you to create one instead of requiring a separate workflow.
- **Enhancement:** In the Discovery API [Tests object schema](/docs/dbt-apis/discovery-schema-environment-applied-tests), you can now filter `environment.applied.tests` by multiple test result statuses in a single query using the new `lastKnownResults: [TestStatus]` filter field on `TestAppliedFilter`. The single-value `lastKnownResult` filter field is still supported but deprecated. Update your queries to use `lastKnownResults` going forward.
- **Behavior change:** When you set up single sign-on (SSO) in the <Constant name="dbt_platform" />, the SSO slug is now system-generated and read-only. Existing SSO configurations remain valid, but you can’t change the slug. If you delete and recreate your SSO configuration, the new configuration uses a new, system-generated slug. Refer to [Single sign-on overview](/docs/platform/manage-access/sso-overview) for more information.

#### Cost Insights {#cost-insights-may-2026}

- **Beta**: [Cost Insights](/docs/explore/cost-insights), available in public beta, shows estimated warehouse compute costs and run times for dbt projects and models in <Constant name="dbt_platform"/>, highlighting efficiency gains from [state-aware orchestration](/docs/deploy/state-aware-about). Refer to [Set up Cost Insights](/docs/explore/set-up-cost-insights) and [Explore cost data](/docs/explore/explore-cost-data) to learn more.

#### Integrations {#integrations-may-2026}

- **New:** The Fusion + Snowflake connection experience is now generally available on the <Constant name="dbt_platform" />. See our [Fusion upgrade guides](/guides/prepare-v2-upgrade?step=1) for information on enabling the upgrade workflows for your environments today!
- **Enhancement:** Repository clone failures now surface a more actionable diagnostic message to help you resolve common issues faster. For guidance, refer to [Troubleshooting clone errors](/docs/platform/git/import-a-project-by-git-url#troubleshooting-clone-errors).
- **Fix:** The connection test failure message now prompts you to verify your connection details and confirm that your credentials have access to the data warehouse, rather than showing a generic failure message.

#### dbt v2 {#dbt-v2-may-2026}

- **New:** Fusion release tracks are now being rolled out across accounts in phases. Refer to [Fusion release tracks](/docs/dbt-versions/dbt-release-tracks?version=2.0#dbt-v2-release-tracks) for more information.

#### dbt platform {#dbt-platform-may-2026}

- **New:** [Native private packages](/docs/build/packages#native-private-packages) are now generally available (GA).
- **Enhancement:** The admin API toolset (job management and run operations) is now always available in the <Constant name="dbt" /> <Constant name="copilot" /> [<Constant name="dev_agent" />](/docs/dbt-ai/wizard-ide) and no longer requires a feature flag. You no longer need to contact your account manager to enable these tools.
- **Enhancement:** Commands run by <Constant name="copilot" /> and the [<Constant name="dev_agent" />](/docs/dbt-ai/wizard-ide) now appear in the <Constant name="studio_ide" /> **Commands** tab with a <Constant name="copilot" /> icon and **Run by Copilot** tooltip, so you can tell agent-run commands apart from manually run ones.
- **Fix:** [`state:modified`](/reference/node-selection/methods#state) now detects changes to [UDF](/docs/build/udfs) properties (such as `arguments` and `returns`) defined in `.yml` files. Previously, only changes to the SQL or Python function body were detected.

## April 2026

#### dbt AI and agents {#dbt-ai-and-agents-april-2026}

- **New**: The [dbt Remote dbt MCP server](/docs/dbt-ai/about-mcp?version=2.0) now supports Admin API calls! This allows users to troubleshoot job-related errors in agents like Claude and Cursor.
- **New**: The [Developer agent](/docs/dbt-ai/wizard-ide) is now in beta. Use the Developer agent to write or refactor dbt models from natural language, generate documentation, tests, semantic models, and SQL code from scratch, giving you the flexibility to modify or fix generated code. For more information, refer to the [Developer agent](/docs/dbt-ai/wizard-ide).
- **Enhancement:** When a dbt command run by the [<Constant name="dev_agent" />](/docs/dbt-ai/wizard-ide) times out, the agent now automatically attempts to cancel the stuck invocation on the server and returns a retry-friendly message, letting you decide whether to retry. Previously, timeouts resulted in an unhandled error. This applies to both model invocations and autofix runs.

##### Wizard

- **Fix:** Refreshing the same browser tab now restores your active <Constant name="wizard" /> conversation instead of showing the empty state. Opening a new tab, or returning after closing the tab, still starts in the empty state. The <Constant name="wizard" /> is currently in beta.

#### Studio IDE {#studio-ide-april-2026}

- **Enhancement:** When using the [dbt autofix](https://github.com/dbt-labs/dbt-autofix) tool in the <Constant name="studio_ide" />, you can now compile your project directly from the results panel after a successful `dbt parse`. Click **Compile** next to the **Successfully resolved** result to kick off a compile. For more information, refer to [Fix deprecation warnings](/docs/platform/studio-ide/autofix-deprecations).
- **Enhancement:** The <Constant name="studio_ide" /> now validates dbt YAML using <Constant name="dbtv2" /> aligned JSON Schema from [dbt-jsonschema](https://github.com/dbt-labs/dbt-jsonschema) across [<Constant name="dbt_platform" /> release tracks](/docs/dbt-versions/dbt-release-tracks), including for development environments on <Constant name="dbtv1" />. This improves autocomplete and structural feedback in the editor. Diagnostics can occasionally disagree with what your environment accepts; use dbt runs and previews as the source of truth. For context, review [Migrate to the latest YAML spec](/docs/build/latest-metrics-spec) and [dbt YAML validation in Studio](/docs/platform/studio-ide/develop-in-studio#dbt-yaml-validation). This will be a phased rollout starting the week of April 6th.
- **Enhancement:** The <Constant name="studio_ide" /> status bar now offers more control, more detailed information, and quicker access to settings for deferral, dbt version, and project status. For more information, refer to the [<Constant name="studio_ide" /> docs](/docs/platform/studio-ide/ide-user-interface#the-command-and-status-bar). These updates roll out in phases to existing accounts starting April 6.
- **Enhancement:** The <Constant name="studio_ide" /> now supports deep links to a specific console tab using the `?consoleTab=` query parameter. For example, append `?consoleTab=problems` to open Studio with the **Problems** tab pre-selected. The `problems` tab applies only when it is available for the current session.

#### Catalog {#catalog-april-2026}

- **Beta**: [Model query history](/docs/explore/model-query-history) now also supports Databricks and Redshift. Refer to [Credential permissions](/docs/explore/model-query-history#credential-permissions) for more information.

#### Orchestration and run status {#orchestration-and-run-status-april-2026}

- **Enhancement:** In <Constant name="dbt_platform" /> run logs, `dbt ls` and `dbt list` now display node results as **No-op** instead of **Unknown** when using <Constant name="dbtv2" />. Refer to [dbt ls (list)](/reference/commands/list) for more information.
- **Enhancement:** [Slack notifications (account-level)](/docs/deploy/job-notifications#slack-notifications-account) and [Microsoft Teams notifications](/docs/deploy/job-notifications#microsoft-teams-notifications) are now generally available, enabling you to send job notifications directly to Slack channels configured at the account level, and to Teams channels.

#### APIs, Identity, and Administration {#apis-identity-and-administration-april-2026}

- **New:** A universal login URL is available at [https://login.dbt.com](https://login.dbt.com), making it easier for you to view accounts you have access to across instances (regions and tenancies). This is currently available for multi-tenant accounts with an account-specific domain, and support for single-tenant accounts is coming soon. For more information, refer to [Log in to <Constant name="dbt_platform" />](/docs/platform/about-platform/login).
- **New**: You can now configure Snowflake PrivateLink endpoints directly in <Constant name="dbt_platform" /> without contacting dbt Support, available in private beta. Go to **Account settings → Integrations → Private endpoints** to request and manage Snowflake PrivateLink endpoints on AWS. This feature is available for Snowflake on AWS only. For more information, refer to [AWS PrivateLink for Snowflake](/docs/platform/secure/private-connectivity/aws/aws-snowflake?version=1.12).
- **Enhancement:** You can now use arrays as values for keys in the <Constant name="dbt_platform" /> extended attributes YAML editor. For example, `db_groups: [db_editor, db_viewer]` is now valid. Previously, array values were only supported using the API. For more information, refer to [Extended attributes](/docs/dbt-platform-environments#extended-attributes).

#### Integrations {#integrations-april-2026}

- **Beta**: DuckDB is now supported in the <Constant name="dbtv2" /> CLI, which lets you run local dbt projects without a warehouse account. For more information, refer to [Connect DuckDB](/docs/local/connect-data-platform/duckdb-setup).
- **Beta**: The Redshift adapter now supports a `datasharing` profile credential on the <Constant name="dbt_platform" /> **Latest** release track. When set to `true`, dbt uses Redshift's native `SHOW` commands (for example, `SHOW TABLES`, `SHOW COLUMNS`, `SHOW SCHEMAS`) for metadata queries instead of PostgreSQL catalog tables, enabling cross-database and cross-cluster access with [Redshift Datasharing](https://docs.aws.amazon.com/redshift/latest/dg/datashare-overview.html). For more information, refer to [Redshift setup](/docs/local/connect-data-platform/redshift-setup#datasharing).
- **Enhancement:** When a connection does not have platform metadata credentials configured yet, the credentials form now renders in edit mode immediately &mdash; you no longer need to click **Add credentials** first. If you cancel, the **Add credentials** button appears so you can return to the form. Existing connections with configured platform metadata credentials are unaffected. Refer to [Configure the warehouse connection](/docs/explore/external-metadata-ingestion#configure-the-warehouse-connection) for more information.
- **Enhancement:** In Snowflake **Private endpoints**, output validation errors now display inline beneath the text area (instead of as a page-level banner). The **Submit request** button is also disabled when the output is invalid (for example, empty, malformed JSON, or missing required fields).

#### dbt v2 {#dbt-v2-april-2026}

- **Enhancement:** The dbt VS Code extension's **Get started** panel has been redesigned and surfaces the exact next setup step you need to install the extension and <Constant name="dbtv2"/>. The new panel also supports a new **agentic migration** option that helps you upgrade your project to <Constant name="dbtv2"/>  automatically in Copilot or Cursor. For more info, see [Getting started](/docs/install-dbt-extension#getting-started).

## March 2026

#### dbt AI and agents {#dbt-ai-and-agents-march-2026}

- **New**: The [dbt MCP server](/docs/dbt-ai/about-mcp?version=2.0#product-docs) now includes product docs tools (`search_product_docs` and `get_product_doc_pages`) that let your AI assistant search and fetch pages from docs.getdbt.com in real time. Get responses grounded in the latest official dbt documentation rather than relying on training data or web searches, so you can stay in your development flow and trust the answers.  This allows you to stay in your development flow and trust. These tools are enabled by default with no additional configuration. Restart your MCP server if you don't see the product docs tools in your MCP config. For more information, refer to [the dbt MCP repo](https://github.com/dbt-labs/dbt-mcp?tab=readme-ov-file#product-docs).

#### Orchestration and run status {#orchestration-and-run-status-march-2026}

- **Enhancement:** [Deferral](/reference/node-selection/defer) now supports [user-defined functions (UDFs)](/docs/build/udfs). When you run a dbt command with `--defer` and `--state`, dbt resolves `function()` calls from the state manifest. This lets you run models that depend on UDFs without first building those UDFs in your current target.
- **Enhancement**: The Model Timing tab displays an informative banner for <Constant name="dbtv2" /> runs instead of the timing chart. The banner explains "Model timing is not yet available for Fusion runs" and provides context about threading differences. Non-Fusion runs continue to show the timing chart normally.
- **Fix**: Status messages that exceed the 1024 character limit are now automatically truncated to prevent validation errors and run timeouts. Previously, long status messages could cause runs to fail with unhandled exceptions or result in lost status information. The system now logs when truncation occurs to help identify and optimize verbose status messages.
- **Fix:** Resolved an issue where [retrying failed runs](/docs/deploy/retry-jobs) that were triggered from Git tags would use the wrong commit. Previously, when runs were triggered from Git tags instead of branches, the system would enter a detached HEAD state, causing retries to use the latest commit on HEAD rather than the original tagged commit. The fix now correctly preserves and uses the original Git tag reference when retrying runs, ensuring consistency between the initial run and any retries.
- **Behavior change**: [Snowflake plans to increase](https://docs.snowflake.com/en/release-notes/bcr-bundles/un-bundled/bcr-2118) the default column size for string and binary data types in September 2026. `dbt-snowflake` versions below v1.10.6 may fail to build certain incremental models when this change is deployed. [Assess impact and take any required actions](/reference/resource-configs/snowflake-configs#assess-impact-and-required-actions).

#### Semantic Layer {#semantic-layer-march-2026}

- **New**: The new <Constant name="semantic_layer"/> YAML specification is now available on the <Constant name="dbt_platform" /> **Latest** release track. For an overview of the changes and steps how to migrate to the latest YAML spec, refer to [Migrate to the latest YAML spec](/docs/build/latest-metrics-spec).

#### Cost Insights {#cost-insights-march-2026}

- **Enhancement:** [Cost Insights](/docs/explore/cost-insights) charts now include an **Assets** filter (**Models** / **Tests** / **All**) on the **Cost**, **Usage**, **Query run time**, and **Builds** tabs. Use the dropdown on each chart to filter the data you want to view; your selection is stored per tab. The former **Model builds** tab is now labeled **Builds**. For more information, refer to [Explore cost data](/docs/explore/explore-cost-data).

#### Integrations {#integrations-march-2026}

-  **Beta:** Apache Spark is now supported in the <Constant name="dbtv2" /> CLI, enabling faster compilation and execution for Spark-based dbt projects. <Constant name="dbtv2" /> currently supports only Apache Spark 3.0. For more information, refer to [Connect Apache Spark to Fusion](/docs/local/connect-data-platform/spark-setup).
- **Enhancement:** The environment [Connection profiles](/docs/platform/about-profiles#environment-profiles-table) page has been updated. The profile name is now a clickable button that opens the view/edit drawer, the Connection column links to the connection details page in a new tab, and in edit mode a **swap icon** button lets you change the assigned profile. The previous ellipsis menu has been removed. For details, refer to [About profiles](/docs/platform/about-profiles).

#### dbt v2 {#dbt-v2-march-2026}

- **Behavior change:** New projects in trial, starter, or Enterprise accounts now default to **Fusion Stable** for all new environments with a supported adapter (Redshift, Snowflake, BigQuery, and Databricks). You can revert to another version by changing the dbt version in your [environment settings](/docs/dbt-platform-environments#change-environment-settings).

## February 2026

#### Studio IDE {#studio-ide-february-2026}

- **Enhancement:** Minor enhancements and UI updates to the <Constant name="studio_ide" />, file explorer that replicate the VS Code IDE experience.

#### Orchestration and run status {#orchestration-and-run-status-february-2026}

- **New**: Advanced CI (dbt compare in orchestration) is now supported in <Constant name="dbtv2" />. For more information, review [Advanced CI](/docs/deploy/advanced-ci).
- **New:** [Profiles](/docs/platform/about-profiles) let you define and manage connections, credentials, and attributes for deployment environments at the project level. dbt automatically creates profiles for existing projects and environments based on the current configurations, so you don't need to take any action. This is being rolled out in phases during the coming weeks.
- **Enhancement**: We clarified documentation for cumulative log size limits on run endpoints, originally introduced in [October 2025](/docs/dbt-versions/2025-release-notes#october-2025). When logs exceed the cumulative size limit, dbt omits them and displays a banner. No functional changes were made in February 2026. For more information, review [Run visibility](/docs/deploy/run-visibility#log-size-limits).
- **Enhancement**: Improved performance on Runs endpoint for Admin V2 API and run details in <Constant name="dbt_platform" /> when connecting with GCP.

#### Semantic Layer {#semantic-layer-february-2026}

- **New**: The [dbt <Constant name="semantic_layer" />](/docs/use-dbt-semantic-layer/dbt-sl) now supports [Omni](https://docs.omni.co/integrations/dbt/semantic-layer) as a partner integration. For more information, refer to [Available integrations](/docs/platform-integrations/avail-sl-integrations).

#### APIs, Identity, and Administration {#apis-identity-and-administration-february-2026}

- **Enhancement:** The Analyst permission now has the project-level access to read repositories. Review [Project access for project permissions](/docs/platform/manage-access/enterprise-permissions#project-access-for-project-permissions) for more information.
- **Enhancement:** After a user accepts an email [invite](/docs/platform/manage-access/invite-users) to access an [SSO-protected](/docs/platform/manage-access/sso-overview) <Constant name="dbt_platform"/> account, the UI now prompts them to log in with SSO to complete the process. This replaces the previous "Joined successfully" message, helping avoid confusion when users accept an invite but do not complete the SSO login flow.
- **Fix**: The user invite details now show more information in invite status, giving admins visibility into users who accepted an invite to an SSO-protected account but haven't yet logged in using SSO. Previously, these invites were hidden, making it appear as if the user hadn't been invited.
The Invites endpoints of the <Constant name="dbt_platform" /> Admin v2 API now include these additional statuses:
  - `4` (PENDINGEMAIL_VERIFICATION)
  - `5` (EMAIL_VERIFIED_SSO).

#### Cost Insights {#cost-insights-february-2026}

- **Private beta**: [Cost Insights](/docs/explore/cost-insights) shows estimated warehouse compute costs and run times for your dbt projects and models, directly in the <Constant name="dbt_platform" />. It highlights cost reductions and efficiency gains from optimizations like [state-aware orchestration](/docs/deploy/state-aware-about) across your project dashboard, model pages, and job details. Refer to [Set up Cost Insights](/docs/explore/set-up-cost-insights) and [Explore cost data](/docs/explore/explore-cost-data) to learn more.

#### Integrations {#integrations-february-2026}

- **Beta**: The `dbt-salesforce` adapter available in the <Constant name="dbtv2" /> CLI is now in beta. For more information, refer to [Salesforce Data 360 setup](/docs/local/connect-data-platform/salesforce-data-cloud-setup).
- **New**: The `immutable_where` configuration is now supported for Snowflake dynamic tables. For more information, refer to [Snowflake configurations](/reference/resource-configs/snowflake-dynamic-tables#immutable-where).

#### dbt v2 {#dbt-v2-february-2026}

- **New**: [Python UDFs](/docs/build/udfs) are now supported and available in <Constant name="dbtv2" /> when using Snowflake or BigQuery.

#### dbt platform {#dbt-platform-february-2026}

- **Enhancement:** Profile creation now displays specific validation error messages (such as "Profile keys cannot contain spaces or special characters") instead of generic error text, making it easier to identify and fix configuration issues.

## January 2026

#### dbt AI and agents {#dbt-ai-and-agents-january-2026}

##### Wizard

- **Beta:** The [Analyst agent](/docs/explore/navigate-dbt-insights#dbt-copilot) in dbt <Constant name="insights" /> is now in beta. 
  - dbt <Constant name="wizard" />'s AI assistant in <Constant name="insights" /> now uses a dropdown menu to select between **Agent** and **Generate SQL**, replacing the previous tab interface.
- **Enhancement:** [dbt <Constant name="wizard" />](/docs/platform/wizard-platform) correctly detects column names across various `schema.yml` files, adds only missing descriptions, and preserves existing ones.

#### Studio IDE {#studio-ide-january-2026}

- **Enhancement:** The `defer-env-id` setting for choosing which deployment environment to defer to is [now available](/docs/platform/about-defer#configure-deferral-environment-id) in the <Constant name="studio_ide" />. Previously, this configuration only worked for the <Constant name="platform_cli" />
- **Enhancement:** The [<Constant name="studio_ide" />](/docs/platform/studio-ide/ide-user-interface#search-your-project) now includes search and replace functionality and a command palette, enabling you to quickly find and replace text across your project, navigate files, jump to symbols, and run IDE configuration commands. This feature is being rolled out in phases and will become available to all <Constant name="dbt_platform" /> accounts by mid-February. 

#### Orchestration and run status {#orchestration-and-run-status-january-2026}

- **Enhancement:** [State-aware orchestration](/docs/deploy/state-aware-about) improvements:
  - When a model fails a data test, state-aware orchestration rebuilds it on subsequent runs instead of reusing it from prior state to ensure dbt reevaluates data quality issues.
  - State-aware orchestration now detects and rebuilds models whose tables are deleted from the warehouse, even when there are no code or data changes. Previously, tables deleted externally were not detected, and therefore not rebuilt, unless code or data had changed. For more information, review [Handling deleted tables](/docs/deploy/state-aware-about#handling-deleted-tables). 
  State-aware orchestration is in private preview. refer to the [prerequisites for using the feature](/docs/deploy/state-aware-setup#prerequisites).
- **Fix:** Debug logs in the **Run summary** tab are now properly truncated to improve performance and user interface responsiveness. Previously, debug logs were not truncated correctly, causing slower page loads. You can access the full debug logs by clicking **Download > Download all debug logs**. For more information, review [Run visibility](/docs/deploy/run-visibility#run-summary-tab).

#### Semantic Layer {#semantic-layer-january-2026}

- **New**: The new <Constant name="semantic_layer"/>  YAML specification creates an open standard for defining metrics and dimensions that works across multiple platforms. The new spec is now live in <Constant name="dbtv2" />.
  Key changes:
  - Semantic models are now embedded within model YAML entries. This removes the need to manage YAML entries across multiple files.
  - Measures are now simple metrics. 
  - Frequently used options are now top-level keys, reducing YAML nesting depth.
  For an overview of the changes and steps how to migrate to the latest YAML spec, check [Migrate to the latest YAML spec](/docs/build/latest-metrics-spec).

#### dbt v2 {#dbt-v2-january-2026}

- **Enhancement**: Eligible <Constant name="dbt_platform" /> accounts in the <Constant name="dbtv2" /> private preview can now use [Exposures](/docs/platform-integrations/downstream-exposures). 
- **Enhancement**: v2 now automatically reads environment variables from a `.env` file in your current working directory (the folder you `cd` into and run dbt commands from in your terminal), if one exists. This provides a simple way to manage credentials and configuration without hardcoding them in your `profiles.yml`. The [dbt VS Code extension](/docs/about-dbt-extension) also supports `.env` files and <Term id="lsp" />-powered features. For more information, refer to [Configure environment variables](/docs/environment-variables#local-environment-variables).

#### dbt platform {#dbt-platform-january-2026}

- **New:** The [<Constant name="semantic_layer" /> querying](/docs/explore/navigate-dbt-insights#semantic-layer-querying) within dbt <Constant name="insights" /> is now generally available (GA), enabling you to build SQL queries against the <Constant name="semantic_layer" /> without writing SQL code.
