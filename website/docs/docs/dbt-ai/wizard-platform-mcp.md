---
title: "Use MCP servers with dbt Wizard in dbt platform"
id: "wizard-platform-mcp"
description: "Connect Notion, Omni, and Jira Cloud to dbt Wizard in dbt platform."
sidebar_label: "Use MCP servers"
tags: [AI, Wizard, MCP]
pagination_prev: "docs/dbt-ai/wizard-platform-skills"
pagination_next: "docs/dbt-ai/dbt-ai-faqs"
availability: platform_usage
---

# Use MCP servers with <Constant name="wizard" /> in <Constant name="dbt_platform" />

<IntroText>
Connect Notion, Omni, or Jira Cloud to bring context from the tools you already use into a <Constant name="wizard" /> conversation.
</IntroText>

## Before you connect

- Your dbt account needs access to <Constant name="wizard" /> and the connector you want to use. If the connector is unavailable or disabled for your account, contact your dbt account admin. [Manage AI features](/docs/platform/manage-dbt-ai)
- Sign in with your own account in the third-party service. <Constant name="wizard" /> uses the access you grant and the permissions you have in that service. Each user authorizes their own connection.
- If you’re connecting Jira Cloud, check whether your Atlassian organization needs to [allow the dbt callback URL](#allow-the-jira-callback-url).

## Connect a tool

1. In <Constant name="dbt_platform" />, open your profile menu and select **Your profile**.
2. Select **AI integrations**. Find the service and select **Connect**.
3. Review what <Constant name="wizard" /> can do with the connection, then select **Connect** in the dialog.
4. Sign in to the service, choose the workspace or site when prompted, and approve access. When you return to dbt, the integration shows the connection status.

### Allow the Jira callback URL

Your Atlassian organization admin may need to allow the dbt callback URL before you can connect Jira Cloud. If Atlassian tells you that your organization admin must authorize access, use **Copy** next to the callback URL in the **Connect Jira** dialog and send the URL to your admin.

An Atlassian organization admin can select the organization in **Atlassian Administration**, then go to **Connectors** > **Atlassian MCP server** > **Add domain** and add the callback URL. After the admin adds it, try connecting again. [Atlassian MCP server settings](https://support.atlassian.com/security-and-access-policies/docs/control-atlassian-mcp-server-settings/)

## Use a connection in Wizard

Name the service and the resource you want <Constant name="wizard" /> to use. For example:

| Connector | Example prompt |
| --- | --- |
| Notion | Find the revenue recognition spec in Notion and use it to suggest tests for our revenue models. |
| Omni | Find the Omni dashboard that tracks weekly active accounts and summarize how it defines the metric. |
| Jira Cloud | Read Jira issue `DATA-123` and explain which dbt models the reported change might affect. |

The connector dialog describes the actions a service supports, including actions that can change data. When <Constant name="wizard" /> asks for approval, review the proposed action before continuing.

## Reconnect or disconnect a tool

In **Your profile** > **AI integrations**, select **Manage** for a connected service. Select **Reconnect** to sign in again or **Disconnect** to remove the connection from dbt.

After disconnecting Omni, you can also revoke the token in Omni. From your Omni profile menu, open **Manage account** > **MCP tokens** and revoke the token for dbt Platform. If you can’t revoke it, ask your Omni admin.

## Built-in tools and custom MCP servers

<Constant name="wizard" /> can use dbt project context, metadata, and documentation without a third-party connection. [Available MCP tools](/docs/dbt-ai/mcp-available-tools?version=2.0)

For workflows that need a custom Model Context Protocol (MCP) server, use the [<Constant name="wizard" /> CLI](/docs/dbt-ai/wizard-mcp). The platform supports the connectors listed on this page.

## Related docs

- [<Constant name="wizard" /> in Studio IDE](/docs/dbt-ai/wizard-ide)
- [<Constant name="wizard" /> home tab](/docs/platform/wizard-home)
- [Use MCP servers with <Constant name="wizard" /> CLI](/docs/dbt-ai/wizard-mcp)
- [About dbt MCP server](/docs/dbt-ai/about-mcp)
