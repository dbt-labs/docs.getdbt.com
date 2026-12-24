---
title: "Manage AI features in dbt platform"
sidebar_label: "Manage AI features"
description: "Admin tasks for AI in dbt platform: turn account access to AI features on or off, choose an AI provider, and manage spend."
availability: platform_login
---

import WizardSupportedProviders from '/snippets/_wizard-supported-providers.md';
import WizardTrialBilling from '/snippets/_wizard-trial-billing.md';

<IntroText>
Manage AI features in <Constant name="dbt_platform" /> by turning AI features on or off, choosing which AI providers to use, and controlling spend.
</IntroText>

The details on this page are generally for admin tasks. If you're looking for what <Constant name="wizard" /> does and where you can use it, start with [About <Constant name="wizard" /> in <Constant name="dbt_platform" />](/docs/platform/wizard-platform).

<WizardTrialBilling/>

## Prerequisites

- A [<Constant name="dbt_platform" /> account](https://www.getdbt.com/pricing) on Developer, Starter, Enterprise, or Enterprise+ plans
  - [Legacy team plans](/docs/platform/billing/plans-and-billing#legacy-plans) don't have access to <Constant name="wizard" /> and we recommend moving to a [Starter, Enterprise, or Enterprise+ plan](https://www.getdbt.com/pricing) to use it and other features.
- A development environment on a supported [release track](/docs/dbt-versions/dbt-release-tracks) to receive ongoing updates.

## Manage access to AI features {#manage-ai-features}

Eligible accounts, including new ones, have AI features on by default, so most users can open <Constant name="wizard" /> without an admin changing anything first. Admins with governance or compliance requirements can turn AI off or back on anytime by following these steps:

1. Navigate to **Account settings** in the navigation menu.
2. Under **Settings**, confirm the account you want to change.
3. Click **Edit** in the top right corner.
4. Turn **Enable account access to AI features** off to disable access or on to enable it.
5. Click **Save**.

Turning AI features off applies to the whole account, including <Constant name="wizard" />. The [dbt Support Assistant](/docs/dbt-support?version=2#ask-dbt-support-assistant) is managed separately by dbt (contact the [dbt Support team](mailto:support@dbtlabs.com) for more info).

## Supported AI providers

<WizardSupportedProviders />

## Manage AI providers and access {#configure-ai-provider}

Choose which AI providers and model families your account can use on the **AI settings** page in **Account settings**. Account admins on Enterprise and Enterprise+ plans, and Owners and Members on Starter, can change these settings. Users with an IT license can view the page but can't change it.

The **AI model families** section has three settings:

- **Key management**: Choose **Managed by dbt** (no setup required) or **Your own keys** (requires your own OpenAI or Anthropic API key).
- **New model family availability**: Choose what happens when dbt adds a new model family: **Enable new model families automatically** or **Enable new model families manually**.
- **Enabled model families**: Choose which models users can see and use in <Constant name="wizard" />. You turn models on or off by model family. Your choices also apply in <Constant name="wizard" /> Desktop when users sign in with their <Constant name="dbt_platform" /> account. This setting is available only with dbt-managed keys.

<Lightbox src="/img/docs/dbt-ai/wizard-ai-model-families.png" width="90%" title="The AI model families section on the AI settings page" />

### Turn model families on or off {#manage-dbt-managed-providers}

1. Click your account name and select **Account settings** in the side menu.
2. Click **AI settings** and under **Key management**, choose how keys are managed:
   - **Managed by dbt**: No setup required. Usage draws from your [usage credits](/docs/dbt-ai/pricing-billing/trial-and-billing#what-you-get-by-plan). Any keys you saved earlier are kept but not used while dbt manages keys.
   - **Your own keys**: Use bring-your-own-key (BYOK), and your provider bills you directly. To add your keys, refer to [Configure BYOK for dbt Wizard in dbt platform](/docs/platform/wizard-byok-platform).
   <Lightbox src="/img/docs/dbt-ai/wizard-ai-key-management.png" width="75%" title="The Key management dropdown with Managed by dbt and Your own keys" />
3. Under **New model family availability**, choose what happens when dbt adds a new model family:
   - **Enable new model families automatically**: New model families are available to users as soon as dbt adds them.
   - **Enable new model families manually**: New model families remain unavailable until an admin enables them.
   <Lightbox src="/img/docs/dbt-ai/wizard-ai-new-model-families.png" width="75%" title="The New model family availability dropdown" />
4. Under **Enabled model families**, turn **OpenAI**, **Anthropic**, and **Open weight models** on or off based on your organization's requirements. These toggles apply only with dbt-managed keys, and you must turn on at least one model family.
5. Click **Save**. To discard your changes, click **Cancel**.

A few things to know:

- Your changes apply to the whole account. Users only see models from the model families you turned on in the [model picker](/docs/dbt-ai/pricing-billing/overview#choose-a-model).
- If you switch to **Your own keys**, <Constant name="wizard" /> uses your keys and the **Enabled model families** toggles are hidden because they only apply to **Managed by dbt**. <Constant name="dbt_platform" /> keeps your toggle settings if you switch back. To switch back, keep at least one model family on.
- These settings apply to <Constant name="wizard" /> and dbt Copilot.
- For the current list of providers and models, refer to the [Model Provider Rate table](https://www.getdbt.com/legal/dbt-wizard-token-costs-by-model).

#### <Constant name="wizard" /> Desktop inherits settings

If a user signs in to [<Constant name="wizard" /> Desktop](/docs/dbt-ai/wizard-desktop) with their <Constant name="dbt_platform" /> account, <Constant name="wizard" /> Desktop uses the model families you set here for dbt-managed models. For example, if you turn on OpenAI and turn off open weight models, users can select OpenAI models in <Constant name="wizard" /> Desktop but no open weight models. Refer to [<Constant name="wizard" /> Desktop settings](/docs/dbt-ai/wizard-desktop-settings#ai-providers).

These settings apply only to dbt-managed models. Users can still bring their own key and add their own providers in <Constant name="wizard" /> Desktop.

## Manage third-party MCP connectors

If your dbt account has access to third-party Model Context Protocol (MCP) connectors, you can manage which connectors users can set up and use in <Constant name="wizard" />.

1. Open **Account settings** and select **AI settings**.
2. Select **Edit**.
3. Under **Third-party MCP connectors**, use **Allow third-party MCP** to control access across the account. When it is on, use the individual switches to choose which connectors to allow.
4. Select **Save**. To discard your changes, select **Cancel**.

:::caution
Turning **Allow third-party MCP** off blocks all third-party connectors, including connections users have already set up. Turning it back on restores your saved choices.
:::

Users still [authorize their own connections](/docs/dbt-ai/wizard-platform-mcp#connect-a-tool) for the connectors you allow.

## Manage spend

<Constant name="wizard"/> is available to <Constant name="dbt_platform"/> Developer, Starter, Enterprise, and Enterprise+ plans. Legacy team plans don't have access to <Constant name="wizard"/> but can [upgrade](https://www.getdbt.com/pricing) to Starter or Enterprise-tiered plans to access.

Enterprise and Enterprise+ accounts get monthly usage credits, and all other plans start with a 30-day trial with $100 in usage credits. When your credits or trial run out (whichever comes first), set a spend limit so your team can keep working with minimal interruption:

- [Manage your spend limit](/docs/dbt-ai/pricing-billing/trial-and-billing#manage-your-spend-limit) to cap what the account can spend on AI usage.
- [Models and pricing](/docs/dbt-ai/pricing-billing/overview) explains what each model costs.
- With [BYOK](/docs/platform/wizard-byok-platform), your AI provider bills you directly and the usage doesn't draw from your consumption pool.

## Related docs

- [About <Constant name="wizard" /> in <Constant name="dbt_platform" />](/docs/platform/wizard-platform)
- [Configure BYOK in <Constant name="dbt_platform" />](/docs/platform/wizard-byok-platform)
- [Trial and billing](/docs/dbt-ai/pricing-billing/trial-and-billing)
- [Data & Privacy in <Constant name="dbt_platform" />](/docs/dbt-ai/dbt-ai-faqs#privacy-and-data)
