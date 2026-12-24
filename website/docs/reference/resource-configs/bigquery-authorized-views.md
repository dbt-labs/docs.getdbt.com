---
title: "Authorized views"
id: "bigquery-authorized-views"
description: "Let a view read datasets that the querying user cannot access directly."
sidebar_label: "Authorized views"
tags: ['BigQuery', 'dbt v2', 'dbt v1']
---

<span id="authorized-views"></span>

Set `grant_access_to` on a view model, for example in `dbt_project.yml`, when that view should read datasets that the person running the query cannot access directly. dbt grants the view access to select from the datasets you list, and does not give that person full access to those datasets. Refer to [Authorized views](https://cloud.google.com/bigquery/docs/share-access-views) for more details.

<Snippet path="grants-vs-access-to" />

<File name='dbt_project.yml'>

```yml
models:
  [<resource-path>](/reference/resource-configs/resource-path):
    +grant_access_to:
      - project: project_1
        dataset: dataset_1
      - project: project_2
        dataset: dataset_2
```

</File>

<File name='models/<modelname>.sql'>

```sql

{{ config(
    grant_access_to=[
      {'project': 'project_1', 'dataset': 'dataset_1'},
      {'project': 'project_2', 'dataset': 'dataset_2'}
    ]
) }}
```

</File>

Views with this configuration will be able to select from objects in `project_1.dataset_1` and `project_2.dataset_2`, even when they are located elsewhere and queried by users who do not otherwise have access to `project_1.dataset_1` and `project_2.dataset_2`.
