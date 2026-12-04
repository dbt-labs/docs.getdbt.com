---
title: Environment variables
id: "environment-variables"
description: "Use environment variables to customize the behavior of your dbt project in the dbt platform and in local development."
sidebar_label: "Environment variables"
pagination_prev: "docs/environments-in-dbt"
availability: all_users
---

Environment variables let you change how a dbt project behaves depending on where it runs, without changing the project code. Use them to keep credentials and other secrets out of your code, and to switch values such as a database, schema, or warehouse between development, staging, and production.

You set an environment variable outside your project, then read it in your project code with the [`env_var`](/reference/dbt-jinja-functions/env_var) Jinja function. For example, `{{ env_var('DBT_KEY', 'OPTIONAL_DEFAULT') }}` returns the value of `DBT_KEY`, or the optional default if the variable isn't set. If you don't supply a default and the variable isn't set, dbt raises an error: <VersionBlock lastVersion="1.99">a parsing error with the message `Env var required but not provided: 'KEY'`.</VersionBlock><VersionBlock firstVersion="2.0">`'env_var': environment variable 'KEY' not found`.</VersionBlock>

You can use environment variables in both the <Constant name="dbt_platform" /> and local development:

- **<Constant name="dbt_platform" />:** Set values at the project, environment, or job level, or override them for yourself in the <Constant name="studio_ide" />. Refer to [Set and override environment variables in the dbt platform](#setting-and-overriding-environment-variables).
- **Local development:** Set values in your shell or in a `.env` file, which works with the <Constant name="dbt" /> CLI and the dbt VS Code extension. Loading a `.env` file requires <Constant name="fusion" /> or v1.12 or later. Refer to [Set environment variables in local development](#local-environment-variables).

Environment variable keys are case sensitive, so the key in `env_var()` must exactly match the variable you defined. The exception is Windows, where lookups are case insensitive in <Constant name="fusion" /> and v1.12 or later.

## Set and override environment variables in the dbt platform {#setting-and-overriding-environment-variables}

Environment variables in the <Constant name="dbt_platform" /> must start with `DBT_`. The <Constant name="dbt_platform" /> UI converts keys to uppercase, and the API rejects lowercase keys, so reference the uppercase key in `env_var()`.

Two prefixes add behavior on top of the `DBT_` requirement:

- `DBT_ENV_SECRET_`: Marks the variable as a secret. Refer to [Handling secrets](#handling-secrets).
- `DBT_ENV_CUSTOM_ENV_`: <Constant name="dbt" /> strips the prefix and records the variable in the `env` section of the `metadata` in your artifacts.

### dbt platform order of precedence

You can set an environment variable's value in several places in the <Constant name="dbt_platform" />. When a variable has more than one value, <Constant name="dbt" /> uses the following order of precedence (lowest to highest):

 <Lightbox src="/img/docs/dbt-platform/using-dbt-platform/Environment Variables/env-var-precdence.png" title="Environment variables order of precedence"/>

There are four levels of environment variables:

1. The optional default argument you supply to the `env_var` Jinja function in code (_lowest precedence_). The project-wide default overrides it.
2. The project-wide default value. An environment value overrides it.
3. The environment level. A job override or a personal override overrides it.
4. The job level (job override) or the <Constant name="studio_ide" /> level for an individual developer (personal override) (_highest precedence_).

### Setting environment variables

To set environment variables at the project and environment level, click **Orchestration** in the left-side menu, then select **Environments**. Click **Environment variables** to add and update your environment variables.

<Lightbox src="/img/docs/dbt-platform/using-dbt-platform/Environment Variables/navigate-to-env-vars.png" title="Environment variables tab"/>

The **Project default** column is where you set a value that persists across your whole project, regardless of where the code runs. Set this value when you want to supply a catch-all default or add a project-wide token or secret.

To the right of the **Project default** column, you can see all your environments. Values set at the environment level take priority over the project default. Use this to give a variable a different value in staging than in production, for example.

<Lightbox src="/img/docs/dbt-platform/using-dbt-platform/Environment Variables/project-environment-view.png" title="Setting project level and environment level values"/>

### Overriding environment variables at the job level

If multiple jobs run in the same environment, you can give an environment variable a different value for each job.

When you set up or edit a job, a section lets you override environment variable values defined at the environment or project level.

<Lightbox src="/img/docs/dbt-platform/using-dbt-platform/Environment Variables/job-override.gif" title="Navigating to environment variables job override settings"/>

Every job runs in a specific deployment environment. By default, a job inherits the values set at the environment level (or the highest precedence level set) for the environment it runs in. To set a different value for a job, edit the value to override it. Job overrides apply to every job type.

<Lightbox src="/img/docs/dbt-platform/using-dbt-platform/Environment Variables/job-override.png" title="Setting a job override value"/>

### Overriding environment variables at the personal level

You can also set a personal override for an environment variable when you develop in the <Constant name="studio_ide" />. By default, <Constant name="dbt" /> uses the environment variable values set in the project's development environment. To see and override these values:

1. Click your account name in the left side menu and select **Account settings**.
2. Under the **Your profile** section, click **Credentials** and then select your project.
3. Scroll to the **Environment variables** section and click **Edit** to make the necessary changes.

To supply an override, edit the value and specify a different one. The <Constant name="studio_ide" /> respects these values in both the Results and Compiled SQL tabs.

<Lightbox src="/img/docs/dbt-platform/using-dbt-platform/Environment Variables/personal-override.png" width="60%" title="Setting a personal override value"/>

:::info Appropriate coverage
If you don't set a project default value for every environment variable, <Constant name="dbt" /> might not know how to interpret a variable in every context. In that case, dbt raises the missing-variable error described earlier on this page.
:::

If you change the value of an environment variable mid-session in the <Constant name="studio_ide" />, you might need to refresh the <Constant name="studio_ide" /> for the change to take effect. To refresh the <Constant name="studio_ide" />, click the status indicator at the bottom right corner (for example, **Parsed** or **Error**). In the modal that opens, select **Restart Studio**. This loads your environment variable values into your development environment.

<Lightbox src="/img/docs/dbt-platform/using-dbt-platform/Environment Variables/refresh-ide.png" title="Refreshing IDE mid-session"/>

## Set environment variables in local development {#local-environment-variables}

:::info Add `.env` to your `.gitignore` file

Add `.env` to your `.gitignore` file to prevent sensitive credentials from being committed to version control. In <Constant name="fusion"/> and v1.12 or later, the `dbt init` command includes `.env` in the generated `.gitignore` file. Earlier versions of v1 don't.

:::

<Constant name="fusion"/> and v1.12 or later automatically load environment variables from a `.env` file. This helps you manage credentials and settings without hardcoding them in your `profiles.yml` or exposing them in your shell history. Earlier versions of v1 don't load `.env` files, so set variables in your shell profile (such as `~/.zshrc` or `~/.bashrc`) instead. The dbt VS Code extension has its own settings for environment variables and reads `.env` files differently from the CLI. Refer to [VS Code extension behavior](#vs-code-extension-behavior).

### Using a `.env` file

1. Create a `.env` file in your current working directory (the folder you `cd` into and run dbt commands from in your terminal), typically at the root of your dbt project:
   ```env
   DBT_MY_DATABASE=my_database
   DBT_MY_SCHEMA=my_schema
   DBT_SECRET_KEY=my_secret_value
   ```

2. Reference these variables in your `profiles.yml` using the [`env_var` Jinja function](/reference/dbt-jinja-functions/env_var):
   ```yaml
   my_profile:
     target: dev
     outputs:
       dev:
         type: snowflake
         account: my_account
         database: "{{ env_var('DBT_MY_DATABASE') }}"
         schema: "{{ env_var('DBT_MY_SCHEMA') }}"
   ```

3. Run dbt commands as usual. dbt automatically loads the variables from the `.env` file. For example, running `dbtf debug` shows your connection using the values from `.env`:
   ```shell
   dbtf debug
   ...
   Debugging connection:
   "authenticator": "my_authenticator",
   "account": "my_account",
   "user": "my_user",
   "database": "my_database",        # Loaded from DBT_MY_DATABASE in .env
   "schema": "my_schema",            # Loaded from DBT_MY_SCHEMA in .env
   ```

### Placing a `.env` file

Place your `.env` file in the project root and run dbt commands from that location.

- <Constant name="fusion"/> loads the file _only_ from your current working directory and never searches parent directories. If you run commands from a different directory, dbt doesn't find a `.env` file in your project root.
- v1.12 and later search for the file starting in your current working directory and then walk up through its parent directories.

The `--project-dir` flag and the `DBT_PROJECT_DIR` and `DBT_ENGINE_PROJECT_DIR` environment variables don't change where dbt looks for `.env`. <Constant name="fusion"/> loads `.env` before it parses CLI options, so a `.env` file can itself set `DBT_PROJECT_DIR` or `DBT_ENGINE_PROJECT_DIR`. From v1.11, `DBT_ENGINE_PROJECT_DIR` is the preferred name, and `DBT_PROJECT_DIR` still works.

### Local order of precedence

When the same environment variable is defined in multiple places, the dbt CLI uses the following precedence order (highest to lowest):

1. **Shell environment:** Variables set directly in your shell (for example, `export DBT_MY_VAR=value`)
2. **`.env` file:** Variables defined in the `.env` file

In the CLI, variables set in your shell always override values from the `.env` file. The dbt VS Code extension uses a different order.

### `.env` file syntax

In both <Constant name="fusion"/> and v1.12 or later, lines can start with `export` (for example, `export DBT_MY_VAR=value`), and you can wrap values in single or double quotes.

The two engines handle the following cases differently:

| Behavior | <Constant name="fusion"/> | v1.12 or later |
| --- | --- | --- |
| Duplicate keys | The first definition wins. | The last definition wins. |
| Syntax errors | dbt silently stops reading the file at the error, so variables after it aren't loaded. | dbt logs a warning that it couldn't parse the line and keeps loading later lines. |
| Variable expansion | Expands `$VAR` and `${VAR}`, but not inside single quotes. | Expands only `${VAR}`, including inside single quotes. A bare `$VAR` stays literal. |

If a variable isn't loading as expected, check the lines above it in the `.env` file for typos.

### VS Code extension behavior

The dbt VS Code extension reads the `.env` file in your project folder, not the current working directory. It uses the following precedence order (lowest to highest):

1. Shell environment (`process.env`)
2. `.env` file in your project folder
3. The `dbt.environmentVariables` VS Code setting

Unlike the CLI, values from the `.env` file or the `dbt.environmentVariables` setting override variables set in your shell. For more details, refer to [Configure your local environment](/docs/configure-dbt-extension#set-environment-variables-locally).

## Troubleshooting environment variable changes

dbt detects changes to environment variables used in models, macros, and `dbt_project.yml`. Changes to variables used in some `profiles.yml` credential fields might not invalidate partial parsing. If your project isn't compiling to the values you set, delete the `target/partial_parse.msgpack` file in your dbt project to force dbt to recompile the whole project.

## Handling secrets {#handling-secrets}

In local development, keep secrets in your shell or in a `.env` file that you exclude from version control. In the <Constant name="dbt_platform" />, use the `DBT_ENV_SECRET_` prefix.

<Constant name="dbt_platform" /> encrypts the values of all custom environment variables at rest using an encryption key (for example, AWS KMS when your deployment is hosted on AWS). For values that are secret or otherwise sensitive, prefix the key with `DBT_ENV_SECRET_` for additional protection:

- The UI and API mask the value.
- <Constant name="dbt" /> scrubs the value from logs and error messages. In <Constant name="fusion" />, the value appears as `*****` everywhere.
- dbt never records the value in artifacts.
- You can only use the variable in `profiles.yml` and `packages.yml`. Using it in any other context returns an error. Refer to [`env_var`](/reference/dbt-jinja-functions/env_var) for details.

Decryption is restricted to specific flows where the value is required, such as when a job runs.

<Lightbox src="/img/docs/dbt-platform/using-dbt-platform/Environment Variables/DBT_ENV_SECRET.png" title="DBT_ENV_SECRET prefix obfuscation"/>

:::note
You can store a [git token for repo cloning](#clone-private-packages) in an environment variable. For good security hygiene, give the token read-only permissions and consider using a machine account or a service user's personal access token (PAT) with limited repo access.
:::

## Special environment variables

The <Constant name="dbt_platform" /> sets built-in environment variables for you. You can't change them in the <Constant name="dbt_platform" />, and the order of precedence on this page doesn't apply to them at the project, environment, or job level.

### Studio IDE details

<VersionBlock firstVersion="1.12">

The <Constant name="studio_ide" /> doesn't load your project's `.env` file when you compile or preview, so a variable set only in `.env` has no value there. The <Constant name="studio_ide" /> uploads only an allowlist of project files, which normally doesn't include a `.env` file at your project root. There are two exceptions: <Constant name="dbt" /> uploads the whole project, including `.env`, if any path configuration in your project contains Jinja, and it also uploads a `.env` file inside a model or macro directory.

</VersionBlock>

The following environment variable is set automatically for the <Constant name="studio_ide" />:

- `DBT_CLOUD_GIT_BRANCH`: The development Git branch name in the [<Constant name="studio_ide" />](/docs/platform/studio-ide/develop-in-studio).
  - The value changes when you change branches, and you don't need to restart the <Constant name="studio_ide" />.
  - It isn't available in the [<Constant name="dbt" /> CLI](/docs/platform/dbt-cli-installation).

Use this variable to set the Git branch name as a prefix for a [development schema](/docs/build/custom-schemas), for example `{{ env_var('DBT_CLOUD_GIT_BRANCH') }}`.

### dbt platform context

<Constant name="dbt_platform" /> sets the following environment variables automatically:

- `DBT_ENV`: Reserved for the <Constant name="dbt" /> application. Don't set it or rely on its value in your project.
- `DBT_CLOUD_ENVIRONMENT_NAME`: The name of the <Constant name="dbt" /> environment in which `dbt` is running. 
- `DBT_CLOUD_ENVIRONMENT_TYPE`: The type of <Constant name="dbt" /> environment in which `dbt` is running. The valid values are `dev`, `staging`, or `prod`. The variable isn't set for [General deployment environments](/docs/dbt-platform-environments#types-of-environments), so use a default like `{{ env_var('DBT_CLOUD_ENVIRONMENT_TYPE', '') }}`.
- `DBT_CLOUD_INVOCATION_CONTEXT`: The context type in which `dbt` is invoked. The values are `dev`, `staging`, `prod`, or `ci`. Like `DBT_CLOUD_ENVIRONMENT_TYPE`, it isn't set in general deployment environments, except for CI jobs, which always get `ci`.
    - Use `DBT_CLOUD_INVOCATION_CONTEXT` in the `generate_schema_name()` macro to use the default schema only (with the `dbt_cloud_pr_JOB_ID_PR_ID` format) in CI job runs, even if those jobs run in the same environment as production jobs.

### Run details

- `DBT_CLOUD_PROJECT_ID`<sup>*</sup>: The ID of the <Constant name="dbt" /> project for this run
- `DBT_CLOUD_JOB_ID`<sup>*</sup>: The ID of the <Constant name="dbt" /> job for this run
- `DBT_CLOUD_RUN_ID`<sup>*</sup>: The ID of this particular run
- `DBT_CLOUD_RUN_REASON_CATEGORY`<sup>*</sup>: The "category" of the trigger for this run (one of: `scheduled`, `github_pull_request`, `gitlab_merge_request`, `azure_pull_request`, `other`)
- `DBT_CLOUD_RUN_REASON`<sup>*</sup>: The specific trigger for this run (for example, `Kicked off from UI by EMAIL` or a custom value set through the API)
- `DBT_CLOUD_RUN_TRIGGER_CATEGORY`<sup>*</sup>: The category of the trigger for this run: API, CI, scheduled, or UI. Rerun, merge, and job-completion triggers are categorized as API.
- `DBT_CLOUD_RUN_UUID`<sup>*</sup>: The unique identifier (UUID) of this run
- `DBT_CLOUD_ENVIRONMENT_ID`<sup>*</sup>: The ID of the environment for this run
- `DBT_CLOUD_ACCOUNT_ID`<sup>*</sup>: The ID of the <Constant name="dbt" /> account for this run
- `DBT_CLOUD_ACCOUNT_IDENTIFIER`: The identifier of the <Constant name="dbt" /> account for this run

<sup>*</sup> When the value isn't empty, <Constant name="dbt" /> also sets a copy of these variables with the `DBT_ENV_CUSTOM_ENV_` prefix, such as `DBT_ENV_CUSTOM_ENV_DBT_CLOUD_RUN_ID`. Like other `DBT_ENV_CUSTOM_ENV_` variables, these copies are recorded in the `env` section of the `metadata` in your artifacts. The other `DBT_CLOUD_*` variables aren't copied.

### Git details

<Constant name="dbt_platform" /> sets the following variables for GitHub, GitLab, and Azure DevOps pull request builds triggered by a webhook. It also sets them for runs triggered through the API that pass `non_native_pull_request_id`, so other Git providers, such as Bitbucket, can use them. It never sets them for scheduled, UI-triggered, or merge job runs.

- `DBT_CLOUD_PR_ID`<sup>*</sup>: The pull request ID in the connected version control system
- `DBT_CLOUD_GIT_SHA`<sup>*</sup>: The Git commit SHA that this pull request build runs

<sup>*</sup> When the value isn't empty, <Constant name="dbt" /> also sets a copy of these variables with the `DBT_ENV_CUSTOM_ENV_` prefix, such as `DBT_ENV_CUSTOM_ENV_DBT_CLOUD_PR_ID`.

## Example usage

You can use environment variables in many ways. The following examples show common patterns.

<Expandable alt_header="Clone private packages">

Because you can set secrets as environment variables, you can pass Git tokens into your package HTTPS URLs to clone private repositories on the fly. Refer to [private package cloning](/docs/build/packages#private-packages) for more information.

</Expandable>

<Expandable alt_header="Dynamically set your warehouse in your Snowflake or Databricks connection">

Environment variables let you change the Databricks SQL or Snowflake virtual warehouse size depending on the job. Instead of hardcoding the warehouse name in your project connection, reference an environment variable that <Constant name="dbt" /> sets to a specific virtual warehouse at runtime.

For example, suppose you want to run a full-refresh job in an XL warehouse, but your incremental job only needs a medium-sized warehouse. Both jobs run in the same <Constant name="dbt" /> environment. In your connection configuration, set the warehouse name to `{{env_var('DBT_WAREHOUSE')}}`. Then, in the job settings, set a different value for `DBT_WAREHOUSE` depending on the job's workload.

You can't dynamically set environment variables across models within a single run, because each `env_var` has only one value for the entire run.

<Lightbox src="/img/docs/dbt-platform/using-dbt-platform/Environment Variables/warehouse-override.png" width="60%" title="Adding environment variables to your connection credentials"/>

### Environment variables and Snowflake OAuth limitations

Environment variables work with username/password and keypair authentication, including scheduled jobs, because <Constant name="core" /> resolves the Jinja in the autogenerated [`profiles.yml`](/docs/local/profiles.yml) and does an `env_var` lookup.

You can't use environment variables in the account/host field or the role field with Snowflake OAuth, but you can use them for database and warehouse. For these fields, use [extended attributes](/docs/dbt-platform-environments#extended-attributes) instead. Refer to [Deployment connection](/docs/deploy/deploy-environments#deployment-connection) for more information.

If you supply an environment variable in the account/host field, the Snowflake OAuth connection *fails*. The field doesn't pass through Jinja rendering, so <Constant name="dbt" /> passes the literal `env_var` code into a URL string like `{{ env_var("DBT_ACCOUNT_HOST_NAME") }}.snowflakecomputing.com`, which is an invalid hostname. The role field has the same limitation because <Constant name="dbt" /> sends it as-is in the OAuth scope.

</Expandable>

<Expandable alt_header="Audit your run metadata">

This example uses the <Constant name="dbt" /> run ID, which <Constant name="dbt_platform" /> sets automatically for each run. You can use this extra data field for auditing and debugging:

```sql

{{ config(materialized='incremental', unique_key='user_id') }}

with users_aggregated as (

    select
        user_id,
        min(event_time) as first_event_time,
        max(event_time) as last_event_time,
        count(*) as count_total_events

    from {{ ref('users') }}
    group by 1

)

select *,
    -- Inject the run id if present, otherwise use "manual"
    '{{ env_var("DBT_CLOUD_RUN_ID", "manual") }}' as _audit_run_id

from users_aggregated
```

</Expandable>

<Expandable alt_header="Configure Semantic Layer credentials">

import SLEnvVars from '/snippets/_sl-env-vars.md';

<SLEnvVars/>

</Expandable>
