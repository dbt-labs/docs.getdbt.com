---
title: "Databricks setup"
sidebar_label: "Databricks"
description: "Read this guide to learn about the Databricks warehouse setup in dbt."
id: "databricks-setup"
meta:
  maintained_by: Databricks
  authors: 'dbt loving Bricksters'
  github_repo: 'databricks/dbt-databricks'
  pypi_package: 'dbt-databricks'
  min_core_version: 'v0.18.0'
  cloud_support: Supported
  min_supported_version: 'Databricks SQL or DBR 12+'
  slack_channel_name: '#db-databricks-and-spark'
  slack_channel_link: 'https://getdbt.slack.com/archives/CNGCW8HKL'
  platform_name: 'Databricks'
  config_page: '/reference/resource-configs/databricks-configs'
  product_badge: "dbt v2 compatible"
availability: local_free
--- 

<VersionBlock firstVersion="2.0">

# Connect Databricks to <Constant name="fusion" />

import SetUpPagesV2 from '/snippets/_setup-pages-intro-v2.md';

<SetUpPagesV2 meta={frontMatter.meta} />


You can configure the Databricks adapter by running `dbt init` in your CLI or manually providing the `profiles.yml` file with the fields configured for your authentication type.

The Databricks adapter for <Constant name="fusion" /> supports the following [authentication methods](#supported-authentication-types):
- Personal access token (for individual users)
- Service Principal token (for service users)
- OAuth
- OAuth token federation using OIDC

## Warehouse permissions for <Constant name="fusion" />

import FusionDatabricksWarehousePerms from '/snippets/_v2-warehouse-permissions-databricks.md';

<FusionDatabricksWarehousePerms />

## Databricks configuration details

The <Constant name="fusion_engine" /> `dbt-databricks` adapter is the only supported connection method for Databricks.

`dbt-databricks` can connect to Databricks SQL Warehouses. These warehouses are the recommended way to get started with Databricks.

Refer to the [Databricks docs](https://docs.databricks.com/dev-tools/dbt.html#) for more info on how to obtain the credentials for configuring your profile.

## Configure <Constant name="fusion" />

Executing `dbt init` in your CLI will prompt for the following fields:

- **Host:** Databricks instance hostname (excluding the `http` or `https` prefix)
- **HTTP Path:** Path to your SQL server or cluster
- **Schema:** The development/staging/deployment schema for the project
- **Catalog (Optional):** The Databricks catalog containing your schemas and tables


Alternatively, you can manually create the `profiles.yml` file and configure the fields. See examples in [authentication](#supported-authentication-types) section for formatting. If there is an existing `profiles.yml` file, you are given the option to retain the existing fields or overwrite them. 

Next, select your authentication method. Follow the on-screen prompts to provide the required information.

## Supported authentication types

<Tabs>

<TabItem value="Personal access token">

Enter your personal access token (PAT) for the Databricks environment. For more information about obtaining a PAT, refer to the [Databricks documentation](https://docs.databricks.com/aws/en/dev-tools/auth/pat). This is considered a legacy feature by Databricks and OAuth is recommended over PATs.

#### Example personal access token configuration

<File name="profiles.yml">

```yaml
default:
  target: dev
  outputs:
    dev:
      type: databricks
      database: TRANSFORMING
      schema: JANE_SMITH
      host: YOUR.HOST.COM
      http_path: YOUR/PATH/HERE
      token: ABC123
      auth_type: databricks_cli
      threads: 16
```

</File>

</TabItem>

<TabItem value="Service Principal token">

Enter your Service Principal token for the Databricks environment. For more information about obtaining a Service Principal token, refer to the [Databricks documentation](https://docs.databricks.com/aws/en/admin/users-groups/service-principals).

#### Example Service Principal token configuration

<File name="profiles.yml">

```yaml
default:
  target: dev
  outputs:
    dev:
      type: databricks
      database: TRANSFORMING
      schema: JANE_SMITH
      host: YOUR.HOST.COM
      http_path: YOUR/PATH/HERE
      token: ABC123
      auth_type: databricks_cli
      threads: 16
```

</File>

</TabItem>

<TabItem value="OAuth (Recommended)">

Selecting the OAuth option will create a connection to your Databricks environment and open a web browser so you can complete the authentication. Users will be prompted to re-authenticate with each new dbt session they initiate.

#### Example OAuth configuration

<File name="profiles.yml">

```yaml
default:
  target: dev
  outputs:
    dev:
      type: databricks
      database: TRANSFORMING
      schema: JANE_SMITH
      host: YOUR.HOST.COM
      http_path: YOUR/PATH/HERE
      auth_type: oauth
      threads: 16
```
</File>

</TabItem>

<TabItem value="OAuth token federation">

To use OAuth token federation, you may provide an OIDC token either in an environment variable or a file.

#### Example OIDC configuration using an environment variable

To provide the OIDC token using an environment variable, set `auth_type: env-oidc` in `profiles.yml`, and provide the OIDC token in `DATABRICKS_OIDC_TOKEN`.

<File name="profiles.yml">
  
```yaml
  target: dev
  outputs:
    dev:
      type: databricks
      database: TRANSFORMING
      schema: JANE_SMITH
      host: YOUR.HOST.COM
      http_path: YOUR/PATH/HERE
      auth_type: env-oidc
      client_id: CLIENT_ID
      threads: 16
```

</File>

#### Example OIDC configuration using a token file

To provide the OIDC token using a token file, set `auth_type: file-oidc` in `profiles.yml` and provide the file path in `oidc_token_filepath`.

You can instead leave `oidc_token_filepath` out of `profiles.yml` and set the path in the `DATABRICKS_OIDC_TOKEN_FILE` or `DATABRICKS_OIDC_TOKEN_FILEPATH` environment variable. dbt uses the environment variable only when `oidc_token_filepath` isn't in `profiles.yml`. When both are set, dbt only uses the `profiles.yml` setting and never falls back to the environment variable. We recommend setting the path in `profiles.yml`.

<File name="profiles.yml">

```yaml
default:
  target: dev
  outputs:
    dev:
      type: databricks
      database: TRANSFORMING
      schema: JANE_SMITH
      host: YOUR.HOST.COM
      http_path: YOUR/PATH/HERE
      auth_type: file-oidc
      client_id: CLIENT_ID
      oidc_token_filepath: PATH/TO/TOKEN/FILE
      threads: 16
```

</File>

</TabItem>

</Tabs>

## Optional connection settings

Add these optional fields to your Databricks output in `profiles.yml` to control connection timeouts and retries.

| Profile field | Description | Default |
| --- | --- | --- |
| `connect_timeout` | How many seconds dbt waits for a connection to Databricks before giving up. Enter a number greater than `0`, or dbt returns an error. For example, `600` becomes 600s (10 mins). Raise this if your jobs start while your SQL warehouse is still starting up. | `200` |
| `connect_retries` | The number of times dbt should retry the connection to Databricks after the first attempt fails. A retry runs only when Databricks marks the error as retryable, or when `retry_all` is `true`. | `1` |
| `retry_all` | Set to `true` to retry every connection error. Set to `false` to retry only errors Databricks marks as retryable. | `false` |

These settings apply only to connecting. They don't retry queries that fail after dbt has connected.

#### Example

The following example sets `connect_timeout` to `600` (10 minutes) so dbt can wait for a SQL warehouse that is still starting.

<File name="profiles.yml">

```yaml
outputs:
  dev:
    type: databricks
    # ...your other connection fields
    connect_timeout: 600
```

</File>

## More information

Find Databricks-specific configuration information in the [Databricks adapter reference guide](/reference/resource-configs/databricks-configs).

</VersionBlock>

<VersionBlock lastVersion="1.99">

# Connect Databricks to <Constant name="core" /> 

import SetUpPages from '/snippets/_setup-pages-intro.md';

<SetUpPages meta={frontMatter.meta} v2Url="/docs/local/connect-data-platform/databricks-setup?version=2" />


`dbt-databricks` is the recommended adapter for Databricks. It includes features not available in `dbt-spark`, such as:
- Unity Catalog support
- No need to install additional drivers or dependencies for use on the CLI
- Use of Delta Lake for all models out of the box
- SQL macros that are optimized to run with [Photon](https://docs.databricks.com/runtime/photon.html)

## Connecting to Databricks

To connect to a data platform with <Constant name="core" />, create the appropriate _profile_ and _target_ YAML keys/values in the `profiles.yml` configuration file for your Databricks SQL Warehouse/cluster. This dbt YAML file lives in the  `.dbt/` directory of your user/home directory. For more info, refer to [Connection profiles](/docs/local/profiles.yml) and [profiles.yml](/docs/local/profiles.yml).

`dbt-databricks` can connect to Databricks SQL Warehouses and all-purpose clusters. Databricks SQL Warehouses is the recommended way to get started with Databricks.

Refer to the [Databricks docs](https://docs.databricks.com/dev-tools/dbt.html#) for more info on how to obtain the credentials for configuring your profile.

### Examples {#examples}

You can use token-based authentication, OAuth client-based authentication, or OAuth Token Federation using OIDC to connect to Databricks. Refer to the following examples for more on how to configure your profile for each type of authentication.

The default OAuth app for dbt-databricks is auto-enabled in every account with expected settings.  You can find the adapter app in [Account Console](https://accounts.cloud.databricks.com) > [Settings](https://accounts.cloud.databricks.com/settings) > [App Connections](https://accounts.cloud.databricks.com/settings/app-integrations) > dbt adapter for Databricks. If you cannot find the adapter app, dbt may be disabled in your account, please refer to this [guide](https://docs.databricks.com/en/integrations/enable-disable-oauth.html) to re-enable dbt-databricks as an OAuth app.

<Tabs queryString="tokenoauth">

<TabItem value="token" label="Token-based authentication">

<File name='~/.dbt/profiles.yml'>

```yaml
your_profile_name:
  target: dev
  outputs:
    dev:
      type: databricks
      catalog: CATALOG_NAME #optional catalog name if you are using Unity Catalog]
      schema: SCHEMA_NAME # Required
      host: YOURORG.databrickshost.com # Required
      http_path: /SQL/YOUR/HTTP/PATH # Required
      token: dapiXXXXXXXXXXXXXXXXXXXXXXX # Required Personal Access Token (PAT) if using token-based authentication
      threads: 1_OR_MORE  # Optional, default 1
```

</File>

</TabItem>

<TabItem value="oauth-m2m" label="OAuth client-based authentication (M2M)">


<File name='~/.dbt/profiles.yml'>

```yaml
your_profile_name:
  target: dev
  outputs:
    dev:
      type: databricks
      catalog: CATALOG_NAME #optional catalog name if you are using Unity Catalog
      schema: SCHEMA_NAME # Required
      host: YOUR_ORG.databrickshost.com # Required
      http_path: /SQL/YOUR/HTTP/PATH # Required
      auth_type: oauth # Required if using OAuth-based authentication
      client_id: OAUTH_CLIENT_ID # The ID of your OAuth application. Required if using OAuth-based authentication. Key should be azure_client_id for Azure Databricks.
      client_secret: XXXXXXXXXXXXXXXXXXXXXXXXXXX # OAuth client secret. Required if using OAuth-based authentication. Key should be azure_client_secret for Azure Databricks.
      threads: 1_OR_MORE  # Optional, default 1
```
</File>

</TabItem>

<TabItem value="oauth-u2m" label="OAuth client-based authentication (U2M)">


<File name='~/.dbt/profiles.yml'>

```yaml
your_profile_name:
  target: dev
  outputs:
    dev:
      type: databricks
      catalog: CATALOG_NAME #optional catalog name if you are using Unity Catalog
      schema: SCHEMA_NAME # Required
      host: YOUR_ORG.databrickshost.com # Required
      http_path: /SQL/YOUR/HTTP/PATH # Required
      auth_type: oauth # Required if using OAuth-based authentication
      threads: 1_OR_MORE  # Optional, default 1
```
</File>

</TabItem>

<TabItem value="oauth-token-federation" label="OAuth token federation">

To use OAuth token federation, you may provide an OIDC token either in an environment variable or a file.

#### Example OIDC configuration using an environment variable

To provide the OIDC token using an environment variable, set `auth_type: env-oidc` in `profiles.yml`, and provide the OIDC token in `DATABRICKS_OIDC_TOKEN`.

<File name='~/.dbt/profiles.yml'>

```yaml
your_profile_name:
  target: dev
  outputs:
    dev:
      type: databricks
      catalog: CATALOG_NAME # optional catalog name if you are using Unity Catalog
      schema: SCHEMA_NAME # Required
      host: YOUR_ORG.databrickshost.com # Required
      http_path: /SQL/YOUR/HTTP/PATH # Required
      auth_type: env-oidc # Required if using environment variable OIDC authentication
      client_id: CLIENT_ID # The client ID of your service principal. Required if using OIDC authentication.
      threads: 1_OR_MORE  # Optional, default 1
```
</File>

#### Example OIDC configuration using a token file

To provide the OIDC token using a token file, set `auth_type: file-oidc` in `profiles.yml` and provide the file path in `oidc_token_filepath`.

You can instead leave `oidc_token_filepath` out of `profiles.yml` and set the path in the `DATABRICKS_OIDC_TOKEN_FILE` or `DATABRICKS_OIDC_TOKEN_FILEPATH` environment variable. dbt uses the environment variable only when `oidc_token_filepath` isn't in `profiles.yml`. When both are set, dbt only uses the `profiles.yml` setting and never falls back to the environment variable. We recommend setting the path in `profiles.yml`.

<File name='~/.dbt/profiles.yml'>

```yaml
your_profile_name:
  target: dev
  outputs:
    dev:
      type: databricks
      catalog: CATALOG_NAME #optional catalog name if you are using Unity Catalog
      schema: SCHEMA_NAME # Required
      host: YOUR_ORG.databrickshost.com # Required
      http_path: /SQL/YOUR/HTTP/PATH # Required
      auth_type: file-oidc # Required if using file OIDC authentication
      client_id: CLIENT_ID # The client ID of your service principal. Required if using OIDC authentication.
      oidc_token_filepath: /PATH/TO/TOKEN/FILE # Path to the file that contains the OIDC token
      threads: 1_OR_MORE  # Optional, default 1
```
</File>

</TabItem>

</Tabs>

## Host parameters

The following profile fields are always required. 

| Field     | Description | Example |
| --------- | ------- | ----------- |
|   `host`  | The hostname of your cluster.<br/><br/>Don't include the `http://` or `https://` prefix. |  `YOURORG.databrickshost.com` | 
|   `http_path`   | The http path to your SQL Warehouse or all-purpose cluster. | `/SQL/YOUR/HTTP/PATH`  | 
|  `schema`  |  The name of a schema within your cluster's catalog. <br/><br/>It's _not recommended_ to use schema names that have upper case or mixed case letters.  | `MY_SCHEMA`  |

## Authentication parameters

The `dbt-databricks` adapter supports both [token-based authentication](/docs/local/connect-data-platform/databricks-setup?tokenoauth=token#examples) and [OAuth client-based authentication](/docs/local/connect-data-platform/databricks-setup?tokenoauth=oauth#examples).  

Refer to the following **required** parameters to configure your profile for each type of authentication:

| Field     | Authentication type | Description | Example | 
| --------- | ------- | ----------- | ---- | 
|  `token`  |  Token-based  | The Personal Access Token (PAT) to connect to Databricks.  | `dapiXXXXXXXXX`<br /> `XXXXXXXXXXXXXX`  |
|  `client_id`  | OAuth-based (AWS/GCP) |  The client ID for your Databricks OAuth application  | `OAUTH_CLIENT_ID`  | 
|  `client_secret`  | OAuth-based (AWS/GCP) |  The client secret for your Databricks OAuth application. | `XXXXXXXXXXXXX`<br /> `XXXXXXXXXXXXXX`  |  
|  `azure_client_id`  | OAuth-based (Azure) |  The client ID for your Azure Databricks OAuth application. | `AZURE_CLIENT_ID`  | 
|  `azure_client_secret`  | OAuth-based (Azure) |  The client secret for your Azure Databricks OAuth application. | `XXXXXXXXXXXXX`<br /> `XXXXXXXXXXXXXX`  |
|  `auth_type`  |  OAuth-based |  The type of authorization needed to connect to Databricks. <br /> | `oauth`  |

## Additional parameters

The following profile fields are optional to set up. They help you configure how your cluster's session and dbt work for your connection.

| Profile field  |  Description  | Example   |
| ------------- | ------------------- | --------------- |
| `threads`   | The number of threads dbt should use (default is `1`) |`8`  | 
| `connect_retries`  | The number of times dbt should retry the connection to Databricks (default is `1`)  |`3`   | 
| `connect_timeout`     | How many seconds before the connection to Databricks should timeout (default behavior is no timeouts)  | `1000` | 
| `session_properties`  | This sets the Databricks session properties used in the connection. Execute `SET -v` to see available options  |`ansi_mode: true` |
| `query_tags`  | JSON string of key-value pairs to attach as [query tags](/reference/resource-configs/databricks-query-tags) for tracking and auditing. (Available in dbt-databricks 1.11+)  | `'{"team": "analytics"}'` | 

## Supported Functionality

### Delta Lake

Most <Constant name="core" /> functionality is supported, but some features are only available
on Delta Lake.

Delta-only features:
1. Incremental model updates by `unique_key` instead of `partition_by` (see [`merge` strategy](/reference/resource-configs/databricks-incremental-models#the-merge-strategy))
2. [Snapshots](/docs/build/snapshots)


### Unity Catalog

The adapter `dbt-databricks>=1.1.1` supports the 3-level namespace of Unity Catalog (catalog / schema / relations) so you can organize and secure your data the way you like.

</VersionBlock>
