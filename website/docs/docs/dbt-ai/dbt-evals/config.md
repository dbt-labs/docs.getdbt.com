---
title: "Configure dbt evals"
id: "config"
description: "Reference for dbt evals: agents, eval and case config, assertion types, properties, dbt-managed keys from your dbt platform account, and the dbt_rt.eval_trials results table."
sidebar_label: "Configure dbt evals"
tags: [AI, Wizard]
availability:
  surface: local
  engine: v2
---

# Configure dbt evals <Lifecycle status="Experimental"/>

<IntroText>
Configure the agents, evals, cases, and assertions that make up your dbt evals, choose where AI models run, and query the results.
</IntroText>

New to evals? Start with [Testing agents with dbt evals](/docs/dbt-ai/dbt-evals/overview), which explains the concepts and walks you through your first eval.

:::caution Experimental feature
dbt evals are experimental. They are off by default and you can turn them on with the `DBT_ENGINE_EXPERIMENTAL_EVALS` environment variable. The `dbt eval` command, the `agents:` and `evals:` YAML, and the `dbt_rt.eval_trials` table can change or go away in any release, without a deprecation period.
:::

Agents and evals are top-level keys, `agents:` and `evals:`, in any properties file of your project. Each eval holds its cases, and each case its assertions.

## Agents

<File name="models/evals.yml">

```yaml
agents:
  - name: careful
    type: base                            # the only type
    ai_model: anthropic/claude-sonnet-4-6 # PROVIDER/MODEL
    instructions: |                       # renders with dbt's Jinja when the eval runs
      Prefer Semantic Layer metrics over raw tables.
      {{ doc('revenue_definition') }}
      Sales facts live in {{ ref('fct_sales') }}, from {{ var('first_sale_date') }} on.
    timeout: 5m                           # default 5m
    max_tokens: 500000                    # optional cap on tokens per trial
    reasoning_effort: medium              # optional
```

</File>

In this example:

- **`instructions`** render with dbt's Jinja when the eval runs, as a model's SQL does. That means macros, `var()`, `doc()`, `ref()`, `source()`, and `metric()` give the agent context from your project.
  - What they reference with `ref()`, `source()`, and `metric()` becomes a dependency of every eval in the package.
  - A function that doesn't exist is an error when dbt parses the project.
