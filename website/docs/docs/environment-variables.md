---
title: Environment variables
id: "environment-variables"
description: "Use environment variables to customize the behavior of your dbt project in the dbt platform and in local development."
sidebar_label: "Environment variables"
pagination_prev: "docs/environments-in-dbt"
availability: all_users
---

Environment variables let you change how a dbt project behaves depending on where it runs, without changing the project code. Use them to keep credentials and other secrets out of your code, and to switch values like a database, schema, or warehouse between development, staging, and production.

You set an environment variable outside of your project, and then read it in your project code with the [`env_var`](/reference/dbt-jinja-functions/env_var) Jinja function. For example, `{{ env_var('DBT_KEY', 'OPTIONAL_DEFAULT') }}` returns the value of `DBT_KEY`, or the optional default if the variable isn't set. If you don't supply a default and the variable isn't set, dbt raises an error: <VersionBlock lastVersion="1.99">a parsing error with the message `Env var required but not provided: 'KEY'`.</VersionBlock><VersionBlock firstVersion="2.0">`'env_var': environment variable 'KEY' not found`.</VersionBlock>

You can use environment variables in both the <Constant name="dbt_platform" /> and local development:

- <Constant name="dbt_platform" /> &mdash; Set values at the project, environment, or job level, or override them for yourself in the <Constant name="studio_ide" />.
- Local development &mdash; Set values in your shell or a `.env` file, which works with the <Constant name="dbt" /> CLI and the dbt VS Code extension. Loading a `.env` file requires <Constant name="fusion" /> or v1.12 or later.

Environment variable keys are case sensitive, so the key in `env_var()` must exactly match the variable you defined. The exception is Windows, where lookups are case insensitive in <Constant name="fusion" /> and v1.12 or later.

## Set and override environment variables in the dbt platform {#setting-and-overriding-environment-variables}

:::info Environment variable naming and prefixing
Environment variables in the <Constant name="dbt_platform" /> must be prefixed with `DBT_`. The <Constant name="dbt_platform" /> UI converts keys to uppercase, and the API rejects lowercase keys. When you reference `{{ env_var('DBT_KEY') }}` in your project code, the key must exactly match the variable defined in the <Constant name="dbt_platform" /> UI.

Two prefixes add behavior on top of the `DBT_` requirement:

