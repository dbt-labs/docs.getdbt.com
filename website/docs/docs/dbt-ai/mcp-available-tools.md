---
title: "Available tools"
sidebar_label: "Available tools"
description: "Complete list of tools available in the dbt MCP server."
id: "mcp-available-tools"
availability: all_users
---
import McpToolsFromReadme from '/snippets/_mcp-tools-from-readme.md';

The dbt MCP server has access to many parts of the dbt experience related to development, deployment, and discovery. This page lists the tools available in the dbt MCP server and how to configure them.

## Supported tools by MCP server type

The following sections list every tool by category, along with which server type (local or remote) supports it.

| Tools | Local | Remote |
| --- | --- | --- |
| [dbt commands](#dbt-commands)  | ✅ | ❌ |
| [Semantic Layer (Semantic Layer API)](#semantic-layer) | ✅ | ✅ |
| [SQL](#sql)  | ✅ | ✅ |
| [Metadata Discovery (Discovery API)](#discovery) | ✅ | ✅ |
| [Administrative API (Admin API)](#admin-api) | ✅ | ✅ |
| [Codegen Tools](#dbt-codegen) | ✅ | ❌ |
| [dbt v2 Tools](#dbt-lsp) | ✅ | ✅ |
| [Product Docs Tools](#product-docs) |  ✅ | ✅ |
| [MCP Server Metadata Tools](#mcp-server-metadata) | ✅ | ✅ |

Note that access to the Discovery API and the <Constant name="semantic_layer" /> API is limited depending on your [plan type](https://www.getdbt.com/pricing).

Remote MCP tools can change without notice or a deprecation period. Refer to [Tool changes on the remote MCP server](#tool-changes-on-the-remote-mcp-server).

### Tools that require AI features

`text_to_sql` is the only tool that depends on [AI features](/docs/platform/manage-dbt-ai) being enabled for your account.

If an admin turns AI features off, `text_to_sql` doesn't appear in the tool list for the remote MCP server. Every other tool keeps working. Turning off AI features doesn't disable remote MCP.

## dbt MCP server tool list

The following tool list is available for your MCP server and is auto-fetched from the [dbt MCP server README on GitHub](https://github.com/dbt-labs/dbt-mcp#tools) when the docs are built, so it stays in sync with each release.

<McpToolsFromReadme />

### Column-level lineage on the remote MCP server

`get_column_lineage` runs on <Constant name="dbt_platform" /> and doesn't require the dbt VS Code extension. Column level lineage runs in the background in a separate environment that's tied to the development environment in `x-dbt-dev-environment-id`. It doesn't read prod run artifacts or the Discovery API. `x-dbt-prod-environment-id` is only the defer target, which determines the warehouse tables used to resolve references. It doesn't change which models and columns are in the project.

For `get_column_lineage` to return lineage for a column:

- The model, and potentially its upstream models, must set `static_analysis: strict`.
- The model must be on your project's default branch (for example, `main`). The environment automatically pulls the default branch, not your development branch.

The environment uses a cached snapshot of the default branch that lasts about three days, and there's no way to refresh it. Models merged recently might return an empty result (`[]`) until the snapshot refreshes.

### Find jobs across project environments

You can find jobs outside production, including staging, CI, or UAT (user acceptance testing), without changing your MCP config. Use the `list_jobs` tool to list jobs. Use `trigger_job_run` to start a run.

By default, if your MCP config includes a production environment, `list_jobs` only returns jobs from that environment: `x-dbt-prod-environment-id` for token-based [remote MCP](/docs/dbt-ai/setup-remote-mcp), or `DBT_PROD_ENV_ID` for [self-hosted MCP](/docs/dbt-ai/setup-local-mcp). Refer to [How to find your dbt MCP IDs](/docs/dbt-ai/mcp-find-ids#dbt-prod-env-id) for details. If no production environment is configured, `list_jobs` can return jobs across the account. Staging, CI, or UAT jobs often don't appear when a production environment is set.

You can pass a `project_id` (from `list_projects`) to return jobs from every environment in that project.

Once you query your assistant, it will typically:

1. Look up your project ID with `list_projects` (if you don't already have it)
2. List the jobs with that `project_id`
3. Pick the UAT, staging, or CI job you requested
4. Start it with `trigger_job_run` and the job's ID

You don't have to call the tools yourself. Try a prompt like: "List jobs in this project, find the UAT, staging, or CI job, and trigger it."

## Tool changes on the remote MCP server

dbt MCP tools are generally built for AI agents, so their structure can change without notice or a deprecation period. Don't treat them as a contract.

- We aim not to remove existing features or rename tools, because some clients use tool names for auto-approve or allow/reject lists.
- If you need a frozen set of tools and inputs/outputs, we recommend pinning a version of the [self-hosted MCP server](/docs/dbt-ai/setup-local-mcp) and running it yourself. Refer to the [dbt-mcp examples](https://github.com/dbt-labs/dbt-mcp/tree/main/examples).

## FAQs

<Expandable alt_header="What does execute_sql do?">

`execute_sql` lets your AI assistant run a SQL query against your data warehouse and read the results. It's part of the SQL toolset and runs on <Constant name="dbt_platform" />, so you don't need dbt installed locally.

Here's what happens when your assistant calls it:

1. The assistant writes a SQL query and calls `execute_sql`.
2. The dbt MCP server forwards the request to <Constant name="dbt_platform" />, along with your token, development environment ID, and user ID.
3. <Constant name="dbt_platform" /> compiles the SQL (including any `ref()` calls) and runs it in your warehouse using your development credentials.
4. The results come back to your assistant as a table.

<Lightbox src="/img/docs/dbt-ai/mcp-execute-sql-flow.svg" title="The AI assistant calls execute_sql. The dbt MCP server forwards the request to dbt platform, which compiles the SQL, runs it in the warehouse with your development credentials, and returns the results to the assistant." />

</Expandable>

<Expandable alt_header="Is execute_sql read-only?">

Yes. `execute_sql` runs a single read-only `SELECT` query, and rejects anything else before it reaches your warehouse. It doesn't accept:

- Statements that change data, objects, or permissions, such as `CREATE`, `DROP`, `INSERT`, `UPDATE`, `DELETE`, and `GRANT`.
- More than one statement in a single call, even if each one is a `SELECT`.
- Jinja other than literal `ref()` calls, such as `{{ ref('orders') }}`.

Rejected queries return an error, for example `execute_sql accepts a single SELECT query only`.

Use the least-privileged warehouse role for each user's development credentials. A `SELECT` statement can still call functions or read from views, and the permissions of the warehouse credentials running the query determine what those functions and views can do.

</Expandable>

<Expandable alt_header="Whose warehouse credentials does execute_sql use?">

Your personal development credentials for the project's development environment, not your production deployment credentials.

</Expandable>

For more answers about `execute_sql` or troubleshooting help, refer to [dbt MCP FAQs and troubleshooting](/docs/dbt-ai/mcp-troubleshooting).
