---
title: "Use MCP servers with dbt Wizard in dbt platform"
id: "wizard-platform-mcp"
description: "Connect Notion, Omni, Jira Cloud, and Fivetran to dbt Wizard in dbt platform."
sidebar_label: "Use MCP servers"
tags: [AI, Wizard, MCP]
pagination_prev: "docs/dbt-ai/wizard-platform-skills"
pagination_next: "docs/dbt-ai/dbt-ai-faqs"
availability: platform_usage
---

# Use MCP servers with <Constant name="wizard" /> in <Constant name="dbt_platform" />

<IntroText>Use Model Context Protocol (MCP) connectors to bring context from Notion, Omni, Jira Cloud, and Fivetran into your <Constant name="wizard" /> conversations.</IntroText>

A connector is a ready-made MCP server connection that <Constant name="wizard" /> manages for you. <Constant name="wizard" /> already understands your dbt project, metadata, and documentation without one. Refer to [Available MCP tools](/docs/dbt-ai/mcp-available-tools?version=2.0) for what's built in.

## Before you connect

- Your dbt account needs access to <Constant name="wizard" /> and the connector you want to use. If a connector is disabled, ask your [dbt account admin](/docs/platform/manage-dbt-ai#manage-third-party-mcp-connectors). If your account doesn't have access to connectors yet, contact your Fivetran account representative.
- Each user authorizes their own connection by signing in to the third-party service. <Constant name="wizard" /> uses the access you grant within your permissions in that service.

## Connector-specific setup

Notion and Omni need no extra setup. Jira Cloud and Fivetran each need an admin step before you can connect.

### Allow the Jira callback URL

Your Atlassian organization admin may need to allow the dbt callback URL before you can connect Jira Cloud.

To get the URL:

1. Open the **Connect Jira** dialog. If it shows the callback URL, select **Copy**.
2. If Atlassian blocks authorization instead, copy the URL from the error message.
3. Send the exact URL to your Atlassian organization admin.

Your Atlassian organization admin then:

1. Opens **Atlassian Administration** and selects the organization.
2. Goes to **Connectors** > **Atlassian MCP server** > **Add domain** and adds the URL.

Try connecting again after the admin adds the URL. Refer to [Atlassian MCP server settings](https://support.atlassian.com/security-and-access-policies/docs/control-atlassian-mcp-server-settings/) for details.

### Enable the Fivetran MCP server

A Fivetran account admin enables the MCP server in the Fivetran dashboard under **Account Settings** > **General** > **Account Settings** and chooses a scope for the account. The scope and your Fivetran role determine which actions <Constant name="wizard" /> can take. Refer to [Manage the Fivetran MCP server](https://fivetran.com/docs/mcp-server/manage-mcp-server) for details.

Once the admin enables it, you can connect from **AI integrations** in dbt.

## Connect a tool

1. In <Constant name="dbt_platform" />, open your profile menu and select **Your profile**.
2. Select **AI integrations**. Find the service and select **Connect**.
3. Review what <Constant name="wizard" /> can do with the connection, then select **Connect** in the dialog.
4. Sign in to the service, choose the workspace or site when prompted, and approve access. When you return to dbt, the integration shows the connection status.

## Use a connection in <Constant name="wizard" />

The connector dialog describes the actions a service supports, including actions that can change data. When <Constant name="wizard" /> asks for approval, review the proposed action before continuing.

In your prompt, name the service and the resource you want <Constant name="wizard" /> to use:

| Connector | Example prompt |
| --- | --- |
| Notion | Find the revenue recognition spec in Notion and use it to suggest tests for our revenue models. |
| Omni | Find the Omni dashboard that tracks weekly active accounts and summarize how it defines the metric. |
| Jira Cloud | Read Jira issue `DATA-123` and explain which dbt models the reported change might affect. |
| Fivetran | Which Fivetran connections failed their last sync? |

## Manage connections

In **Your profile** > **AI integrations**, select **Manage** for a connected service. Select **Reconnect** to sign in again or **Disconnect** to remove the connection from dbt.

To revoke the Omni token after disconnecting, open your Omni profile menu and go to **Manage account** > **MCP tokens**. Revoke the token for <Constant name="dbt_platform" />. If you can't revoke it, ask your Omni admin.

## Custom MCP servers

Custom MCP servers aren't supported in <Constant name="dbt_platform" />. For workflows that need one, use the [<Constant name="wizard" /> CLI](/docs/dbt-ai/wizard-mcp).

## Related docs

- [<Constant name="wizard" /> in Studio IDE](/docs/dbt-ai/wizard-ide)
- [<Constant name="wizard" /> home tab](/docs/platform/wizard-home)
- [Use MCP servers with <Constant name="wizard" /> CLI](/docs/dbt-ai/wizard-mcp)
- [About dbt MCP server](/docs/dbt-ai/about-mcp)
