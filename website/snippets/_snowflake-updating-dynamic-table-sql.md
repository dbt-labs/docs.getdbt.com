## Updating dynamic table SQL

By default, <Constant name="dbt" /> only compares configuration settings on [dynamic tables](#dynamic-tables) during `dbt run`, so editing a model's SQL query without changing its configuration requires `dbt run --full-refresh`.

To apply SQL changes during regular `dbt run` commands without `--full-refresh`, enable the [`snowflake_dynamic_table_create_or_alter`](/reference/global-configs/snowflake-changes#the-snowflake_dynamic_table_create_or_alter-flag) behavior flag in `dbt_project.yml`. When enabled, <Constant name="dbt" /> syncs native dynamic tables and [Snowflake-managed Iceberg](/docs/build/iceberg/adapters/snowflake-iceberg-support) dynamic tables in place with Snowflake's [`CREATE OR ALTER DYNAMIC TABLE`](https://docs.snowflake.com/en/sql-reference/sql/create-dynamic-table) statement, keeping existing privileges, policies, and tags attached (while reinitializing `INCREMENTAL` and `AUTO` dynamic tables when SQL changes).
