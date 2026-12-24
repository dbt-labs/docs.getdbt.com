---
datatype: [directorypath]
description: "Read this guide to understand the docs-paths configuration in dbt."
default_value: []
---

<File name='dbt_project.yml'>

```yml
docs-paths: [directorypath]
```

</File>

## Definition

Use the optional `docs-paths` config to tell dbt which directories contain your [docs blocks](/docs/build/documentation#using-docs-blocks). This is useful when you want dbt to look for docs blocks only in specific directories. If you omit this config, dbt searches all resource paths.


## Default

By default, dbt will search in all resource paths for docs blocks (for example, the combined list of [model-paths](/reference/project-configs/model-paths), [seed-paths](/reference/project-configs/seed-paths), [analysis-paths](/reference/project-configs/analysis-paths), [test-paths](/reference/project-configs/test-paths), [macro-paths](/reference/project-configs/macro-paths), and [snapshot-paths](/reference/project-configs/snapshot-paths)). If this option is configured, dbt will _only_ look in the specified directory for docs blocks.

import RelativePath from '/snippets/_relative-path.md';

<RelativePath 
path="docs-paths"
absolute="/Users/username/project/docs"
/>

- ✅ **Do**
  - Use relative path:
    ```yml
    docs-paths: ["docs"]
    ```

- ❌ **Don't**
  - Avoid absolute paths:
    ```yml
    docs-paths: ["/Users/username/project/docs"]
    ```

## Example

Use a subdirectory named `docs` for docs blocks:

<File name='dbt_project.yml'>

```yml
docs-paths: ["docs"]
```

</File>

**Note:** We typically omit this configuration as we prefer dbt's default behavior.
