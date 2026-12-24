---
title: dispatch (config)
description: "Read this guide to understand the dispatch configuration in dbt."
datatype: list
required: False
---

<File name='dbt_project.yml'>

```yml
dispatch:
  - macro_namespace: packagename
    search_order: [packagename]
  - macro_namespace: packagename
    search_order: [packagename]
```

</File>

## Definition

Use the optional `dispatch` config to override the [dispatch](/reference/dbt-jinja-functions/dispatch) search order for macros in a given namespace. This is useful when you want a compatibility package, or macros in your root project, to take precedence over another package. If you do not set `dispatch`, dbt looks in your root project first, then in the package named by `macro_namespace`.

## Examples


I want to "shim" the `dbt_utils` package with the `spark_utils` compatibility package.

<File name='dbt_project.yml'>

```yml
dispatch:
  - macro_namespace: dbt_utils
    search_order: ['spark_utils', 'dbt_utils']
```

</File>

I've reimplemented certain macros from the `dbt_utils` package in my root project (`'my_root_project'`), and I want my versions to take precedence. Otherwise, fall back to the versions in `dbt_utils`.

_Note: This is the default behavior. You may optionally choose to express that search order explicitly as:_

<File name='dbt_project.yml'>

```yml
dispatch:
  - macro_namespace: dbt_utils
    search_order: ['my_root_project', 'dbt_utils']
```

</File>
