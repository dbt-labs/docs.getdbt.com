---
datatype: [directorypath]
default_value: [OSI]
---

<VersionCallout version="1.12" />

<File name='dbt_project.yml'>

```yml
osi-paths: [directorypath]
```

</File>

## Definition

Use the optional `osi-paths` config to tell dbt which directories contain your [Apache Ossie semantic layer documents](/docs/build/ossie-semantic-models). This is useful when those documents live outside the default `OSI` directory, or in more than one directory.

## Default

By default, dbt will search for Ossie documents in the `OSI` directory, for example, `osi-paths: ["OSI"]`.

import RelativePath from '/snippets/_relative-path.md';

<RelativePath
path="osi-paths"
absolute="/Users/username/project/OSI"
/>

- ✅ **Do**
  - Use relative path:
    ```yml
    osi-paths: ["OSI"]
    ```

- ❌ **Don't:**
  - Avoid absolute paths:
    ```yml
    osi-paths: ["/Users/username/project/OSI"]
    ```

## Examples

Use a subdirectory named `semantic_interchange` instead of `OSI`:

<File name='dbt_project.yml'>

```yml
osi-paths: ["semantic_interchange"]
```

</File>

Use multiple directories to organize your Ossie documents:

<File name='dbt_project.yml'>

```yml
osi-paths: ["OSI", "external_osi"]
```

</File>
