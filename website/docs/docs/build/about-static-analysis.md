---
title: "About static analysis"
id: "about-static-analysis"
sidebar_label: "About static analysis"
description: "New concepts and configurations you will encounter when you install the dbt v2."
pagination_next: null
pagination_prev: null
---

<VersionBlock lastVersion="1.99">

import FusionLifecycle from '/snippets/_v2-lifecycle-callout.md';

<FusionLifecycle />

</VersionBlock>

<IntroText>

<Constant name="dbtv2" /> [fully comprehends your project's SQL](/blog/the-levels-of-sql-comprehension), enabling advanced capabilities like dialect-aware validation and precise column-level lineage.

It can do this because its compilation step is more comprehensive than that of the <Constant name="dbt" /> v1.x engine. When <Constant name="dbt" /> v1.x referred to _compilation_, it only meant _rendering_ &mdash; converting Jinja-templated strings into a SQL query to send to a database.

<Constant name="dbtv2" /> can also render Jinja, but then it completes a second phase: _static analysis_, producing and validating a logical plan for every rendered query in the project. This step is the cornerstone of <Constant name="dbtv2" />'s new capabilities.

</IntroText>

## Principles of static analysis

The software engineering concept of [static analysis](https://en.wikipedia.org/wiki/Static_program_analysis) describes checks that can be done on code before it runs (static == not running).

The most rigorous static analysis means you can trust that if the analysis succeeds, the code will run in production without compilation errors.

Less strict static analysis also surfaces helpful information to developers as they work. There's no free lunch&mdash;what you gain in responsiveness you lose in correctness guarantees.

<Constant name="dbtv2" /> uses the [`static_analysis`](/reference/resource-configs/static-analysis) config to help you control how it performs static analysis for your models.

<Constant name="dbtv2" /> is unique in that it can statically analyze not just a single model in isolation, but every query from one end of your DAG to the other. Even your database can only validate the query in front of it! Concepts like [information flow theory](https://roundup.getdbt.com/i/156064124/beyond-cll-information-flow-theory-and-metadata-propagation) &mdash; although not incorporated into the dbt platform [yet](https://www.getdbt.com/blog/where-we-re-headed-with-the-dbt-fusion-engine) &mdash; rely on stable inputs and the ability to trace columns DAG-wide.

### Baseline mode: A smooth transition from <Constant name="dbtv1" />

<Constant name="dbtv2" /> defaults to `static_analysis: baseline` mode, inspired by similar type-checking and linting tools like [TypeScript's migration approach](https://www.typescriptlang.org/docs/handbook/migrating-from-javascript.html), [basedpyright's baseline feature](https://docs.basedpyright.com/latest/benefits-over-pyright/baseline/), and [Pydantic's strict/lax modes](https://docs.pydantic.dev/latest/why/#strict-lax).

The philosophy behind the above-mentioned tools and <Constant name="dbtv2" />'s baseline mode is:

- **Smooth transition**: Provide a familiar first-time experience for users coming from <Constant name="dbtv1" />.
- **Incremental opt-in**: Offer a clear pathway to adopt more <Constant name="dbtv2" /> features over time.
- **Pragmatic validation**: Catch most SQL errors without requiring a complete project overhaul.

Use this style of gradual typing to start with lightweight validation, then incrementally adopt strict guarantees as your project is ready.

#### What baseline mode changes

Baseline mode introduces several fundamental behavior changes compared to the previous binary (off/on) approach:

- **No downloading of remote schemas** &mdash; Baseline mode does not fetch schemas from the warehouse.
- **Unit tests work without strict mode** &mdash; Previously, unit tests required static analysis to be fully on. In baseline mode, they work out of the box.
- **No unsafe introspection warnings** &mdash; We no longer warn about unsafe introspection, though we'd still love to help you assess it in the future.

The following table shows how baseline mode expands what's available without requiring strict mode.

### LSP feature comparison

Baseline mode unlocks a meaningful set of features without requiring strict mode. We're also investing in moving more features into baseline over time.

VS Code extension features by static analysis configuration:

✅ = Available | ❌ = Not available

| Feature | off | baseline | strict |
|---------|-----|----------|--------|
| Go-to-definition/reference (except columns) | ✅ | ✅ | ✅ |
| Table lineage | ✅ | ✅ | ✅ |
| YAML validation | ✅ | ✅ | ✅ |
| Render + preview SQL | ✅ | ✅ | ✅ |
| Unit tests | ✅ | ✅ | ✅ |
| Detect syntax errors | ❌ | ✅ | ✅ |
| Preview CTE results | ❌ | ✅ | ✅ |
| Go-to-definition/reference (columns) | ❌ | ❌ | ✅ |
| Automatic refactor column names | ❌ | ❌ | ✅ |
| Column-level lineage | ❌ | ❌ | ✅ |
| Detect data type and function signature errors | ❌ | ❌ | ✅ |

- dbt VS Code extension features in this table are available to all users &mdash; what you get depends on your static analysis mode, not your account.

:::tip Supported Snowflake functions
To check out which Snowflake functions are supported in <Constant name="dbtv2"/> in `strict` mode, refer to [Snowflake function support](/reference/resource-configs/snowflake-function-support)
:::

:::tip CodeLens visibility
The VS Code extension and Studio IDE provide CodeLens even when static analysis is off, giving you visibility into which models have static analysis disabled and why.
:::

Ultimately, we want everyone developing in strict mode for maximum guarantees. We acknowledge this isn't a change that can happen overnight &mdash; baseline exists to smooth the transition. Many planned features (like local compute) require strict mode. We're also exploring inferring column types on your behalf, which would enable more functionality in baseline mode without requiring you to manually provide type information.

### Introspection handling in baseline mode

In `baseline` mode, all static analysis findings are warnings, not errors &mdash; your project can continue running even when the compiler flags invalid or problematic SQL. This section is a good example of why that design exists.

Previously, with `strict` mode, the system assumed local schemas of your compiled models would be available. In `baseline` mode, we can no longer assume the full local schema is available and complete, so `baseline` uses the remote database as the source of truth &mdash; similar to <Constant name="dbtv1" />.

The practical result is that the <Constant name="dbtv2" /> compiler may sometimes flag incorrect queries that result from introspective queries that come back empty. If you encounter this, you can:

1. Ignore the warning
2. Build the model locally
3. (Coming soon) Use `warn_error_options` to disable the warning

For example, consider this query using the `dbt_utils.unpivot` macro:

```sql
select * from (
{{
    dbt_utils.unpivot(
        relation=ref('example_model'),
        cast_to='integer',
        exclude=['order_id', 'customer_id'],
        field_name='product_type',
        value_name='quantity'
    )
}}
)
```

If the introspection query fails or returns no results, this renders to:

```sql
select * from (

)
```

This is invalid SQL. In `baseline` mode, <Constant name="dbtv2" /> displays a warning so your project can continue running while still alerting you to the issue:

```bash
dbt0101: no viable alternative at input '(
    
)'
  --> models/example_model.sql:17:1
```

#### Migration scenarios

Migrating to <Constant name="dbtv2" /> can involve more than moving YAML around. Some scenarios that can make migration more involved include:

1. **Limited access to sources**: You don't have access to all the sources and models of a large dbt project.
2. **Intricate Jinja workflows**: Your project uses post-hooks and introspection extensively.
3. **Package compatibility**: Your project depends on packages that aren't yet <Constant name="dbtv2" />-compatible.
4. **Unsupported SQL features**: Your models or sources use advanced data types (`STRUCT`, `ARRAY`, `GEOGRAPHY`) or built-in functions (`AI.PREDICT`, `JSON_FLATTEN`, `st_pointfromgeohash`) not yet supported by <Constant name="dbtv2" />.

Setting `static_analysis` to `baseline` mode lets you start using <Constant name="dbtv2" /> immediately while you address these scenarios incrementally. As you resolve compatibility issues, you can opt specific models or your entire project into `strict` mode for maximum validation guarantees.

## Recapping the differences between engines

<Constant name="dbtv1" />:

- Renders and runs models one at a time.
- Never runs static analysis.

<Constant name="dbtv2" /> (baseline mode &mdash; default):

- Statically analyzes all models, catching most SQL errors while providing a familiar migration experience.

<Constant name="dbtv2" /> (strict mode):

- Renders and statically analyzes all models before execution begins.
- Guarantees nothing runs until the entire project is proven valid.
- Parses `CREATE FUNCTION` in [`sql_header`](/reference/resource-configs/sql_header) and in [`on-run-start`](/reference/project-configs/on-run-start-on-run-end) hooks, then registers those UDFs so strict compilation can resolve calls to them. `baseline` and `off` don't register UDFs this way. See [User-defined functions (UDFs) in `strict` mode](/reference/resource-configs/static-analysis#user-defined-functions-udfs-in-strict-mode).

## Configuring `static_analysis`

You can modify the way static analysis is applied for specific models in your project. The static analysis configuration cascades from most strict to least strict. Going downstream in your lineage, a model can keep the same mode or relax it &mdash; it can't be stricter than its parent.

Setting `static_analysis: strict` on a model does not automatically set `strict` for downstream models; they keep the project default unless you set them explicitly. For rules and examples, refer to [How modes cascade in your lineage](#how-modes-cascade-in-your-lineage) and [strict mode inheritance](#strict-mode-inheritance).

Models that use custom materializations follow these same rules, with one exception for `strict`. Refer to [Custom materializations](#custom-materializations).

The [`static_analysis`](/reference/resource-configs/static-analysis) config options are:

- `baseline` (default): Statically analyze SQL. This is the recommended starting point for users transitioning from <Constant name="dbtv1" />, providing a smooth migration experience while still catching most SQL errors.
- `strict`: Statically analyze all SQL before execution begins. Use this for maximum validation guarantees &mdash; nothing runs until the entire project is proven valid.
- `off`: Skip SQL analysis on this model and its descendants.

When you disable static analysis, features of the VS Code extension which depend on SQL comprehension will be unavailable.

The best place to configure `static_analysis` is as a config on an individual model or group of models. As a debugging aid, you can also use the [`--static-analysis strict`](/reference/global-configs/static-analysis-flag) or `--static-analysis off` CLI flags to override all model-level configuration.

### Incrementally adopting strict mode

Once you're comfortable with <Constant name="dbtv2" /> in baseline mode, you can incrementally opt models or directories into `strict` mode:

<File name='dbt_project.yml'>

```yml
name: jaffle_shop

models:
  jaffle_shop:
    # Start with strict analysis on your cleanest models
    staging:
      +static_analysis: strict
    # Keep baseline for models that need more work
    marts:
      +static_analysis: baseline
```

</File>

#### How modes cascade in your lineage

Two rules determine which mode a model can use:

- **Eligibility rule:** A model is eligible for static analysis only if all of its upstream dependencies are eligible.
- **Strictness rule:** A model can't be stricter than its parents. The strictness hierarchy is `strict` → `baseline` → `off`.

Going downstream, a model can keep its parent's mode or relax it, but it can't tighten it:

<SimpleTable>

| Upstream model | Downstream can be |
|-------------|--------------|
| `strict`    | `strict`, `baseline`, or `off` |
| `baseline`  | `baseline` or `off` (not `strict`) |
| `off`       | `off` only |

</SimpleTable>

The strictness rule exists because `baseline` doesn't produce the full analyzed schema that `strict` needs from its upstream models. Without that information, a downstream model can't run strict-level type checking. For the complete reference, refer to [How static analysis modes cascade](/reference/resource-configs/static-analysis#how-static-analysis-modes-cascade).

#### Strict mode inheritance

Unlike `baseline` or `off`, `strict` mode doesn't propagate to downstream models. If you configure a model as `strict`, its downstream models won't inherit `strict` mode unless you set them explicitly. To make all models `strict`, you must set `+static_analysis: strict` on root models first, or use the project-wide config in the next section at the project level.

For example, in A → B → C with a default of `baseline`, configuring A (a root node) as `strict` makes only A `strict` &mdash; B and C remain baseline unless configured. To make the full chain `strict`, set `+static_analysis: strict` on each relevant model or group, or use a project-wide setting.

This approach lets you gain the benefits of strict validation where possible while keeping the flexibility of baseline analysis for models that aren't yet compatible.

Refer to [CLI options](/reference/global-configs/command-line-options) and [Configurations and properties](/reference/configs-and-properties) to learn more about configs.

### Custom materializations

Models that use a [custom materialization](/guides/create-new-materializations) follow the same `static_analysis` rules as any other model, including the default `baseline` mode and the usual [cascading rules](#how-modes-cascade-in-your-lineage).

This applies to both kinds of custom materializations:
- **A name you invented:** such as `materialized='my_custom_load'`. Find these in your model configs.
- **A built-in name:** such as your own macro named `materialization table, default`. These are harder to spot, because models that say `materialized='table'` look standard but run your code instead of dbt's.

#### Schema-changing custom materializations

dbt v2 infers your model’s columns from its SQL, without looking inside your materialization code. Custom `create` statements, merge logic, or grants are fine _if_ they only change how a model is built and they leave the columns unchanged. But if your materialization adds or renames columns, or changes their data types, dbt’s inferred schema won’t match the table in your warehouse.

This mainly affects `strict` mode, which uses the inferred schema to validate column types in downstream models.

<VersionBlock firstVersion="2.1">

To give dbt an accurate schema, you can [declare the columns in YAML](#declaring-schemas-locally) or disable static analysis on the affected model.

To disable static analysis on the affected model:

<File name="models/my_schema_changing_model.sql">

```sql
{{ config(
    materialized='my_custom_load',
    static_analysis='off'
) }}

select ...
```

</File>

</VersionBlock>

<VersionBlock lastVersion="2.0">

If you use `strict`, set `static_analysis: off` on models that use a schema-changing materialization:

<File name="models/my_schema_changing_model.sql">

```sql
{{ config(
    materialized='my_custom_load',
    static_analysis='off'
) }}

select ...
```

</File>

Because `off` cascades, every downstream model also loses static analysis. To keep coverage across your DAG, use schema-changing materializations on models that nothing else depends on.

</VersionBlock>

### Identify a model's mode

The mode you configure isn't always the mode in effect, because a model's effective mode also depends on its parents. The [dbt VS Code extension](/docs/about-dbt-extension) and the <Constant name="studio_ide" /> both show a CodeLens above each model that tells you when static analysis is off and why.

Keep in mind that `dbt ls --output json --output-keys config.static_analysis` reports the mode you _configured_ for each model, not the mode v2 resolves after applying the cascading rules.

### Example configurations

##### Configure strict for the entire project

Many teams want to enable `strict` mode for the whole project and all packages. You can do this by setting `+static_analysis: strict` under each resource type in `dbt_project.yml` for your project name (and for any package names if you want those to be strict too):

<File name='dbt_project.yml'>

```yaml
models:
  my_project:
    +static_analysis: strict

seeds:
  my_project:
    +static_analysis: strict

snapshots:
  my_project:
    +static_analysis: strict

tests:
  my_project:
    +static_analysis: strict

unit_tests:
  my_project:
    +static_analysis: strict

sources:
  my_project:
    +static_analysis: strict

analyses:
  my_project:
    +static_analysis: strict
```

</File>

Use your project name in place of `my_project` — that's the same value as the `name:` key at the top of `dbt_project.yml` (for example, `jaffle_shop`). To apply `strict` to a package as well, add another entry under each resource type using the package name as the key; for example, under `models:` add `your_package_name:` with `+static_analysis: strict` beneath it.

##### Disable static analysis for all models in a package:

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

##### Disable static analysis in YAML:

<File name='models/my_udf_using_model.yml'>

```yml
models:
  - name: model_with_static_analysis_off
    config:
      static_analysis: off
```

</File>

##### Disable static analysis for a model using a custom UDF:

<File name='models/my_udf_using_model.sql'>

```sql
{{ config(static_analysis='off') }}

select 
  user_id,
  my_cool_udf(ip_address) as cleaned_ip
from {{ ref('my_model') }}
```

</File>

### Can I use strict mode in development and baseline in deployment?

Yes. This pattern is valid and recommended: use `strict` while you develop for stronger validation, and keep `baseline` in deployment for faster runs that are less likely to stop on analysis findings.

For more information, including CLI examples and an optional environment variable pattern, refer to [Optimize static analysis for development and deployment](/best-practices/optimize-static-analysis-for-development-and-deployment).

### When should I turn static analysis `off`?

With baseline mode enabled by default, static analysis is less likely to block your runs. You should only disable it if <Constant name="dbtv2" /> cannot parse SQL that is valid for your database of choice.

This is a very rare occurrence. If you encounter this situation, please [open an issue](https://github.com/dbt-labs/dbt/issues) with an example of the failing SQL so we can update our parsers.

<VersionBlock firstVersion="2.1">

## Declaring schemas locally <Lifecycle status="experimental" />

By default, dbt reads column schemas from the warehouse for sources, and infers them from SQL for models and snapshots. If your team runs CI without warehouse credentials, if your project adds columns using post-hooks or custom materializations, or if your models or snapshots use `{{ this }}`, you can declare column names and data types in YAML and use those as the source of truth.

Use [`static_analysis_config`](/reference/resource-configs/static-analysis-config) to control where dbt reads column schemas from. This config only takes effect when [`static_analysis`](/reference/resource-configs/static-analysis) is `strict`. Set `schema_origin: local` to use your YAML `columns` declarations instead of the warehouse:

<File name='dbt_project.yml'>

```yaml
sources:
  my_project:
    +static_analysis_config:
      schema_origin: local
```

</File>

Every column must have a [`data_type`](/reference/resource-properties/columns). For example:

<File name='models/staging/sources.yml'>

```yaml
sources:
  - name: payments
    tables:
      - name: orders
        columns:
          - name: order_id
            data_type: bigint
          - name: amount
            data_type: numeric
          - name: created_at
            data_type: timestamp
```

</File>

Setting `schema_origin` to `local` means:

- All downstream models are analyzed against those declared columns.
- When all models, snapshots, and sources use `schema_origin: local`, dbt doesn't need the warehouse to fetch schemas during `dbt compile` and `dbt check`. It still connects if your project uses render-time Jinja queries such as [`run_query`](/reference/dbt-jinja-functions/run_query).

</VersionBlock>

import AboutFusion from '/snippets/_about-v2.md';

<AboutFusion />
