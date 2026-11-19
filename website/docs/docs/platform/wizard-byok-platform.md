---
title: "Configure BYOK for dbt Wizard in dbt platform"
sidebar_label: "BYOK configuration"
description: "Bring your own API key to use dbt Wizard in dbt platform. Supports OpenAI, Azure AI Foundry, and Anthropic."
availability:
  surface: platform
  access: paid_plan
  minPlan: starter
---

import WizardSupportedProviders from '/snippets/_wizard-supported-providers.md';
import OpenAiProjectRegion from '/snippets/_open-ai-project-region.md';

<IntroText>
Use bring-your-own-key (BYOK) to connect <Constant name="wizard" /> in <Constant name="dbt_platform" /> to your own AI provider account instead of using dbt Labs' managed infrastructure.
</IntroText>

The following BYOK instructions apply to <Constant name="dbt_platform" /> only. For CLI BYOK setup, refer to [Configure BYOK for dbt Wizard](/docs/dbt-ai/wizard-byok).

When you configure a provider with your own key, usage costs appear on your provider account instead of your dbt Labs account, and token costs are billed by whichever provider you choose.

If you'd rather skip that upkeep, the [dbt Labs-<Term id="managed" /> option](/docs/platform/manage-dbt-ai#configure-ai-provider) is ready to use with no setup, and comes with [trial and monthly usage credits](/docs/dbt-ai/pricing-billing/trial-and-billing).

## Prerequisites

- A [<Constant name="dbt_platform" /> account](https://www.getdbt.com/pricing) on a Starter, Enterprise, or Enterprise+ plan
- Access to the **AI providers** page in **Account settings**. Refer to [Who can manage AI settings](/docs/platform/manage-dbt-ai#who-can-manage-ai-settings)
- An API key or credentials for your supported AI provider
<Expandable alt_header="See the full list of supported AI providers">

<WizardSupportedProviders />

</Expandable>

## Things to know before you start

- When any BYOK key is connected, <Constant name="wizard" /> uses your key and ignores the [dbt <Term id="managed" /> providers](/docs/platform/manage-dbt-ai#configure-ai-provider).
- You can connect either OpenAI or Azure OpenAI, not both. Connecting one replaces the other.
- You'll incur API calls and charges from your provider.

## Connect your provider {#configure-ai-provider}

<!-- TODO: confirm exact UI labels against the shipped UI and add new screenshots of the Managed by you card and each provider drawer. The old account-integration-*.png screenshots show the previous UI. -->

1. Click your account name and select **Account settings** in the side menu.
2. Click **AI providers**.
3. On the **Managed by you** card, select the provider you want to connect.
4. Follow the steps for your provider:

<Tabs queryString="wizard-ai-integration">

  <TabItem value="anthropic" label="Anthropic">

  1. Enter your Anthropic API key.
  2. Click **Save**.

  :::note Embedding limitations
  When using an Anthropic API key, <Constant name="dbt" /> continues to use the <Constant name="dbt" /> Labs-managed OpenAI key for embeddings in `text_to_sql` MCP tools, since Anthropic doesn't natively provide embeddings.
  :::

  </TabItem>

  <TabItem value="openai" label="OpenAI">

  1. Enter your OpenAI API key.
  2. Click **Save**.

  Before you connect, check that:

  - Your OpenAI project has the latest text generation models and the `text-embedding-3-small` model enabled.
  - Your OpenAI project doesn't have data residency controls enabled. Projects without project region settings use the standard OpenAI endpoint (`https://api.openai.com`) and support BYOK.

  :::info Data residency limitation
  <OpenAiProjectRegion />
  :::

  </TabItem>

  <TabItem value="azure" label="Azure AI Foundry">

  To learn about deploying models on Azure, refer to [Deploy models on Azure OpenAI](https://learn.microsoft.com/en-us/azure/ai-studio/how-to/deploy-models-openai) and [Azure AI Foundry](https://learn.microsoft.com/en-us/azure/ai-foundry/).

  1. Locate your deployment details in the Azure portal, either in Azure AI Foundry or Azure OpenAI.
  2. Enter your Azure API key.
  3. Enter the **Endpoint**, **API Version**, and **Deployment / AI model name**.
  4. Click **Save**.

  :::info Use the full Azure Target URI
  For the **Endpoint** field, enter the full Azure Target URI from Azure &mdash; not just the base endpoint. Entering only the base endpoint, for example `https://<resource>.openai.azure.com`, prevents credential validation and blocks setup.

  Supported formats include:

  - `https://<resource>.openai.azure.com/openai/deployments/<deployment>/chat/completions?api-version=<version>`
  - `https://<resource>.openai.azure.com/openai/responses?api-version=<version>`
  :::

  </TabItem>

</Tabs>

## Related docs

- [Manage AI features in <Constant name="dbt_platform" />](/docs/platform/manage-dbt-ai)
- [Trial and billing](/docs/dbt-ai/pricing-billing/trial-and-billing)
- [Configure BYOK for the <Constant name="wizard" /> CLI](/docs/dbt-ai/wizard-byok)

