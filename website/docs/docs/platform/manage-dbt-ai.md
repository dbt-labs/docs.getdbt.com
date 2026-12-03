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
- The right access for the setting you want to change. Refer to [Who can manage AI settings](#who-can-manage-ai-settings).
- A development environment on a supported [release track](/docs/dbt-versions/dbt-release-tracks) to receive ongoing updates.

## Manage account access to AI features {#manage-ai-features}

Eligible accounts, including new ones, have AI features on by default, so most users can open <Constant name="wizard" /> without an admin changing anything first. Admins with governance or compliance requirements can turn AI off or back on anytime by following these steps:

1. Navigate to **Account settings** in the navigation menu.
2. Under **Settings**, confirm the account you want to change.
3. Click **Edit** in the top right corner.
4. Turn **Enable account access to AI features** off to disable access or on to enable it.
5. Click **Save**.

Turning AI features off applies to the whole account, including <Constant name="wizard" />. The [dbt Support Assistant](/docs/dbt-support?version=2#ask-dbt-support-assistant) is managed separately by dbt Labs (contact the [dbt Support team](mailto:support@dbtlabs.com) for more info).

## Supported AI providers

<WizardSupportedProviders />

## Control AI providers {#configure-ai-provider}

Choose which AI providers and model families your account can use on the **AI providers** page in **Account settings**. This is handy if your security or procurement team needs to approve a provider before anyone uses it. The **AI model families** section has three settings:

<SimpleTable>

| Setting | What it does |
|---|---|
| **Key management** | Choose **Managed by dbt Labs** (no setup required) or **Your own keys** (requires your own OpenAI or Anthropic API key). |
| **New model family availability** | Choose what happens when dbt Labs adds a new model family: **Enable new model families automatically** or **Enable new model families manually**. |
| **Enabled model families** | Turn each model family on or off: OpenAI, Anthropic, and open weight models. |

</SimpleTable>

<Lightbox src="/img/docs/dbt-ai/wizard-ai-model-families.png" width="90%" title="The AI model families section on the AI providers page" />

### Turn model families on or off {#manage-dbt-managed-providers}

<!-- mirna: with "Your own keys" selected, do the Enabled model families toggles still apply, or only with dbt Labs managed keys? -->

1. Click your account name and select **Account settings** in the side menu.
2. Click **AI providers**.
3. Under **Key management**, choose how keys are managed:
   - **Managed by dbt Labs**: No setup required. Usage draws from your [usage credits](/docs/dbt-ai/pricing-billing/trial-and-billing). Any keys you saved earlier are kept but not used while dbt Labs manages keys.
   - **Your own keys**: Your provider bills you directly. To add your keys, refer to [Configure BYOK for dbt Wizard in dbt platform](/docs/platform/wizard-byok-platform).

   <Lightbox src="/img/docs/dbt-ai/wizard-ai-key-management.png" width="75%" title="The Key management dropdown with Managed by dbt Labs and Your own keys" />

4. Under **New model family availability**, choose what happens when dbt Labs adds a new model family:
   - **Enable new model families automatically**: New model families are available as soon as dbt Labs adds them.
   - **Enable new model families manually**: New model families stay off until an admin turns them on.

   <Lightbox src="/img/docs/dbt-ai/wizard-ai-new-model-families.png" width="75%" title="The New model family availability dropdown" />

5. Under **Enabled model families**, turn **OpenAI**, **Anthropic**, and **Open weight models** on or off.
6. Click **Save**. To discard your changes, click **Cancel**.

A few things to know:

- Your changes apply to the whole account. Users only see models from the model families you turned on in the [model picker](/docs/dbt-ai/pricing-billing/overview#choose-a-model).
<!-- mirna: should this setting apply to dbt Copilot too? The UI text says Copilot runs on these models. -->
- These settings apply to <Constant name="wizard" /> and dbt Copilot.
- dbt Labs adds and retires <Term id="managed" /> models over time. For the current list of providers and models, refer to the [Model Provider Rate table](https://www.getdbt.com/legal/dbt-wizard-token-costs-by-model).

### Wizard Desktop inherits your settings {#wizard-desktop}

When someone signs in to [Wizard Desktop](/docs/dbt-ai/wizard-desktop) with their <Constant name="dbt_platform" /> account, <Constant name="wizard" /> Desktop uses the model families you set here. For example, if you turn on OpenAI and turn off open weight models, people see OpenAI models in Wizard Desktop and no open weight models. Refer to [Wizard Desktop settings](/docs/dbt-ai/wizard-desktop-settings#ai-providers).

### Who can manage AI settings {#who-can-manage-ai-settings}

AI settings live in three places, and each needs different access:

<!-- TODO: confirm with PM. Open questions: can Starter Members edit the AI on/off setting, and does the Enterprise Billing Admin get access to AI providers? -->

| Setting | Where to find it | Enterprise and Enterprise+ | Starter |
|---|---|---|---|
| Turn AI features on or off | **Account settings** | Account Admin | Owner |
| Control AI providers and BYOK keys | **Account settings** → **AI providers** | Account Admin | Owner or Member |
| Manage <Constant name="wizard" /> trial, spend limit, and usage | **Billing** | Account Admin or Billing Admin | Owner |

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