- `DBT_ENV_SECRET_` &mdash; Marks the variable as a secret. Refer to [Handling secrets](#handling-secrets).
- `DBT_ENV_CUSTOM_ENV_` &mdash; <Constant name="dbt" /> strips the prefix and records the variable in the `env` section of the `metadata` in your artifacts.
:::

### Order of precedence

Environment variable values can be set in multiple places within <Constant name="dbt" />. As a result, <Constant name="dbt" /> will interpret environment variables according to the following order of precedence (lowest to highest):

 <Lightbox src="/img/docs/dbt-platform/using-dbt-platform/Environment Variables/env-var-precdence.png" title="Environment variables order of precedence"/>

There are four levels of environment variables:

 1. The optional default argument supplied to the `env_var` Jinja function in code, which can be overridden at (_lowest precedence_)
 2. The project-wide level by its default value, which can be overridden at
 3. The environment level, which can in turn be overridden again at
 4. The job level (job override) or in the <Constant name="studio_ide" /> for an individual dev (personal override). (_highest precedence_)

### Setting environment variables

To set environment variables at the project and environment level, click **Orchestration** in the left-side menu, then select **Environments**. Click **Environment variables** to add and update your environment variables.

<Lightbox src="/img/docs/dbt-platform/using-dbt-platform/Environment Variables/navigate-to-env-vars.png" title="Environment variables tab"/>

You'll notice there is a **Project default** column. This is a great place to set a value that will persist across your whole project, independent of where the code is run. We recommend setting this value when you want to supply a catch-all default or add a project-wide token or secret.

To the right of the **Project default** column, you can see all your environments. Values set at the environment level take priority over the project-level default value. This is where you can tell <Constant name="dbt" /> to interpret an environment value differently in your staging versus production environment, as an example.

<Lightbox src="/img/docs/dbt-platform/using-dbt-platform/Environment Variables/project-environment-view.png" title="Setting project level and environment level values"/>

### Overriding environment variables at the job level

You may have multiple jobs that run in the same environment, and you'd like the environment variable to be interpreted differently depending on the job.

When setting up or editing a job, you will see a section where you can override environment variable values defined at the environment or project level.

<Lightbox src="/img/docs/dbt-platform/using-dbt-platform/Environment Variables/job-override.gif" title="Navigating to environment variables job override settings"/>

Every job runs in a specific deployment environment, and by default, a job will inherit the values set at the environment level (or the highest precedence level set) for the environment in which it runs. If you'd like to set a different value at the job level, edit the value to override it. Job overrides apply to every job type.

<Lightbox src="/img/docs/dbt-platform/using-dbt-platform/Environment Variables/job-override.png" title="Setting a job override value"/>

### Overriding environment variables at the personal level

You can also set a personal value override for an environment variable when you develop in the dbt-integrated developer environment (<Constant name="studio_ide" />). By default, <Constant name="dbt" /> uses environment variable values set in the project's development environment. To see and override these values, from <Constant name="dbt" />:
1. Click your account name in the left side menu and select **Account settings**.
2. Under the **Your profile** section, click **Credentials** and then select your project.
3. Scroll to the **Environment variables** section and click **Edit** to make the necessary changes.

To supply an override, developers can edit and specify a different value to use. These values will be respected in the <Constant name="studio_ide" /> both for the Results and Compiled SQL tabs.

<Lightbox src="/img/docs/dbt-platform/using-dbt-platform/Environment Variables/personal-override.png" width="60%" title="Setting a personal override value"/>

:::info Appropriate coverage
If you have not set a project level default value for every environment variable, it may be possible that <Constant name="dbt" /> does not know how to interpret the value of an environment variable in all contexts. In such cases, dbt raises a missing-variable error. <VersionBlock lastVersion="1.99">In v1, the message is `Env var required but not provided: 'KEY'`.</VersionBlock><VersionBlock firstVersion="2.0">In v2, the message is `'env_var': environment variable 'KEY' not found`.</VersionBlock>
:::

:::info Changing environment variables mid-session in the <Constant name="studio_ide" />
If you change the value of an environment variable mid-session while using the <Constant name="studio_ide" />, you may have to refresh the <Constant name="studio_ide" /> for the change to take effect.
:::

To refresh the <Constant name="studio_ide" /> mid-development, click the status indicator at the bottom right corner of the <Constant name="studio_ide" /> (for example, **Parsed** or **Error**). In the modal that opens, select **Restart Studio**. This loads your environment variable values into your development environment.

<Lightbox src="/img/docs/dbt-platform/using-dbt-platform/Environment Variables/refresh-ide.png" title="Refreshing IDE mid-session"/>

dbt detects changes to environment variables used in models, macros, and `dbt_project.yml`. Changes to variables used in some `profiles.yml` credential fields may not invalidate partial parsing. If your dbt project isn't compiling to the values you've set, try deleting the `target/partial_parse.msgpack` file in your dbt project, which forces dbt to re-compile your whole project.

## Set environment variables in local development {#local-environment-variables}

<Constant name="fusion"/> and v1.12 or later automatically load environment variables from a `.env` file. This helps you manage credentials and settings without hardcoding them in your `profiles.yml` or exposing them in your shell history. Earlier versions of v1 don't load `.env` files, so set variables in your shell profile (such as `~/.zshrc` or `~/.bashrc`) instead. The dbt VS Code extension also has its own settings for environment variables, and it reads `.env` files differently from the CLI. Refer to [VS Code extension behavior](#vs-code-extension-behavior).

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

3. Run dbt commands normally. dbt automatically loads the variables from the `.env` file. For example, running `dbtf debug` shows your connection using the values from `.env`:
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

:::note Where dbt looks for the `.env` file
We recommend placing your `.env` file in the project root and running dbt commands from that location.

- <Constant name="fusion"/> loads the file _only_ from your current working directory and never searches parent directories. If you run commands from a different directory, dbt doesn't find a `.env` file in your project root.
- v1.12 and later search for the file starting in your current working directory and then walk up through its parent directories.

The `--project-dir` flag and the `DBT_PROJECT_DIR` and `DBT_ENGINE_PROJECT_DIR` environment variables don't change where dbt looks for `.env`. <Constant name="fusion"/> loads `.env` before it parses CLI options, so a `.env` file can itself set `DBT_PROJECT_DIR` or `DBT_ENGINE_PROJECT_DIR`. From v1.11, `DBT_ENGINE_PROJECT_DIR` is the preferred name, and `DBT_PROJECT_DIR` still works.
:::

### `.env` file syntax

In both dbt v2 and v1(v1.12+), lines can start with `export` (for example, `export DBT_MY_VAR=value`), and values can be wrapped in single or double quotes.

The two engines differ in how they handle the following cases:

| Behavior | dbt v2 | dbt v1 (v1.12+) |
| --- | --- | --- |
| Duplicate keys | The first definition wins. | The last definition wins. |
| Syntax errors | dbt silently stops reading the file at the error, so variables after it aren't loaded. | dbt logs a warning that it couldn't parse the line and keeps loading later lines. |
| Variable expansion | Expands `$VAR` and `${VAR}`, but not inside single quotes. | Expands only `${VAR}`, including inside single quotes. A bare `$VAR` stays literal. |

If a variable isn't loading as expected, check the lines above it in the `.env` file for typos.

### Local precedence order

When the same environment variable is defined in multiple places, the dbt CLI uses the following precedence order (highest to lowest):

1. Shell environment &mdash; Variables set directly in your shell (for example, `export DBT_MY_VAR=value`)
2. `.env` file &mdash; Variables defined in the `.env` file

This means environment variables set in your shell always override values from the `.env` file in the CLI. The dbt VS Code extension uses a different order.

### VS Code extension behavior

The dbt VS Code extension reads the `.env` file in your project folder, not the current working directory. It uses the following precedence order (lowest to highest):

1. Shell environment (`process.env`)
2. `.env` file in your project folder
3. The `dbt.environmentVariables` VS Code setting

Unlike the CLI, values from the `.env` file or the `dbt.environmentVariables` setting override variables set in your shell. For more details, refer to [Configure your local environment](/docs/configure-dbt-extension#set-environment-variables-locally).

:::tip Committing `.env` to your `.gitignore` file 
Add `.env` to your `.gitignore` file to prevent sensitive credentials from being committed to version control. In <Constant name="fusion"/> and v1.12 or later, the `dbt init` command includes `.env` in the generated `.gitignore` file. Earlier versions of v1 don't.

`.gitignore` only applies to files that <Constant name="git" /> isn't tracking yet. If `.env` is already committed, <Constant name="git" /> keeps tracking it and <Constant name="dbt" /> still reads it. To stop that, delete `.env` from your repo and commit the deletion.
:::

<VersionBlock firstVersion="1.12">

<Constant name="dbt_platform" /> job runs also load a `.env` file that's already committed to your repo. Refer to [Committed `.env` files](#committed-env-files).

</VersionBlock>

<VersionBlock firstVersion="1.12">

## Committed `.env` files

:::warning

Never commit `.env` files that contain credentials, tokens, or keys. Committed files should be used as templates for new users, to provide parity between local and platform runs, or used for shared defaults, but sensitive information shouldn't be included.

:::

If your repo contains a committed `.env` file, <Constant name="dbt_platform" /> job runs load it. A `.env` file can fill in a built-in variable that <Constant name="dbt_platform" /> doesn't set, which can change how your job behaves. A committed `.env` file can set any variable except `DBT_ENGINE_V2_PARSER`. If it sets that variable, the run fails with a "Blocked dbt v2 parser override" error.

How precedence works when a variable is set in more than one place:

- Built-in variables: If <Constant name="dbt_platform" /> sets the variable, <Constant name="dbt" /> uses that value and ignores `.env`. If <Constant name="dbt_platform" /> doesn't set it, <Constant name="dbt" /> uses the value from `.env`. A variable that's set to an empty value counts as set, so `.env` can't override it.
<VersionBlock firstVersion="1.12" lastVersion="1.99">
- Custom variables: A job override wins over an environment value, and an environment value wins over `.env`.
</VersionBlock>

For example, `DBT_CLOUD_ENVIRONMENT_TYPE` isn't set in a [general deployment environment](/docs/dbt-platform-environments#types-of-environments). If your committed `.env` sets it to `dev`, the job uses `dev`. In a production environment, <Constant name="dbt_platform" /> sets it to `prod`, so the job uses `prod` even if `.env` says something else.

Adding `.env` to `.gitignore` doesn't remove a file that's already committed. <Constant name="git" /> keeps tracking it and <Constant name="dbt" /> still loads it. To stop job runs from loading it, delete `.env` from your repo and commit the deletion.

</VersionBlock>

## Handling secrets

<Constant name="dbt_platform" /> encrypts the values of all custom environment variables at rest using an encryption key (for example, AWS KMS when your deployment is hosted on AWS). For values that are secret or otherwise sensitive, prefix the key with `DBT_ENV_SECRET_` for additional protection:

- The UI and API mask the value.
- <Constant name="dbt" /> scrubs the value from logs and error messages. In <Constant name="fusion" />, the value appears as `*****` everywhere.
- dbt never records the value in artifacts.
- You can only use the variable in `profiles.yml` and `packages.yml`. Using it in any other context returns an error. Refer to [`env_var`](/reference/dbt-jinja-functions/env_var) for details.

Decryption is restricted to specific flows where the value is required, such as when a job runs.

<Lightbox src="/img/docs/dbt-platform/using-dbt-platform/Environment Variables/DBT_ENV_SECRET.png" title="DBT_ENV_SECRET prefix obfuscation"/>

**Note**: An environment variable can be used to store a [git token for repo cloning](#clone-private-packages). We recommend you make the git token's permissions read only and consider using a machine account or service user's PAT with limited repo access in order to practice good security hygiene.

## Special environment variables

<Constant name="dbt" /> includes built-in environment variables that <Constant name="dbt_platform" /> sets for you. You can't change them in <Constant name="dbt_platform" />, and the order of precedence on this page doesn't apply to them at the project, environment, or job level.

### Studio IDE details

<VersionBlock firstVersion="1.12">

The <Constant name="studio_ide" /> doesn't load your project's `.env` file when you compile or preview, so a variable that's set only in `.env` has no value there. This is because the <Constant name="studio_ide" /> uploads only an allowlist of project files, which normally doesn't include a `.env` file at your project root. There are two exceptions: if any path configuration in your project contains Jinja, <Constant name="dbt" /> uploads the whole project, including `.env`, and a `.env` file inside a model or macro directory is also uploaded.

</VersionBlock>

The following environment variable is set automatically for the <Constant name="studio_ide" />:

- `DBT_CLOUD_GIT_BRANCH` &mdash; Provides the development Git branch name in the [<Constant name="studio_ide" />](/docs/platform/studio-ide/develop-in-studio).
  - The variable changes when the branch is changed.
  - Doesn't require restarting the <Constant name="studio_ide" /> after a branch change.
  - Currently not available in the [<Constant name="dbt" /> CLI](/docs/platform/dbt-cli-installation).

Use case &mdash; This is useful in cases where you want to dynamically use the Git branch name as a prefix for a [development schema](/docs/build/custom-schemas) (`{{ env_var('DBT_CLOUD_GIT_BRANCH') }}`).

### dbt platform context

The following environment variables are set automatically: 

- `DBT_ENV` &mdash; This key is reserved for the <Constant name="dbt" /> application. Don't set it or rely on its value in your project.
- `DBT_CLOUD_ENVIRONMENT_NAME` &mdash; The name of the <Constant name="dbt" /> environment in which `dbt` is running. 
- `DBT_CLOUD_ENVIRONMENT_TYPE` &mdash; The type of <Constant name="dbt" /> environment in which `dbt` is running. The valid values are `dev`, `staging`, or `prod`. The variable isn't set for [General deployment environments](/docs/dbt-platform-environments#types-of-environments), so use a default like `{{ env_var('DBT_CLOUD_ENVIRONMENT_TYPE', '') }}`.<VersionBlock firstVersion="1.12"> If <Constant name="dbt_platform" /> doesn't set this variable, a committed `.env` file can set it. In a production environment, <Constant name="dbt_platform" /> sets it to `prod`, and `.env` can't override that.</VersionBlock>
- `DBT_CLOUD_INVOCATION_CONTEXT` &mdash; The context type in which `dbt` is invoked. The values are `dev`, `staging`, `prod`, or `ci`. Like `DBT_CLOUD_ENVIRONMENT_TYPE`, it isn't set in general deployment environments, except for CI jobs, which always get `ci`.
    - Additionally, use `DBT_CLOUD_INVOCATION_CONTEXT` in the `generate_schema_name()` macro to define explicit guidelines to use the default schema only (with the `dbt_cloud_pr_JOB_ID_PR_ID` format) in CI job runs, even if those CI jobs run in the same environment as production jobs.

### Run details

- `DBT_CLOUD_PROJECT_ID`<sup>*</sup> &mdash; The ID of the <Constant name="dbt" /> Project for this run
- `DBT_CLOUD_JOB_ID`<sup>*</sup> &mdash; The ID of the <Constant name="dbt" /> Job for this run
- `DBT_CLOUD_RUN_ID`<sup>*</sup> &mdash; The ID of this particular run
- `DBT_CLOUD_RUN_REASON_CATEGORY`<sup>*</sup> &mdash; The "category" of the trigger for this run (one of: `scheduled`, `github_pull_request`, `gitlab_merge_request`, `azure_pull_request`, `other`)
- `DBT_CLOUD_RUN_REASON`<sup>*</sup> &mdash; The specific trigger for this run (for example, `Kicked off from UI by EMAIL` or a custom value set through the API)
- `DBT_CLOUD_RUN_TRIGGER_CATEGORY`<sup>*</sup> &mdash; The category of the trigger for this run: API, CI, scheduled, or UI. Rerun, merge, and job-completion triggers are categorized as API.
- `DBT_CLOUD_RUN_UUID`<sup>*</sup> &mdash; The unique identifier (UUID) of this run
- `DBT_CLOUD_ENVIRONMENT_ID`<sup>*</sup> &mdash; The ID of the environment for this run
- `DBT_CLOUD_ACCOUNT_ID`<sup>*</sup> &mdash; The ID of the <Constant name="dbt" /> account for this run
- `DBT_CLOUD_ACCOUNT_IDENTIFIER` &mdash; The identifier of the <Constant name="dbt" /> account for this run

<sup>*</sup> When the value isn't empty, <Constant name="dbt" /> also sets a copy of these variables with the `DBT_ENV_CUSTOM_ENV_` prefix, such as `DBT_ENV_CUSTOM_ENV_DBT_CLOUD_RUN_ID`. Like other `DBT_ENV_CUSTOM_ENV_` variables, these copies are recorded in the `env` section of the `metadata` in your artifacts. The other `DBT_CLOUD_*` variables aren't copied.

### Git details

_The following variables are set for GitHub, GitLab, and Azure DevOps PR builds triggered using a webhook. They're also set for runs triggered through the API that pass `non_native_pull_request_id`, so other Git providers, such as Bitbucket, can use them. They're never set for scheduled, UI-triggered, or merge job runs._

- `DBT_CLOUD_PR_ID`<sup>*</sup> &mdash; The Pull Request ID in the connected version control system
- `DBT_CLOUD_GIT_SHA`<sup>*</sup> &mdash; The git commit SHA which is being run for this Pull Request build

<sup>*</sup> When the value isn't empty, <Constant name="dbt" /> also sets a copy of these variables with the `DBT_ENV_CUSTOM_ENV_` prefix, such as `DBT_ENV_CUSTOM_ENV_DBT_CLOUD_PR_ID`.


## Example usage

Environment variables can be used in many ways, and they give you the power and flexibility to do what you want to do more easily in <Constant name="dbt" />.

<Expandable alt_header="Clone private packages">

Now that you can set secrets as environment variables, you can pass git tokens into your package HTTPS URLs to allow for on-the-fly cloning of private repositories. Read more about enabling [private package cloning](/docs/build/packages#private-packages).

</Expandable>

<Expandable alt_header="Dynamically set your warehouse in your Snowflake connection">

Environment variables make it possible to dynamically change the Snowflake virtual warehouse size depending on the job. Instead of calling the warehouse name directly in your project connection, you can reference an environment variable which will get set to a specific virtual warehouse at runtime. 

For example, suppose you'd like to run a full-refresh job in an XL warehouse, but your incremental job only needs to run in a medium-sized warehouse. Both jobs are configured in the same <Constant name="dbt" /> environment. In your connection configuration, you can use an environment variable to set the warehouse name to `{{env_var('DBT_WAREHOUSE')}}`. Then in the job settings, you can set a different value for the `DBT_WAREHOUSE` environment variable depending on the job's workload.

Currently, it's not possible to dynamically set environment variables across models within a single run. This is because each env_var can only have a single set value for the entire duration of the run.

**Note** &mdash; You can also use this method with Databricks SQL Warehouse.

<Lightbox src="/img/docs/dbt-platform/using-dbt-platform/Environment Variables/warehouse-override.png" width="60%" title="Adding environment variables to your connection credentials"/>

:::info Environment variables and Snowflake OAuth limitations
Env vars work well with username/password and keypair, including scheduled jobs, because <Constant name="core" /> consumes the Jinja inserted into the autogenerated [`profiles.yml`](/docs/local/profiles.yml) and resolves it to do an `env_var` lookup. 

However, there are some limitations when using env vars with Snowflake OAuth Connection settings:

- You can't use them in the account/host field or the role field, but they can be used for database and warehouse. For these fields, [use extended attributes](/docs/deploy/deploy-environments#deployment-connection).

The role field has the same limitation because <Constant name="dbt" /> sends it as-is in the OAuth scope. Something to note, if you supply an environment variable in the account/host field, Snowflake OAuth Connection will **fail** to connect. This happens because the field doesn't pass through Jinja rendering, so <Constant name="dbt" /> simply passes the literal `env_var` code into a URL string like `{{ env_var("DBT_ACCOUNT_HOST_NAME") }}.snowflakecomputing.com`, which is an invalid hostname. Use [extended attributes](/docs/dbt-platform-environments#extended-attributes) instead.
:::

</Expandable>

<Expandable alt_header="Audit your run metadata">

Here's another motivating example that uses the <Constant name="dbt" /> run ID, which is set automatically at each run. This additional data field can be used for auditing and debugging:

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
