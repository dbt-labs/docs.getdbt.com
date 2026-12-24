---
datatype: "string | {comment: string, append: true | false }"
default: >
  /* {"app": "dbt", "dbt_version": "1.5.0rc2", "profile_name": "debug", "target_name": "dev", "node_id": "model.dbt2.my_model"} */
---

<File name='dbt_project.yml'>

```yml
query-comment: string
```

</File>

The `query-comment` configuration also accepts a dictionary input, like so:

<File name='dbt_project.yml'>

```yml
models:
  my_dbt_project:
    +materialized: table

query-comment:
  comment: string
  append: true | false
  job-label: true | false  # BigQuery only
```

</File>

## Definition

A string to inject as a comment in each query that dbt runs against your database. This comment can attribute SQL statements to specific dbt resources like models and tests.

The `query-comment` configuration can also call a macro that returns a string.

## Default

By default, dbt automatically inserts a <Term id="json" /> comment in each query it runs. This comment includes metadata such as the dbt version, profile and target names, and node ID for the resource generating the query.

- For Snowflake, the comment appears at the *end* of the query. This prevents the comment from being stripped during processing.

- For other adapters, the comment appears at the *beginning* of the query. For example:

  ```sql
  /* {"app": "dbt", "dbt_version": "1.10.0rc2", "profile_name": "debug",
      "target_name": "dev", "node_id": "model.dbt2.my_model"} */

  create view analytics.analytics.orders as (
      select ...
    );
  ```

## Using the dictionary syntax
The dictionary syntax includes two keys:
  * `comment` (optional, for more information, refer to the [default](#default) section): The string to be injected into a query as a comment.
  * `append` (optional, default=`false`; `true` on Snowflake): Whether a comment is added to the bottom of a query (`true`) or the top (`false`). If you don't set it, comments go at the top of queries, except on Snowflake, where they go at the bottom.

Set `append: true` if your database [removes leading SQL comments](https://docs.snowflake.com/en/release-notes/2017-04.html#queries-leading-comments-removed-during-execution), as Snowflake does. That's why `append` defaults to `true` on Snowflake.

## Examples

The following examples show how to use `query-comment`:

### Prepend a static comment
The following example injects a comment that reads `/* executed by dbt */` into the header of the SQL queries that dbt runs.

<File name='dbt_project.yml'>

```yml
query-comment: "executed by dbt"

```

</File>

**Example output:**

```sql
/* executed by dbt */

select ...
```

### Disable query comments

<File name='dbt_project.yml'>

```yml
query-comment:

```

</File>

Or:

<File name='dbt_project.yml'>

```yml
query-comment: null

```

</File>

### Prepend a dynamic comment
The following example injects a comment that varies based on the configured `user` specified in the active dbt target.

<File name='dbt_project.yml'>

```yml
query-comment: "run by {{ target.user }} in dbt"

```

</File>

**Example output:**

```sql
/* run by drew in dbt */

select ...
```

### Append the default comment
The following example uses the dictionary syntax to append (rather than prepend) the default comment.

Note that the `comment:` field is omitted to allow the default to be appended.

<File name='dbt_project.yml'>

```yaml

query-comment:
  append: True
```

</File>

**Example output:**

```sql
select ...
/* {"app": "dbt", "dbt_version": "1.6.0rc2", "profile_name": "debug", "target_name": "dev", "node_id": "model.dbt2.my_model"} */
;
```

### BigQuery: include query comment items as job labels

If `query-comment.job-label` is set to true, dbt will include the query comment items, if a dictionary, or the comment string, as job labels on the query it executes. These will be included in addition to labels specified in the [BigQuery-specific config](/reference/project-configs/query-comment#bigquery-include-query-comment-items-as-job-labels).

<File name='dbt_project.yml'>

```yaml

query-comment:
  job-label: True
```

</File>

### Append a custom comment
The following example uses the dictionary syntax to append (rather than prepend) a comment that varies based on the configured `user` specified in the active dbt target.

<File name='dbt_project.yml'>

```yaml

query-comment:
  comment: "run by {{ target.user }} in dbt"
  append: True
```

</File>

**Example output:**

```sql
select ...
/* run by drew in dbt */
;
```

### Intermediate: Use a macro to generate a comment

The `query-comment` config can reference macros in your dbt project. Simply create a macro with any name (`query_comment` is a good start!) in your `macros` directory, like so:

<File name='macros/query_comment.sql'>

```jinja2

{% macro query_comment() %}

  dbt {{ dbt_version }}: running {{ node.unique_id }} for target {{ target.name }}

{% endmacro %}
```

</File>

Then call the macro in your `dbt_project.yml` file. Make sure you quote the macro to avoid the YAML parser from trying to interpret the `{` as the start of a dictionary.

<File name='dbt_project.yml'>

```yaml
query-comment: "{{ query_comment() }}"

```

</File>

### Advanced: Use a macro to generate a comment

The following example shows a JSON query comment which can be parsed to understand the performance characteristics of your dbt project.

<File name='macros/query_comment.sql'>

```jinja2
{% macro query_comment(node) %}
    {%- set comment_dict = {} -%}
    {%- do comment_dict.update(
        app='dbt',
        dbt_version=dbt_version,
        profile_name=target.get('profile_name'),
        target_name=target.get('target_name'),
    ) -%}
    {%- if node is not none -%}
      {%- do comment_dict.update(
        file=node.original_file_path,
        node_id=node.unique_id,
        node_name=node.name,
        resource_type=node.resource_type,
        package_name=node.package_name,
        relation={
            "database": node.database,
            "schema": node.schema,
            "identifier": node.identifier
        }
      ) -%}
    {% else %}
      {%- do comment_dict.update(node_id='internal') -%}
    {%- endif -%}
    {% do return(tojson(comment_dict)) %}
{% endmacro %}
```

</File>

As above, call this macro as follows:


<File name='dbt_project.yml'>

```yaml
query-comment: "{{ query_comment(node) }}"

```

</File>

## Compilation context

The following context variables are available when generating a query comment:

| Context Variable | Description |
| ---------------- | ----------- |
| dbt_version      | The version of dbt being used. For details about release versioning, refer to [Versioning](/reference/commands/version#versioning). |
| env_var          | Refer to [env_var](/reference/dbt-jinja-functions/env_var) |
| modules          | Refer to [modules](/reference/dbt-jinja-functions/modules) |
| run_started_at   | When the dbt invocation began |
| invocation_id    | A unique ID for the dbt invocation |
| fromjson         | Refer to [fromjson](/reference/dbt-jinja-functions/fromjson) |
| tojson           | Refer to [tojson](/reference/dbt-jinja-functions/tojson) |
| log              | Refer to [log](/reference/dbt-jinja-functions/log) |
| var              | Refer to [var](/reference/dbt-jinja-functions/var) |
| target           | Refer to [target](/reference/dbt-jinja-functions/target) |
| connection_name  | A string representing the internal name for the connection. This string is generated by dbt. |
| node             | A dictionary representation of the parsed node object. Use `node.unique_id`, `node.database`, `node.schema`, and so on. |

Note: The `var()` function in `query-comment` macros only access variables passed through the `--vars` argument in the CLI. Variables defined in the vars block of your `dbt_project.yml` are not accessible when generating query comments.
