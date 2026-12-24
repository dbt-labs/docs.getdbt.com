---
datatype: directorypath
default_value: dbt_packages
---

<File name='dbt_project.yml'>

```yml
packages-install-path: directorypath
```

</File>

## Definition

Use the optional `packages-install-path` config to tell dbt where to install [packages](/docs/build/packages) when you run the `dbt deps` [command](/reference/commands/deps). This is useful when you want packages installed somewhere other than the default `dbt_packages` directory. This directory is usually git-ignored.

## Default
By default, dbt will install packages in the `dbt_packages` directory, that is, `packages-install-path: dbt_packages`

## Example

The following example shows how to use `packages-install-path`:

### Install packages in a subdirectory named `packages` instead of `dbt_packages`

<File name='dbt_project.yml'>

```yml
packages-install-path: packages
```

</File>
