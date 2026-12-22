---
title: "Upgrading to v2.1"
id: upgrading-to-v2.1
description: New features and changes in dbt v2.1
displayed_sidebar: "docs"
availability:
  engine: v2
  access: free
---

import FusionLifecycle from '/snippets/_v2-lifecycle-callout.md';
import SchemaOriginValues from '/snippets/_static-analysis-config-schema-origin-values.md';

# Upgrading to v2.1 <Lifecycle status="beta" />

<FusionLifecycle />

## Resources
- dbt v2.1 changelog (coming soon)
- [Install dbt](/docs/local/install-dbt)
- [dbt platform upgrade guide](/docs/dbt-versions/upgrade-dbt-platform-version)

## What to know before upgrading

dbt is committed to providing backward compatibility for all versions 2.x. Any behavior changes will be accompanied by a [behavior change flag](/reference/global-configs/behavior-changes#behavior-change-flags) to provide a migration window for existing projects. If you encounter an error upon upgrading, please let us know by [opening an issue](https://github.com/dbt-labs/dbt/issues/new).

<Constant name="dbt" /> provides the functionality from new versions of dbt v2 via [release tracks](/docs/dbt-versions/dbt-release-tracks) with automatic upgrades. If you have selected the **v2 Preview** release track in <Constant name="dbt" />, you already have access to all the features, fixes, and other functionality included in the latest dbt v2 version! If you have selected the **v2 Extended** release track, you will have access to the next monthly **v2 Extended** release after the dbt v2.1 final release.

## New and changed features and functionality

### Memory and performance improvements

dbt v2.1 uses significantly less memory and runs faster than dbt v2, based on tests across a large set of real-world projects of varying sizes:

- **Parsing**: 30–40% lower peak memory and 30–40% faster. Because dbt parses your project at the start of every command that reads it, commands like `parse`, `compile`, `build`, `run`, and `test` benefit from this improvement.
- **Compiling and building**: Up to 30% lower peak memory, and often faster. Results vary depending on project size, configuration, and selection &mdash; runs that select a few models benefit the most, while full builds of large projects may see less improvement.

### Implicit table alias rewrite for `--empty`

Enable the [`use_v2_empty_sql_rewrite`](/reference/global-configs/behavior-flags/use_v2_empty_sql_rewrite) flag to fix runtime errors when running [`--empty`](/docs/build/empty-flag) on SQL with implicit table aliases. When enabled, dbt rewrites `ref()`, `source()`, and `{{ this }}` into named zero-row subqueries that preserve the alias. This flag is disabled by default.

### `--limit` flag for `dbt check`

You can use the `--limit` flag with [`dbt check`](/reference/commands/check#--limit) to control how many violation rows are shown per check. By default, `dbt check` shows up to 10 rows. Use `--limit -1` to show all violations.

### dbt Information Schema updates

dbt v2.1 includes the following updates to the [dbt Information Schema](/docs/build/dbt-information-schema):

- The dbt Information Schema now has a full schema reference at [schemas.getdbt.com](https://schemas.getdbt.com/dbt/info-schema/v1/index.html), including an [entity relationship diagram (ERD)](https://schemas.getdbt.com/dbt/info-schema/erd/index.html).

- `dbt build` and `dbt run` now write the dbt Information Schema by default. You no longer need to pass the `--generate-info-schema` flag for these commands.

- Resolved gaps in the [columns available for checks](/reference/info-schema#columns-available-for-checks):
  - The `exposures` view now includes `meta` and `config` columns. Previously these were always `NULL`, preventing checks from reading exposure `meta` or config values.
  - The `unit_tests`, `saved_queries`, `semantic_models`, `semantic_entities`, `semantic_measures`, and `semantic_dimensions` views now include `config`. The `node_columns` view now includes `meta`.

- `models.config` in the [dbt Information Schema](/reference/info-schema) is now correctly encoded, so `json_extract` and `json_extract_string` return the correct values in [checks](/docs/build/checks). Previously, `models.config` was double-encoded, causing these functions to return `NULL` silently and preventing checks from reading config values such as `config.enabled` or `config.meta`.

### Experimental features

#### Use local schemas for static analysis <Lifecycle status="Experimental" />

You can use [`static_analysis_config`](/reference/resource-configs/static-analysis-config) to control where dbt reads column schemas from. This config only takes effect when [`static_analysis`](/reference/resource-configs/static-analysis) is `strict`. Setting its `schema_origin` to `local` lets you use your YAML `columns` declarations as the source of truth instead of fetching from the warehouse. This is useful when running CI without warehouse credentials, when custom materializations or post-hooks add columns that dbt can't infer from SQL, or when your models or snapshots use `{{ this }}`.

`schema_origin` accepts different values depending on the resource type:

<SchemaOriginValues />

When all models, snapshots, and sources in your project use `schema_origin: local`, dbt doesn't need the warehouse to fetch schemas during `dbt compile` and `dbt check`. It still connects if your project uses render-time Jinja queries such as [`run_query`](/reference/dbt-jinja-functions/run_query).

#### Test agents with dbt evals <Lifecycle status="Experimental" />

[dbt evals](/docs/dbt-ai/dbt-evals/overview) lets you test that a data agent answers questions about your data accurately. You define agents, evals, and cases in YAML, and then run `dbt eval` locally or in CI. 

dbt evals are off by default. To try them, set the `DBT_ENGINE_EXPERIMENTAL_EVALS` environment variable. Refer to [Core concepts](/docs/dbt-ai/dbt-evals/overview?version=2.1#core-concepts) and [Configure dbt evals](/docs/dbt-ai/dbt-evals/config) for more info.
