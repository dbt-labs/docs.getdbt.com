---
datatype: [directorypath]
description: "Read this guide to understand the asset-paths configuration in dbt."
default_value: []
---

<File name='dbt_project.yml'>

```yml
asset-paths: [directorypath]
```

</File>

## Definition

Use the optional `asset-paths` config to list directories whose files dbt copies to the `target` directory when you run `docs generate`. This is useful when you want images from your repository to render in your project documentation.


## Default

By default, dbt will not copy any additional files as part of docs generate. For example, `asset-paths: []`.

import RelativePath from '/snippets/_relative-path.md';

<RelativePath 
path="asset-paths"
absolute="/Users/username/project/assets"
/>

- ✅ **Do**
  - Use relative path:
    ```yml
    asset-paths: ["assets"]
    ```

- ❌ **Don't**
  - Avoid absolute paths:
    ```yml
    asset-paths: ["/Users/username/project/assets"]
    ```

## Example

The following example shows how to use `asset-paths`:

### Compile files in the `assets` subdirectory as part of `docs generate`

<File name='dbt_project.yml'>

```yml
asset-paths: ["assets"]
```

</File>

Any files included in this directory will be copied to the `target/` directory as part of `dbt docs generate`, making them accessible as images in your project documentation.

Check out the full writeup on including images in your descriptions [here](/reference/resource-properties/description/#include-an-image-from-your-repo-in-your-descriptions).
