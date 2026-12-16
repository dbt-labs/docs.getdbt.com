---
title: "Persisting model descriptions"
id: "databricks-model-descriptions"
description: "Save a model description as a comment on a Databricks table."
sidebar_label: "Model descriptions"
tags: ['Databricks', 'dbt v2', 'dbt v1']
---

<span id="persisting-model-descriptions"></span>

dbt writes the model's description from your project onto the Databricks table as a comment. The description stays in your project, so it is version controlled, and a later run can write it again after the table is dropped.

You turn this on with `persist_docs`. Refer to [`persist_docs`](/reference/resource-configs/persist_docs) for the configuration, including the file format limit for column comments.

After a run, `describe TABLE_NAME extended` shows the description in the `Comment` field. This works for a Unity Catalog table and a Hive metastore table. When the table is in Unity Catalog, [Catalog Explorer](https://docs.databricks.com/aws/en/comments/) shows that same comment.
