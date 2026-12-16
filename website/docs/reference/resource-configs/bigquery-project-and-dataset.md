---
title: "Use project and dataset in configurations"
id: "bigquery-project-and-dataset"
description: "Declare project and dataset in place of database and schema."
sidebar_label: "Project and dataset"
tags: ['BigQuery', 'dbt v2', 'dbt v1']
---

<span id="use-project-and-dataset-in-configurations"></span>

In BigQuery, a project is the same setting as a [`database`](/reference/resource-configs/database), and a dataset is the same setting as a [`schema`](/reference/resource-configs/schema). dbt creates each relation as `database.schema.identifier`. On BigQuery, that location is a project, a dataset, and the relation name.

Set the default `project` and `dataset` for a connection in [`profiles.yml`](/docs/local/connect-data-platform/bigquery-setup). Declare `project` instead of `database`, and `dataset` instead of `schema`, when a model, seed, snapshot, or data test should read from or write to a different project or dataset.

- `schema` is interchangeable with the BigQuery concept `dataset`
- `database` is interchangeable with the BigQuery concept of `project`
