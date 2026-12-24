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

`config-version` identifies the `dbt_project.yml` structure. The only supported value is `2`, which is also the default when omitted.

<VersionBlock lastVersion="1.99">

dbt v1 errors on any other value.

</VersionBlock>

<VersionBlock firstVersion="2.0">

dbt v2 accepts the key for compatibility and ignores it.

</VersionBlock>

## Default

Without this configuration, dbt uses `2`. Version 1 of the `dbt_project.yml` structure is no longer supported.
