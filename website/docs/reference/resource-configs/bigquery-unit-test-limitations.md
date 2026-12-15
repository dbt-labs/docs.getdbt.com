---
title: "Unit test limitations"
id: "bigquery-unit-test-limitations"
description: "Include every field of a BigQuery STRUCT in a unit test."
sidebar_label: "Unit test limitations"
tags: ['BigQuery', 'dbt v2', 'dbt v1']
---

<span id="unit-test-limitations"></span>

In a BigQuery [unit test](/docs/build/unit-tests), list every field of a `STRUCT` in the test rows, including fields that can be null. You cannot use only a subset of fields.

If a test row leaves a field out:

- dbt casts each value in those rows to the column's real type.
- BigQuery tries to cast the shorter `STRUCT` to the full `STRUCT`, and the test fails.
- `struct("VALUE" as name)` cannot fill a `STRUCT` that also has `description` and `date`.
- BigQuery returns `Invalid cast from STRUCT<name STRING> to STRUCT<name STRING, description STRING, date TIMESTAMP>`.
- dbt does not fill the missing fields with null.
