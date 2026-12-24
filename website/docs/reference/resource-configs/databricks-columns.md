---
title: "Configuring columns and row filters"
id: "databricks-columns"
description: "Optional Databricks column settings, including tags, masks, and row filters."
sidebar_label: "Columns and row filters"
tags: ['Databricks', 'dbt v2', 'dbt v1']
---

<span id="configuring-columns"></span>

Add tags or masks to individual columns when you need column-level labels or data masking. Apply a row filter when a query should return only some rows.

## Column tags and masks

When materializing models of various types, you may include several optional column-level configs that are specific to the dbt-databricks plugin, in addition to the standard [column configs](/reference/resource-properties/columns). Support for column tags and column masks were added in dbt-databricks v1.10.4.

| Option    | Description   | Required?| Model support | Materialization support | Example  |
|-----------|---------------|----------|---------------|----------------------------|----------|
| `databricks_tags`     | [Tags](https://docs.databricks.com/en/data-governance/unity-catalog/tags.html) to be set on individual columns    | Optional    |  SQL†, Python† | Table, Incremental, Materialized View, Streaming Table  | `{'data_classification': 'pii'}`  |
| `column_mask`   | [Column mask](https://docs.databricks.com/aws/en/sql/language-manual/sql-ref-syntax-ddl-column-mask) configuration for dynamic data masking. Accepts `function` and optional `using_columns` properties*  | Optional     | SQL, Python   | Table, Incremental, Streaming Table | `{'function': 'my_catalog.my_schema.mask_email'}`   |

\* `using_columns` supports all parameter types listed in [Databricks column mask parameters](https://docs.databricks.com/aws/en/sql/language-manual/sql-ref-syntax-ddl-column-mask#parameters).


† `databricks_tags` are applied via `ALTER` statements. Tags cannot be removed via dbt-databricks once applied. To remove tags, use Databricks directly or a post-hook.

<VersionBlock firstVersion="1.12">

Starting in `dbt-databricks` v1.12, `databricks_tags` set at multiple config hierarchy levels [merge additively](#databricks_tags) instead of the lower (more specific) level fully replacing the higher one.

</VersionBlock>

This example uses the column-level configurations in the previous table:

<File name='schema.yml'>

```yaml
models:
  - name: customers
    columns:
      - name: customer_id
        databricks_tags:
          data_classification: "public"
      - name: email
        databricks_tags:
          data_classification: "pii"
        column_mask:
          function: my_catalog.my_schema.mask_email
          using_columns: "customer_id, 'literal string'"
```

</File>

<VersionBlock firstVersion="1.11">

<span id="databricks_tags"></span>

## `databricks_tags`

`databricks_tags` applies [Unity Catalog tags](https://docs.databricks.com/en/data-governance/unity-catalog/tags.html) to tables, columns, materialized views, and streaming tables for data governance and organization. Tags are key-value pairs that can be used for data classification, access control policies, and metadata management.

```sql
{{ config(
    materialized='streaming_table',
    databricks_tags={'pii': 'contains_email', 'team': 'analytics'}
) }}
```

<VersionBlock firstVersion="1.12">

`dbt-databricks` v1.12+ adds support for key-only tags. To set a tag that has a key but no value, set the tag's value to an empty string `''` or to `None`:

```sql
{{ config(
    materialized='streaming_table',
    databricks_tags={'sensitive': '', 'reviewed': None}
) }}
```

</VersionBlock>

This applies to both table-level and column-level `databricks_tags`. Non-string values, such as numbers or booleans, are converted to strings.

Tags are applied via `ALTER` statements after the materialization is created. Once applied, tags cannot be removed through dbt-databricks configuration changes. To remove tags, you must use Databricks directly or a post-hook.

<VersionBlock firstVersion="1.12">

:::caution Behavior change in v1.12
Starting in `dbt-databricks` v1.12.0, `databricks_tags` configurations are merged additively across config hierarchy levels (for example, project-level and model-level), rather than having lower-level configs completely replace higher-level ones.

When the same tag key is defined at multiple levels, the lower-level value takes precedence. Tag keys defined only at higher levels are retained.

This behavior applies anywhere `databricks_tags` can be configured, including tables, columns, materialized views, and streaming tables.
:::

For example, with the following project-level and model-level configs:

<File name='dbt_project.yml'>

```yaml
models:
  my_project:
    +databricks_tags:
      a: "b"
      c: "project_value"
```

</File>

<File name='models/my_model.sql'>

```sql
{{ config(
    databricks_tags={'c': 'model_value', 'k': 'v'}
) }}
```

</File>

The resulting tags are:

- `a: b` is retained from the project level
- `c: model_value` is the model-level value and overrides the project-level `c`
- `k: v` is added at the model level

</VersionBlock>

</VersionBlock>

<VersionBlock firstVersion="1.12">

<span id="setting-row-filters"></span>

## Setting row filters

You can set `row_filter` to apply a [Unity Catalog row filter](https://docs.databricks.com/aws/en/tables/row-and-column-filters) to a model, restricting which rows a query returns based on a SQL UDF. dbt applies the filter with a `WITH ROW FILTER` clause when it creates the relation, and emits `ALTER ... SET ROW FILTER` / `ALTER ... DROP ROW FILTER` to add, update, or remove the filter on subsequent runs.

`row_filter` is an optional model-level config. When you set it, both of the following properties are required:

| Property   | Description   | Required?| Example  |
|------------|---------------|----------|----------|
| function   | The row-filter UDF to apply. Provide either an unqualified name (dbt qualifies it with the model's catalog and schema) or a fully qualified `catalog.schema.function`. dbt rejects a two-part schema.function name as ambiguous. | Yes | `region_filter` |
| columns    | The columns passed as arguments to the filter function. Can be a single string or a list. Required when `function` is set. | Yes | `[region]` |

Row filters are supported on the `table`, `incremental`, `materialized_view`, and `streaming_table` materializations. They are _not_ supported on regular views or on Hive Metastore relations. Configuring `row_filter` on either raises a compiler error.

This example applies a row filter to a model:

<File name='schema.yml'>

```yaml
models:
  - name: orders
    config:
      row_filter:
        function: my_catalog.my_schema.region_filter
        columns: [region]
```

</File>

</VersionBlock>
