---
title: pre-hook & post-hook
description: "Configure hooks to execute SQL before (pre) and after (post) a model is run in dbt."
resource_types: [models, seeds, snapshots]
datatype: sql-statement | [sql-statement]
---

<Tabs
  defaultValue="models"
  values={[
    { label: 'Models', value: 'models', },
    { label: 'Seeds', value: 'seeds', },
    { label: 'Snapshots', value: 'snapshots', },
  ]
}>

<TabItem value="models">

<Snippet path="post-and-pre-hooks-sql-statement" /> 

<File name='dbt_project.yml'>

```yml

models:
  [<resource-path>](/reference/resource-configs/resource-path):
    +pre-hook: SQL-statement | [SQL-statement]
    +post-hook: SQL-statement | [SQL-statement]

```

</File>

<File name='models/<model_name>.sql'>

```sql

{{ config(
    pre_hook="SQL-statement" | ["SQL-statement"],
    post_hook="SQL-statement" | ["SQL-statement"],
) }}

select ...

```


</File>

<File name='models/properties.yml'>

```yml
models:
  - name: [<model_name>]
    config:
      [pre_hook](/reference/resource-configs/pre-hook-post-hook): <sql-statement> | [<sql-statement>]
      [post_hook](/reference/resource-configs/pre-hook-post-hook): <sql-statement> | [<sql-statement>]
```

</File>

</TabItem>

<TabItem value="seeds">

<Snippet path="post-and-pre-hooks-sql-statement" /> 

<File name='dbt_project.yml'>

```yml

seeds:
  [<resource-path>](/reference/resource-configs/resource-path):
    +pre-hook: SQL-statement | [SQL-statement]
    +post-hook: SQL-statement | [SQL-statement]

```

</File>

<File name='seeds/properties.yml'>

```yml
seeds:
  - name: [<seed_name>]
    config:
      [pre_hook](/reference/resource-configs/pre-hook-post-hook): <sql-statement> | [<sql-statement>]
      [post_hook](/reference/resource-configs/pre-hook-post-hook): <sql-statement> | [<sql-statement>]
```

</File>

</TabItem>

<TabItem value="snapshots">

<Snippet path="post-and-pre-hooks-sql-statement" /> 

<File name='dbt_project.yml'>

```yml

snapshots:
  [<resource-path>](/reference/resource-configs/resource-path):
    +pre-hook: SQL-statement | [SQL-statement]
    +post-hook: SQL-statement | [SQL-statement]

```

</File>

<File name='snapshots/snapshot.yml'>

```yml
snapshots:
  - name: [<snapshot_name>]
    [config](/reference/resource-properties/config):
      [pre_hook](/reference/resource-configs/pre-hook-post-hook): <sql-statement> | [<sql-statement>]
      [post_hook](/reference/resource-configs/pre-hook-post-hook): <sql-statement> | [<sql-statement>]
```

</File>

</TabItem>

</Tabs>

## Definition
A SQL statement (or list of SQL statements) to be run before or after a model, seed, or snapshot is built.

