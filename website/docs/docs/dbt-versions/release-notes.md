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

## January 2027

#### dbt State {#dbt-state-january-2027}

- **Enhancement:** dbt Enterprise and Enterprise+ plans receive an increased monthly DATT allowance, valid through March 31, 2028. Enterprise plans now receive 5,000 DATT per month, and Enterprise+ plans receive 10,000 DATT per month. Refer to [Free monthly DATT allowance](/docs/deploy/dbt-state-trial#free-monthly-datt-allowance) for more information.

## December 2026

#### dbt AI and agents {#dbt-ai-and-agents-december-2026}

##### Wizard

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

#### dbt State {#dbt-state-december-2026}

- **Behavior change:** The [`ignore_external_modifications`](/reference/resource-configs/ignore-external-modifications) config now defaults to `true` in dbt v2.
- **Enhancement:** Decision details for each resource in the [**Explain** tab](/docs/deploy/dbt-state-interface#explain-tab) are now retained for 35 days instead of 7.
- **Behavior change:** The dbt State plugin now requires dbt v1.9 or later. If you're on dbt v1.7 or v1.8, [upgrade your dbt version](/docs/dbt-versions/dbt-upgrade/upgrading-to-v1.9) to keep using dbt State.

#### Catalog {#catalog-december-2026}

- **Preview:** <Constant name="wizard" /> summarizes top matches above the full keyword search results in <Constant name="catalog" />. Use the **Continue asking about** topic buttons to follow up in <Constant name="wizard" /> with your search context. Refer to [Wizard summary](/docs/explore/explore-projects#wizard-summary).
- **New:** [<Constant name="catalog" /> lineage](/docs/explore/explore-multiple-projects) now shows public models from projects you don't have access to. These models are view-only but you can still see how they connect to other models. The side panel displays the project name and how to request access.
- **Fix:** In <Constant name="catalog" /> lineage and the Discovery API, `package:this` now lists the resources in this environment's own dbt project. It used to return an error. If dbt can't tell the project name, the selector returns nothing. Autocomplete now offers `this` as the first suggestion when you type `package:`.

#### Orchestration and run status {#orchestration-and-run-status-december-2026}

- **New:** The official <Constant name="dbt_platform" /> app for Slack job notifications is now listed in the [Slack Marketplace](https://slack.com/marketplace/A0ACDGHEN7K-dbt-platform). Review the app and its permissions and then connect your workspace to <Constant name="dbt_platform"/>. Refer to [dbt job notifications for Slack](/docs/deploy/slack-job-notifications).

#### APIs, Identity, and Administration {#apis-identity-and-administration-december-2026}

- **New:** Create [service principals](/docs/dbt-apis/service-principals) to give automated tools, like CI pipelines, their own identity and permissions. Add multiple service tokens to one service principal, and revoke a token without losing the permissions behind it. Scope a service principal to your account or to a single project. Available on Starter, Enterprise, and Enterprise+ plans.
- **New:** <Constant name="dbt_platform" /> emails the token owners seven days before a [personal access token (PAT)](/docs/dbt-apis/user-tokens) or [service token](/docs/dbt-apis/service-tokens) expires. When needed, dbt emails an account admin instead. Each recipient gets one email per account listing all their upcoming token expirations.
- **New:** The [audit logs API](/docs/platform/manage-access/audit-log#using-the-api) now includes a `token_id`, so you can tell which service token performed an action.
- **New:** Enterprise accounts can now [create](https://docs.getdbt.com/dbt-cloud/api-v3?version=1#/operations/Create%20Github%20Application), [list](https://docs.getdbt.com/dbt-cloud/api-v3?version=1#/operations/List%20Github%20Applications), [retrieve](https://docs.getdbt.com/dbt-cloud/api-v3?version=1#/operations/Retrieve%20Github%20Application), [update](https://docs.getdbt.com/dbt-cloud/api-v3?version=1#/operations/Update%20Github%20Application), and [delete](https://docs.getdbt.com/dbt-cloud/api-v3?version=1#/operations/Delete%20Github%20Application) their own [GitHub App connection](/docs/platform/git/connect-github#custom-github-application) with the [Administrative API](/docs/dbt-apis/admin-api) v3 (`/api/v3/accounts/{account_id}/github-applications`).
- **Fix:** A v2 or v3 API request with a body dbt can't read now returns HTTP 400 and points to each field that failed. It used to return a server error (HTTP 500). The response lists the field and the error, and it no longer repeats the values you sent.
- **Fix:** If you create or rotate a personal access token (PAT), service token, or service principal credential and leave out a required expiry date, the API now tells you to provide one.

#### Integrations {#integrations-december-2026}
- **New:** Developers on Enterprise and Enterprise+ plans can now sign in to Microsoft Fabric with their own Microsoft Entra account using OAuth, instead of a service principal or password. OAuth works in development environments on dbt v1. Refer to [Microsoft Entra ID OAuth](/docs/platform/connect-data-platform/connect-microsoft-fabric?version=1.12#microsoft-entra-id-oauth).

#### dbt v2 {#dbt-v2-december-2026}

- `dbt build` and `dbt run` now write the [dbt Information Schema](/docs/build/dbt-information-schema) by default. You no longer need to pass the `--generate-info-schema` flag for these commands.
- **Enhancement:** You can use the `--limit` flag with [`dbt check`](/reference/commands/check#--limit-) to control how many violation rows are shown per check.
- **Fix:** dbt v2 now reads BigQuery dataset location through the BigQuery API instead of `INFORMATION_SCHEMA`, so this lookup no longer counts against the `INFORMATION_SCHEMA` rate limit and can't trigger rate-limit errors.
- **Fix:** Resolved several gaps in the [columns available for checks](/reference/info-schema#columns-available-for-checks).
  - The `exposures` view now includes `meta` and `config` columns. Previously these were always `NULL`, preventing checks from reading exposure `meta` or config values.
  - The `unit_tests`, `saved_queries`, `semantic_models`, `semantic_entities`, `semantic_measures`, and `semantic_dimensions` views now include `config`. The `node_columns` view now includes `meta`.
- **Fix:** `models.config` in the [dbt Information Schema](/reference/info-schema) is now correctly encoded, so `json_extract` and `json_extract_string` return the correct values in [checks](/docs/build/checks). Previously, `models.config` was double-encoded, causing these functions to return `NULL` silently and preventing checks from reading config values such as `config.enabled` or `config.meta`.

#### dbt platform {#dbt-platform-december-2026}
- **New:** You can now include BigQuery pseudocolumns (such as `_FILE_NAME` on external tables) directly in `dict` or `csv` unit test fixture rows without using `format: sql`. Refer to [Pseudocolumns](/reference/resource-configs/bigquery-configs#pseudocolumns) for more information.
