---
title: "Use project and dataset in configurations"
id: "bigquery-project-and-dataset"
description: "Declare project and dataset in place of database and schema."
sidebar_label: "Project and dataset"
tags: ['BigQuery', 'dbt v2', 'dbt v1']
---

<span id="use-project-and-dataset-in-configurations"></span>

- `schema` is interchangeable with the BigQuery concept `dataset`
- `database` is interchangeable with the BigQuery concept of `project`

For our reference documentation, you can declare `project` in place of `database.`
This will allow you to read and write from multiple BigQuery projects. Same for `dataset`.
