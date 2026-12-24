---
title: "Unit tests"
id: "bigquery-unit-tests"
description: "Use BigQuery pseudocolumns in unit test fixtures and include every field of a STRUCT."
sidebar_label: "Unit tests"
tags: ['BigQuery', 'dbt v2', 'dbt v1']
---

import BQPseudocolumnUnitTestNote from '/snippets/_bq-pseudocolumn-unit-test-note.md';

<span id="unit-tests"></span>

BigQuery has two behaviors that affect how you write [unit test](/docs/build/unit-tests) fixture rows. You can include pseudocolumns, such as `_FILE_NAME`, directly in `given` rows without using `format: sql`, and you must list every field of a `STRUCT` column. This page covers both.

## Pseudocolumns

<BQPseudocolumnUnitTestNote />

Pseudocolumns are queryable columns that don't appear in the information schema, such as [`_FILE_NAME`](https://docs.cloud.google.com/bigquery/docs/query-cloud-storage-data#query_the_file_name_pseudo-column) on [external tables](https://docs.cloud.google.com/bigquery/docs/external-tables) and [`_TABLE_SUFFIX`](https://docs.cloud.google.com/bigquery/docs/querying-wildcard-tables#filtering_selected_tables_using_table_suffix) on wildcard tables.

You can include pseudocolumns directly in `dict` or `csv` fixture rows without using `format: sql`. For example:

<File name='my_external_model.sql'>

```sql
select id, value, _FILE_NAME as source_file
from {{ source('my_source', 'external_table') }}
```

</File>

<File name='schema.yml'>

```yaml
unit_tests:
  - name: test_external_model
    model: my_external_model
    given:
      - input: source('my_source', 'external_table')
        rows:
          - {id: 1, value: "foo", _FILE_NAME: "gs://my-bucket/file1.csv"}
          - {id: 2, value: "bar", _FILE_NAME: "gs://my-bucket/file2.csv"}
    expect:
      rows:
        - {id: 1, source_file: "gs://my-bucket/file1.csv"}
        - {id: 2, source_file: "gs://my-bucket/file2.csv"}
```

</File>

Note the following considerations:

<VersionBlock lastVersion="1.99">

- Only `_FILE_NAME` is supported. Other BigQuery pseudocolumns (such as `_PARTITIONTIME` or `_TABLE_SUFFIX`) are not supported in unit tests.
- If you omit `_FILE_NAME` from a `given` fixture row, dbt defaults the value to `null`.
- Because `_FILE_NAME` is a reserved column name in BigQuery, your model must define an alias for it. In `expect` rows, use that alias.

</VersionBlock>

<VersionBlock firstVersion="2.0">

- `_FILE_NAME`, `_TABLE_SUFFIX`, and `_CHANGE_TYPE` are supported in unit test fixture rows. For timestamp and date pseudocolumns (such as `_PARTITIONTIME` and `_PARTITIONDATE`), use [`format: sql`](/reference/resource-properties/unit-tests) to cast values to the correct type.
- If you omit `_FILE_NAME` from a `given` fixture row, dbt defaults the value to `null`.
- Your model must define an alias for `_FILE_NAME` and `_TABLE_SUFFIX`, because BigQuery does not allow a column name to start with `_FILE_` or `_TABLE_`. In `expect` rows, use that alias.

</VersionBlock>

## Limitations

<span id="unit-test-limitations"></span>

In a BigQuery [unit test](/docs/build/unit-tests), list every field of a `STRUCT` in the test rows, including fields that can be null. You cannot use only a subset of fields.

If a test row leaves a field out:

- dbt casts each value in those rows to the column's real type.
- BigQuery tries to cast the shorter `STRUCT` to the full `STRUCT`, and the test fails.
- `struct("VALUE" as name)` cannot fill a `STRUCT` that also has `description` and `date`.
- BigQuery returns `Invalid cast from STRUCT<name STRING> to STRUCT<name STRING, description STRING, date TIMESTAMP>`.
- dbt does not fill the missing fields with null.
