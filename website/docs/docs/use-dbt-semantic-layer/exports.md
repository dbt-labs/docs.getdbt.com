---
title: "Write queries with exports"
description: "Use exports to write tables to the data platform on a schedule."
sidebar_label: "Write queries with exports"
keywords: [DBT_ENGINE_INCLUDE_SAVED_QUERY, DBT_ENGINE_EXPORT_SAVED_QUERIES, exports, dbt, Semantic Layer]
availability:
  surface: platform
  access: paid_plan
  minPlan: starter
---

# Write queries with exports

Exports enhance [saved queries](/docs/build/saved-queries) by running your saved queries and writing the output to a table or view within your data platform. Saved queries are a way to save and reuse commonly used queries in MetricFlow, exports take this functionality a step further by:

- Enabling you to write these queries within your data platform using the <Constant name="dbt" /> job scheduler.
- Providing an integration path for tools that don't natively support the <Constant name="semantic_layer" /> by exposing tables of metrics and dimensions.

Essentially, exports are like any other table in your data platform &mdash; they enable you to query metric definitions through any SQL interface or connect to downstream tools without a first-class [<Constant name="semantic_layer" /> integration](/docs/platform-integrations/avail-sl-integrations). Running an export counts towards [queried metrics](/docs/platform/billing/how-pricing-works#what-counts-as-a-queried-metric) usage. Querying the resulting table or view from the export does not count toward queried metric usage.

## Prerequisites

- You have a <Constant name="dbt" /> account on a [Starter or Enterprise-tier](https://www.getdbt.com/pricing/) plan. 
- You use one of the following data platforms: Snowflake, BigQuery, Databricks, Redshift, or Postgres.
- You are on [dbt version](/docs/dbt-versions/upgrade-dbt-platform-version) 1.7 or newer.
- You have the <Constant name="semantic_layer" /> [configured](/docs/use-dbt-semantic-layer/setup-sl) in your dbt project.
- You have a <Constant name="dbt" /> environment with the [job scheduler](/docs/deploy/job-scheduler) enabled.
- You have a [saved query](/docs/build/saved-queries) and [export configured](/docs/build/saved-queries#configure-exports) in your dbt project. In your configuration, leverage [caching](/docs/use-dbt-semantic-layer/sl-cache) to cache common queries, speed up performance, and reduce compute costs.

## Benefits of exports

The following section explains the main benefits of using exports:

<Expandable alt_header="DRY representation">

Currently, creating tables often involves generating tens, hundreds, or even thousands of tables that denormalize data into summary or metric mart tables. The main benefit of exports is creating a "Don't Repeat Yourself (DRY)" representation of the logic to construct each metric, dimension, join, filter, and so on. This allows you to reuse those components for long-term scalability, even if you're replacing manually written SQL models with references to the metrics or dimensions in saved queries.
</Expandable>

<Expandable alt_header="Easier changes">

Exports ensure that changes to metrics and dimensions are made in one place and then cascade to those various destinations seamlessly. This prevents the problem of needing to update a metric across every model that references that same concept.
</Expandable>

<Expandable alt_header="Caching"> 

Use exports to pre-populate the cache, so that you're pre-computing what you need to serve users through the dynamic Semantic Layer APIs.
</Expandable>

#### Considerations

Exports offer many benefits and it's important to note some use cases that fall outside the advantages:
- Business users may still struggle to consume from tens, hundreds, or thousands of tables, and choosing the right one can be a challenge.
- Business users may also make mistakes when aggregating and filtering from the pre-built tables.

For these use cases, use the dynamic [<Constant name="semantic_layer" /> APIs](/docs/dbt-apis/sl-api-overview) instead of exports.

## Run exports

Before you're able to run exports in development or production, you'll need to make sure you've [configured saved queries and exports](/docs/build/saved-queries) in your dbt project. In your saved query config, you can also leverage [caching](/docs/use-dbt-semantic-layer/sl-cache) with the <Constant name="dbt" /> job scheduler to cache common queries, speed up performance, and reduce compute costs.

There are two ways to run an export:
  
- [Run exports in development](#exports-in-development) to test the output before production. In <Constant name="studio_ide" /> or any environment on <Constant name="fusion_engine" />, run `dbt build` instead &mdash; enable the [environment variable](#set-environment-variable) first. In the [<Constant name="platform_cli" />](/docs/platform/dbt-cli-installation) outside <Constant name="fusion" />, run `dbt sl export` or `dbt sl export-all`.
- [Run exports in production](#exports-in-production) using the [<Constant name="dbt" /> job scheduler](/docs/deploy/job-scheduler) to write these queries within your data platform.

## Exports in development

You can run an export in your development environment if you want to test its output before production. 

This section explains the different commands and options available to run exports in development.

If your environment runs on <Constant name="fusion_engine" /> (including <Constant name="studio_ide" />), use `dbt build` instead of the following commands. Check out [Run exports](#run-exports) for details.

- Use the [`dbt sl export` command](#exports-for-single-saved-query) to test and generate exports in your development environment for a singular saved query. You can also use the `--select` flag to specify particular exports from a saved query.

- Use the [`dbt sl export-all` command](#exports-for-multiple-saved-queries) to run exports for multiple saved queries at once. This command provides a convenient way to manage and execute exports for several queries simultaneously, saving time and effort. 

### Exports for single saved query

These commands apply when you're using the <Constant name="platform_cli" /> outside <Constant name="studio_ide" /> or <Constant name="fusion_engine" />. If your environment runs on <Constant name="fusion" />, use `dbt build` instead. For more info, check out [Run exports](#run-exports).

Use the following command to run exports in the <Constant name="platform_cli" />:

```bash
dbt sl export
```

The following table lists the options for `dbt sl export` command, using the `--` flag prefix to specify the parameters:  

| Parameters | Type    | Required | Description    |
| ------- | --------- | ---------- | ---------------- |
| `name` | String    | Required     | Name of the `export` object.    |
| `saved-query` | String    | Required     | Name of a saved query that could be used.    |
| `select` | List or String   | Optional    | Specify the names of exports to select from the saved query. |
| `exclude` | String  | Optional    | Specify the names of exports to exclude from the saved query. |
| `export_as` | String  | Optional    | Type of export to create from the `export_as` types available in the config. Options available are `table` or `view`. |
| `schema` | String  | Optional    | Schema to use for creating the table or view. |
| `alias` | String  | Optional    | Table alias to use to write the table or view. |

You can also run any export defined for the saved query and write the table or view in your development environment. Refer to the following command example and output:

```bash
dbt sl export --saved-query sq_name
```

The output would look something like this: 

```bash
Polling for export status - query_id: 2c1W6M6qGklo1LR4QqzsH7ASGFs..
Export completed.
```

### Use the select flag

You can have multiple exports for a saved query and by default, all exports are run for a saved query. You can use the `select` flag in [development](#exports-in-development) to select specific or multiple exports. You can't sub-select metrics or dimensions from the saved query. You can only change the export configuration, such as the table format or schema.

For example, the following command runs `export_1` and `export_2` and doesn't work with the `--alias` or `--export_as` flags:

```bash
dbt sl export --saved-query sq_name --select export_1,export2
```

<details>
<summary>Overriding export configurations</summary>

The `--select` flag is mainly used to include or exclude specific exports. If you need to change these settings, you can use the following flags to override export configurations:

- `--export-as` &mdash; Defines the materialization type (table or view) for the export. This creates a new export with its own settings and is useful for testing in development.
- `--schema` &mdash;  Specifies the schema to use for the written table or view.
- `--alias` &mdash; Assigns a custom alias to the written table or view. This overrides the default export name.

Be careful. The `--select` flag _can't_ be used with `alias` or `schema`.

For example, you can use the following command to create a new export named `new_export` as a table:

```bash
dbt sl export --saved-query sq_number1 --export-as table --alias new_export
```
</details>

### Exports for multiple saved queries

Use the command, `dbt sl export-all`, to run exports for multiple saved queries at once. This is different from the `dbt sl export` command, which only runs exports for a singular saved query.  For example, to run exports for multiple saved queries, you can use:

```bash
dbt sl export-all
```

The output would look something like this: 

```bash
Exports completed:
- Created TABLE at `DBT_SL_TEST.new_customer_orders`
- Created VIEW at `DBT_SL_TEST.new_customer_orders_export_alias`
- Created TABLE at `DBT_SL_TEST.order_data_key_metrics`
- Created TABLE at `DBT_SL_TEST.weekly_revenue`

Polling completed
```

The command `dbt sl export-all` provides the flexibility to manage multiple exports in a single command.


## Exports in production

Enabling and executing exports in <Constant name="dbt" /> optimizes data workflows and ensures real-time data access. It enhances efficiency and governance for smarter decisions.  

Exports use the default credentials of the production environment. To enable exports to run saved queries and write them within your data platform, perform the following steps:

1. [Set an environment variable](#set-environment-variable) in <Constant name="dbt" />.
2. [Create and execute export](#create-and-execute-exports) job run.

### Set environment variable
<!-- for Release Tracks -->

1. Click **Deploy** in the top navigation bar and choose **Environments**.
2. Select **Environment variables**.
3. [Set the environment variable](/docs/build/environment-variables#setting-and-overriding-environment-variables) key to <VersionBlock lastVersion="1.10">`DBT_EXPORT_SAVED_QUERIES`</VersionBlock><VersionBlock firstVersion="1.11">`DBT_ENGINE_EXPORT_SAVED_QUERIES`</VersionBlock> and the environment variable's value to `TRUE`.

Doing this ensures saved queries and exports are included in your dbt build job. For example, running `dbt build -s sq_name` runs the equivalent of `dbt sl export --saved-query sq_name` in the <Constant name="dbt" /> Job scheduler.

If exports aren't needed, you can set the value(s) to `FALSE` (<VersionBlock lastVersion="1.10">`DBT_EXPORT_SAVED_QUERIES=FALSE`</VersionBlock><VersionBlock firstVersion="1.11">`DBT_ENGINE_EXPORT_SAVED_QUERIES=FALSE`</VersionBlock>).

<Lightbox src="/img/docs/dbt-platform/semantic-layer/env-var-dbt-exports.png" width="90%" title="Add an environment variable to run exports in your production run." />


When you run a build job, any saved queries downstream of the dbt models in that job will also run. To make sure your export data is up-to-date, run the export as a downstream step (after the model).

### Create and execute exports

1. Create a [deploy job](/docs/deploy/deploy-jobs) and ensure the <VersionBlock lastVersion="1.10">`DBT_EXPORT_SAVED_QUERIES=TRUE`</VersionBlock><VersionBlock firstVersion="1.11">`DBT_ENGINE_EXPORT_SAVED_QUERIES=TRUE`</VersionBlock> environment variable is set, as described in [Set environment variable](#set-environment-variable).
   - This enables you to run any export that needs to be refreshed after a model is built.
   - Use the [selector syntax](/reference/node-selection/syntax) `--select` or `-s` option in your build command to specify a particular dbt model or saved query to run. For example, to run all saved queries downstream of the `orders` semantic model, use the following command:
    ```bash
      dbt build --select orders+
      ```

   <VersionBlock firstVersion="2.0">

   :::note 45-minute export limit
   In dbt v2, each saved query export has a 45-minute execution limit. Exports that run longer fail with the error `dbt1014: Export failed with: Task cancelled due to exceeding task timeout`. The query in your data platform may keep running and finish successfully after dbt reports the failure. dbt v1 exports aren't subject to this limit.

   To avoid this error, run the job on a larger warehouse (job-level warehouse overrides apply to exports), simplify or split long-running saved queries, or configure retries in your orchestrator.
   :::

   </VersionBlock>

2. After dbt finishes building the models, the MetricFlow Server processes the exports, compiles the necessary SQL, and executes this SQL against your data platform. It directly executes a "create table" statement so the data stays within your data platform.
3. Review the exports' execution details in the jobs logs and confirm the export was run successfully. This helps troubleshoot and to ensure accuracy. Since saved queries are integrated into the dbt DAG, all outputs related to exports are available in the job logs.
4. Your data is now available in the data platform for querying! 🎉

## FAQs

<DetailsToggle alt_header="Can I have multiple exports in a single saved query?">

Yes, this is possible. However, the difference would be the name, schema, and materialization strategy of the export.
</DetailsToggle>

<DetailsToggle alt_header="How do I run all exports for a saved query?">

- In production runs, you can build the saved query by calling it directly in the build command, or you build a model and any exports downstream of that model.
- In development, run all exports by running `dbt sl export --saved-query sq_name`. If your environment runs on <Constant name="fusion_engine" /> (including <Constant name="studio_ide" />), run `dbt build` instead.

</DetailsToggle>

<DetailsToggle alt_header="Will I run duplicate exports if multiple models are downstream of my saved query?">

dbt will only run each export once even if it builds multiple models that are downstream of the saved query. For example, you could have a saved query called `order_metrics`, which has metrics from both the `orders` and `order_items` semantic models.

You can run a job that includes both models using `dbt build`. This runs both the `orders` and `order_items` models, however, it will only run the `order_metrics` export once.
</DetailsToggle>

<DetailsToggle alt_header="Can I reference an export as a dbt model using ref()">

No, you won't be able to reference an export using `ref`. Exports are treated as leaf nodes in your DAG. Modifying an export could lead to inconsistencies with the original metrics from the Semantic Layer.
</DetailsToggle>

<DetailsToggle alt_header="How can I select saved_queries by their resource type?">

To include all saved queries in the dbt build run, use the [`--resource-type` flag](/reference/global-configs/resource-type) and run the command `dbt build --resource-type saved_query`.

</DetailsToggle>

## Related docs
- [Validate semantic nodes in a CI job](/docs/deploy/ci-jobs#semantic-validations-in-ci)
- Configure [caching](/docs/use-dbt-semantic-layer/sl-cache)
- [<Constant name="semantic_layer" /> FAQs](/docs/use-dbt-semantic-layer/sl-faqs)
