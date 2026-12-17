---
datatype: [directorypath]
default_value: [test]
---

<File name='dbt_project.yml'>

```yml
test-paths: [directorypath]
```

</File>

## Definition

Use the optional `test-paths` config to tell dbt which directories contain your [singular tests](/docs/build/data-tests#singular-data-tests) and [custom generic tests](/docs/build/data-tests#generic-data-tests). This is useful when tests live outside the default `tests` directory.


## Default
Without specifying this config, dbt will search for tests in the `tests` directory, that is, `test-paths: ["tests"]`. Specifically, it will look for `.sql` files containing:
- Generic test definitions in the `tests/generic` subdirectory
- Singular tests (all other files)

import RelativePath from '/snippets/_relative-path.md';

<RelativePath 
path="test-paths"
absolute="/Users/username/project/test"
/>

- ✅ **Do**
  - Use relative path:
    ```yml
    test-paths: ["test"]
    ```

- ❌ **Don't:**
  - Avoid absolute paths:
    ```yml
    test-paths: ["/Users/username/project/test"]
    ```

## Example

The following example shows how to use `test-paths`:

### Use a subdirectory named `custom_tests` instead of `tests` for data tests

<File name='dbt_project.yml'>

```yml
test-paths: ["custom_tests"]
```

</File>
