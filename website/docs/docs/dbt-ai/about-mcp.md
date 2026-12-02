---
title: "dbt Model Context Protocol server"
sidebar_label: "dbt MCP server"
description: "Learn about the dbt MCP server"
id: "about-mcp"
availability: all_users
---

import McpToolsFromReadme from '/snippets/_mcp-tools-from-readme.md';

# About dbt Model Context Protocol (MCP) server

<IntroText>

The [dbt MCP server](https://github.com/dbt-labs/dbt-mcp) provides a standardized framework that lets you integrate AI applications with dbt‑managed data assets across different data platforms. This ensures consistent, governed access to models, metrics, lineage, and freshness across your AI tools.

</IntroText>

The dbt MCP server lets AI tools, such as Claude or ChatGPT, work with your dbt project. Connected AI tools can read your project metadata and, when allowed, take actions like running dbt commands, calling <Constant name="dbt_platform"/> APIs, and querying the <Constant name="semantic_layer" />. Use it to ask questions about your data in plain language, automate dbt workflows, or AI-assisted development.

This page covers local and remote setups, available tools, and how to get started.

The dbt MCP server gives MCP clients access to:

- Project metadata through the [Discovery API](/docs/dbt-apis/discovery-api)
- Governed metrics through the [<Constant name="semantic_layer" />](/docs/use-dbt-semantic-layer/dbt-sl)
- Jobs and runs through the [Administrative API](/docs/dbt-apis/admin-api)
- SQL execution and `text_to_sql`
- <Constant name="platform_cli"/> commands 

MCP clients like [<Constant name="wizard" />](/docs/platform/wizard-overview), Claude, and Cursor connect to the server and call its tools. To add MCP servers to <Constant name="wizard" />, refer to [Use MCP servers with <Constant name="wizard" />](/docs/dbt-ai/wizard-mcp).

For more information on MCP, have a look at [Get started with the Model Context Protocol (MCP)](https://modelcontextprotocol.io/introduction).

The dbt MCP server comes in two flavors: self-hosted and remote.

- [Self-hosted MCP server](#local-mcp-server): runs on your machine and requires installing `uvx` (which installs dbt-mcp locally).
- [Remote MCP server](#remote-mcp-server): uses an HTTP connection and makes calls to dbt-mcp remotely on the managed <Constant name="dbt_platform" />. This is a dbt-hosted solution and is ideal for data consumption use cases.

For more details on the server types, refer to [Server access](#server-access).

## Get started

To get started, choose the quickstart that matches your setup:

<SimpleTable>
| I want to... | Quickstart | Tool access |
| --- | --- | --- |
| Query data and run <Constant name="platform_cli"/> commands locally while connected to my <Constant name="dbt_platform" /> account (<Constant name="semantic_layer" />, Discovery API, Admin API, SQL, Codegen).  | [Connect to <Constant name="dbt_platform"/>](/docs/dbt-ai/mcp-quickstart-oauth) |  Uses [self-hosted MCP server](#local-mcp-server). |
| Run <Constant name="platform_cli"/> commands locally, with or without a <Constant name="dbt_platform" /> account; with an account, also query data and explore metadata through the same server. | [Run dbt locally](/docs/dbt-ai/mcp-quickstart-cli) |  Uses [self-hosted MCP server](#local-mcp-server). |
| Use MCP with zero installation (query data only through dbt-hosted tools; no <Constant name="platform_cli"/> commands).  | [Connect to the remote dbt MCP server](/docs/dbt-ai/mcp-quickstart-remote) |  Uses [remote MCP server](#remote-mcp-server). |
</SimpleTable>

To configure or disable specific tools (self-hosted MCP), see the [Environment variables reference](/docs/dbt-ai/mcp-environment-variables).

## Server access

You can use the dbt MCP server in the following ways:

- [Self-hosted MCP server](#local-mcp-server) &mdash; runs on your machine and requires installing `uvx` (which installs dbt-mcp locally) and then running `uvx dbt-mcp` to start the server. No need to clone the repo unless you want to contribute to [dbt MCP server](https://github.com/dbt-labs/dbt-mcp).
- [Remote MCP server](#remote-mcp-server) &mdash; uses an HTTP connection and makes calls to dbt-mcp hosted on the managed <Constant name="dbt_platform" />. This setup requires no self-hosted installation and is ideal for data consumption use cases.

### Self-hosted MCP server {#local-mcp-server}

The self-hosted MCP server provides the best experience for development workflows, like authoring dbt models, tests, and documentation.

The [self-hosted MCP server](/docs/dbt-ai/setup-local-mcp) runs on your machine and requires installing `uvx` (which installs dbt-mcp locally) and then running `uvx dbt-mcp` to start the server. You don't need to clone the repository unless you want to contribute to dbt MCP. The self-hosted MCP server provides:
- Full access to dbt commands (`dbt run`, `dbt build`, `dbt test`, and more)
- Support for <Constant name="core" />, <Constant name="platform_cli" />, and <Constant name="fusion_engine" />
- Ability to work with local dbt projects with or without a <Constant name="dbt_platform" /> account
- Optional integration with <Constant name="dbt_platform" /> APIs for metadata discovery and Semantic Layer access

### Remote MCP server

The remote MCP server from dbt offers data consumption use cases without a self-hosted setup. It doesn't support local development or <Constant name="platform_cli"/> commands; use the [self-hosted MCP server](/docs/dbt-ai/setup-local-mcp) for those workflows.

The [remote MCP server](/docs/dbt-ai/setup-remote-mcp) connects to the <Constant name="dbt_platform" /> via HTTP and requires no installation. This option is useful when:
- You either don’t want to install, or are restricted from installing, additional software on your system.
- Your use case is primarily consumption-based (for example, querying metrics, exploring metadata, viewing lineage).

The remote MCP server is available on all <Constant name="dbt_platform" /> [plans](https://www.getdbt.com/pricing). However, the underlying [dbt APIs](/docs/dbt-apis/overview) that the server's tools rely on vary by plan type. For example, the Discovery API and <Constant name="semantic_layer" /> APIs. As a result, the tools available to you through the remote MCP server depend on your plan.

Remote MCP uses the same default global API rate limit as other dbt APIs (5,000 requests per minute per IP). Self-hosted MCP is subject to the public Administrative and Discovery API limits. Refer to [API rate limits](/docs/dbt-apis/rate-limits) for details.

import MCPCreditUsage from '/snippets/_mcp-credit-usage.md';

<MCPCreditUsage />

### Supported tools by MCP server type
The dbt MCP server has access to many parts of the dbt experience related to development, deployment, and discovery. Here are the categories of tools supported based on what form of the MCP server you connect to as well as detailed information on exact commands or queries available to the LLM.

Self-hosted MCP is required for <Constant name="platform_cli"/> commands, Codegen, and Administrative API; remote MCP supports <Constant name="semantic_layer" />, SQL, Discovery, Administrative API, and <Constant name="fusion" /> tools only.

Note that access to the [dbt APIs](/docs/dbt-apis/overview) is limited depending on your [plan type](https://www.getdbt.com/pricing).

<SimpleTable>
| Tools | Self-hosted | Remote |
| --- | --- | --- |
| <Constant name="platform_cli"/> commands  | ✅ | ❌ |
| <Constant name="semantic_layer" /> | ✅ | ✅ |
| SQL  | ✅ | ✅ |
| Metadata Discovery| ✅ | ✅ |
| Administrative API | ✅ | ✅ |
| Codegen Tools | ✅ | ❌ |
| <Constant name="fusion" /> Tools | ✅ | ✅ |
| Product Docs Tools |  ✅ | ✅ |
| MCP Server Metadata Tools | ✅ | ✅ |
</SimpleTable>

## Available tools

The dbt MCP server has access to many tools related to development, deployment, and discovery &mdash; from running dbt commands to querying metrics and managing jobs.

A full list of tools is available for your MCP server and is auto-fetched from the [dbt MCP server README on GitHub](https://github.com/dbt-labs/dbt-mcp#tools) when the docs are built, so it stays in sync with each release. 

To view the full list of tools, see [Available tools](/docs/dbt-ai/mcp-available-tools).

## MCP integrations

The dbt MCP server integrates with any [MCP client](https://modelcontextprotocol.io/clients) that supports OAuth or token authentication and tool use capabilities, depending on your setup. We have created integration guides for the following clients:
- [Claude](/docs/dbt-ai/integrate-mcp-claude)
- [Cursor](/docs/dbt-ai/integrate-mcp-cursor)
- [VS Code](/docs/dbt-ai/integrate-mcp-vscode)
- [Snowflake Cortex](/docs/dbt-ai/integrate-mcp-snowflake-cortex)
- [Databricks](/docs/dbt-ai/integrate-mcp-databricks)
- [Gemini Enterprise](/docs/dbt-ai/integrate-mcp-gemini-enterprise)

## Data retention

The dbt MCP server doesn't store or retain any production data or job run results. It's a read-only access layer that reads metadata, job results, and <Constant name="semantic_layer"/> data from the <Constant name="dbt_platform"/> in real time when a tool is called.

Your [dbt platform data retention policy](https://www.getdbt.com/security) determines how long job runs and artifacts are available, not the MCP server. As long as a job or artifact exists in dbt platform, the MCP server can read it.


## Resources
- [Environment variables reference](/docs/dbt-ai/mcp-environment-variables) &mdash; full list of variables and tool configuration for self-hosted MCP
- For more information, refer to our blog on [Introducing the dbt MCP Server](/blog/introducing-dbt-mcp-server#getting-started).
