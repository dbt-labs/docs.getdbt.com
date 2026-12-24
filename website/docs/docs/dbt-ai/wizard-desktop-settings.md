---
title: "Wizard Desktop settings"
id: "wizard-desktop-settings"
description: "Reference for every setting in Wizard Desktop: general layout, account, AI providers, connectors, appearance, shortcuts, and version control."
sidebar_label: "Desktop settings"
tags: [AI, Agents, dbt Wizard]
availability: local_all
---

import WizardFeedbackCallout from '/snippets/_wizard-feedback-callout.md';

# Wizard Desktop settings <Lifecycle status="public_preview"/>

<IntroText>
Open **Settings** from the bottom left of the app to change how <Constant name="wizard" /> behaves. Settings are grouped into General, Account, AI providers, Connectors, Appearance, Shortcuts, and version control.
</IntroText>

Settings that also exist in the Wizard CLI are shared. Changing them here changes them for `wizard` in your terminal too. Refer to [the config reference](/docs/dbt-ai/wizard-config) for the underlying files.

## General

Controls what appears alongside a chat while you work.

<SimpleTable>

| Setting | What it does |
|---|---|
| Replay onboarding | Walks you through first-run setup again. Your existing theme and project settings are kept unless you change them during setup. |
| Application updates | Shows the version you're on, checks for new versions, and installs them. |

</SimpleTable>

<Lightbox src="/img/wizard/desktop/wizard-desktop-settings-general.png" title="General settings in Wizard Desktop" />

## Account

Shows the dbt accounts <Constant name="wizard" /> uses for hosted models and platform access, and gives you the tools to clean up what the app has written to disk. 

- **Connected dbt accounts** lists each <Constant name="dbt_platform" /> account you've connected, with the platform account hostname, such as `abc123.us1.dbt.com`. Connect more than one account by clicking on **+Add account** and switch between them without signing in again. Each account has its own **Sign out**. To pick which account powers AI models, go to [AI providers](#ai-providers).
- **Sign-in or Advanced sign-in options** lets you choose where <Constant name="wizard" /> signs in to <Constant name="dbt_platform" />. Most people don't need this. Use it if signing in sends you to a registration page, or the page says your user already exists. To set it up:

    1. Go to **Settings** &rarr; **Account**, and then click **Sign-in options**.
    2. Enter your account's [Access URL](/docs/platform/about-platform/access-regions-ip-addresses) in **dbt account host**, such as `ab123.us1.dbt.com`. You can find it in your <Constant name="dbt_platform" /> account settings.
    3. (Optional) Enter your **dbt account ID**. To find it, go to **Account settings** &rarr; **Account** in <Constant name="dbt_platform" />.
    4. Click **Save**.

    <Lightbox src="/img/wizard/desktop/wizard-desktop-sign-in-options.png" width="90%" title="Sign-in options in Wizard Desktop" />

    You can also set the account host from the <Constant name="wizard" /> CLI with the `DBT_CLOUD_LOGIN_HOST` environment variable. For example:

    ```shell
    export DBT_CLOUD_LOGIN_HOST=ab123.us1.dbt.com
    ```

- **Maintenance** reclaims disk space or returns <Constant name="wizard" /> to a clean state. This will affect the Wizard CLI too:

    <SimpleTable>

    | Action | What it does |
    |---|---|
    | Clean up environments | Deletes archived environment directories from disk. The pane tells you whether any are there to remove |
    | Clean up app data | Drops orphaned records, and shows what the app is tracking, such as `4 environments, 1 project, 4 journal rows` |
    | Reset app | Permanently deletes your environments, projects, and chat history, plus cached files. It doesn't clear your configuration file at `$DBT_WIZARD_HOME`, which defaults to `~/.dbt/wizard/config.toml` |

    </SimpleTable>

:::caution Reset app can't be undone

When you select **Reset app**, it can't be undone which means chat history goes with it when you delete it. Make sure you export or open a pull request for any work you want to keep first before taking this action.

:::


## AI providers

Choose how <Constant name="wizard" /> reaches a model. Use this section if you selected **Skip for now** during onboarding or want to switch approaches later.

Select **Refresh** to re-check which providers and models are available. If you've connected more than one <Constant name="dbt_platform" /> account, choose which one powers AI models here by clicking **Configure**.

<SimpleTable>

