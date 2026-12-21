---
title: "Starburst/Trino configurations"
sidebar_label: "Starburst/Trino"
description: "Configure Starburst/Trino-specific settings for dbt models, including cluster requirements and catalog permissions."
id: "trino-configs"
---

import PlatformConfigIntro from '/snippets/_platform-config-intro.md';

<PlatformConfigIntro platform="Starburst/Trino" connectionNote={<><code>session_properties</code>, <code>client_tags</code>, and <code>http_headers</code> can be set in <code>profiles.yml</code>. Set <code>client_tags</code> or <code>http_headers</code> on a model to override them. Use a pre-hook to change session properties for one model.</>} summary="cluster requirements, session and connector properties, file formats, seeds, materializations, snapshots, grants, persisting model descriptions, user-defined functions, model contracts, and query routing." />

## Cluster requirements

The designated cluster must have an attached catalog where objects such as tables and views can be created, renamed, altered, and dropped. Any user connecting to the cluster with dbt must also have these same permissions for the target catalog.

## Session properties

With a Starburst Enterprise, Starburst Galaxy, or Trino cluster, you can [set session properties](https://trino.io/docs/current/sql/set-session.html) to modify the current configuration for your user session.

The standard way to define session properties is with the `session_properties` field of your `profiles.yml`. This ensures that all dbt connections use these settings by default.

However, to temporarily adjust these session properties for a specific dbt model or group of models, you can use a [dbt hook](/reference/resource-configs/pre-hook-post-hook) to set session properties on a specific dbt model. For example:

```sql
{{
  config(
    pre_hook="set session query_max_run_time='10m'"
  )
}}
```

## Connector properties

You can use Starburst/Trino table properties to configure how you want your data to be represented.

For details on what's supported for each supported data source, refer to either the [Trino Connectors](https://trino.io/docs/current/connector.html) or [Starburst Catalog](https://docs.starburst.io/starburst-galaxy/catalogs/).



### Hive catalogs

At target catalog that uses the Hive connector and a metastore service (HMS) is typical when working with Starburst and dbt. The following settings are recommended for working with dbt. The intent is to ensure that dbt can perform the frequently executed `DROP` and `RENAME` statements.

```java
hive.metastore-cache-ttl=0s
hive.metastore-refresh-interval=5s
```

## File format configuration

When using file-based connectors such as Hive, a user can customize aspects of the connector such as the format that is used as well the type of materialization

The below configures the table to be materializes as a set of partitioned [Parquet](https://spark.apache.org/docs/latest/sql-data-sources-parquet.html) files.

```sql
{{
  config(
    materialized='table',
    properties= {
      "format": "'PARQUET'",
      "partitioning": "ARRAY['bucket(id, 2)']",
    }
  )
}}
```

## Seeds and prepared statements

The [dbt seed](/docs/build/seeds) command makes use of prepared statements in [Starburst](https://docs.starburst.io/latest/sql/prepare.html)/[Trino](https://trino.io/docs/current/sql/prepare.html).

Prepared statements are templated SQL statements that you can execute repeatedly with high efficiency. The values are sent in a separate field rather than hard coded in the SQL string itself. This is often how application frontends structure their record `INSERT` statements in the OLTP database backend. Because of this, it's common for prepared statements to have as many placeholder variables (parameters) as there are columns in the destination table.

Most seed files have more than one row, and often thousands of rows. This makes the size of the client request as large as there are parameters.

### Header line length limit in Python HTTP client 

You might run into an error message about header line limit if your prepared statements have too many parameters. This is because the header line limit in Python's HTTP client is `65536` bytes. 

You can avoid this upper limit by converting the large prepared statement into smaller statements. dbt already does this by batching an entire seed file into groups of rows &mdash; one group for a number of rows in the CSV. 

Let's say you have a seed file with 20 columns, 600 rows, and 12,000 parameters. Instead of creating a single prepared statement for this, you can have dbt create four prepared `INSERT` statements with 150 rows and 3,000 parameters.

There's a drawback to grouping your table rows. When there are many columns (parameters) in a seed file, the batch size needs to be very small.

For the `dbt-trino` adapter, the macro for batch size is `trino__get_batch_size()` and its default value is `1000`. To change this default behavior, you can add this macro to your dbt project:

<File name='macros/YOUR_MACRO_NAME.sql'>

```sql
{% macro trino__get_batch_size() %}
  {{ return(10000) }} -- Adjust this number as you see fit
{% endmacro %}
```

</File>

Another way to avoid the header line length limit is to set `prepared_statements_enabled` to `true` in your dbt profile; however, this is considered legacy behavior and can be removed in a future release.

## Materializations
### Table

The `dbt-trino` adapter supports these modes in `table` materialization (and [full-refresh runs](/reference/commands/run#refresh-incremental-models) in `incremental` materialization), which you can configure with `on_table_exists`:

- `rename` &mdash; Creates an intermediate table, renames the target table to the backup one, and renames the intermediate table to the target one.
- `drop` &mdash; Drops and re-creates a table. This overcomes the table rename limitation in AWS Glue.
- `replace` &mdash; Replaces a table using CREATE OR REPLACE clause. Support for table replacement varies across connectors. Refer to the connector documentation for details.
- `skip` &mdash; Skips table materialization altogether using a CREATE TABLE IF NOT EXISTS clause.

If CREATE OR REPLACE is supported in underlying connector, `replace` is recommended option. Otherwise, the recommended `table` materialization uses `on_table_exists = 'rename'` and is also the default. You can change this default configuration by editing _one_ of these files:
- the SQL file for your model
- the `dbt_project.yml` configuration file

The following examples configure `table` materialization to be `drop`: 

<File name='models/YOUR_MODEL_NAME.sql'>

```sql
{{
  config(
    materialized = 'table',
    on_table_exists = 'drop`
  )
}}
```

</File>


<File name='dbt_project.yml'>

```yaml 
models:
  path:
    materialized: table
    +on_table_exists: drop
```
</File>

If you use `table` materialization and `on_table_exists = 'rename'` with AWS Glue, you might encounter this error message. You can overcome the table rename limitation by using `drop`: 

```sh
TrinoUserError(type=USER_ERROR, name=NOT_SUPPORTED, message="Table rename is not yet supported by Glue service")
```

### View

The `dbt-trino` adapter supports these security modes in `view` materialization, which you can configure with `view_security`:
- `definer`
- `invoker`

For more details about security modes in views, see [Security](https://trino.io/docs/current/sql/create-view.html#security) in the Trino docs.

By default, `view` materialization uses `view_security = 'definer'`. You can change this default configuration by editing _one_ of these files:
- the SQL file for your model
- the `dbt_project.yml` configuration file

For example, these configure the security mode to `invoker`:  

<File name='models/YOUR_MODEL_NAME.sql'>

```sql
{{
  config(
    materialized = 'view',
    view_security = 'invoker'
  )
}}
```

</File>

<File name='dbt_project.yml'>

```yaml 
models:
  path:
    materialized: view
    +view_security: invoker
```
</File>


### Incremental

Using an incremental model limits the amount of data that needs to be transformed, which greatly reduces the runtime of your transformations. This improves performance and reduces compute costs.

```sql
{{
    config(
      materialized = 'incremental', 
      unique_key='<optional>',
      incremental_strategy='<optional>',)
}}
select * from {{ ref('events') }}
{% if is_incremental() %}
  where event_ts > (select max(event_ts) from {{ this }})
{% endif %}
```

Use the `+on_schema_change` property to define how dbt-trino should handle column changes. For more details about this property, see [column changes](/docs/build/incremental-models#what-if-the-columns-of-my-incremental-model-change).

If your connector doesn't support views, set the `+views_enabled` property to `false`.

You can decide how model should be rebuilt in a `full-refresh` run by specifying `on_table_exists` config. Options are the same as described in [table materialization section](/reference/resource-configs/trino-configs#table)

#### append strategy

The default incremental strategy is `append`. `append` only adds new records based on the condition specified in the `is_incremental()` conditional block.

```sql
{{
    config(
      materialized = 'incremental')
}}
select * from {{ ref('events') }}
{% if is_incremental() %}
  where event_ts > (select max(event_ts) from {{ this }})
{% endif %}
```

#### delete+insert strategy

With the `delete+insert` incremental strategy, you can instruct dbt to use a two-step incremental approach. First, it deletes the records detected through the configured `is_incremental()` block, then re-inserts them.

```sql
{{
    config(
      materialized = 'incremental',
      unique_key='user_id',
      incremental_strategy='delete+insert',
      )
}}
select * from {{ ref('users') }}
{% if is_incremental() %}
  where updated_ts > (select max(updated_ts) from {{ this }})
{% endif %}
```

#### merge strategy

With the `merge` incremental strategy, dbt-trino constructs a [Trino MERGE statement](https://trino.io/docs/current/sql/merge.html) to `insert` new records and `update` existing records, based on the `unique_key` property.

If `unique_key` is not unique, you can use the `delete+insert` strategy instead.

```sql
{{
    config(
      materialized = 'incremental',
      unique_key='user_id',
      incremental_strategy='merge',
      )
}}
select * from {{ ref('users') }}
{% if is_incremental() %}
  where updated_ts > (select max(updated_ts) from {{ this }})
{% endif %}
```

Be aware that there are some Trino connectors that don't support `MERGE` or have limited support.

#### Incremental overwrite on Hive models

If there's a [Hive connector](https://trino.io/docs/current/connector/hive.html) accessing your target incremental model, you can simulate an `INSERT OVERWRITE` statement by using the `insert-existing-partitions-behavior` setting on the Hive connector configuration in Trino:

```ini
<hive-catalog-name>.insert-existing-partitions-behavior=OVERWRITE
```

Below is an example Hive configuration that sets the `OVERWRITE` functionality for a Hive connector called `minio`:

```yaml
trino-incremental-hive:
  target: dev
  outputs:
    dev:
      type: trino
      method: none
      user: admin
      password:
      catalog: minio
      schema: tiny
      host: localhost
      port: 8080
      http_scheme: http
      session_properties:
        minio.insert_existing_partitions_behavior: OVERWRITE
      threads: 1
```

`dbt-trino` overwrites existing partitions in the target model that match the staged data. It appends the remaining partitions to the target model. This functionality works on incremental models that use partitioning. For example:  

```sql
{{
    config(
        materialized = 'incremental',
        properties={
          "format": "'PARQUET'",
          "partitioned_by": "ARRAY['day']",
        }
    )
}}
```

### Materialized view

The `dbt-trino` adapter supports [materialized views](https://trino.io/docs/current/sql/create-materialized-view.html) and refreshes them for every subsequent `dbt run` that you execute. For more information, see [REFRESH MATERIALIZED VIEW](https://trino.io/docs/current/sql/refresh-materialized-view.html) in the Trino docs.

You can also define custom properties for the materialized view through the `properties` config.

This materialization supports the [full_refresh](/reference/resource-configs/full_refresh) config and flag.
Whenever you want to rebuild your materialized view (for example, when changing underlying SQL query) run `dbt run --full-refresh`.

You can create a materialized view by editing _one_ of these files:
- the SQL file for your model
- the `dbt_project.yml` configuration file

The following examples create a materialized view in Parquet format: 

<File name='models/YOUR_MODEL_NAME.sql'>

```sql
{{
  config(
    materialized = 'materialized_view',
    properties = {
      'format': "'PARQUET'"
    },
  )
}}
```

</File>


<File name='dbt_project.yml'>

```yaml 
models:
  path:
    materialized: materialized_view
    properties:
      format: "'PARQUET'"
```
</File>

## Snapshots

[Snapshots in dbt](/docs/build/snapshots) depend on the `current_timestamp` macro, which returns a timestamp with millisecond precision (3 digits) by default. There are some connectors for Trino that don't support this timestamp precision (`TIMESTAMP(3) WITH TIME ZONE`), like Iceberg.

To change timestamp precision, you can define your own [macro](/docs/build/jinja-macros). For example, this defines a new `trino__current_timestamp()` macro with microsecond precision (6 digits): 

<File name='macros/YOUR_MACRO_NAME.sql'>

```sql
{% macro trino__current_timestamp() %}
    current_timestamp(6)
{% endmacro %}
```
</File>

## Grants

Use [grants](/reference/resource-configs/grants) to manage access to the datasets you're producing with dbt. You can use grants with [Starburst Enterprise](https://docs.starburst.io/latest/security/biac-overview.html), [Starburst Galaxy](https://docs.starburst.io/starburst-galaxy/security/access-control.html), and Hive ([sql-standard](https://trino.io/docs/current/connector/hive-security.html)).


To implement access permissions, define grants as resource configs on each model, seed, and snapshot. Define the default grants that apply to the entire project in your `dbt_project.yml` and define model-specific grants within each model's SQL or YAML file.
<File name='dbt_project.yml'>

```yaml
models:
  - name: NAME_OF_YOUR_MODEL
    config:
      grants:
        select: ['reporter', 'bi']
```
</File>

## persist_docs

_Available in `dbt-trino` v1.10.3 and later_

By default, [`persist_docs`](/reference/resource-configs/persist_docs) writes model and column descriptions to the underlying catalog using `COMMENT ON` SQL statements.

If you set `starburst_url` along with `starburst_client_id` and `starburst_secret_key` in your connection profile, enabling `persist_docs` also syncs the model and column descriptions to Starburst's Data Discovery catalog through its REST API. This is opt-in and additive &mdash; projects that don't set `starburst_url` are unaffected. For details on configuring these profile fields, refer to [Additional parameters](/docs/local/connect-data-platform/trino-setup#additional-parameters) in the Starburst/Trino setup guide.

Column descriptions sync to Data Discovery in batches. The `starburst_max_column_batch_size` parameter controls the batch size with a default of `100`.

The `starburst_metadata_failure_strategy` controls how dbt handles errors from the Data Discovery API:
- `continue_on_error` (default) &mdash; Logs a warning and continues the run.
- `fail_fast` &mdash; Aborts the run.

In `dbt-trino` v1.11.0 and later, column names are matched case-insensitively, including quoted names. dbt warns about missing columns and skips their descriptions for both SQL comments and Data Discovery synchronization.

## User-defined functions

Starting v1.11, `dbt-trino` supports scalar SQL [user-defined functions (UDFs)](/docs/build/udfs).

### Function location

On Trino and Starburst Enterprise, use a catalog whose connector supports stored functions, such as Hive or Memory. For connector requirements, refer to Trino's [CREATE FUNCTION documentation](https://trino.io/docs/current/sql/create-function.html).

Starburst Galaxy stores all functions in the built-in `galaxy.functions` schema. Set `database: galaxy` and `schema: functions` in your function configuration; dbt uses this schema without adding the target schema prefix. Because all projects in your account share this schema, use distinct function names across projects.

### Function volatility

Trino defaults to `DETERMINISTIC`. Set `volatility: non-deterministic` to generate `NOT DETERMINISTIC`. The `stable` value is ignored with a warning.

Trino checks that the declared volatility matches the function body. For example, a body that calls `random()` requires `volatility: non-deterministic`. For more information, refer to Trino's [function characteristics](https://trino.io/docs/current/udf/function.html#description).

### Considerations

- Python, JavaScript, aggregate, and table functions aren't supported.
- The SQL body must be a single expression, without `SELECT` statements or subqueries. The adapter adds `RETURN`.
- Use [Trino data types](https://trino.io/docs/current/language/types.html) for arguments and returns, such as `double` or `real` instead of `float`.
- Argument `default_value`, function `grants`, and `persist_docs` aren't supported. Setting `grants` logs a warning. The function's `description` becomes its `COMMENT`.
- Changing an argument's type leaves the old signature in place. Remove it manually with [DROP FUNCTION](https://trino.io/docs/current/sql/drop-function.html).

## Model contracts

The `dbt-trino` adapter supports [model contracts](/docs/mesh/govern/model-contracts). Currently, only [constraints](/reference/resource-properties/constraints) with `type` as `not_null` are supported.
Before using `not_null` constraints in your model, make sure the underlying connector supports `not null`, to avoid running into errors.

## Query routing


A Trino router picks the cluster that runs each statement from the request headers, so setting `client_tags` and `http_headers` lets a single dbt run send individual models to different clusters. For example, a large incremental model can run on a fault-tolerant cluster while the rest of the project stays on the default one.

With [Starburst Galaxy](https://docs.starburst.io/starburst-galaxy/working-with-data/query-routing/user-role-based-routing.html), the routing decision is made from the client tags and the user's role.

Use the following configs to set the request headers:

- `client_tags` &mdash; A list of strings sent to Trino in the `X-Trino-Client-Tags` header. Trino routers use these tags to select the cluster that runs each statement. Tag values can't contain commas.
- `http_headers` &mdash; HTTP headers sent alongside requests to Trino, specified as a YAML dictionary of header names and values. You can use custom headers for routers that support them, but you can't override reserved headers or set `X-Trino-Client-Tags` here. Refer to [Limitations](#limitations) for details.

### Connection-level routing

Set `client_tags` and `http_headers` in your connection profile to apply them to every statement dbt runs.

<File name='~/.dbt/profiles.yml'>

```yaml
my_project:
  target: dev
  outputs:
    dev:
      type: trino
      host: mycluster.mydomain.com
      database: my_catalog
      schema: my_schema
      port: 443
      client_tags:
        - analytics
      http_headers:
        X-Trino-Client-Info: dbt-trino
```

</File>

### Model-level routing

_Available in `dbt-trino` v1.10.4 and later_

Set `client_tags` and `http_headers` on a model to override the profile's values for the statements that model runs.

<File name='models/<model_name>.sql'>

```sql
{{
  config(
    materialized = 'table',
    client_tags = ['fault-tolerant']
  )
}}
```

</File>

<File name='dbt_project.yml'>

```yaml
models:
  my_project:
    heavy_models:
      +client_tags: ['fault-tolerant']
```

</File>

### Precedence and merging

The two configs interact with the profile's values differently:

- `client_tags` &mdash; A model's tags *replace* the profile's tags entirely. They aren't added to them.
- `http_headers` &mdash; A model's headers *merge with* the profile's headers. If both define the same header, the model's value takes precedence. Any headers the model doesn't define are inherited from the profile.

### Limitations

- If your tags don't match any routing rule and the router has no default rule configured, the query is rejected. Ensure your profile's `client_tags` match at least one routing rule.
- Statements that dbt runs outside of a model context use the profile's `client_tags` and `http_headers`. For example, startup bookkeeping, such as listing schemas, creating schemas, and populating the relation cache, runs before models execute and doesn't use a model's values.
- Tests are separate nodes with their own config &mdash; they don't inherit the routing config of the model they test. To route a test to the same cluster as its model, set `client_tags` or `http_headers` on the test directly, either in the test's `config` block or path-scoped under `data_tests:` in `dbt_project.yml`.
- You can't set `X-Trino-Client-Tags` through `http_headers` because Trino builds that header itself from `client_tags`.
- You can't override headers managed by the Trino Python client through `http_headers`. For header descriptions, refer to Trino's [client request headers](https://trino.io/docs/current/develop/client-protocol.html#client-request-headers). For the reserved-header list enforced by `dbt-trino`, refer to `RESERVED_HTTP_HEADERS` in the adapter's [connection implementation](https://github.com/starburstdata/dbt-trino/blob/master/dbt/adapters/trino/connections.py).
