---
title: "Quickstart for dbt Wizard"
id: "wizard"
description: "Ask dbt Wizard about your project, then have it make a change, validate it, and save it to your branch."
level: 'Beginner'
icon: 'dbt-copilot'
hide_table_of_contents: true
tags: ['dbt Wizard', 'AI', 'dbt platform', 'Quickstart']
recently_updated: true
---

<div style={{maxWidth: '900px'}}>

import WizardTrialBilling from '/snippets/_wizard-trial-billing.md';
import WizardAgentModes from '/snippets/_wizard-agent-modes.md';
import WizardCliOnboarding from '/snippets/_wizard-cli-onboarding.md';
import NewToTerminal from '/snippets/_new-to-terminal.md';

## Introduction

<Constant name="wizard" /> is an AI agent that knows your dbt project: your lineage, tests, docs, and data, not just your code. In this quickstart, you'll ask <Constant name="wizard" /> about your project, then have it make a change, validate it, and save it to your branch.

You'll work in the <Constant name="wizard" /> home tab in <Constant name="dbt_platform" /> <Lifecycle status="beta" />. Prefer your terminal or a desktop app? [Other ways to use dbt Wizard](/guides/wizard?step=6) covers the CLI and Wizard Desktop.

### What you'll learn

By the end of this guide, you'll know how to:

- Open <Constant name="wizard" /> in <Constant name="dbt_platform" /> and choose an agent mode
- Ask questions about your project without changing anything
- Have <Constant name="wizard" /> draft a change, validate it, and save it after you approve it
- Pick up the same workflow in the CLI or Wizard Desktop

## Prerequisites

To follow this guide, you need:

