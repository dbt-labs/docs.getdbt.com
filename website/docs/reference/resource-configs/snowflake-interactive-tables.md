---
title: "Interactive tables"
id: "snowflake-interactive-tables"
description: "Configure Snowflake interactive tables in dbt."
sidebar_label: "Interactive tables"
tags: ['Snowflake', 'dbt v2', 'dbt v1']
---

<VersionBlock firstVersion="1.12">

<Lifecycle status="preview" />

<span id="interactive-tables"></span>

Starting in `dbt-snowflake` v1.12, the Snowflake adapter supports [interactive tables](https://docs.snowflake.com/en/user-guide/interactive), which are optimized for low-latency queries. This materialization is specific to Snowflake, which means that any model configuration that dbt usually provides by default (for example, for a `view`) may not apply to interactive tables.

:::info dbt's support for interactive tables is in beta
Interactive tables are generally available in Snowflake, but dbt's support for the `interactive_table` materialization is in beta in both the v1 and v2 engines. Behavior and configuration options may change.

- **<Constant name="dbt_platform" />**
- **dbt v2**
- **dbt v1** (`dbt-snowflake` v1.12+)
:::

Setting [`target_lag`](#target-lag-interactive-tables) makes the table a _dynamic_ interactive table that Snowflake refreshes automatically. Without it, the table is _static_ and only rebuilds when you run dbt. Several configurations below behave differently depending on which form you're using.

Like dynamic tables, interactive tables have access to the [`on_configuration_change`](/reference/resource-configs/on_configuration_change) setting. Interactive tables are supported with the following configuration parameters:

| Parameter          | Type       | Required | Default     | Change Monitoring Support |
|--------------------|------------|----------|-------------|---------------------------|
| [`on_configuration_change`](/reference/resource-configs/on_configuration_change) | `<string>` | no       | `apply`     | n/a                       |
| [`cluster_by`](#cluster-by-interactive-tables)     | `<string>` or `<list>` | yes       |  | full refresh   |
| [`target_lag`](#target-lag-interactive-tables)      | `<string>` | no      | `None`       | alter          |
| [`snowflake_warehouse`](/reference/resource-configs/snowflake-virtual-warehouses)   | `<string>` | no      | `None`      | alter  |
| [`refresh_warehouse`](#refresh-warehouse-interactive-tables)   | `<string>` | no       | `None`      | alter  |
| [`snowflake_initialization_warehouse`](#initialization-warehouse-interactive-tables)   | `<string>` | no       | `None`      | alter  |

<Tabs
  groupId="config-languages"
  defaultValue="project-yaml"
  values={[
    { label: 'Project YAML file', value: 'project-yaml', },
    { label: 'Properties YAML file', value: 'property-yaml', },
    { label: 'SQL file config', value: 'config', },
  ]
}>

<TabItem value="project-yaml">

<File name='dbt_project.yml'>

```yaml
models:
  [<resource-path>](/reference/resource-configs/resource-path):
    [+](/reference/resource-configs/plus-prefix)[materialized](/reference/resource-configs/materialized): interactive_table
    [+](/reference/resource-configs/plus-prefix)[on_configuration_change](/reference/resource-configs/on_configuration_change): apply | continue | fail
    [+](/reference/resource-configs/plus-prefix)[cluster_by](#cluster-by-interactive-tables): <column-name> | [<column-name>, <column-name>, ...]
    [+](/reference/resource-configs/plus-prefix)[target_lag](#target-lag-interactive-tables): <time-delta>
    [+](/reference/resource-configs/plus-prefix)[snowflake_warehouse](/reference/resource-configs/snowflake-virtual-warehouses): <warehouse-name>
    [+](/reference/resource-configs/plus-prefix)[refresh_warehouse](#refresh-warehouse-interactive-tables): <warehouse-name>
    [+](/reference/resource-configs/plus-prefix)[snowflake_initialization_warehouse](#initialization-warehouse-interactive-tables): <warehouse-name>

```

</File>

</TabItem>


<TabItem value="property-yaml">

<File name='models/properties.yml'>

```yaml

models:
  - name: [<model-name>]
    config:
      [materialized](/reference/resource-configs/materialized): interactive_table
      [on_configuration_change](/reference/resource-configs/on_configuration_change): apply | continue | fail
      [cluster_by](#cluster-by-interactive-tables): <column-name> | [<column-name>, <column-name>, ...]
      [target_lag](#target-lag-interactive-tables): <time-delta>
      [snowflake_warehouse](/reference/resource-configs/snowflake-virtual-warehouses): <warehouse-name>
      [refresh_warehouse](#refresh-warehouse-interactive-tables): <warehouse-name>
      [snowflake_initialization_warehouse](#initialization-warehouse-interactive-tables): <warehouse-name>
```

</File>

</TabItem>


<TabItem value="config">

<File name='models/<model_name>.sql'>

```jinja

{{ config(
    [materialized](/reference/resource-configs/materialized)="interactive_table",
    [on_configuration_change](/reference/resource-configs/on_configuration_change)="apply" | "continue" | "fail",
    [cluster_by](#cluster-by-interactive-tables)="<column-name>" | ["<column-name>", "<column-name>", ...],
    [target_lag](#target-lag-interactive-tables)="<integer> seconds | minutes | hours | days",
    [snowflake_warehouse](/reference/resource-configs/snowflake-virtual-warehouses)="<warehouse-name>",
    [refresh_warehouse](#refresh-warehouse-interactive-tables)="<warehouse-name>",
    [snowflake_initialization_warehouse](#initialization-warehouse-interactive-tables)="<warehouse-name>",

) }}

```

</File>

</TabItem>

</Tabs>

Learn more about these parameters in Snowflake's [docs](https://docs.snowflake.com/en/sql-reference/sql/create-interactive-table). The warehouse parameters above refer to ordinary virtual warehouses that run <Term id="ddl" /> and refreshes. They do not attach the table to an [interactive warehouse](https://docs.snowflake.com/en/user-guide/interactive) &mdash; refer to [Limitations of interactive tables](#limitations-of-interactive-tables).

## Cluster by (interactive tables)

Unlike dynamic tables, where [`cluster_by`](/reference/resource-configs/snowflake-table-clustering#dynamic-table-clustering) is optional, interactive tables _require_ it:

```sql
{{ config(
    materialized='interactive_table',
    cluster_by=['order_id'],
) }}

select * from {{ ref('stg_orders') }}
```

**Key points:**
- dbt validates `cluster_by` when it parses your project, so an omitted value, an empty list, or a blank entry within a list (such as `["id", "  "]`) fails at parse time instead of at execution.
- Changing `cluster_by` on an existing interactive table triggers a full refresh.

For guidance on choosing clustering columns, refer to [CREATE INTERACTIVE TABLE](https://docs.snowflake.com/en/sql-reference/sql/create-interactive-table) in Snowflake's docs.

## Target lag (interactive tables)

Set `target_lag` to make the table dynamic (auto-refreshing). Snowflake also requires a warehouse for those refreshes, so dbt raises an error at parse time if you set `target_lag` without either [`refresh_warehouse`](#refresh-warehouse-interactive-tables) or [`snowflake_warehouse`](/reference/resource-configs/snowflake-virtual-warehouses).

```sql
{{ config(
    materialized='interactive_table',
    cluster_by=['order_id'],
    target_lag='30 minutes',
    snowflake_warehouse='MY_WH',
) }}

select * from {{ ref('stg_orders') }}
```

**Key points:**
- Changing `target_lag` from one value to another updates the table in place with an `alter` statement.
- Adding `target_lag` to a static table, or removing it from a dynamic one, replaces the table. Snowflake can't switch between the static and dynamic forms with an `alter`, so dbt runs `create or replace` instead. You don't need to pass --full-refresh — dbt does this for you.

Learn more about `TARGET_LAG` in [CREATE INTERACTIVE TABLE](https://docs.snowflake.com/en/sql-reference/sql/create-interactive-table) in Snowflake's docs.

## Refresh warehouse (interactive tables)

Use `refresh_warehouse` to run a dynamic interactive table's automatic refreshes on a different warehouse than the one dbt uses for <Term id="ddl" /> execution ([`snowflake_warehouse`](/reference/resource-configs/snowflake-virtual-warehouses)). This lets you keep a smaller warehouse for refreshes and a larger one for DDL.

```sql
{{ config(
    materialized='interactive_table',
    cluster_by=['order_id'],
    target_lag='1 hour',
    snowflake_warehouse='LARGE_EXECUTION_WH',
    refresh_warehouse='SMALL_REFRESH_WH',
) }}

select * from {{ ref('stg_orders') }}
```

**Key points:**
- On a dynamic interactive table, if `refresh_warehouse` is not set, `snowflake_warehouse` is used for both DDL execution and self-refresh operations.
- On a static interactive table, `refresh_warehouse` is ignored because the table never refreshes itself. `snowflake_warehouse` still controls which warehouse dbt uses to build the table.
- You can change `refresh_warehouse` on an existing interactive table without a full refresh.
- On a dynamic interactive table, you can change `refresh_warehouse` without replacing the table. dbt updates it in place with an `alter` statement.
- To go back to using `snowflake_warehouse` for refreshes, remove `refresh_warehouse` from your model configuration.

## Initialization warehouse (interactive tables)

Use `snowflake_initialization_warehouse` to specify which virtual warehouse Snowflake uses when initializing or reinitializing a dynamic interactive table. This lets you use a larger warehouse for the initial build while keeping `snowflake_warehouse` smaller for regular refreshes.

```sql
{{ config(
    materialized='interactive_table',
    cluster_by=['order_id'],
    target_lag='1 hour',
    snowflake_warehouse='COMPUTE_WH',
    snowflake_initialization_warehouse='LARGE_WH',
) }}

select * from {{ ref('stg_orders') }}
```

**Key points:**
- This parameter only applies when the table refreshes itself. If you set it on a static interactive table (one without `target_lag`), dbt ignores it and warns you when you run the model.
- You can change `snowflake_initialization_warehouse` on an existing interactive table without a full refresh.
- To revert to the default behavior, remove the parameter from your model configuration or explicitly set it to `None`.

## Change monitoring for interactive tables

Interactive tables support [`on_configuration_change`](/reference/resource-configs/on_configuration_change).  Snowflake determines which configuration changes dbt can apply in place, and which force a full rebuild:

<SimpleTable>

| Changed configuration | dbt behavior |
|---|---|
| `target_lag` value to value | Alters the table in place |
| `refresh_warehouse` | Alters the table in place |
| `snowflake_initialization_warehouse` | Alters the table in place |
| `cluster_by` | Rebuilds the table with `CREATE OR REPLACE` |
| Adding or removing `target_lag` (static to dynamic, or dynamic to static) | Rebuilds the table with `CREATE OR REPLACE` |

</SimpleTable>

## Unsupported configurations for interactive tables

The following configurations are not supported on interactive tables. dbt rejects the first two when it parses your project, rather than letting Snowflake fail the run:

- `table_format: iceberg`: Interactive tables have no Iceberg variant.
- `transient: true`: Snowflake does not accept a transient interactive table (error 001003). If you set `transient: true` at the project level in dbt_project.yml, your interactive table models inherit it and fail. Set `transient: false` on those models to override it.
- `change_tracking`: Accepted but inert. `CREATE INTERACTIVE TABLE` does not take a change tracking option.

## Limitations of interactive tables

Limitations worth noting when you build interactive tables with dbt:

- dbt does not attach or detach interactive tables to or from [interactive warehouses](https://docs.snowflake.com/en/user-guide/interactive) at this time. Manage that association in Snowflake. The two are independent objects; Snowflake can attach an interactive warehouse to [other relation types](https://docs.snowflake.com/en/user-guide/interactive#all-table-format-support-preview) as well.
- Dropping a column from an interactive table is not supported. This is reachable if you have an `incremental` model with [`on_schema_change: sync_all_columns`](/docs/build/incremental-models#what-if-the-columns-of-my-incremental-model-change) running against a relation that was previously an interactive table.
- Converting an interactive table to an `incremental` model requires a `--full-refresh`.
- Interactive tables cannot be cloned or created in a personal database.
- [Model contracts](/docs/mesh/govern/model-contracts) are not supported.

Find more information about interactive table and interactive warehouse limitations, including per-warehouse table limits, in the [Snowflake documentation](https://docs.snowflake.com/en/user-guide/interactive).

## Troubleshooting interactive tables

:::warning A dynamic interactive table downstream of a `table` model can serve stale data
When a dynamic interactive table reads from a dbt-managed table model, dbt's `create or replace` statement on that upstream model destroys Snowflake's change tracking history. The interactive table can then no longer refresh itself, but your `dbt run` still reports success, so a clean run can leave the table serving stale rows.

To recover, run the interactive table with `--full-refresh`. To prevent it, add a post-hook to the upstream model that re-enables change tracking:

```sql
{{ config(
    materialized='table',
    post_hook="alter table {{ this }} set change_tracking = true",
) }}
```

Note that a `change_tracking` model config is _not_ a substitute here, since that config does not reach the SQL for plain tables. Plain dynamic tables have the same exposure.
:::

If your interactive table model fails to rerun after the initial execution with an error about missing positional arguments, ensure that `QUOTED_IDENTIFIERS_IGNORE_CASE` on your account is set to `FALSE`.

</VersionBlock>

