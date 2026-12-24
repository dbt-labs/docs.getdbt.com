---
title: "Connect MotherDuck"
id: connect-motherduck
description: "Setup instructions for connecting MotherDuck to dbt"
sidebar_label: "Connect MotherDuck"
availability:
  surface: platform
  access: login_required
---

## Overview

<Constant name="dbt_platform" /> supports connecting to [MotherDuck](https://motherduck.com/) using the dbt-postgres adapter.

:::note
You must run a Postgres proxy with the `pg_duckdb` extension, which streams queries from <Constant name="dbt_platform" /> to MotherDuck. Refer to the [MotherDuck dbt platform integration guide](https://motherduck.com/docs/integrations/transformation/dbt-cloud/) for a full setup script and configuration details.
:::

**You will need:**
- A Postgres instance with `pg_duckdb` installed (Docker is recommended)
- Your MotherDuck token
- A <Constant name="dbt_platform" /> account

## Connection settings

When creating a MotherDuck connection in <Constant name="dbt_platform" />, use the following fields:

| Field     | Description                                                      | Example                                  |
|-----------|------------------------------------------------------------------|------------------------------------------|
| Host Name | The hostname or IP address of your Postgres proxy                | `localhost` or your EC2 public DNS       |
| Port      | The port your proxy is running on (default: 5432)                | `5432`                                   |
| Database  | The logical database to connect to (default: `postgres`)         | `postgres`                               |
| Username  | The Postgres user (default: `postgres`)                          | `postgres`                               |
| Password  | The Postgres password you set in the proxy                       | (your password)                          |
| Schema    | Must use the format `ddb$[database]$[schema]` (see below)        | `ddb$postgres$my_schema`                 |

### Schema setup
- **Create your schemas in MotherDuck before connecting.** The proxy cannot create new schemas.
- In <Constant name="dbt_platform" />, set the `DBT_SCHEMA` as `ddb$[database]$[schema]` (for example, `ddb$postgres$my_schema`).
- This `ENV_VAR` should vary for prod vs development as well as each user.

### Connecting via an SSH tunnel

If your Postgres proxy is not publicly accessible, you can connect <Constant name="dbt_platform" /> via an SSH tunnel. Refer to [SSH tunnel instructions](/docs/platform/connect-data-platform/connect-postgresql-alloydb#connecting-using-an-ssh-tunnel) for details on configuring a bastion host.


## Usage notes and limitations

- SQL is executed using a hybrid dialect (Postgres + DuckDB); some idiosyncrasies may occur.
- **Views:** Only stored in Postgres, not in MotherDuck. Use tables for final datasets.
- **Materialization:** Changing a model's materialization between view and table is not supported.
- **Threads:** Use up to 4 threads for dbt runs. If you encounter deadlocks, retry your run.
- **Types:** DuckDB is stricter with numeric types than Postgres; you may need to adjust your model column types.
- **Catalog sync:** If the Postgres catalog shows tables that don't exist in MotherDuck, create the missing table in MotherDuck to unblock your dbt model.

## Example connection block

```yaml
# Example dbt platform connection settings
host: <your-proxy-host>
port: 5432
database: postgres
user: postgres
password: <your-password>
schema: ddb$postgres$my_schema
threads: 4
```

## References
- [MotherDuck dbt platform integration guide](https://motherduck.com/docs/integrations/transformation/dbt-cloud/)

For troubleshooting connectivity issues (including SSH tunnel timeouts), refer to the [PostgreSQL and AlloyDB FAQs](/docs/platform/connect-data-platform/connect-postgresql-alloydb#faqs).
