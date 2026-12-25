---
title: "Connect IOMETE to dbt v1"
sidebar_label: "IOMETE"
description: "Read this guide to learn how to connect dbt to an IOMETE compute cluster."
id: "iomete-setup"
meta:
  maintained_by: IOMETE
  authors: 'Namig Aliyev'
  github_repo: 'iomete/iomete-integrations'
  pypi_package: 'dbt-iomete'
  min_core_version: 'v1.12.0'
  cloud_support: Not Supported
  min_supported_version: 'n/a'
  slack_channel_name: '##db-iomete'
  slack_channel_link: 'https://getdbt.slack.com/archives/C03JFG22EP9'
  platform_name: 'IOMETE'
  config_page: 'https://iomete.com/resources/integrations/dbt/dbt-configuration-reference'
availability: local_free
---


import SetUpPages from '/snippets/_setup-pages-intro.md';

<SetUpPages meta={frontMatter.meta} />

The latest version of `dbt-iomete` works with dbt v1.12 and Python 3.10 to 3.14.

## Connecting to IOMETE with `dbt-iomete`

Before you start, make sure you have a running IOMETE compute cluster and a [personal access token](https://iomete.com/resources/user-guide/access-tokens/personal). To find the connection values, open your compute cluster in the IOMETE console, go to the **Connect** tab, and select **dbt**.

Add the following configuration to your `profiles.yml` file. Replace the values in capital letters with your own, and set your username and token as environment variables:

<File name='~/.dbt/profiles.yml'>

```yaml
iomete:
  target: dev
  outputs:
    dev:
      type: iomete
      host: IOMETE_HOST
      port: 443
      https: true
      dataplane: DATAPLANE_NAME
      domain: DOMAIN_NAME
      lakehouse: COMPUTE_CLUSTER_NAME
      catalog: CATALOG_NAME
      schema: SCHEMA_NAME
      user: "{{ env_var('DBT_IOMETE_USER_NAME') }}"
      token: "{{ env_var('DBT_IOMETE_TOKEN') }}"
      threads: 1
```

</File>

### Description of profile fields

The most common profile fields are:

| Field | Description | Required? | Default |
| ----- | ----------- | --------- | ------- |
| `type` | Must be `iomete`. | Required | - |
| `host` | IOMETE hostname without the protocol, for example `example.iomete.com`. | Required | - |
| `port` | IOMETE port. | Optional | `443` |
| `https` | Uses HTTPS when `true` and HTTP when `false`. | Optional | `true` |
| `dataplane` | Name of the namespace (data plane) where the compute cluster runs. | Required | - |
| `domain` | Name of the IOMETE domain that the compute cluster belongs to. | Required | - |
| `lakehouse` | Name of the compute cluster. | Required | - |
| `catalog` | Catalog where dbt builds objects. | Optional | `spark_catalog` |
| `schema` | Schema (database) where dbt builds objects. It can't contain a period. | Required | - |
| `user` | IOMETE username. | Required | - |
| `token` | IOMETE personal access token. | Required | - |
| `threads` | Number of threads for dbt to use. | Optional | `1` |

For all fields, including connection retries, timeouts, and Spark session settings, refer to the [`dbt-iomete` configuration reference](https://iomete.com/resources/integrations/dbt/dbt-configuration-reference).

To test the connection, run `dbt debug`.

## Supported functionality

`dbt-iomete` creates [Apache Iceberg](https://iceberg.apache.org/) tables by default and supports:

- **Materializations**: `view`, `table`, and `incremental`
- **Incremental strategies**: `merge` (default), `append`, `delete+insert`, and `insert_overwrite`
- **Snapshots**: `timestamp` and `check` strategies, including the `hard_deletes` config
- **Python models**: `table` and `incremental`, using an existing IOMETE Spark job

For a complete walkthrough, refer to [Getting started with dbt on IOMETE](https://iomete.com/resources/integrations/dbt/getting-started-with-iomete-dbt).