Pre- and post-hooks can also call macros that return SQL statements. If your macro depends on values available only at execution time, such as using model configurations or `ref()` calls to other resources as inputs, you will need to [wrap your macro call in an extra set of curly braces](/best-practices/dont-nest-your-curlies#an-exception). For examples, refer to [How hooks are rendered](#how-hooks-are-rendered).

### Why would I use hooks?

dbt aims to provide all the boilerplate SQL you need (DDL, DML, and DCL) via out-of-the-box functionality, which you can configure quickly and concisely. In some cases, there may be SQL that you want or need to run, specific to functionality in your data platform, which dbt does not (yet) offer as a built-in feature. In those cases, you can write the exact SQL you need, using dbt's compilation context, and pass it into a `pre-` or `post-` hook to run before or after your model, seed, or snapshot.

import SQLCompilationError from '/snippets/_render-method.md';

<SQLCompilationError />

## Examples

### [Redshift] Unload one model to S3

<File name='model.sql'>

```sql
{{ config(
  post_hook = "unload ('select from {{ this }}') to 's3:/bucket_name/{{ this }}"
) }}

select ...
```

</File>

See: [Redshift docs on `UNLOAD`](https://docs.aws.amazon.com/redshift/latest/dg/r_UNLOAD.html)

### [Apache Spark] Analyze tables after creation

<File name='dbt_project.yml'>

```yml

models:
  jaffle_shop: # this is the project name
    marts:
      finance:
        +post-hook:
          # this can be a list
          - "analyze table {{ this }} compute statistics for all columns"
          # or call a macro instead
          - "{{ analyze_table() }}"
```

See: [Apache Spark docs on `ANALYZE TABLE`](https://spark.apache.org/docs/latest/sql-ref-syntax-aux-analyze-table.html)

</File>

### Additional examples
We've compiled some more in-depth examples [here](/docs/build/hooks-operations#additional-examples).

## Usage notes
### Hooks are cumulative
If you define hooks in both your `dbt_project.yml` and in the `config` block of a model, both sets of hooks will be applied to your model.

### Execution ordering
If multiple instances of any hooks are defined, dbt will run each hook using the following ordering:
1. Hooks from dependent packages will be run before hooks in the active package.
2. Hooks defined within the model itself will be run after hooks defined in `dbt_project.yml`.
3. Hooks within a given context will be run in the order in which they are defined.

### How hooks are rendered {#how-hooks-are-rendered}

This section explains when dbt turns the Jinja in a hook into SQL, and why that decides where your `ref()`, macro, or variable needs to go.

dbt reads the Jinja in a hook twice:

1. **When dbt parses your project.** This happens before dbt builds anything. Think of it as a practice run where dbt works out which models depend on each other, and queries don't return results yet.
2. **When the hook runs.** For this stage, dbt runs the SQL that the hook produces.

Anything inside the hook's quotes waits for the second read. Anything outside the quotes is worked out during the practice run, and the hook string that comes out of it is fixed from then on.

That gives you two rules:

1. **Keep your Jinja inside the quotes.** Think of the quotes as a "don't open until run time" label. This is the one place where [curlies inside curlies](/best-practices/dont-nest-your-curlies#an-exception) are fine. The same applies to hooks in `dbt_project.yml` and properties YAML files.
2. **Wrap database queries in `{% if execute %}`.** `execute` is `False` during the practice run, so the query only runs when the hook does.

The following examples show how to apply these rules.

#### Reference another model or source

Use this pattern when a hook needs to read from or write to another model or source, like an audit table.

**Do this:** Put `ref()` or `source()` inside the hook string.

```sql
{{ config(
    post_hook="insert into {{ ref('audit_log') }} select '{{ this }}', current_timestamp"
) }}
```

**Not this:** Join the `ref()` onto the hook string from outside the quotes.

```sql
{{ config(
    post_hook="insert into " ~ ref('audit_log') ~ " select '{{ this }}', current_timestamp"
) }}
```

**Why:** dbt records `audit_log` as a dependency either way, so it's built before this model. The difference is which table ends up in the SQL. Inside the quotes, dbt looks up `audit_log` when the hook runs, so the SQL points to the right table.

<VersionBlock lastVersion="1.99">

Outside the quotes, the `ref()` resolves during parsing and points to the current model, not to `audit_log`. The hook runs against the wrong table.

</VersionBlock>

<VersionBlock firstVersion="2.0">

Outside the quotes, <Constant name="dbtv2" /> still resolves the `ref()` to `audit_log`.

</VersionBlock>

#### Check the model's materialization

Use this pattern when a hook should only run for some materializations, like analyzing a table but not a view.

**Do this:** Check `config.get('materialized')`.

```sql
{{ config(
    materialized='table',
    post_hook="{% if config.get('materialized') == 'table' %}analyze {{ this }}{% endif %}"
) }}
```

**Not this:** Check `this.type`.

```sql
{{ config(
    materialized='table',
    post_hook="{% if this.type == 'table' %}analyze {{ this }}{% endif %}"
) }}
```

**Why:** `this.type` is empty (`None`) inside a hook, because dbt doesn't look up the relation type before running hooks. The check is never true, so the hook renders to an empty string, and dbt skips it.

#### Call a macro

Use this pattern when you want to keep hook logic in a macro, especially one that queries the database.

**Do this:** Wrap the macro call in curly braces _and_ quotes.

<File name='models/my_model.sql'>

```sql
-- depends_on: {{ ref('row_count_log') }}
{{ config(
    post_hook="{{ log_row_count() }}"
) }}

select ...
```

</File>

<File name='macros/log_row_count.sql'>

```sql
{% macro log_row_count() %}
  {% if execute %}
    {% set row_count = run_query('select count(*) from ' ~ this).columns[0].values()[0] %}
    insert into {{ ref('row_count_log') }} select '{{ this }}', {{ row_count }}
  {% endif %}
{% endmacro %}
```

</File>

**Not this:** Call the macro without the quotes.

```sql
{{ config(
    post_hook=log_row_count()
) }}
```

**Why:** Each piece of the working example has a job:

- **The quotes** make the macro wait until the hook runs. Without them, the macro runs during the practice run, so the hook ends up empty and never inserts a row. dbt also calls the macro again when it compiles the model, before the model's table exists. On a first build, the model fails with a "table does not exist" error.
- **`{% if execute %}`** skips the query during the practice run.
- **`-- depends_on:`** tells dbt that this model needs `row_count_log`. dbt can't work that out on its own, because the practice run skips everything inside `{% if execute %}`, including the `ref()`.

<VersionBlock lastVersion="1.99">

If you leave out `{% if execute %}`, dbt fails to parse your project with an error like `'None' has no attribute 'table'`. If you leave out `-- depends_on:`, dbt stops with an error that suggests adding it.

</VersionBlock>

<VersionBlock firstVersion="2.0">

If you leave out `{% if execute %}`, <Constant name="dbtv2" /> doesn't fail, but keep it so the same hook also works on <Constant name="dbtv1" />. If you leave out `-- depends_on:`, <Constant name="dbtv2" /> doesn't raise an error, but it also doesn't record the dependency, so `row_count_log` might not be built before this model.

</VersionBlock>

#### Set and use a variable

Use this pattern when a hook needs a value, like a row count or a table name, that you set with `{% set %}`.

**Do this:** Set the variable inside the hook string, in the same place you use it. If the value comes from a query, add `{% if execute %}`.

```sql
-- depends_on: {{ ref('row_count_log') }}
{{ config(
    post_hook="
      {% if execute %}
        {% set row_count = run_query('select count(*) from ' ~ this).columns[0].values()[0] %}
        insert into {{ ref('row_count_log') }} select '{{ this }}', {{ row_count }}
      {% endif %}
    "
) }}
```

**Not this:** Set the variable outside the quotes, then use its name inside them.

```sql
{% set audit_table = ref('audit_log') %}

{{ config(
    post_hook="insert into {{ audit_table }} select '{{ this }}', current_timestamp"
) }}
```

**Why:** The hook string can't see variables you set outside it. When the hook runs, `audit_table` is empty, which leaves a gap in your SQL without warning. In this example, the hook then fails with a SQL syntax error.

<VersionBlock lastVersion="1.99">

Joining the variable's value onto the hook string, as in `post_hook="insert into " ~ audit_table ~ " ..."`, doesn't fix this. dbt worked out the value during the practice run, the same as [a `ref()` outside the quotes](#reference-another-model-or-source), so the hook points to the current model instead of `audit_log`.

</VersionBlock>

<VersionBlock firstVersion="2.0">

Joining the variable's value onto the hook string, as in `post_hook="insert into " ~ audit_table ~ " ..."`, works on <Constant name="dbtv2" />, because it resolves the `ref()` to `audit_log`. It fails on <Constant name="dbtv1" />, so keep the variable inside the quotes if the same project needs to run on both.

</VersionBlock>

Once hook logic gets this long, it's usually easier to read as a macro, like the [macro example](#call-a-macro).

#### Keep part of a hook in a variable

Use this pattern when the same `ref()` or macro argument shows up in several hooks and you want to define it once.

**Do this:** Store the Jinja as text, then join that text into the hook string.

```sql
{% set audit_table = "ref('audit_log')" %}

{{ config(
    post_hook="insert into {{ " ~ audit_table ~ " }} select '{{ this }}', current_timestamp"
) }}
```

**Not this:** Store the result of the `ref()`.

```sql
{% set audit_table = ref('audit_log') %}
```

**Why:** In the working example, the variable holds the text `ref('audit_log')`, not the table it points to. dbt only runs the `ref()` when it reads the hook, so it resolves to the right table, and dbt still records the dependency.

The same approach works for macro arguments, as in `post_hook="{{ my_macro(this, " ~ audit_table ~ ") }}"`.

### Transaction behavior
If you're using an adapter that uses transactions (namely Postgres or Redshift), it's worth noting that by default hooks are executed inside of the same transaction as your model being created.

There may be occasions where you need to run these hooks _outside_ of a transaction, for example:
* You want to run a `VACUUM` in a `post-hook`, however, this cannot be executed within a transaction ([Redshift docs](https://docs.aws.amazon.com/redshift/latest/dg/r_VACUUM_command.html#r_VACUUM_usage_notes))
* You want to insert a record into an audit <Term id="table" /> at the start of a run and do not want that statement rolled back if the model creation fails.

To achieve this behavior, you can use one of the following syntaxes:
  - Important note: Do not use this syntax if you are using a database where dbt does not support transactions. This includes databases like Snowflake, BigQuery, and Spark or Databricks.

<Tabs>
<TabItem value="beforebegin" label="Use before_begin and after_commit">

#### Config block: use the `before_begin` and `after_commit` helper macros

<File name='models/<modelname>.sql'>

```sql
{{
  config(
    pre_hook=before_begin("SQL-statement"),
    post_hook=after_commit("SQL-statement")
  )
}}

select ...

```

</File>
</TabItem>

<TabItem value="dictionary" label="Use a dictionary">

#### Config block: use a dictionary
<File name='models/<modelname>.sql'>

```sql
{{
  config(
    pre_hook={
      "sql": "SQL-statement",
      "transaction": False
    },
    post_hook={
      "sql": "SQL-statement",
      "transaction": False
    }
  )
}}

select ...

```

</File>

</TabItem>

<TabItem value="dbt_project.yml" label="Use dbt_project.yml">

#### `dbt_project.yml`: Use a dictionary

<File name='dbt_project.yml'>

```yml

models:
  +pre-hook:
    sql: "SQL-statement"
    transaction: false
  +post-hook:
    sql: "SQL-statement"
    transaction: false


```

</File>
</TabItem>
</Tabs>
