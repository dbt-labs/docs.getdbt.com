---
datatype: [directorypath]
description: "Read this guide to understand the analysis-paths configuration in dbt."
default_value: [analyses]
---

<File name='dbt_project.yml'>

```yml
analysis-paths: [directorypath]
```

</File>

## Definition

`analysis-paths` tells dbt which directories contain your [analyses](/docs/build/analyses). dbt compiles the `.sql` files in these directories as analyses. Use this config if your analyses live outside the default directories.

## Default

<VersionBlock lastVersion="1.99">

Without specifying this config, dbt looks for analyses in the `analyses` directory. Setting `analysis-paths: []` means dbt doesn't compile any `.sql` files as analyses.

</VersionBlock>

<VersionBlock firstVersion="2.0">

Without specifying this config, dbt looks for analyses in the `analyses` and `analysis` directories. Setting `analysis-paths: []` is treated as unset, so dbt still uses these defaults.

</VersionBlock>

The [`dbt init` command](/reference/commands/init) also sets this value to `analyses` in the starter project ([source](https://github.com/dbt-labs/dbt-starter-project/blob/HEAD/dbt_project.yml#L15)).

import RelativePath from '/snippets/_relative-path.md';

<RelativePath 
path="analysis-paths"
absolute="/Users/username/project/analyses"
/>

- ✅ **Do** 
  - Use relative path:
    ```yml
    analysis-paths: ["analyses"]
    ```

- ❌ **Don't** 
  - Avoid absolute paths:
    ```yml
    analysis-paths: ["/Users/username/project/analyses"]
    ```

## Examples

The following examples show how to use `analysis-paths`:

### Use a subdirectory named `analyses`
This is the value populated by the [`dbt init` command](/reference/commands/init).

<File name='dbt_project.yml'>

```yml
analysis-paths: ["analyses"]
```

</File>

### Use a subdirectory named `custom_analyses`

<File name='dbt_project.yml'>

```yml
analysis-paths: ["custom_analyses"]
```

</File>