| Option | What it means |
|---|---|
| Managed by dbt Labs | No setup. dbt [manages](/docs/dbt-ai/pricing-billing/overview#dbt-managed-providers) the keys and keeps you on the latest models, and usage is metered against your dbt usage credits. The `dbt` provider shows as **Active** when it's in use |
| Managed by you | Bring your own key for Amazon Bedrock, Anthropic, Azure OpenAI, Databricks, Google Gemini, OpenAI, or an OpenAI subscription, and more. That provider's API charges apply. Refer to [BYOK in Wizard Desktop](/docs/dbt-ai/wizard-desktop-byok) |

</SimpleTable>

:::note Signed in with a dbt platform account
If you sign in with a <Constant name="dbt_platform" /> account, <Constant name="wizard" /> Desktop shows only the dbt managed model families your admin enabled for that account. For example, if your admin turns on OpenAI and turns off open weight models, you see OpenAI models but no open weight models. Your admin's settings don't affect providers you add with [BYOK](/docs/dbt-ai/wizard-desktop-byok). To learn how admins configure these settings, refer to [Manage AI providers and access](/docs/platform/manage-dbt-ai#configure-ai-provider).
:::

Each provider lists how many of its models are enabled, such as `6/6 models enabled`. Select **Configure** to add credentials and turn individual models on or off. You then pick the model and reasoning effort per chat from the chat composer, not here.


## Connectors
MCP connectors give <Constant name="wizard" /> context about your pipelines, BI tools, and orchestration.

If your project is connected to <Constant name="dbt_platform" />, <Constant name="wizard" /> connects to the [remote dbt MCP server](/docs/dbt-ai/mcp-quickstart-remote) by default and asks you to sign in with OAuth. This adds platform tools like job management, run status, and run errors. Use the toggle on this pane to turn it on or off for each dbt account.

The remote dbt MCP server is available to <Constant name="dbt_platform" /> users only. <Constant name="wizard" /> still uses its local [dbt Information Schema](/docs/build/dbt-information-schema) for project metadata.

The **Integrations** list shows every connector and whether it's set up. Select **Connect** on a connector, sign in with your own account, and review the permissions on the provider's consent page. Once connected, its tools are available in chats.

<SimpleTable>

| Connector | What it gives <Constant name="wizard" /> |
|---|---|
| dbt MCP | Your dbt project: models, lineage, and metrics. Always on |
| Fivetran | Your Fivetran [Agent Context](https://fivetran.com/docs/context-layer/agent-context-mcp): business definitions, metrics, and connections. Sign in through your browser |
| Jira | Issues, requirements, and project context |
| GitHub | Repositories, issues, and pull requests |
| Notion | Notes and team knowledge |

</SimpleTable>

<Lightbox src="/img/wizard/desktop/wizard-desktop-connectors.png" width="90%" title="The Connectors page in Wizard Desktop, with dbt MCP always on, a connected Fivetran Agent Context server, and Jira, GitHub, and Notion ready to connect" />

To add any other [MCP server](/docs/dbt-ai/wizard-mcp), such as your orchestrator or BI tool, select **Add custom connector** and enter its URL. A connected server shows **Enabled in chats**, and you can **Sign in again**, **Sign out**, **Disable**, or **Remove** it from the same row.

Connectors share config with the <Constant name="wizard" /> CLI, so servers you add with `wizard mcp add` show up here too. Refer to [Connect MCP servers](/docs/dbt-ai/wizard-desktop-use#connect-mcp-servers).

## Appearance

Sets how the app looks and how much detail inline widgets show.

<SimpleTable>

| Setting | What it does |
|---|---|
| Theme | Switches between **Light**, **Dark**, and **System**. Same choice you made during onboarding. Cycle it with <kbd>⌘</kbd> + <kbd>⌥</kbd> + <kbd>T</kbd> |
| Transcript density | Controls how much tool activity shows in chat. Choose **Verbose** to see everything, **Focused** to see the least, or **Balanced** for somewhere in between. Back-to-back tool calls collapse into one card, and you can fine-tune what shows per category |
| Inspector rail labels | Shows the surface names beneath the pane rail icons, so you get **Explorer** and **Lineage** as text rather than icons alone |
| Terminal font family | The font the integrated terminals use. Enter the name exactly as it's installed, for example `FiraCode Nerd Font`. Your preferred family is used first, with `Geist Mono, monospace` as the fallback |
| Terminal font size | A whole number from 8 to 32 |

</SimpleTable>

## Shortcuts

Lists the app's keyboard shortcuts, grouped by what they act on.

<SimpleTable>

| Shortcut | What it does |
|---|---|
| <kbd>⌘</kbd> + <kbd>,</kbd> | Open **Settings** |
| <kbd>⌘</kbd> + <kbd>K</kbd> | Open the command palette |
| <kbd>⌘</kbd> + <kbd>/</kbd> | Show the keyboard shortcuts |
| <kbd>⌘</kbd> + <kbd>L</kbd> | Focus the chat |
| <kbd>Esc</kbd> | Close an overlay, or go back to the app |
| <kbd>⌘</kbd> + <kbd>T</kbd> | Open a new chat |
| <kbd>⌘</kbd> + <kbd>⇧</kbd> + <kbd>{'\\'}</kbd> | Toggle the right sidebar |
| <kbd>⌘</kbd> + <kbd>⌥</kbd> + <kbd>T</kbd> | Cycle the theme |

</SimpleTable>


## Version control

_Only GitHub is supported at this time. Support for more version control providers coming soon._

Set how <Constant name="wizard" /> authenticates with GitHub to read repos and open pull requests with **Create PR**. Refer to [Review and validate changes](/docs/dbt-ai/wizard-desktop-use#review-and-validate-changes).

<SimpleTable>

| Method | When to use it |
|---|---|
| GitHub CLI integration | The default. When the [GitHub CLI](https://cli.github.com/) is installed and authenticated, the pane shows a green status dot and the account you're signed in as |
| Personal access token | Optional, and used when the GitHub CLI isn't available. Select **Create one** to generate a token on GitHub, paste it in, then select **Save** |

</SimpleTable>


## Related docs

- [Get started with Wizard Desktop](/docs/dbt-ai/wizard-desktop)
- [Use Wizard Desktop](/docs/dbt-ai/wizard-desktop-use)
- [<Constant name="wizard" /> config reference](/docs/dbt-ai/wizard-config)
- [Configure BYOK in Wizard Desktop](/docs/dbt-ai/wizard-desktop-byok)
- [Use MCP servers](/docs/dbt-ai/wizard-mcp)

<WizardFeedbackCallout />
