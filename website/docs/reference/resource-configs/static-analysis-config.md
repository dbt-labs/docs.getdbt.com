---
resource_types: [models, snapshots, sources]
title: "static_analysis_config"
description: "Use static_analysis_config to control where dbt v2 reads column schemas from during static analysis."
datatype: "{<dictionary>}"
sidebar_label: "static_analysis_config"
---

import SchemaOriginValues from '/snippets/_static-analysis-config-schema-origin-values.md';

# static_analysis_config <Lifecycle status="experimental" />

<IntroText>
Use this config to tell dbt v2 where to read column schemas from when it statically analyzes your project.
</IntroText>

:::info Available in v2.1+
`static_analysis_config` is available starting in dbt v2.1 and later. It's not supported in <Constant name="dbtv1" /> and will be ignored.
:::

<Tabs>

<TabItem value="models" label="Models">

<File name='dbt_project.yml'>

```yml
models:
  [resource-path](/reference/resource-configs/resource-path):
    +static_analysis_config:
      schema_origin: analysis | local
```

</File>

<File name='models/filename.yml'>

```yml
models:
  - name: model_name
    [config](/reference/resource-properties/config):
      static_analysis_config:
        schema_origin: analysis | local
```

</File>

<File name='models/model_name.sql'>

```sql
{{ config(static_analysis_config={"schema_origin": "local"}) }}
```

</File>

</TabItem>

<TabItem value="snapshots" label="Snapshots">

<File name='dbt_project.yml'>

```yml
snapshots:
  [resource-path](/reference/resource-configs/resource-path):
    +static_analysis_config:
      schema_origin: analysis | local
```

</File>

<File name='snapshots/filename.yml'>

```yml
snapshots:
  - name: snapshot_name
    [config](/reference/resource-properties/config):
      static_analysis_config:
        schema_origin: analysis | local
```

</File>

</TabItem>

<TabItem value="sources" label="Sources">

<File name='dbt_project.yml'>

```yml
sources:
  [resource-path](/reference/resource-configs/resource-path):
    +static_analysis_config:
      schema_origin: remote | local
```

</File>

<File name='models/filename.yml'>

```yml
sources:
  - name: source_name
    [config](/reference/resource-properties/config):
      static_analysis_config:
        schema_origin: remote | local
    tables:
      - name: table_name
        config:
          static_analysis_config:
            schema_origin: remote | local
```

</File>

</TabItem>

</Tabs>

## Definition

Use `static_analysis_config` to control where dbt reads column schemas from during static analysis. Set `schema_origin` to use the resource's SQL, the warehouse, or your YAML `columns` declarations as the source of truth.

The available values for `schema_origin` depend on the resource type:

<SchemaOriginValues />

- `analysis`: dbt infers the schema from the resource's SQL.
- `remote`: dbt fetches the schema from the warehouse.
- `local`: dbt reads the schema from the resource's YAML `columns` declarations. dbt makes no warehouse call for that resource, and analyzes all downstream models against those declared columns. 

  When using `local`, declare every column with a [`data_type`](/reference/resource-properties/columns) in YAML. A `data_type` that static analysis doesn't recognize is treated as a string and emits a warning.

  For incremental models with `schema_origin: local`, `dbt compile` and `dbt check` evaluate `is_incremental()` and read column information from your YAML declarations instead of querying the warehouse.

  When all models, snapshots, and sources use `schema_origin: local`, dbt doesn't need the warehouse to fetch schemas during `dbt compile` and `dbt check`. It still connects if your project uses render-time Jinja queries such as [`run_query`](/reference/dbt-jinja-functions/run_query). Commands that execute SQL (`dbt run`, `dbt build`, `dbt show`) still query the warehouse.

:::note How ephemeral models handle `schema_origin`
Ephemeral models have no warehouse relation. They don't require column declarations and their schema is always inferred from SQL.
:::

`static_analysis_config` only takes effect when [`static_analysis`](/reference/resource-configs/static-analysis) is `strict`. Setting `schema_origin: local` doesn't skip analysis of that resource's SQL &mdash; it still runs in the configured mode &mdash; but downstream models see YAML columns instead of an inferred schema.

## Examples

### Declare all source schemas in YAML

Set sources to `schema_origin: local` to eliminate warehouse schema fetches for sources. Models are still analyzed from SQL.

<File name='dbt_project.yml'>

```yaml
sources:
  my_project:
    +static_analysis_config:
      schema_origin: local
```

</File>

Each source table must declare its columns with [`data_type`](/reference/resource-properties/columns) values:

<File name='models/staging/sources.yml'>

```yaml
sources:
  - name: payments
    tables:
      - name: orders
        columns:
          - name: order_id
            data_type: bigint
          - name: customer_id
            data_type: bigint
          - name: amount
            data_type: numeric
          - name: created_at
            data_type: timestamp
```

</File>

### Declare a model's schema in YAML

Use this when a custom materialization or post-hook adds columns that dbt can't infer from SQL, or when your model or snapshot uses `{{ this }}` and you want it to compile without a warehouse connection. Downstream models use those declared columns as their schema.

<File name='models/marts/my_model.yml'>

```yaml
models:
  - name: my_model
    config:
      static_analysis_config:
        schema_origin: local
    columns:
      - name: order_id
        data_type: bigint
      - name: customer_id
        data_type: bigint
      - name: amount
        data_type: numeric
      - name: added_by_hook
        data_type: varchar
```

</File> 

## Related docs

- [About static analysis](/docs/build/about-static-analysis)
- [`static_analysis` config](/reference/resource-configs/static-analysis)
- [`--static-analysis` flag](/reference/global-configs/static-analysis-flag)
- [Optimize static analysis for development and deployment](/best-practices/optimize-static-analysis-for-development-and-deployment)