- A [<Constant name="dbt_platform" /> account](https://www.getdbt.com/signup) on a Starter, Enterprise, or Enterprise+ plan. [Legacy Team plans](/docs/platform/billing/plans-and-billing#legacy-plans) don't include <Constant name="wizard" />.
- A [Developer or Read-only seat](/docs/platform/manage-access/seats-and-users). Read-only users can ask questions in Explore mode but can't make changes, so you need a Developer seat to finish this guide.
- A dbt project in <Constant name="dbt_platform" />. Don't have one yet? The quickstart for [Snowflake](/guides/snowflake), [BigQuery](/guides/bigquery), or [Databricks](/guides/databricks) sets one up.
- A [development environment and credentials](/docs/platform/studio-ide/develop-in-studio#get-started-with-the-studio-ide) set up in the <Constant name="studio_ide" />.
- AI features turned on for your account. They're on by default for new accounts. If <Constant name="wizard" /> doesn't appear, ask an admin to [turn on AI features](/docs/platform/manage-dbt-ai#manage-ai-features).
- [Experimental features](/docs/dbt-versions/experimental-features) turned on in your profile, which the <Constant name="wizard" /> home tab requires.

<WizardTrialBilling />

## Open dbt Wizard

1. Sign in to <Constant name="dbt_platform" />.
2. Select the <Constant name="wizard" /> icon in the navigation menu to open the home tab.
3. Select the **Agent mode** button in the bottom-left corner and choose **Explore only**. In this mode, <Constant name="wizard" /> can answer questions but can't change your files, which makes it a safe place to start.

<Lightbox src="/img/docs/dbt-platform/wizard-home-empty.png" width="95%" title="The dbt Wizard home tab, ready for your first prompt" />

<Expandable alt_header="What do the agent modes do?">

<WizardAgentModes />

</Expandable>

Rather work next to your code? You can also open <Constant name="wizard" /> in the [<Constant name="studio_ide" />](/docs/dbt-ai/wizard-ide). The prompts in this guide work the same in both places.

## Ask about your project

Copy each prompt into <Constant name="wizard" />. Its answers come from your project's metadata, so they describe your models, not generic ones.

1. Get the big picture:

    ```text
    Summarize what this project does
    ```

2. Find gaps in your testing:

    ```text
    Which models in this project have no tests?
    ```

    Note one of the models in the answer. You'll use it in the next step.

3. Trace a model's lineage. Swap in one of your model names:

    ```text
    What feeds into my orders model, and what depends on it?
    ```

Explore mode can also answer questions about your production data, like _"What was revenue by location last month?"_ It shows the SQL or metric definition behind every answer, so you can check its work. To learn which credentials it uses and how to get better answers, refer to [Ask questions in Explore mode](/docs/platform/wizard-home#ask-questions-in-explore-mode).

## Make your first change

Now let <Constant name="wizard" /> fix one of the gaps it found.

1. Select **Agent mode** and switch to **Ask for approval**. <Constant name="wizard" /> can now draft changes, but nothing is saved until you approve it.
2. Enter this prompt, using a model from the previous step:

    ```text
    Add not_null and unique tests to the primary key of <your_model>
    ```

3. Review the proposed change. <Constant name="wizard" /> shows a diff of every file it wants to edit or create.
4. Check the validation results. <Constant name="wizard" /> can run compile and build checks on the change and show the results inline, so you know the new tests pass before anything is saved. If it doesn't run them, ask: _"Build the model and run its tests."_
5. Approve the change to save it to your branch.
6. Use the wayfinder bar to commit the change. It shows your current project and branch, and guides you through Git tasks like creating a branch or committing files.

<Lightbox src="/img/docs/dbt-platform/wizard-home-agent.png" width="95%" title="dbt Wizard drafting a change, with a diff to review before you approve it" />

That's it: you asked a question, found a gap, and shipped a fix without writing the YAML yourself. <WizardPopcorn>Spellbound</WizardPopcorn> yet?

## Other ways to use dbt Wizard

<Constant name="wizard" /> runs the same agent in your terminal and in a desktop app. Pick whichever fits how you work.

<Tabs>

<TabItem value="cli" label="CLI">

The <Constant name="wizard" /> CLI <Lifecycle status="public_preview" /> runs in your terminal, with or without a <Constant name="dbt_platform" /> account. It works with any data warehouse and with both dbt v1 and v2.

Before you start, make sure your dbt project has a built `target/` directory. Run `dbt parse`, `dbt compile`, or `dbt build` if it doesn't.

<NewToTerminal />

<WizardCliOnboarding />

Once you're set up, try the same prompts from this guide:

```shell
wizard "Summarize what this project does"
```

For every command and option, refer to the [command reference](/docs/dbt-ai/wizard-cli-reference).

</TabItem>

<TabItem value="desktop" label="Wizard Desktop">

Wizard Desktop <Lifecycle status="public_preview" /> is <Constant name="wizard" /> as a native app, with charts, data diffs, and lineage shown right next to the chat.

1. [Download Wizard Desktop](/docs/dbt-ai/wizard-desktop#install-wizard-desktop) for your operating system, open it, and select **Get started**.
2. On the **Scan for your dbt projects** screen, select **Add from <Constant name="dbt_platform" />** to clone your <Constant name="dbt_platform" /> projects, or select **Add a folder instead** to pick a project folder on your computer.
3. On the **Connect an AI model provider** screen, choose how to access an AI model: start a free trial with dbt-managed keys, or use your own API key.
4. On the home screen, select **Set a connection** to connect to your warehouse.
5. Start a chat with a quick start like **Tell me about this project**, or paste any prompt from this guide.

For the full setup, refer to [Get started with Wizard Desktop](/docs/dbt-ai/wizard-desktop).

</TabItem>

</Tabs>

## Next steps

You're off to a great start! Here's where to go next:

- Write better prompts with the [prompt cookbook](/guides/prompt-cookbook).
- Watch <Constant name="wizard" /> handle real analytics engineering tasks in [Use cases and examples](/docs/dbt-ai/wizard-use-cases).
- Learn recommended workflows, like debugging a failed job, in [How to use dbt Wizard in your dbt project](/best-practices/how-to-use-wizard/wizard-1-intro).
- Teach <Constant name="wizard" /> your team's conventions with [skills](/docs/dbt-ai/wizard-platform-skills).
- Give teammates without development access a way to ask questions with [read-only users](/docs/platform/wizard-read-only-users).

</div>
