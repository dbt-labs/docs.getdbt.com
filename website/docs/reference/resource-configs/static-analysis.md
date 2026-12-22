---
resource_types: [models, tests, unit tests, seeds, snapshots]
title: "static_analysis"
description: "Use the static_analysis config to control how dbt v2 performs static SQL analysis for models, tests, seeds, and snapshots."
intro_text: "static_analysis controls how dbt v2 analyzes SQL at compile time for models, tests, seeds, and snapshots."
datatype: string
default_value: baseline
sidebar_label: "static_analysis"
---

:::info

The `static_analysis` config is available in <Constant name="dbtv2"/> only. It isn't available in <Constant name="dbtv1" /> and will be ignored. To upgrade to <Constant name="dbtv2"/>, refer to [Get started with <Constant name="dbtv2"/>](/docs/dbt/get-started-dbt).

:::

The `static_analysis` config sets how <Constant name="dbtv2" /> validates SQL before execution—using `strict` analysis, a `baseline` that balances checks with compatibility, or `off` to skip analysis when needed. You can find supported configuration locations for each resource type.

To check out which Snowflake functions are supported in <Constant name="dbtv2"/> in `strict` mode, refer to [Snowflake function support](/reference/resource-configs/snowflake-function-support). For BigQuery, refer to [BigQuery function support](/reference/resource-configs/bigquery-function-support).

<Tabs>

<TabItem value="models" label="Models">

<File name='dbt_project.yml'>

```yml
models:
  [resource-path](/reference/resource-configs/resource-path):
    +static_analysis: strict | baseline | off

```

</File>

<File name='models/filename.yml'>

```yml
models:
  - name: model_name
    [config](/reference/resource-properties/config):
      static_analysis: strict | baseline | off
```

</File>

<File name='models/model_name.sql'>

```sql
{{ config(static_analysis='strict' | 'baseline' | 'off') }}
```

</File>

</TabItem>

<TabItem value="tests" label="Tests">

<File name='dbt_project.yml'>

```yml
data_tests:
  +static_analysis: strict | baseline | off
```

</File>

<File name='models/filename.yml'>

```yml
models:
  - name: model_name
    data_tests:
      - not_null:
          arguments:
            column_name: your_column_name
          config:
            static_analysis: strict | baseline | off
```

</File>

</TabItem>

<TabItem value="seeds" label="Seeds">

<File name='dbt_project.yml'>

```yml
seeds:
  [resource-path](/reference/resource-configs/resource-path):
    +static_analysis: strict | baseline | off
```

</File>

<File name='seeds/filename.yml'>

```yml
seeds:
  - name: seed_name
    [config](/reference/resource-properties/config):
      static_analysis: strict | baseline | off
```

</File>

</TabItem>

<TabItem value="snapshots" label="Snapshots">

<File name='dbt_project.yml'>

```yml
snapshots:
  [resource-path](/reference/resource-configs/resource-path):
    +static_analysis: strict | baseline | off
```

</File>

<File name='snapshots/filename.yml'>

```yml
snapshots:
  - name: snapshot_name
    [config](/reference/resource-properties/config):
      static_analysis: strict | baseline | off
```

</File>

</TabItem>

<TabItem value="unit tests" label="Unit tests">

<File name='dbt_project.yml'>

```yml
unit_tests:
  [resource-path](/reference/resource-configs/resource-path):
    +static_analysis: strict | baseline | off
```

</File>

<File name='models/filename.yml'>

```yml
unit_tests:
  - name: unit_test_name
    model: model_name
    [config](/reference/resource-properties/config):
      static_analysis: strict | baseline | off
```

</File>

</TabItem>

</Tabs>

## Definition

You can configure `static_analysis` for [models](/docs/build/sql-models), [data tests](/docs/build/data-tests), [unit tests](/docs/build/unit-tests), [seeds](/docs/build/seeds), and [snapshots](/docs/build/snapshots).

