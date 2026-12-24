---
datatype: [directorypath]
default_value: [osi]
---

<VersionCallout version="1.12" />

<File name='dbt_project.yml'>

```yml
osi-paths: [directorypath]
```

</File>

## Definition

Use the optional `osi-paths` config to tell dbt which directories contain your [Apache Ossie semantic layer documents](/docs/build/ossie-semantic-models). This is useful when those documents live outside the default `osi` directory, or in more than one directory.

## Default

By default, dbt will search for Ossie documents in the `osi` directory, for example, `osi-paths: ["osi"]`.

import RelativePath from '/snippets/_relative-path.md';

<RelativePath
path="osi-paths"
absolute="/Users/username/project/osi"
/>

- ✅ **Do**
  - Use relative path:
    ```yml
    osi-paths: ["osi"]
    ```

- ❌ **Don't:**
  - Avoid absolute paths:
    ```yml
    osi-paths: ["/Users/username/project/osi"]
    ```

## Examples

Use a subdirectory named `semantic_interchange` instead of `osi`:

<File name='dbt_project.yml'>

```yml
osi-paths: ["semantic_interchange"]
```

</File>

Use multiple directories to organize your Ossie documents:

<File name='dbt_project.yml'>

```yml
osi-paths: ["osi", "external_osi"]
```

</File>
