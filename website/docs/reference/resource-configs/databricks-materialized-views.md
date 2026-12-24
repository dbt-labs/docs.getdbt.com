---
title: "Materialized views and streaming tables"
id: "databricks-materialized-views"
description: "Configure Databricks materialized views and streaming tables."
sidebar_label: "Materialized views"
tags: ['Databricks', 'dbt v2', 'dbt v1']
---

<span id="materialized-views-and-streaming-tables"></span>

[Materialized views](https://docs.databricks.com/en/sql/user/materialized-views.html) and [streaming tables](https://docs.databricks.com/en/sql/load-data-streaming-table.html) are alternatives to incremental tables that are powered by [Delta Live Tables](https://docs.databricks.com/en/delta-live-tables/index.html).

Refer to [What are Delta Live Tables?](https://docs.databricks.com/en/delta-live-tables/index.html#what-are-delta-live-tables-datasets) for more information and use cases.

In order to adopt these materialization strategies, you will need a workspace that is enabled for Unity Catalog and serverless SQL Warehouses.

<File name='materialized_view.sql'>

```sql
{{ config(
   materialized = 'materialized_view'
 ) }}
```

</File>

or

<File name='streaming_table.sql'>

```sql
{{ config(
   materialized = 'streaming_table'
 ) }}
```

</File>

We support [`on_configuration_change`](/reference/resource-configs/on_configuration_change) for most available properties of these materializations. The following table summarizes our configuration support. Refer to [Configuration details](#configuration-details) for more details on each config:

<SimpleTable>

| Databricks Concept | Config Name | MV/ST support | Version |
| ------------------ | ------------| ------------- | ------- |
| [PARTITIONED BY](https://docs.databricks.com/en/sql/language-manual/sql-ref-partition.html#partitioned-by) | `partition_by` | MV/ST | All |
| COMMENT | [`description`](/reference/resource-properties/description) | MV/ST | All |
| [TBLPROPERTIES](https://docs.databricks.com/en/sql/language-manual/sql-ref-syntax-ddl-tblproperties.html#tblproperties) | `tblproperties` | MV/ST | All |
| [SCHEDULE CRON](https://docs.databricks.com/en/sql/language-manual/sql-ref-syntax-ddl-create-materialized-view.html#parameters) | `schedule: { 'cron': '\<cron schedule\>', 'time_zone_value': '\<time zone value\>' }` | MV/ST | All |
| query | defined by your model SQL | on_configuration_change for MV only | All |
</SimpleTable>

<VersionBlock firstVersion="1.11">

<SimpleTable>

| Databricks Concept | Config Name | MV/ST support | Version |
| ------------------ | ------------| ------------- | ------- |
| [CLUSTER BY](https://docs.databricks.com/en/delta/clustering.html) | `liquid_clustered_by` | MV/ST | v1.11+ |
| [TAGS](https://docs.databricks.com/en/data-governance/unity-catalog/tags.html) | `databricks_tags` | MV/ST | v1.11+ |
</SimpleTable>

</VersionBlock>

<VersionBlock firstVersion="1.12">

<SimpleTable>

| Databricks Concept | Config Name | MV/ST support | Version |
| ------------------ | ------------| ------------- | ------- |
| [SCHEDULE EVERY](https://docs.databricks.com/aws/en/sql/language-manual/sql-ref-syntax-ddl-create-materialized-view#parameters) | `schedule: { 'every': '\<n\> \<unit\>' }` | MV/ST | v1.12+ |
| [TRIGGER ON UPDATE](https://docs.databricks.com/aws/en/sql/language-manual/sql-ref-syntax-ddl-create-materialized-view#parameters) | `schedule: { 'on_update': true, 'at_most_every': '\<n\> \<unit\>' }` | MV/ST | v1.12+ |
| [WITH ROW FILTER](https://docs.databricks.com/aws/en/tables/row-and-column-filters) | `row_filter` | MV/ST | v1.12+ |
</SimpleTable>

</VersionBlock>

<File name='mv_example.sql'>

```sql

{{ config(
    materialized='materialized_view',
    partition_by='id',
    schedule = {
        'cron': '0 0 * * * ? *',
        'time_zone_value': 'Etc/UTC'
    },
    tblproperties={
        'key': 'value'
    },
) }}
select * from {{ ref('my_seed') }}

```

</File>

## Configuration details

Set these in the model's `config()` block to control how Databricks stores and refreshes the materialized view or streaming table, and which metadata it keeps.

- `partition_by` partitions the materialized view or streaming table by one or more columns.
- `schedule` sets when Databricks refreshes the materialization.
- `description` adds a table comment.
- `tblproperties` sets table properties.
- The query is the model SQL, not a separate config.

<VersionBlock firstVersion="1.11">

- `liquid_clustered_by` co-locates similar data in the same files.
- `databricks_tags` adds Unity Catalog tags.

</VersionBlock>

<VersionBlock firstVersion="1.12">

- `row_filter` applies a Unity Catalog row filter.

</VersionBlock>

dbt also compares these settings with the materialization already in Databricks and applies the change on the next run. Refer to [`on_configuration_change`](#on_configuration_change) for which changes drop and recreate it.

### partition_by
`partition_by` works the same as for views and tables. It can be a single column, or an array of columns to partition by.

<VersionBlock firstVersion="1.11">

### liquid_clustered_by

`liquid_clustered_by` enables [liquid clustering](https://docs.databricks.com/en/delta/clustering.html) for materialized views and streaming tables. Liquid clustering optimizes query performance by co-locating similar data within the same files, particularly beneficial for queries with selective filters on the clustered columns.

**Note:** You cannot use both `partition_by` and `liquid_clustered_by` on the same materialization, as Databricks doesn't allow combining these features.

</VersionBlock>

<VersionBlock firstVersion="1.11">

### databricks_tags

`databricks_tags` adds [Unity Catalog tags](https://docs.databricks.com/en/data-governance/unity-catalog/tags.html) to a materialized view or streaming table. Refer to [`databricks_tags`](/reference/resource-configs/databricks-columns#databricks_tags) for key-only tags, removal, and how tags merge across config levels.

</VersionBlock>

### description
As with views and tables, adding a `description` to your configuration will lead to a table-level comment getting added to your materialization.

### tblproperties
`tblproperties` works the same as for views and tables with an important exception: the adapter maintains a list of keys that are set by Databricks when making an materialized view or streaming table which are ignored for the purpose of determining configuration changes.

### schedule
Set the refresh schedule for the model:
 
| Mode | Config | Format | Version |
|------|--------|--------|---------|
| `cron` | `schedule: { 'cron': '...', 'time_zone_value': '...' }` | Cron string ([Databricks format](https://docs.databricks.com/aws/en/sql/language-manual/sql-ref-syntax-ddl-create-materialized-view#parameters)). `time_zone_value` is optional. | All |

<VersionBlock firstVersion="1.12">

| Mode | Config | Format | Version |
|------|--------|--------|---------|
| `every` | `schedule: { 'every': '<n> <unit>' }` | `'<n> <unit>'` where unit is `HOURS`, `DAYS`, or `WEEKS`. For example, `'2 HOURS'` | v1.12+ |
| `on_update` | `schedule: { 'on_update': true, 'at_most_every': '<n> <unit>' }` | Set to `true` to refresh when upstream data changes. `at_most_every` is optional and rate-limits refreshes (minimum 60 seconds). For example, `'15 MINUTES'` | v1.12+ |

</VersionBlock>

**Refresh behavior by mode:**
- `cron`: dbt requests a manual refresh on every run.

<VersionBlock firstVersion="1.12">

- `every` and `on_update`: Databricks auto-manages the refresh; dbt does not trigger a manual refresh on a no-op re-run.

</VersionBlock>

If a schedule exists in Databricks but your dbt project doesn't specify one, the schedule resets to manual on your next run (when `on_configuration_change` is set to `apply`).
 
### query
For materialized views, if the compiled query differs from what's in the database, dbt takes the configured `on_configuration_change` action. Query changes aren't currently detectable for streaming tables. Refer to [on_configuration_change](#on_configuration_change) for details.

<VersionBlock firstVersion="1.12">

### row_filter

`row_filter` applies a [Unity Catalog row filter](https://docs.databricks.com/aws/en/tables/row-and-column-filters) to a model. It is supported on `table`, `incremental`, `materialized_view`, and `streaming_table` materializations. Refer to [Setting row filters](/reference/resource-configs/databricks-columns#setting-row-filters) for the full config reference and examples.

</VersionBlock>

## on_configuration_change

When a setting on the materialized view or streaming table changes, dbt uses `on_configuration_change` to decide whether to update it in place or rebuild it. Refer to [`on_configuration_change`](/reference/resource-configs/on_configuration_change) for `apply`, `continue`, and `fail`.

The following table shows which changes Databricks can apply in place, and which ones drop and recreate the materialization.

| Materialization | Drop and recreate required? | Notes |
|----------------|----------------------------|-------|
| Materialized views | Yes, except changes to `schedule`, `databricks_tags`, column `databricks_tags`, or `row_filter` | These are updated on the existing view |
| Streaming tables | Only when `partition_by` changes | All other supported changes use `CREATE OR REFRESH` plus an `ALTER` for schedule changes |
 
Note on streaming table query changes: there's currently no way for the adapter to detect if a streaming table query has changed. Regardless of `on_configuration_change` behavior, dbt uses `CREATE OR REFRESH`, which applies the updated query to future rows only &mdash; previously processed rows aren't reprocessed.
 
To reprocess available source data with an updated query, run with `--full-refresh`.
