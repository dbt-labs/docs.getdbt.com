---
title: pre_clone
description: "Configure when dbt State pre-populates incremental models and snapshots in development and temporary CI schemas by cloning their production counterparts."
id: "pre-clone"
tags: ['dbt State']
---

# pre_clone

<Tabs>
<TabItem value="project" label="Project YAML file">

<File name="dbt_project.yml">

```yaml
models:
  [<resource-path>](/reference/resource-configs/resource-path):
    [+](/reference/resource-configs/plus-prefix)state:
      pre_clone: never | if_missing | always

snapshots:
  [<resource-path>](/reference/resource-configs/resource-path):
    [+](/reference/resource-configs/plus-prefix)state:
      pre_clone: never | if_missing | always
```

</File>
</TabItem>

<TabItem value="property" label="Properties YAML file">

<File name="models/<filename>.yml">

```yaml
models:
  - name: my_model
    config:
      state:
        pre_clone: never | if_missing | always
```

</File>
<File name="snapshots/<filename>.yml">

```yaml
snapshots:
  - name: my_snapshot
    relation: source('my_source', 'my_table')
    config:
      state:
        pre_clone: never | if_missing | always
```

</File>
</TabItem>

<TabItem value="sql" label="SQL file config">

<File name="models/<filename>.sql">

```sql
{{ config(
    state={
      "pre_clone": "never" | "if_missing" | "always"
    }
) }}
```

</File>
</TabItem>
</Tabs>

## Definition

`pre_clone` controls whether and when dbt State pre-populates incremental models and snapshots in the target schema by cloning them from the environment you defer to before a run. The target can be any schema, including a development schema or the temporary schema for a continuous integration (CI) job.

| Value | Behavior |
|-------|----------|
| `never` | Never pre-clone. dbt uses the existing target table or builds it from scratch if it’s missing. |
| `if_missing` (default) | Clone only if the target table does not yet exist in the target schema. After the first clone, subsequent runs build incrementally on top of the cloned data. |
| `always` | Clone before every run, even if the table already exists in the target schema. |

:::note
Non-incremental materializations are never pre-cloned. This setting has no effect on them.
:::

## Examples

### Test an incremental model in CI

Suppose your CI job defers to production, where the incremental model `fct_orders` already exists. With the default `if_missing` setting, the first time the job builds `fct_orders` in a new pull request schema, dbt clones the production table into that schema and then runs the model incrementally. If the table still exists on the next run for the same pull request, dbt uses it without cloning again.

On Snowflake, you can verify the clone in the run's debug logs. Look for a `CREATE OR REPLACE TRANSIENT TABLE ... CLONE` statement with the pull request schema as the destination and the production table as the source.

### Always sync development with production

Use `always` when you want development to reflect the current production state before every run:

<File name="models/fct_orders.yml">

```yaml
models:
  - name: fct_orders
    config:
      state:
        pre_clone: always
```

</File>

### Isolate dev state from production

Use `never` when you want development to be fully independent from production:

<File name="dbt_project.yml">

```yaml
models:
  +state:
    pre_clone: never
```

</File>

## Related docs

- [About dbt State](/docs/deploy/dbt-state-about)
- [Set up dbt State](/docs/deploy/dbt-state-setup)
