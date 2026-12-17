---
title: "Testing agents with dbt evals"
id: "overview"
description: "Check that a data agent answers questions about your company's data reliably and consistently, and catch changes to your dbt project that make its answers less accurate."
sidebar_label: "About dbt evals"
pagination_next: "docs/dbt-ai/dbt-evals/config"
tags: [AI, Wizard]
availability:
  surface: local
  engine: v2
---

# Testing agents with dbt evals <Lifecycle status="Experimental"/>

<IntroText>
dbt evals check that a data agent answers your business users' questions reliably and consistently, so you can power conversational analytics you trust.
</IntroText>

:::caution Experimental feature
dbt evals are experimental. They are off by default and you can turn them on with the `DBT_ENGINE_EXPERIMENTAL_EVALS` environment variable. The `dbt eval` command, the `agents:` and `evals:` YAML, and the `dbt_rt.eval_trials` table can change or go away in any release, without a deprecation period.
:::

Data agents answer questions about your company's data, and dbt is a critical input to them: a change to a dbt model, or to a metric defined in your project, can make a data agent's answers worse.

You define the questions, and the criteria each answer must meet, in YAML files alongside your dbt models. `dbt eval` spins up an agent that mocks the environment where your business users ask their questions, has it answer them, then grades the answers to help you improve them.

<AgentPrompt heading="Learn and set up evals with an AI assistant" description="Copy this prompt and paste it into your agent, such as dbt Wizard or Claude Code, from your dbt project directory.">

I want to learn about dbt evals and add my first eval to this dbt project.

Read https://docs.getdbt.com/docs/dbt-ai/dbt-evals/overview.md and https://docs.getdbt.com/docs/dbt-ai/dbt-evals/config.md, and treat them as the source of truth for the YAML, commands, and properties. dbt evals are experimental, so don't use a property or command that isn't on those pages.

- First, check that this folder is a dbt project (it has a dbt_project.yml file). If it isn't, stop and ask me where my dbt project is.
- Then explain, in plain language, what an agent, eval, case, assertion, and trial are and how they fit together. Use models and metrics from this project as examples.
- Check that I'm ready: dbt is v2.1 or later (run dbt --version), the DBT_ENGINE_EXPERIMENTAL_EVALS environment variable is set, and I've chosen where AI models run (dbt-managed keys from my dbt platform account, or my own provider keys). If dbt is older than v2.1, tell me before you write anything, because the dbt eval command won't exist.
- Never ask me to paste an API key into this chat, and never commit one. Tell me to add keys to .env, and check that .env is in .gitignore.
- Look at my models and metrics, then suggest three questions my business users would ask. Ask me for the right answer to each one. Don't guess it.
- Write one agent and one eval in a properties file. Start with data_test assertions, and tell me when a classifier or llm_judge assertion would fit better.
- Ask me before you run dbt eval, because it calls AI models and uses tokens.
- After it runs, help me read the results with dbt show --info eval_trials, and suggest what to fix in my project or the agent's instructions when a case fails.

</AgentPrompt>

## How dbt evals work

An eval is a test for a data agent, in the same way a [data test](/docs/build/data-tests) is a test for a dbt model. Instead of checking rows in a table, it checks the answers an agent gives to questions about your data.

You run evals in a loop:

1. **Define:** Write the questions your business users ask, and what a good answer looks like, in YAML files alongside your dbt models.
2. **Run:** `dbt eval` spins up an agent that mocks the environment where your business users ask their questions, and has it answer every question.
3. **Grade:** dbt checks each answer against the criteria you defined, and tells you which ones passed and failed.
4. **Improve:** Fix what made an answer wrong, such as a dbt model, a metric, or the agent's instructions. Then run `dbt eval` again.

<Lightbox src="/img/docs/dbt-ai/evals/evals-loop.png" width="80%" title="The dbt evals loop: define questions, run dbt eval, grade the answers, improve your project, and repeat." />

Run your evals again whenever your dbt project changes. That's how you catch a change that makes the agent's answers worse before your business users do.

## Core concepts

dbt evals use five terms. You'll see them in the YAML you write and in the output of `dbt eval`.

Agents and evals are top-level keys, `agents:` and `evals:`, in any properties file of your project. Each eval holds its cases, and each case its assertions.

