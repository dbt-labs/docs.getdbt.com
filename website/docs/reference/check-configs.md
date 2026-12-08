---
title: Check configurations
description: "Configure severity, enabled, selection_filter_on, tags, and meta for checks."
availability:
  engine: v2
meta:
  resource_type: Checks
  specific_configs: Check-specific configurations
---

import ConfigAvailableIntro from '/snippets/_config-available-intro.md';

<IntroText>

Checks are SQL queries that assert standards about your project metadata before warehouse work runs. Configs control severity, whether a check is enabled, and how `--select` filters results (`selection_filter_on`). You can set them in `dbt_project.yml`, in a check's properties YAML file, or with a `{{ config() }}` block in the check's SQL file.

</IntroText>

## Related documentation
- [Checks](/docs/build/checks)
- [Check properties](/reference/check-properties)
- [`dbt check` command](/reference/commands/check)

## Available configurations

<ConfigAvailableIntro meta={frontMatter.meta} />

### Check-specific configurations

These configurations apply only to checks.

<Tabs
  groupId="config-languages"
  defaultValue="project-yaml"
  values={[
    { label: 'Project YAML file', value: 'project-yaml', },
    { label: 'Properties YAML file', value: 'property-yaml', },
    { label: 'SQL config', value: 'config', },
  ]
}>

<TabItem value="project-yaml">

<File name='dbt_project.yml'>

```yaml
checks:
  [<resource-path>](/reference/resource-configs/resource-path):
    [+](/reference/resource-configs/plus-prefix)[severity](/reference/resource-configs/severity): error | warn
    [+](/reference/resource-configs/plus-prefix)[selection_filter_on](/reference/resource-configs/selection-filter-on): column_name | [column_names] | none
```

</File>

</TabItem>

<TabItem value="property-yaml">

<File name='checks/_checks.yml'>

```yaml
version: 2

checks:
  - name: check-name
    config:
      [severity](/reference/resource-configs/severity): error | warn
      [selection_filter_on](/reference/resource-configs/selection-filter-on): column_name | [column_names] | none
```

</File>

</TabItem>

<TabItem value="config">

<File name='checks/<check_name>.sql'>

```sql
{{ config(
    severity = "error" | "warn",
    selection_filter_on = "column_name" | ["column_names"] | "none"
) }}

select ...
from {{ info_schema('models') }}
where ...
```

</File>

</TabItem>

</Tabs>

### General configurations

General configurations apply across multiple resource types.

<Tabs
  groupId="config-languages"
  defaultValue="project-yaml"
  values={[
    { label: 'Project YAML file', value: 'project-yaml', },
    { label: 'Properties YAML file', value: 'property-yaml', },
    { label: 'SQL config', value: 'config', },
  ]
}>

<TabItem value="project-yaml">

<File name='dbt_project.yml'>

```yaml
checks:
  [<resource-path>](/reference/resource-configs/resource-path):
    [+](/reference/resource-configs/plus-prefix)[enabled](/reference/resource-configs/enabled): true | false
    [+](/reference/resource-configs/plus-prefix)[tags](/reference/resource-configs/tags): string | [string]
    [+](/reference/resource-configs/plus-prefix)[meta](/reference/resource-configs/meta): {dictionary}
```

</File>

</TabItem>

<TabItem value="property-yaml">

<File name='checks/_checks.yml'>

```yaml
version: 2

checks:
  - name: check-name
    config:
      [enabled](/reference/resource-configs/enabled): true | false
      [tags](/reference/resource-configs/tags): string | [string]
      [meta](/reference/resource-configs/meta): {dictionary}
```

</File>

</TabItem>

<TabItem value="config">

<File name='checks/<check_name>.sql'>

```sql
{{ config(
    enabled = true | false,
    tags = ["string"],
    meta = {"key": "value"}
) }}

select ...
from {{ info_schema('models') }}
where ...
```

</File>

</TabItem>

</Tabs>

## Examples

The following examples show how to set `severity: warn` and how to use `selection_filter_on` so `--select` scopes check results.

### Warn on check failure

You can use `severity: warn` when rolling out a new rule gradually. Issues are logged but the build does not fail.

<File name='checks/_public_models_have_owners.yml'>

```yaml
checks:
  - name: public_models_have_owners
    config:
      severity: warn  # default is error
```

</File>

### Filter by a specific column

The `edges` table has no `unique_id` column, so checks that query it won't return one. When you use `--select`, dbt looks for a `unique_id` column to scope results and finds none, so the check runs against the whole project regardless of the selector. Set `selection_filter_on` to the columns that contain resource IDs so `--select` scopes rows by those columns. For example, the `multiple_sources_joined` check aggregates by `child_unique_id`, so only that column needs to be set:

<File name='checks/_multiple_sources_joined.yml'>

```yaml
checks:
  - name: multiple_sources_joined
    config:
      selection_filter_on: child_unique_id
```

</File>

