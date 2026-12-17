---
datatype: integer
description: "Read this guide to understand the config-version configuration in dbt."
---

The `config-version:` tag is optional.

<File name='dbt_project.yml'>

```yml
config-version: 2
```

</File>

## Definition

`config-version` tells dbt which `dbt_project.yml` structure your project uses. Use `2` for the current structure, where configuration keys use the `+` prefix. Version 1 does not support that prefix.

## Default

Without this configuration, dbt will assume your `dbt_project.yml` uses the version 2 syntax. Version 1 has been deprecated.
