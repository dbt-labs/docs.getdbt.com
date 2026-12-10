---
title: "About the empty flag"
description: "Use the empty flag to test your code and build your tables without populating data."
sidebar_label: "The empty flag"
pagination_next: "docs/build/sample-flag"
pagination_prev: null
availability: all_users
---

# About the `--empty` flag

:::note

The `--empty` flag is not available for Python models. If you use the flag with a Python model, dbt ignores it.

:::

Use the `--empty` flag to validate the <Term id="dml">DML</Term> you write and the <Term id="ddl">DDL</Term> dbt generates against the warehouse. dbt executes your SQL against zero-row inputs, confirming that column references, joins, and data types are correct, dependencies are resolved, and your nodes build properly without the cost of processing actual data. The [`run`](/reference/commands/run), [`build`](/reference/commands/build), [`snapshot`](/reference/commands/snapshot), and [`compile`](/reference/commands/compile) commands support the `--empty` flag. Starting in <Constant name="dbt" /> v1.12, [`seed`](/reference/commands/seed) also supports the `--empty` flag for building schema-only dry runs.

<VersionBlock firstVersion="2.1">

## Implicit table aliases

`--empty` wraps every `ref()`, `source()`, and `{{ this }}` in a subquery that has no name, which drops the table's implicit alias. If your model qualifies columns with the relation name (`orders.order_id`) and no explicit alias follows, the query fails at runtime.

This often happens when you move a query from your warehouse into a model and swap the table name for a `ref()`:

```sql
select
  orders.order_id
from {{ ref('orders') }}
```

To fix an individual model, write an explicit alias after the `ref()`:

```sql
select
  orders.order_id
from {{ ref('orders') }} as orders
```

To fix this across your project without editing individual models, enable the [`use_v2_empty_sql_rewrite`](/reference/global-configs/behavior-flags/use_v2_empty_sql_rewrite) behavior flag in `dbt_project.yml`:

```yaml
flags:
  use_v2_empty_sql_rewrite: true
```

</VersionBlock>

### Examples

Run all models in a project while building only the schemas in your development environment:

```
dbt run --empty
```

Run a specific model:

```
dbt run --select path/to/your_model --empty
```

dbt will build and execute the SQL, resulting in an empty schema in the data warehouse.