<SimpleTable>
| Concept | What it is |
|---|---|
| **Agent** | An AI model, with instructions and context, that answers questions. Agents are highly configurable, so an agent can mock Claude, Codex, or wherever else your business users ask natural language questions about your data. Every agent runs on <Constant name="wizard" />. |
| **Eval** | A group of cases about one concept or entity in your business, such as revenue. An eval runs on every agent, or only on the agents its `config.agents` names, and `dbt eval --agents` can pick some of those. Each eval is one node, `eval.PACKAGE.NAME`. |
| **Case** | One question, and the assertions its answer must pass. |
| **Assertion** | One check of an answer: `data_test`, `classifier`, or `llm_judge`. |
| **Trial** | One answer by one agent to one case. Since AI answers vary, each agent answers a case `trials` times (default 1), and the case passes for that agent when at least `min_pass_count` of its trials pass (default: all of them). Every trial runs, even after enough have passed. |
</SimpleTable>

<Lightbox src="/img/docs/dbt-ai/evals/evals-concepts.png" width="80%" title="Agents answer the questions in an eval's cases. A trial is one agent answering one case, one time." />

An eval passes when every case passes for every agent. A trial that couldn't be graded, such as one <Constant name="wizard" /> failed to start or an assertion whose grader errored, doesn't count as passing. A trial that runs past its `timeout` or `max_tokens` once the agent has the question is graded, and fails; one where <Constant name="wizard" /> doesn't start in time isn't graded. When the case falls short of `min_pass_count` only because of trials that couldn't be graded, it's an error rather than a failure.

### How evals relate to agents and dbt Wizard

An AI model doesn't answer questions about your data on its own. It runs inside a _harness_: the program that gives the AI model its system prompt, its tools, and its access to your project. Claude, Codex, and <Constant name="wizard" /> are all harnesses.

In dbt evals:

- The **agent** you define in YAML is an AI model, plus your instructions and context.
- The **harness** is always [<Constant name="wizard" />](/docs/dbt-ai/wizard-how-it-works). `dbt eval` spins it up for each trial.
- The **eval** holds the questions and the checks. It doesn't know which agent answers, so you can run the same eval on more than one agent and compare them.

:::tip Have your users ask in dbt Wizard
Under the hood, the agent harness `dbt eval` spins up for each trial is [<Constant name="wizard" />](/docs/dbt-ai/wizard-how-it-works). It's configurable enough to mock other harnesses, such as Claude or Codex, with your instructions, context, and AI model. But a mock can still differ from the real harness, in its system prompt, its tools, and its access to your project, and your eval results only hold for the harness the eval ran. To remove those differences and fully govern the harness, have your business users ask their questions in [<Constant name="wizard" />](/docs/dbt-ai/wizard-quickstart) directly. Then they use the same harness your evals tested, and your results describe what they actually get.
:::

### What happens in a trial

<Lightbox src="/img/docs/dbt-ai/evals/evals-trial-flow.png" width="85%" title="One trial: the agent gets the question, returns an answer and SQL, dbt runs the SQL, and graders check the result." />

`dbt eval` runs one <Constant name="wizard" /> [headlessly](/docs/dbt-ai/wizard-headless) from your project directory, and each trial is a session of it, in a read-only sandbox. <Constant name="wizard" /> asks before it runs a tool that can change your project or warehouse, such as its warehouse write tool or `dbt run`, and `dbt eval` always declines, so agents can't write. Each trial goes in three stages:

1. **What the agent gets:** the case's `question` and the names and descriptions of its `columns`, plus the agent's `instructions`, rendered with dbt's Jinja and added to <Constant name="wizard" />'s own system prompt.
2. **What the agent returns:** a JSON object, `{"answer": "...", "sql": "..."}`. `answer` is the answer in words. `sql` is the one read-only query whose result supports it, with fully qualified relation names and no Jinja.
3. **What dbt does next:** dbt runs `sql` on your warehouse and stores the rows it returns in a scratch table in your target schema, as `target.schema` renders, named `dbt_eval_<invocation>_<n>`. Data tests run on that table, which they reference as `{{ this }}`. dbt drops it after grading. So the role in your profile needs to create tables in that schema. dbt checks that the agent's `sql` is one read-only query, and runs it as dbt parsed it, but a query can still call a function that writes: give that role read-only access to your project's data.

**What graders see:** the question, the agent's trajectory (every tool it called, with the arguments and output), the answer, the SQL, and its rows. So an assertion can check how the agent worked, such as whether it used a metric, as well as what it answered. Values that look like credentials in a tool's arguments or output, such as a password or token in a file the agent read, are redacted before graders, or `dbt_rt.eval_trials`, see them.

## Where you can run evals

`dbt eval` is a command you run locally or in continuous integration (CI). It doesn't run in <Constant name="dbt_platform" /> jobs or the <Constant name="studio_ide" />.

