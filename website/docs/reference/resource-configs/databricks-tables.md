---
title: "Configuring tables"
id: "databricks-tables"
description: "Optional Databricks settings for models materialized as tables."
sidebar_label: "Tables"
tags: ['Databricks', 'dbt v2', 'dbt v1']
---

<span id="configuring-tables"></span>

When materializing a model as `table`, you may include several optional configs that are specific to the dbt-databricks plugin, in addition to the standard [model configs](/reference/model-configs).

dbt-databricks v1.9 adds support for the `table_format: iceberg` config. Try it now on the [<Constant name="dbt" /> **v1 Latest** release track](/docs/dbt-versions/dbt-release-tracks). All other table configurations were also supported in 1.8.


| Option    | Description                                                                                                                                                                                                                                                                                                                              | Required?     | Model support   | Example      |
|-------------|------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|-----------|-----------------|---------------|
| `table_format`   | Whether or not to provision [Iceberg](https://docs.databricks.com/en/delta/uniform.html) compatibility for the materialization                                                                                                                                                                                                           | Optional     | SQL, Python     | `iceberg`    |
| [`use_uniform`](#use-uniform)   | Controls whether dbt creates a Unity Catalog managed Iceberg table (`false`) or a UniForm Delta table with Iceberg reads enabled (`true`) when `table_format` is `iceberg`. Refer to [Databricks Iceberg support](/docs/build/iceberg/adapters/databricks-iceberg-support#choose-between-managed-iceberg-and-uniform). | Optional | SQL, Python | `true` |
| `file_format`        | The file format to use when creating tables (`parquet`, `delta`, `hudi`, `csv`, `json`, `text`, `jdbc`, `orc`, `hive` or `libsvm`). When `table_format` is `iceberg`, `file_format` must be `delta`. This requirement applies to `dbt-databricks` only. In <Constant name="dbtv2" />, managed Iceberg tables use `parquet`. | Optional     | SQL, Python     | `delta`     |
| `location_root`       | The created table uses the specified directory to store its data. The table alias is appended to it.                                                                                                                                                                                                                                     | Optional  | SQL, Python     | `/mnt/root`  |
| `include_full_name_in_path`   | Whether to use the full table path to qualify the location root. If this is set, the database, schema, and table alias are all appended to the location root.                                                                                                                                                                            | Optional  | SQL, Python     | `true`  |
| `partition_by`        | Partition the created table by the specified columns. A directory is created for each partition.                                                                                                                                                                                                                                         | Optional   | SQL, Python     | `date_day`  |
| [`liquid_clustered_by`](#skipping-optimize)  | Cluster the created table by the specified columns. Clustering method is based on [Delta's Liquid Clustering feature](https://docs.databricks.com/en/delta/clustering.html). Available since dbt-databricks 1.6.2.                                                                                                                       | Optional          | SQL, Python     | `date_day` |
| `auto_liquid_cluster` | The created table is [automatically clustered by Databricks](https://docs.databricks.com/aws/en/delta/clustering#automatic-liquid-clustering). Do not use `liquid_clustered_by` and `auto_liquid_cluster` on the same model. Available since dbt-databricks 1.10.0 | Optional | SQL, Python | `auto_liquid_cluster: true` |
| `clustered_by`        | Each partition in the created table will be split into a fixed number of buckets by the specified columns.                                                                                                                                                                                                                               | Optional     | SQL, Python     | `country_code`           |
| `buckets`    | The number of buckets to create while clustering                                                                                                                                                                                                                                                                                         | Required if `clustered_by` is specified   | SQL, Python     | `8`        |
| [`tblproperties`](#setting-table-properties)   | [Tblproperties](https://docs.databricks.com/en/sql/language-manual/sql-ref-syntax-ddl-tblproperties.html) to be set on the created table. There is no PySpark API yet to set `tblproperties` at table creation, so this config is mainly for annotating tables created from Python. | Optional     | SQL, Python    | `{'this.is.my.key': 12}` |
| [`databricks_tags`](#databricks-tags)     | [Tags](https://docs.databricks.com/en/data-governance/unity-catalog/tags.html) to be set on the created table                                                                                                                                                                                                                            | Optional    | SQL, Python | `{'my_tag': 'my_value'}` |
| `compression`   | Set the compression algorithm.                                                                                                                                                                                                                                                                                                           | Optional    | SQL, Python     | `zstd`    |
| [`skip_optimize`](#skipping-optimize)   | Skip the post-materialization `OPTIMIZE` operation for this model while keeping `zorder` / `liquid_clustered_by` / `auto_liquid_cluster` in the table definition. Available since dbt-databricks 1.12.2.                                                                                                                                 | Optional    | SQL, Python     | `skip_optimize: true`    |

<span id="use-uniform"></span>

## `use_uniform`

`use_uniform` applies to <Constant name="dbtv2" /> only. `dbt-databricks` doesn't support this config yet. The adapter logs a warning and ignores the value. In `dbt-databricks`, use the [`use_managed_iceberg`](/reference/global-configs/databricks-changes#use-managed-iceberg) behavior flag instead.

<span id="skipping-optimize"></span>
<span id="liquid-clustered-by"></span>
<span id="skip-optimize"></span>

## Skipping OPTIMIZE

When `liquid_clustered_by` is enabled, dbt-databricks issues an `OPTIMIZE` (Liquid Clustering) operation after each run. Refer to [issue #802](https://github.com/databricks/dbt-databricks/issues/802).

`skip_optimize` gives you per-model control over the post-materialization `OPTIMIZE` call. Because it's a standard dbt model config, you can also set it at the folder or project level through config inheritance. Use `skip_optimize` when you want to keep `OPTIMIZE` on for most models but opt specific ones out, for example if you delegate `OPTIMIZE` to [Predictive Optimization](https://docs.databricks.com/en/optimizations/predictive-optimization.html) or schedule it out of band. Refer to [issue #703](https://github.com/databricks/dbt-databricks/issues/703).

To skip `OPTIMIZE` for every model in a run, set `DATABRICKS_SKIP_OPTIMIZE=true`. You can pass it into the dbt run command (`dbt run --vars "{'databricks_skip_optimize': true}"`) or set it as an environment variable. The variable takes precedence over `skip_optimize`. If you set `DATABRICKS_SKIP_OPTIMIZE=true` (or `databricks_skip_optimize: true`), the variable skips `OPTIMIZE` for every model, and you can't re-enable it for an individual model with `skip_optimize: false`.

<span id="databricks-tags"></span>

## `databricks_tags`

`databricks_tags` are applied via `ALTER` statements. Tags cannot be removed via dbt-databricks once applied. To remove tags, use Databricks directly or a post-hook.

<VersionBlock firstVersion="1.12">

Starting in `dbt-databricks` v1.12, `databricks_tags` set at multiple config hierarchy levels [merge additively](/reference/resource-configs/databricks-columns#databricks_tags) instead of the lower (more specific) level fully replacing the higher one.

</VersionBlock>

<span id="setting-table-properties"></span>

## Setting table properties

[Table properties](https://docs.databricks.com/en/sql/language-manual/sql-ref-syntax-ddl-tblproperties.html) can be set with your configuration for tables or views using `tblproperties`:

<File name='with_table_properties.sql'>

```sql
{{ config(
    tblproperties={
      'delta.autoOptimize.optimizeWrite' : 'true',
      'delta.autoOptimize.autoCompact' : 'true'
    }
 ) }}
```

</File>

:::caution

These properties are sent directly to Databricks without validation in dbt. You'll need to do a full refresh of incremental materializations if you change their `tblproperties`.

:::

One use case is making `delta` tables compatible with `iceberg` readers using the [Universal Format](https://docs.databricks.com/en/delta/uniform.html):

```sql
{{ config(
    tblproperties={
      'delta.enableIcebergCompatV2' : 'true',
      'delta.universalFormat.enabledFormats' : 'iceberg'
    }
 ) }}
```

`tblproperties` can be specified for Python models, but they're applied via an `ALTER` statement after table creation due to a PySpark limitation.

<span id="persisting-model-descriptions"></span>

## Persisting model descriptions

dbt writes the model's description from your project onto the Databricks table as a comment. The description stays in your project, so it is version controlled, and a later run can write it again after the table is dropped.

You turn this on with `persist_docs`. Refer to [`persist_docs`](/reference/resource-configs/persist_docs) for the configuration, including the file format limit for column comments.

After a run, `describe TABLE_NAME extended` shows the description in the `Comment` field. This works for a Unity Catalog table and a Hive metastore table. When the table is in Unity Catalog, [Catalog Explorer](https://docs.databricks.com/aws/en/comments/) shows that same comment.

In dbt-databricks v1.10, there are several new model configurations options gated behind the `use_materialization_v2` flag.
For details, refer to the [documentation of Databricks behavior flags](/reference/global-configs/databricks-changes).
