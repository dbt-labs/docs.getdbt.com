---
datatype: directorypath
description: "Read this guide to understand the macro-paths configuration in dbt."
default_value: [macros]
---

<File name='dbt_project.yml'>

```yml
macro-paths: [directorypath]
```

</File>

## Definition

Use the optional `macro-paths` config to tell dbt which directories contain your [macros](/docs/build/jinja-macros#macros). This is useful when macros live outside the default `macros` directory. You cannot co-locate models and macros.

## Default
By default, dbt will search for macros in a directory named `macros`. For example, `macro-paths: ["macros"]`. 

import RelativePath from '/snippets/_relative-path.md';

<RelativePath 
path="macro-paths"
absolute="/Users/username/project/macros"
/>

- ✅ **Do**
  - Use relative path:
    ```yml
    macro-paths: ["macros"]
    ```

- ❌ **Don't:**
  - Avoid absolute paths:
    ```yml
    macro-paths: ["/Users/username/project/macros"]
    ```

## Example

The following example shows how to use `macro-paths`:

### Use a subdirectory named `custom_macros` instead of `macros`

<File name='dbt_project.yml'>

```yml
macro-paths: ["custom_macros"]
```

</File>
