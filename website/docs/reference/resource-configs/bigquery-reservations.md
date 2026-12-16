---
title: "Using reservations"
id: "bigquery-reservations"
description: "Route dbt jobs in BigQuery to a specific reservation."
sidebar_label: "Reservations"
tags: ['BigQuery', 'dbt v2', 'dbt v1']
---

<span id="using-reservations"></span>

The `reservation` config routes dbt-submitted BigQuery jobs to a specific [reservation](https://docs.cloud.google.com/bigquery/docs/reservations-workload-management#flexible).

Set `reservation` in `profiles.yml` for every job on a target, in `dbt_project.yml` for a group of models, or in the model `config()` block for one model. A more specific setting overrides a broader one:

1. **Target level** (`profiles.yml`) — applies to all jobs for the target.

<File name='profiles.yml'>

```yaml
my_profile:
  target: dev
  outputs:
    dev:
      type: bigquery
      method: oauth
      project: abc-123
      dataset: my_dataset
      reservation: 'projects/abc-123/locations/US/reservations/my-reservation'
```

</File>

2. **Project level** (`dbt_project.yml`) — applies to all matching models.

<File name='dbt_project.yml'>

```yaml
models:
  my_project:
    +reservation: 'projects/abc-123/locations/US/reservations/my-reservation'
```

</File>

3. **Model level** (`{{ config(...) }}`) — overrides project and target settings for a single model.

<File name='models/my_model.sql'>

```sql
{{ config(
    reservation='projects/abc-123/locations/US/reservations/my-reservation'
) }}

select ...
```

</File>
