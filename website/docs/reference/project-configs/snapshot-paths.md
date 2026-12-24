---
datatype: [directorypath]
description: "Read this guide to understand the snapshot-paths configuration in dbt."
default_value: [snapshots]
---

<File name='dbt_project.yml'>

```yml
snapshot-paths: [directorypath]
```

</File>

## Definition

Use the optional `snapshot-paths` config to tell dbt which directories contain your [snapshots](/docs/build/snapshots). This is useful when snapshots live outside the default `snapshots` directory.

In <Constant name="dbt" /> v1.9+, you can co-locate your snapshots with models if they are [defined using the latest YAML syntax](/docs/build/snapshots). 

## Default
By default, dbt will search for snapshots in the `snapshots` directory. For example, `snapshot-paths: ["snapshots"]`. 


import RelativePath from '/snippets/_relative-path.md';

<RelativePath 
path="snapshot-paths"
absolute="/Users/username/project/snapshots"
/>

- ✅ **Do**
  - Use relative path:
    ```yml
    snapshot-paths: ["snapshots"]
    ```

- ❌ **Don't:**
  - Avoid absolute paths:
    ```yml
    snapshot-paths: ["/Users/username/project/snapshots"]
    ```

## Example

The following example shows how to use `snapshot-paths`:

### Use a subdirectory named `archives` instead of `snapshots`

<File name='dbt_project.yml'>

```yml
snapshot-paths: ["archives"]
```

</File>