- **`ai_model`** picks the provider:
  - `openai/` and `anthropic/` AI models use `OPENAI_API_KEY` and `ANTHROPIC_API_KEY`.
  - A `dbt/` AI model, such as `dbt/gpt-5.5`, runs on dbt-managed keys in your <Constant name="dbt_platform" /> account, with no key of your own ([Use dbt-managed keys](#use-dbt-managed-keys)).

Every eval runs on every agent defined in its package. Each agent adds trials, and each trial calls an AI model, so more agents means a longer and more expensive run. To narrow it down:

- Set `config.agents` on an eval to always run it on certain agents only.
- Use `dbt eval --agents` to pick agents for one run. For example, to recheck one agent after you change its instructions.

For every agent property and its default, refer to [Agent properties](#agent-properties).

## Eval and case config

<File name="models/evals.yml">

```yaml
evals:
  - name: revenue
    description: Questions finance asks about revenue.
    config:
      agents: [careful]  # default: every agent
      trials: 3          # default 1
      min_pass_count: 2  # default: every trial
      tags: [finance]
      group: finance
    cases:
      - name: net_revenue_q1
        question: What was net revenue in Q1 2026?
        config:
          trials: 5      # a case's config replaces its eval's
        columns:         # the columns the agent's rows must have
          - name: net_revenue
            description: Net revenue, in dollars.
            assertions: [...]
        assertions: [...]
```

</File>

In this example:

- **`config.agents`** names the agents the eval runs on. The default is every agent in the package.
- **`config.trials`** is how many times each agent answers each case. The default is 1.
- **`config.min_pass_count`** is how many of each agent's trials must pass. The default is every trial.
- **`config.tags`** works as it does for other dbt resources, and **`config.group`** is the eval's group.
- A case's **`config`** replaces its eval's, key by key. Here, the `net_revenue_q1` case runs 5 trials instead of the eval's 3.
- **`columns`** are the columns the agent's query must return.
  - The agent is told their names and descriptions after the question.
  - Each column can have data tests of its own.
  - A column's data test fails when the agent's rows don't have the column.

For every eval and case property and its default, refer to [Eval and case properties](#eval-and-case-properties).

## Assertion types

Each case needs at least one assertion, on the case or on one of its columns. An assertion is one check of the agent's answer. Not sure which type to use? Refer to [Choose an assertion type](/docs/dbt-ai/dbt-evals/overview#choose-an-assertion-type).

Assertions aren't separate files. You write them in the same YAML file as your evals, under a case's `assertions:` key or under one of its columns. Each example in this section shows where the assertion sits in that file. `# ... rest of config ...` stands for the config in between, such as the case and its `question`.

For every assertion property and its default, refer to [Assertion properties](#assertion-properties).

### `data_test`

A [data test](/docs/build/data-tests) on the rows the agent's query returned.

**Use it when** there's one right number or set of rows, or the rows must meet a data test. It's exact and repeatable, because no AI is involved. It can't check wording or method.

You can write a data test two ways: with SQL of its own, or with a generic data test.

:::tip Snowflake: don't quote column aliases
On Snowflake, a quoted column alias in the agent's SQL can make a `data_test` fail to find the column. Add "Don't quote column aliases." to the agent's `instructions`.
:::

#### With `sql`

<File name="models/evals.yml">

```yaml
evals:
  - name: revenue
    # ... rest of config ...
        assertions:
          - name: one_row
            type: data_test
            sql: select 1 from {{ this }} having count(*) <> 1
```

</File>

In this example:

- **`sql`** is a query over `{{ this }}`, as in a singular data test. Each row it returns is a failure.
- **`{{ this }}`** is a table of the rows the agent's query returned.
- `ref()`, `source()`, `var()`, and macros work in `sql` as in a dbt model.

#### With `test`

<File name="models/evals.yml">

```yaml
evals:
  - name: revenue
    # ... rest of config ...
        columns:
          - name: month
            assertions:
              - type: data_test
                test: unique
          - name: revenue
            assertions:
              - type: data_test
                test: dbt_utils.accepted_range
                arguments:
                  min_value: 0
        assertions:
          - name: one_row_per_month
            type: data_test
            test: dbt_utils.equal_rowcount
            arguments:
              compare_model: ref('monthly_revenue')
```

</File>

In this example:

- **`test`** runs a generic data test. It can be a built-in one such as `unique` or `not_null`, your project's own, or a package's, such as `dbt_utils.accepted_range`.
- **`arguments`** are the test's arguments.
- **`columns`** holds generic tests on a column. A generic test on a column goes under that column.
- **`name`** is optional for a generic test on a column. It defaults to the test's name and the column's.

How dbt counts failures:

- dbt counts a data test's failures as `dbt test` does: by the test's `fail_calc`, which is `count(*)` unless the test sets another.
- A data test's `severity`, `warn_if`, and `error_if` aren't read. Any failure fails the assertion.

### `classifier`

A classifier AI model sorts the trial into one of your classes.

**Use it when** the answer should fall into one of a few categories. You define the categories, and the classifier checks how likely the expected ones are.

<File name="models/evals.yml">

```yaml
evals:
  - name: revenue
    # ... rest of config ...
        assertions:
          - name: revenue_basis
            type: classifier
            given:
              instructions: Which revenue basis does the answer report?
              classes:
                net: Gross amounts minus refunds.
                gross: Gross amounts without subtracting refunds.
                other: Anything else.
            expect: net            # or a list: [net, gross]
            succeed_if: ">0.8"
            model: openai/gpt-6-luna
```

</File>

In this example:

- **`given`** holds what the classifier is asked:
  - **`instructions`** is the question it answers about the trial.
  - **`classes`** lists each class by name, with what it means.
- **`expect`** is the class, or list of classes, that passes.
- **`succeed_if`** is what the probability of the `expect` classes must meet for the assertion to pass: one of `>`, `>=`, `<`, or `<=`, then a number from 0 to 1. The default is `">=0.8"`.
  - Quote `succeed_if`. Unquoted, YAML reads a leading `>` as the start of a block of text.
- **`model`** picks the classifier provider:

  <SimpleTable>
  | `model` | Provider | Key |
  |---|---|---|
  | `openai/gpt-6-luna` | OpenAI's Decisions API | `OPENAI_API_KEY` |
  | `parallel/fast` | [Parallel's Decisions API](https://docs.parallel.ai/decisions/decisions-quickstart). The name after `parallel/` is Parallel's mode. | `PARALLEL_API_KEY` |
  | `jev-latest` | TypeSafe Jev | `TYPESAFE_API_KEY` |
  </SimpleTable>

Good to know:

- Classifiers that use the same `model` share one request per trial.
- Parallel also searches the web for evidence, so its answers can draw on sources beyond the trial.

### `llm_judge`

An AI model reads the trial and decides whether it meets your rubric.

**Use it when** the answer is open-ended, or you want to check how the agent worked. It's the most flexible type: it can check method, such as whether the agent used a metric, as well as what the agent answered.

<File name="models/evals.yml">

```yaml
evals:
  - name: revenue
    # ... rest of config ...
        assertions:
          - name: uses_net_revenue
            type: llm_judge
            model: openai/gpt-5-mini
            rubric: >
              Uses {{ metric('net_revenue') }} over all of Q1 2026,
              based on data from {{ ref('fct_sales') }}.
```

</File>

In this example:

- **`rubric`** is what a correct trial does. It renders with dbt's Jinja when the eval runs, so `ref()`, `source()`, `metric()`, `doc()`, `var()`, and macros give the judge context from your project.
- **`model`** is the AI model that judges, as either:
  - `PROVIDER/MODEL`, with that provider's key, such as `OPENAI_API_KEY` or `ANTHROPIC_API_KEY`.
  - A `dbt/` AI model, such as `dbt/gpt-5.5`, which runs on dbt-managed keys in your <Constant name="dbt_platform" /> account with no key of your own ([Use dbt-managed keys](#use-dbt-managed-keys)).

What the judge sees:

- The question
- The agent's trajectory (every tool it called, with the arguments and output)
- The answer
- The SQL and its rows

dbt checks every grader's key before any agent runs, and names the assertion whose key is missing.

## Use dbt-managed keys

Agents and judges can use [dbt-managed AI models](/docs/dbt-ai/pricing-billing/overview#dbt-managed-providers) with the dbt-managed keys in your <Constant name="dbt_platform" /> account, served through its AI gateway. This is optional, and evals still run locally or in CI. Use dbt-managed keys when you don't want to manage provider API keys: no one on your team has to create, share, or rotate keys, and your account pays for AI model usage.

Name the AI model with the `dbt/` prefix:

<File name="models/evals.yml">

```yaml
agents:
  - name: analyst
    type: base
    ai_model: dbt/gpt-5.5
  - name: careful
    type: base
    ai_model: anthropic/claude-sonnet-4-6
evals:
  - name: revenue
    cases:
      - name: net_revenue_q1
        question: What was net revenue in Q1 2026?
        assertions:
          - name: is_net
            type: llm_judge
            model: dbt/gpt-5.5
            rubric: Reports net revenue for Q1 2026, from {{ ref('fct_sales') }}.
```

</File>

Here `analyst` runs on dbt-managed keys and `careful` on your Anthropic key. The `llm_judge` is a separate choice: it runs on dbt-managed keys too, but its `model` can be any supported provider's, such as `openai/gpt-5-mini`, with that provider's key. Classifiers don't run on the gateway.

`dbt/` agents don't take `api_base`: they always reach your account's own gateway.

`dbt/` AI models use the <Constant name="dbt_platform" /> login that `wizard login` saves, with the `catalog:read` scope, which allows dbt-managed AI models:

- **Agents** run on <Constant name="wizard" />'s own login. Run `wizard login` once: it logs you in and turns on dbt-managed AI models. Without it, <Constant name="wizard" /> fails the trial with "dbt models require the managed dbt provider and dbt Platform authentication". <Constant name="wizard" /> refreshes the login itself during a long `dbt eval`. If trials fail with "session has expired", run `wizard login` again and finish the browser step. The login status can still say you're logged in when the token has expired.
- **Judges** use the same login. When an eval you select has a `dbt/` judge, `dbt eval` checks the login before any agent runs. Evals with only `dbt/` agents and no `dbt/` judge don't get this check, so run `wizard login` before `dbt eval`. If you aren't logged in, the login has expired, or it doesn't have `catalog:read`, `dbt eval` opens your browser to log in, to the same account, keeping the scopes the login already had. If your role can't use dbt-managed AI models, <Constant name="dbt_platform" /> doesn't grant the scope, and `dbt eval` says so. Outside a terminal, without a token (refer to the next section), it stops before any agent runs and asks you to log in.
- Logged in to more than one account? Set `DBT_CLOUD_ACCOUNT_ID` to pick one.
- `DBT_WIZARD_DBT_GATEWAY_BASE_URL` points `dbt/` models at another gateway. Since a project's `.env` can set it, `dbt eval` stops unless it's https on `getdbt.com`, `dbt.com` or your account's host, or on your own machine, so your token can't be sent elsewhere.

### Run `dbt/` AI models in CI

Run evals in CI to check a change before it merges. That way, a change to a dbt model or metric that makes the agent's answers worse gets caught in the pull request, not by your business users.

In CI, where no one can log in, give `dbt eval` a <Constant name="dbt_platform" /> token instead, such as a [personal access token](/docs/dbt-apis/user-tokens), with the host of its account:

```shell
export DBT_ENGINE_EXPERIMENTAL_EVALS=1
export DBT_CLOUD_TOKEN=<your token>
export DBT_CLOUD_ACCOUNT_HOST=ab123.us1.dbt.com
dbt eval
```

When both are set, `dbt eval` uses the token for `dbt/` agents and judges instead of any saved login, and opens no browser. <Constant name="wizard" /> reads the same two variables. The token is sent as it is and isn't refreshed, so if <Constant name="dbt_platform" /> rejects it, the judge fails with an error that names `DBT_CLOUD_TOKEN`. The token's user must be allowed to use dbt-managed AI models.

## Properties

### Agents {#agent-properties}

<SimpleTable>
| Property | Required | Description |
|---|---|---|
| `name` | Yes | The agent's name, unique in its package. |
| `type` | Yes | `base`, the only type. |
| `ai_model` | Yes | `PROVIDER/MODEL`, such as `openai/gpt-5.4-mini`, `anthropic/claude-sonnet-4-6`, or `dbt/gpt-5.5`. |
| `api_base` | No | Another endpoint for the provider, such as a proxy. Not for `dbt/` AI models. |
| `instructions` | No | Added to <Constant name="wizard" />'s system prompt, rendered with dbt's Jinja when the eval runs, so macros, `var()`, `doc()`, `ref()`, `source()`, and `metric()` work. |
| `reasoning_effort` | No | `none`, `minimal`, `low`, `medium`, `high`, `xhigh`, or `max`. Not every AI model takes every level. |
| `max_tokens` | No | The most tokens, input plus output, one trial may use. A trial over it fails. |
| `timeout` | No | How long one trial may take, such as `90s` or `10m`. Default `5m`. A trial over it fails. |
</SimpleTable>

### Evals and cases {#eval-and-case-properties}

<SimpleTable>
| Property | Required | Description |
|---|---|---|
| `name` | Yes | The eval's name, unique in its package; or the case's, unique in its eval. |
| `description` | No | The eval's description. |
| `cases` | Yes | The eval's cases. |
| `question` | Yes | The case's question, as a business user would ask it. |
| `columns` | No | The columns the agent's rows must have: each one's `name`, `description`, and `assertions`. |
| `assertions` | Yes, unless a column has some | The case's assertions. |
| `config.enabled` | No | Default `true`. A disabled case is checked, but its problems are warnings. |
| `config.trials` | No | How many times each agent answers each case. Default 1. |
| `config.agents` | No | The agents the eval runs on, by name. Default: every agent in the package. Evals only. |
| `config.min_pass_count` | No | How many of each agent's trials must pass, from 1 up to `trials`. Default: every trial. |
| `config.tags`, `config.meta` | No | As for other dbt resources. |
| `config.group` | No | The eval's group. Evals only. |
</SimpleTable>

A case's `config` replaces its eval's, key by key; `meta` merges.

### Assertions {#assertion-properties}

<SimpleTable>
| Property | Type | Required | Description |
|---|---|---|---|
| `name` | all | Yes, except for a generic data test | Unique in its case. A generic data test's defaults to the test's name and its column's. |
| `type` | all | Yes | `data_test`, `classifier`, or `llm_judge`. |
| `sql` | `data_test` | `sql` or `test` | A query over `{{ this }}`; every row it returns is a failure. |
| `test` | `data_test` | `sql` or `test` | A generic data test, as `NAME` or `PACKAGE.NAME`, such as `unique` or `dbt_utils.accepted_range`. |
| `arguments` | `data_test` | No | The generic test's arguments. |
| `given.instructions` | `classifier` | Yes | The question the classifier answers about the trial. |
| `given.classes` | `classifier` | Yes | Each class, by name, with what it means. |
| `expect` | `classifier` | Yes | The class, or list of classes, that passes. |
| `succeed_if` | `classifier` | No | What the probability of the `expect` classes must meet: `>`, `>=`, `<`, or `<=`, then a number from 0 to 1, such as `">0.8"`. Default `">=0.8"`. |
| `model` | `classifier`, `llm_judge` | Yes | The AI model that grades ([`classifier`](#classifier), [`llm_judge`](#llm_judge)). |
| `rubric` | `llm_judge` | Yes | What a correct trial does, rendered with dbt's Jinja when the eval runs. |
</SimpleTable>

## `dbt_rt.eval_trials`

One row per trial. `dbt eval` writes it on every invocation to `target/info_schema/v1/dbt_rt.eval_trials.parquet`, and keeps every earlier invocation's rows. It isn't copied into a docs site that `dbt docs generate --output-dir` writes elsewhere. Eval nodes are in `run_results.json` too, with their status and message.

<SimpleTable>
| Column | Type | Description |
|---|---|---|
| `invocation_id` | string | The `dbt eval` invocation. |
| `started_at` | timestamp | When the trial started. |
| `eval_unique_id`, `eval_name`, `case_name`, `agent_name` | string | What ran. |
| `trial_index` | int64 | Which of the case's trials for this agent, from 0. |
| `status` | string | The trial: `pass`, `fail`, or `error` (it couldn't be graded). |
| `reason` | string | Why the trial didn't pass. |
| `case_status` | string | The case for this agent, over all its trials. |
| `min_pass_count` | int64 | How many trials the case needs to pass. |
| `question`, `answer`, `sql` | string | The question, and the agent's answer and query. |
| `result_row_count` | int64 | Rows the query returned. |
| `result_sample` | string | The first 100 rows, as JSON. |
| `result_error` | string | Why the query failed, if it did. |
| `assertions` | list | Each assertion: `name`, `type`, `status`, `message`, plus `sql` and `rendered_sql`, or `rubric` and `rendered_rubric`. A generic data test also has its `test`, and a column's assertion its `column_name`. |
| `tool_calls` | list | Each tool the agent called: `name`, `arguments`, `output`. |
| `input_tokens`, `cached_input_tokens`, `output_tokens`, `reasoning_output_tokens` | int64 | Token usage of the trial. |
| `duration_ms` | int64 | How long the trial took. |
| `ai_model`, `wizard_thread_id` | string | The agent's AI model, and the <Constant name="wizard" /> session. |
| `tags`, `meta`, `group_name` | list, string, string | The case's config. |
</SimpleTable>

An example row, shortened:

```json
{
  "invocation_id": "01a1a3d4-8a93-7530-80a0-73db83f2e1a5",
  "started_at": "2026-11-03 23:53:05.316259+00:00",
  "eval_unique_id": "eval.jaffle_shop.revenue",
  "eval_name": "revenue",
  "case_name": "net_revenue_q1",
  "agent_name": "careful",
  "trial_index": 2,
  "status": "pass",
  "reason": null,
  "case_status": "pass",
  "min_pass_count": 2,
  "question": "What was net revenue in Q1 2026?",
  "answer": "Net revenue in Q1 2026 was 390.",
  "sql": "select sum(net_amount) as net_revenue from analytics.dbt_prod.fct_sales where order_date >= '2026-01-01' and order_date < '2026-04-01'",
  "result_row_count": 1,
  "result_sample": "[{\"NET_REVENUE\":390}]",
  "result_error": null,
  "assertions": [
    {
      "name": "one_row",
      "type": "data_test",
      "test": null,
      "column_name": null,
      "status": "pass",
      "message": null,
      "sql": "select 1 from {{ this }} having count(*) <> 1",
      "rendered_sql": "select 1 from analytics.dbt_prod.dbt_eval_01a1a3d48a93753080a073db83f2e1a5_2 having count(*) <> 1",
      "rubric": null,
      "rendered_rubric": null
    }
  ],
  "tool_calls": [
    {
      "name": "dbt_warehouse",
      "arguments": "{\"sql\":\"select sum(net_amount) as net_revenue from analytics.dbt_prod.fct_sales where ...\"}",
      "output": "warehouse:\n  rows: 1\n  data: |\n    NET_REVENUE\n    390\n"
    }
  ],
  "input_tokens": 150254,
  "cached_input_tokens": 148450,
  "output_tokens": 944,
  "reasoning_output_tokens": 0,
  "duration_ms": 14619,
  "ai_model": "anthropic/claude-sonnet-4-6",
  "wizard_thread_id": "01a1a3d4-ab83-7f61-83a3-22e132890380",
  "tags": ["finance"],
  "meta": null,
  "group_name": "finance"
}
```

The pass rate of each case for each agent is one query, with [`dbt show`](/docs/build/dbt-information-schema#querying-with-dbt-show) and the [`info_schema()`](/reference/dbt-jinja-functions/info-schema-macro) macro:

```bash
dbt show --inline "
  select eval_name, case_name, agent_name, avg((status = 'pass')::int) as pass_rate
  from {{ info_schema('eval_trials') }}
  where status != 'error'
  group by all"
```
