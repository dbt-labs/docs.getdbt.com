---
title: external_libraries
description: "List the Cloud Storage libraries a BigQuery JavaScript user-defined function (UDF) loads when dbt creates the function."
sidebar_label: "external_libraries"
id: external_libraries
---

# external_libraries

Available in dbt v2.1.

<File name='functions/<filename>.yml'>

```yml
functions:
  - name: <function name>
    config:
      external_libraries: [<gs:// uri>] # optional, BigQuery JavaScript UDFs only
```

</File>

## Definition

When creating JavaScript user-defined functions (UDFs) on BigQuery, `external_libraries` lists the JavaScript libraries BigQuery loads from Cloud Storage. Set it to one `gs://` URI, or a list of URIs. A single URI and a one-item list mean the same thing.

dbt adds the URIs to the `CREATE FUNCTION` statement as `OPTIONS (library=[...])`. BigQuery loads those files when it creates the function, so the function can call code from those libraries.

This config applies to JavaScript UDFs on BigQuery. If you set it on a function that is not JavaScript, dbt warns and ignores it. On other adapters, dbt accepts the key and does not apply it.

You can also set `+external_libraries` for a group of functions in `dbt_project.yml`. An empty list on one function clears that project-level list for that function.

## Example

In this example, `external_libraries` lists one JavaScript file in Cloud Storage. dbt adds that file to the `CREATE FUNCTION` statement.

<File name='functions/FUNCTION_NAME.yml'>

```yml
functions:
  - name: FUNCTION_NAME                      # required. Replace FUNCTION_NAME with your function name.
    config:
      external_libraries:                    # optional, BigQuery JavaScript UDFs only, available in v2.1+
        - gs://YOUR_BUCKET/LIBRARY_FILE.js   # Replace YOUR_BUCKET and LIBRARY_FILE with the Cloud Storage bucket and JavaScript file.
    arguments:                               # optional
      - name: a_string                       # required if arguments is specified
        data_type: string                    # required if arguments is specified
      - name: b_string                       # required if arguments is specified
        data_type: string                    # required if arguments is specified
    returns:                                 # required
      data_type: float64                     # required
```

</File>

dbt generates:

```sql
CREATE OR REPLACE FUNCTION udf_db.udf_schema.FUNCTION_NAME (a_string string, b_string string)
RETURNS float64
LANGUAGE js
OPTIONS (library=["gs://YOUR_BUCKET/LIBRARY_FILE.js"])
AS r'''
-- function body
'''
```

## Related documentation

- [User-defined functions](/docs/build/udfs)
- [Function properties](/reference/function-properties)
- [Function configurations](/reference/function-configs)
- [quote_args](/reference/resource-configs/quote_args)
- [packages](/reference/resource-configs/packages)
