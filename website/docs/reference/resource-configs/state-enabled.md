---
title: enabled (dbt State)
description: "Configure whether dbt State applies to a node and its downstream dependencies."
id: "state-enabled"
tags: ['dbt State']
---

# enabled (dbt State)

<Tabs>
<TabItem value="project" label="Project file">

<File name="dbt_project.yml">

```yaml
models:
  [<resource-path>](/reference/resource-configs/resource-path):
    [+](/reference/resource-configs/plus-prefix)state:
      enabled: true | false
```

</File>
</TabItem>

<TabItem value="property" label="Property file">

<File name="models/<filename>.yml">

```yaml
models:
  - name: my_model
    config:
      state:
        enabled: true | false
```

</File>
</TabItem>

<TabItem value="sql" label="SQL config">

<File name="models/<filename>.sql">

```sql
{{ config(
    state={
      "enabled": true | false
    }
) }}
```

</File>
</TabItem>
</Tabs>

## Definition

`enabled` controls whether the dbt State optimization applies to a specific node. Set it to `false` to opt a node out of dbt State &mdash; dbt State won't skip, clone, or prefetch metadata for it, and the node runs as a normal build. This config is supported on models, snapshots, seeds, and data tests.

<SimpleTable>
| Value | Behavior |
|-------|----------|
| `true` (default) | dbt State decides whether to reuse or build the node. |
| `false` | The node runs as a normal build, without dbt State optimization. |
</SimpleTable>

When a node has `enabled: false`, every node downstream of it in the DAG also runs as a normal build, without dbt State optimization. This follows dependency relationships, not folder structure. A model in a completely different folder is affected if it depends on a disabled node. Setting `enabled: true` on a downstream node does _not_ override a disabled upstream node; once a node in the upstream path is disabled, all downstream nodes run normally.

:::caution Setting this config in `dbt_project.yml`
Setting `enabled: false` at the project level applies it to every node in the project, and then cascades through all their downstream nodes. This can disable dbt State for a much larger portion of your project than intended. If you want to turn off dbt State for an entire run, use the `--no-manage-state` CLI flag or set `DBT_ENGINE_MANAGE_STATE=false` instead.
:::

## Interactions with other configs

When `enabled` is `false`, the node runs as a normal build, so all other state configs (such as [`lag_tolerance`](/reference/resource-configs/lag-tolerance), [`compare_unrendered_code`](/reference/resource-configs/compare-unrendered-code), [`pre_clone`](/reference/resource-configs/pre-clone)) have no effect on that node.

## Example

### Opt out a model and its downstream nodes

Use `enabled: false` to exclude a model from dbt State &mdash; for example, a model with non-deterministic logic that shouldn't be reused:

<File name="models/schema.yml">

```yaml
models:
  - name: stg_external_feed
    config:
      state:
        enabled: false
```

</File>

With this config, `stg_external_feed` and every node that depends on it run as normal builds on every run, regardless of where those nodes live in the project.

## Related docs

- [About dbt State](/docs/deploy/dbt-state-about)
- [Set up dbt State](/docs/deploy/dbt-state-setup)
- [dbt State configurations](/reference/resource-configs/dbt-state-configs)
