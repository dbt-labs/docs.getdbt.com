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

### `--limit` flag for `dbt check` <Lifecycle status="beta" />

You can use the `--limit` flag with [`dbt check`](/reference/commands/check#--limit) to control how many violation rows are shown per check. By default, `dbt check` shows up to 10 rows. Use `--limit -1` to show all violations.

### `dbt build` and `dbt run` generate the Information Schema <Lifecycle status="beta" />

`dbt build` and `dbt run` now write the [dbt Information Schema](/docs/build/dbt-information-schema) by default. You no longer need to pass the `--generate-info-schema` flag for these commands.

### dbt Information Schema fixes <Lifecycle status="beta" />

- Resolved gaps in the [columns available for checks](/reference/info-schema#columns-available-for-checks):
  - The `exposures` view now includes `meta` and `config` columns. Previously these were always `NULL`, preventing checks from reading exposure `meta` or config values.
  - The `unit_tests`, `saved_queries`, `semantic_models`, `semantic_entities`, `semantic_measures`, and `semantic_dimensions` views now include `config`. The `node_columns` view now includes `meta`.

- `models.config` in the [dbt Information Schema](/reference/info-schema) is now correctly encoded, so `json_extract` and `json_extract_string` return the correct values in [checks](/docs/build/checks). Previously, `models.config` was double-encoded, causing these functions to return `NULL` silently and preventing checks from reading config values such as `config.enabled` or `config.meta`.

### Managing changes to legacy behaviors

dbt v2.1 introduces new flags for [managing changes to legacy behaviors](/reference/global-configs/behavior-changes). You can opt into recently introduced changes (disabled by default) by setting `true` for `flags` in `dbt_project.yml`.

- (Introduced, disabled by default) [`use_v2_empty_sql_rewrite`](/reference/global-configs/behavior-flags/use_v2_empty_sql_rewrite). When you enable this flag, dbt rewrites `ref()`, `source()`, and `{{ this }}` into named zero-row subqueries when running with `--empty`, preserving implicit table aliases. This resolves an error that occurs when your model SQL qualifies column names with the relation name (for example, `my_table.col_a`) without an explicit alias.