You can configure if and when <Constant name="dbtv2" /> performs static SQL analysis for a model. Configure the `static_analysis` config in your project YAML file (`dbt_project.yml`), model properties YAML file, or in a SQL config block in your model file. Refer to [Principles of static analysis](/docs/build/about-static-analysis?version=1.12#principles-of-static-analysis) for more information on the different modes of static analysis.

Setting a model to `strict` does not automatically set `strict` for downstream models; they keep the project default unless you configure them explicitly. For more information and examples, refer to [strict mode inheritance](/docs/build/about-static-analysis#strict-mode-inheritance).

The following values are available for `static_analysis`:

- `baseline` (default): Statically analyze SQL. This is the recommended starting point for users transitioning from <Constant name="dbtv1" />, providing a smooth migration experience while still catching most SQL errors. You can incrementally opt-in to stricter analysis over time.
- `strict`: Statically analyze all SQL before execution begins. Use this for maximum validation guarantees &mdash; nothing runs until the entire project is proven valid.
- `off`: Skip SQL analysis for this model and its descendants.

### User-defined functions (UDFs) in `strict` mode

When `static_analysis: strict` is in effect, <Constant name="dbtv2" /> parses `CREATE FUNCTION` statements from [`sql_header`](/reference/resource-configs/sql_header) and from [`on-run-start`](/reference/project-configs/on-run-start-on-run-end) project hooks, registers those UDFs in the compiler registry, and makes them available during strict static compilation. The `baseline` and `off` modes don't perform this UDF registration for static analysis.

A model’s `sql_header` can include multiple statements. <Constant name="dbtv2" /> registers UDFs from `CREATE FUNCTION` statements and ignores other statements for this step.

If strict analysis still cannot resolve a UDF, set [`static_analysis: off`](/reference/resource-configs/static-analysis#disable-static-analysis-in-sql-for-a-model-using-a-custom-udf) on the affected models.

### How static analysis modes cascade

Two rules determine how `static_analysis` modes apply in a lineage:
- Eligibility rule: A model is eligible for static analysis only if all of its "parents" are eligible (by parents, we mean the models that are upstream of the current model in the lineage).
- Strictness rule: A "child" model cannot be stricter than its parent (by child, we mean the models that are downstream of the current model in the lineage).

The static analysis configuration cascades from most strict to least strict. Here's the strictness hierarchy:
`strict` → `baseline` → `off`

**Allowed downstream by parent mode**<br /> 
When going downstream in your lineage, you can keep the same mode or relax it; but you cannot make a child stricter than its parent. The following table shows the allowed downstream modes by parent mode:

<SimpleTable>
| Parent mode | Child can be |
|-------------|--------------|
| `strict`    | `strict`, `baseline`, or `off` |
| `baseline`  | `baseline` or `off` (not `strict`) |
| `off`       | `off` only |
</SimpleTable>

For example, for the lineage Model A → Model B → Model C:

- If Model A is `baseline`, you _cannot_ set Model B to `strict`
- If Model A is `strict`, you _can_ set Model B to `baseline`

This makes sure that stricter validation requirements don't apply downstream when parent models haven't met those requirements. `baseline` doesn't produce the full analyzed schema that `strict` needs from its upstream models, so a downstream model of a `baseline` model can't run strict-level type checking.

Refer to the v2 concepts page for deeper discussion and visuals: [New concepts](/docs/build/about-static-analysis). For more info on the JSON schema, refer to the [dbt-jsonschema file](https://github.com/dbt-labs/dbt-jsonschema/blob/1e2c1536fbdd421e49c8b65c51de619e3cd313ff/schemas/latest_fusion/dbt_project-latest-fusion.json#L4689).

### Custom materializations

Models that use a [custom materialization](/guides/create-new-materializations) follow the same `static_analysis` rules as any other model, whether you give the materialization a new name or reuse a built-in one like `table` or `incremental`. Downstream models follow the usual [cascading rules](#how-static-analysis-modes-cascade).

If a custom materialization adds, renames, or retypes columns, <Constant name="dbtv2" /> can't predict those changes from the model's SQL. This affects `strict`, which needs accurate upstream schemas.

<VersionBlock firstVersion="2.1">
You have two options:

- **Declare the model's columns in YAML** under [`columns`](/reference/resource-properties/columns), and set [`static_analysis_config: {schema_origin: local}`](/reference/resource-configs/static-analysis-config) on the model. `static_analysis_config` only takes effect when `static_analysis` is `strict`. Include every column the materialization produces, including those added outside the model's SQL. This preserves static analysis for the model and its downstream models.
- **Disable static analysis** with `static_analysis: off` on the affected models. Because `off` cascades, every downstream model also loses static analysis.

</VersionBlock>

<VersionBlock lastVersion="2.0">

Disable static analysis with `static_analysis: off` on the affected models. Because `off` cascades, every downstream model also loses static analysis.

To keep coverage across your DAG, use schema-changing materializations on models that nothing else depends on.

</VersionBlock>

For more information, refer to [Custom materializations](/docs/build/about-static-analysis#custom-materializations).

## CLI override

You can override model-level configuration for a run using the [`--static-analysis`](/reference/global-configs/static-analysis-flag) flag. For example, to disable static analysis for a run:

```bash
dbt run --static-analysis off # disable static analysis for all models
dbt run --static-analysis baseline # use baseline analysis for all models
```

## Examples

The following examples show how to disable or configure `static_analysis` for different scenarios:

<!-- no toc -->
- [Enable strict analysis for all your models](#enable-strict-analysis-for-all-your-models)
- [Disable static analysis for all models in a package](#disable-static-analysis-for-all-models-in-a-package)
- [Disable static analysis in YAML for a single model](#disable-static-analysis-in-yaml-for-a-single-model)
- [Disable static analysis in SQL for a model using a custom UDF](#disable-static-analysis-in-sql-for-a-model-using-a-custom-udf)
- [Configure static analysis for data tests](#configure-static-analysis-for-data-tests)
- [Configure static analysis for unit tests](#configure-static-analysis-for-unit-tests)
- [Configure static analysis for seeds](#configure-static-analysis-for-seeds)
- [Configure static analysis for snapshots](#configure-static-analysis-for-snapshots)

### Enable strict analysis for all your models

The recommended way to get maximum SQL validation for your entire project is to set `strict` in the top-level `models` configuration in your `dbt_project.yml`. This configuration applies strict analysis to every model in your project, so you don't need to configure each model individually:

<File name='dbt_project.yml'>

```yml
name: jaffle_shop

models:
  jaffle_shop:
    +static_analysis: strict
    staging:
      +materialized: view
    marts:
      +materialized: table
```

</File>

You can set individual subdirectories or models to `baseline` or `off` where needed (for example, models that use unsupported UDFs). Individual models can use less strict settings than the project-level config, but you can't set them to stricter settings. The project default is `baseline`.

In this example, strict static analysis applies only to Jaffle Shop models. Installed packages keep the default `baseline` setting unless you explicitly configure them.

### Disable static analysis for all models in a package

This example shows how to disable static analysis for all models in a package. The [`+` prefix](/reference/resource-configs/plus-prefix) applies the config to all models in the package.

<File name='dbt_project.yml'>

```yml
name: jaffle_shop

models:
  jaffle_shop:
    marts:
      +materialized: table

  a_package_with_introspective_queries:
    +static_analysis: off
```

</File>

### Disable static analysis in YAML for a single model

This example shows how to disable static analysis for a single model in YAML.

<File name='models/my_udf_using_model.yml'>

```yml
models:
  - name: model_with_static_analysis_off
    config:
      static_analysis: off
```

</File>

### Disable static analysis in SQL for a model using a custom UDF

This example shows how to disable static analysis for a model using a custom [user-defined function (UDF)](/docs/build/udfs) in a SQL file.

<File name='models/my_udf_using_model.sql'>

```sql
{{ config(static_analysis='off') }}

select
  user_id,
  my_cool_udf(ip_address) as cleaned_ip
from {{ ref('my_model') }}
```

</File>

### Configure static analysis for data tests

This example shows how to set static analysis for all tests in a project using `dbt_project.yml`.

<File name='dbt_project.yml'>

```yaml
# dbt_project.yml
data_tests:
  +static_analysis: baseline
```

</File>

To configure static analysis for a specific data test on a model:

<File name='models/filename.yml'>

```yaml
# models/filename.yml
models:
  - name: my_model
    data_tests:
      - not_null:
          arguments:
            column_name: order_id
          config:
            static_analysis: off
```

</File>

<VersionBlock firstVersion="2.0">

### Configure static analysis for unit tests

You can set `static_analysis` on [unit tests](/docs/build/unit-tests), which validate your SQL logic against static fixtures before you build a model.

This example shows how to set static analysis for all unit tests in a project using `dbt_project.yml`.

<File name='dbt_project.yml'>

```yaml
# dbt_project.yml
unit_tests:
  my_project:
    +static_analysis: baseline
```

</File>

To configure a single unit test in a properties file:

<File name='models/filename.yml'>

```yaml
# models/filename.yml
unit_tests:
  - name: test_is_valid_email_address
    model: dim_customers
    config:
      static_analysis: off
```

</File>

Setting [`compute: local`](/reference/resource-configs/compute) on a unit test (which runs the test with DuckDB instead of your data platform) promotes its `static_analysis` to `strict`, because local execution needs strict analysis to translate your SQL to DuckDB. This applies even if you set `baseline` on the test yourself.

If you set `static_analysis: off` on a unit test that's configured to run locally, the test can't run and fails with `ExecutorFailed (dbt1401)`. Use `compute: remote` for that test instead.

`compute: local` is in experimental and requires the `DBT_ENGINE_EXPERIMENTAL_LOCAL_UNIT_TESTS` environment variable set to `true`, so this interaction only applies once you've opted in.

</VersionBlock>

### Configure static analysis for seeds

This example shows how to set static analysis for all seeds in a project.

<File name='dbt_project.yml'>

```yaml
# dbt_project.yml
seeds:
  your_project:
    +static_analysis: baseline
```

</File>

To configure a single seed in a properties file:

<File name='seeds/filename.yml'>

```yaml
# seeds/filename.yml
seeds:
  - name: my_seed
    config:
      static_analysis: off
```

</File>

### Configure static analysis for snapshots

This example shows how to set static analysis for all snapshots in a project.

<File name='dbt_project.yml'>

```yaml
# dbt_project.yml
snapshots:
  your_project:
    +static_analysis: baseline
```

</File>

To configure a single snapshot in a properties file:

<File name='snapshots/filename.yml'>

```yaml
# snapshots/filename.yml
snapshots:
  - name: my_snapshot
    config:
      static_analysis: off
```

</File>

## Considerations

- For models, disabling static analysis means that features of the VS Code extension that depend on SQL comprehension will be unavailable.
- For models, static analysis can fail in some cases (for example, dynamic SQL constructs or unrecognized UDFs) and you might need to set `static_analysis: off`. For more examples, refer to [When should I turn static analysis off?](/docs/build/about-static-analysis#when-should-i-turn-static-analysis-off).
- Because modes cascade, the mode you configure isn't always the mode in effect. To check the effective mode for a model, use the CodeLens in the dbt VS Code extension or the <Constant name="studio_ide" />, which shows which models have static analysis disabled and why.

## Related docs

- [About static analysis](/docs/build/about-static-analysis)
- [`--static-analysis` flag](/reference/global-configs/static-analysis-flag)
- [Optimize static analysis for development and deployment](/best-practices/optimize-static-analysis-for-development-and-deployment)
<VersionBlock firstVersion="2.1"> 
- [`static_analysis_config` config](/reference/resource-configs/static-analysis-config)
</VersionBlock>