<SimpleTable>
| Where | Supported | Notes |
|---|---|---|
| Your terminal | ✅ | Run `dbt eval` from your project directory. |
| CI | ✅ | Install <Constant name="wizard" /> first. Refer to [Run `dbt/` AI models in CI](/docs/dbt-ai/dbt-evals/config#run-dbt-ai-models-in-ci). |
| <Constant name="dbt_platform" /> jobs and <Constant name="studio_ide" /> | ❌ | Not available. |
</SimpleTable>

Evals always run on your machine or in CI, and you don't need a <Constant name="dbt_platform" /> account to run them. The account only matters for AI models: if you have one, you can use its [dbt-managed keys](/docs/dbt-ai/pricing-billing/overview#dbt-managed-providers) instead of getting your own provider keys. Refer to [Use dbt-managed keys](/docs/dbt-ai/dbt-evals/config#use-dbt-managed-keys).

## Run your first eval

Let's say you're on the data team at the Jaffle Wizard Shop, a fictional shop that sells toasted sandwiches with <WizardPopcorn>a little magic</WizardPopcorn>. Your business users ask an agent questions about orders, such as "How many orders were placed in Q1 2026?" The right answer is 3.

Last week, a change to a dbt model made the agent start answering 4. Nobody on the data team noticed until finance did.

In this section, you write an eval that asks the agent that question and checks that the answer is 3. The next time a change breaks the answer, `dbt eval` catches it before finance does.

Before you start, you need:

- dbt v2.1 or later. Check your version with `dbt --version`.
- A dbt project that builds.
- AI model access, from either dbt-managed keys in your <Constant name="dbt_platform" /> account or an API key for each AI model's provider. You don't need a <Constant name="dbt_platform" /> account if you use your own keys.
- A terminal to run `dbt eval` in the first time. If <Constant name="wizard" /> isn't installed, it installs it, as `dbt wizard` does. In CI, install <Constant name="wizard" /> first.

### 1. Turn on evals

Set `DBT_ENGINE_EXPERIMENTAL_EVALS`, like other experimental dbt features, in your shell or in CI:

```bash
export DBT_ENGINE_EXPERIMENTAL_EVALS=1
```

Or, to turn evals on every time you run dbt in this project, add the variable to a file named `.env`. Create the file in the root of your dbt project (where your `dbt_project.yml` is):

<File name=".env">

```bash
DBT_ENGINE_EXPERIMENTAL_EVALS=1
```

</File>

The next step uses the same `.env` file for provider keys.

Without it, dbt ignores your `agents:` and `evals:` YAML and `dbt eval` has nothing to run. Every command warns about each key it ignores and names the variable to set:

```text
[warning] [ExperimentalNotEnabled (dbt1902)]: Ignoring `evals:` in package 'jaffle_shop': the `eval` experimental is off; turn it on by setting DBT_ENGINE_EXPERIMENTAL_EVALS=1
```

### 2. Choose where AI models run

Agents and judges run on either:

- **dbt-managed keys in your <Constant name="dbt_platform" /> account:** name AI models with the `dbt/` prefix, such as `dbt/gpt-5.5`. dbt uses the keys that come with your account, so you don't need keys of your own. Your evals still run locally or in CI. Run `wizard login` before `dbt eval`. Agents and judges use the login it saves ([Use dbt-managed keys](/docs/dbt-ai/dbt-evals/config#use-dbt-managed-keys)).
- **Your own provider keys:** name AI models as `PROVIDER/MODEL`, such as `openai/gpt-5.4-mini`, and add each provider's key to `.env`:

  <File name=".env">

  ```bash
  OPENAI_API_KEY=sk-...
  ANTHROPIC_API_KEY=sk-ant-...
  ```

  </File>

  Save `.env` in the root of your dbt project (where your `dbt_project.yml` is). When you run dbt from your project directory, it reads the file automatically ([Environment variables in local development](/docs/environment-variables#local-environment-variables)). A variable already set in your shell takes precedence. Add `.env` to `.gitignore`.

You can mix both in one project.

### 3. Write an agent and an eval

Add an agent that stands in for the one your business users ask, and an eval with the Q1 orders question from the Jaffle Wizard Shop:

<File name="models/evals.yml">

```yaml
agents:
  - name: analyst
    type: base
    ai_model: openai/gpt-5.4-mini

evals:
  - name: orders
    cases:
      - name: q1_order_count
        question: How many orders were placed in Q1 2026?
        columns:
          - name: n
            description: The number of orders.
            assertions:
              - type: data_test
                test: not_null
        assertions:
          - name: is_3
            type: data_test
            sql: select n from {{ this }} where n <> 3
```

</File>

`{{ this }}` holds the rows returned by the query the agent ran to answer the question. Assertions are [data tests](/docs/build/data-tests) on those rows: every row your SQL returns is a failure, and no rows is a pass, here any row whose `n` isn't 3. The agent is told the case's `columns`, so its rows have a column `n` for `not_null` to test.

This example uses only a few properties. For every property you can set on an agent, eval, case, or assertion, refer to [Properties](/docs/dbt-ai/dbt-evals/config#properties).

### 4. Run it

```bash
dbt eval
```

```text
 Succeeded eval  orders [1 of 1 in 21.40s]
```

If you see `error: unrecognized subcommand 'eval'` instead, your dbt is older than v2.1. Check your version with `dbt --version`.

The agent answered 3, so the eval passes. Now imagine the change that tripped up finance happens again, and the agent answers 4.

When an assertion fails, dbt says which agent, case, and assertion failed, and why. For a failing `data_test` assertion, dbt also shows the rows it returned, as it does for a failing data test. It shows up to 10 rows, and a last row of `...` when there are more:

```text
[error] [ExperimentalError (dbt1900)]: eval: 'orders' failed: 1 of 1 case results didn't pass: orders.q1_order_count.analyst passed 0 of 1 trials, needs 1 (assertion 'is_3': returned 1 row)
orders.q1_order_count.analyst, trial 1 of 1, assertion 'is_3' returned:
┌───┐
│ n │
╞═══╡
│ 4 │
└───┘
```

When a trial ends without an answer, dbt reports it right away, while the eval's other trials go on. That happens when the agent runs past its `timeout` or `max_tokens`, or <Constant name="wizard" /> fails:

```text
[warning] [ExperimentalWarning (dbt1901)]: eval: orders.q1_order_count.analyst, trial 2 of 3: didn't answer within its timeout of 5m
```

If <Constant name="wizard" /> can't start an agent's first trial, for example because it can't use the agent's `ai_model`, it would fail the same way every time. So after one more try, dbt doesn't try that agent's other trials in the invocation: they end with the same error, which the eval's error lists. A case graded on fewer than half its trials warns.

To stop `dbt eval`, press Ctrl+C. It stops the agents that are running and exits.

Run one eval with `dbt eval -s orders`. Every eval runs on every agent you define, unless its `config.agents` names some ([Eval and case config](/docs/dbt-ai/dbt-evals/config#eval-and-case-config)). To run only some agents in one invocation, name them with `--agents`:

```bash
dbt eval --agents analyst careful    # or --agents analyst,careful
```

Only `dbt eval` runs evals: `dbt build` and `dbt run` never do.

### 5. Read the results

Every trial is a row of the `dbt_rt.eval_trials` table, which each invocation adds its rows to ([`dbt_rt.eval_trials`](/docs/dbt-ai/dbt-evals/config#dbt_rteval_trials)). View it with [`dbt show`](/docs/build/dbt-information-schema#querying-with-dbt-show):

```bash
dbt show --info eval_trials
```

## Choose an assertion type

Each case needs at least one assertion, on the case or on one of its columns. An assertion is one check of the agent's answer. Pick the type by what you're checking:

<SimpleTable>
| Type | Use it when | Why | Example |
|---|---|---|---|
| [`data_test`](/docs/dbt-ai/dbt-evals/config#data_test) | There's one right number or set of rows, or the rows must meet a data test. | Exact and repeatable: no AI is involved. It can't check wording or method. | "The count must be 3." |
| [`classifier`](/docs/dbt-ai/dbt-evals/config#classifier) | The answer should fall into one of a few categories. | Sorts answers into categories you define, and checks how likely the expected ones are. | "Does the answer report net or gross revenue?" |
| [`llm_judge`](/docs/dbt-ai/dbt-evals/config#llm_judge) | The answer is open-ended, or you want to check how the agent worked. | The most flexible: it can check method, such as whether the agent used a metric. | "Did it use the `net_revenue` metric?" |
</SimpleTable>

Start with `data_test` when you know the exact answer. Use `classifier` or `llm_judge` when a correct answer can be worded differently, or to check how the agent got there.

## Next steps

- [Configure dbt evals](/docs/dbt-ai/dbt-evals/config) has examples of agents, evals, and each assertion type.
- [Properties](/docs/dbt-ai/dbt-evals/config#properties) lists every property of agents, evals, cases, and assertions, with its values and default.
- [Use dbt-managed keys](/docs/dbt-ai/dbt-evals/config#use-dbt-managed-keys) explains how to run AI models with the keys in your <Constant name="dbt_platform" /> account, including in CI.
- [`dbt_rt.eval_trials`](/docs/dbt-ai/dbt-evals/config#dbt_rteval_trials) describes the results table and how to query pass rates.
