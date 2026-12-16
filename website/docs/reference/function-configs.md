---
title: Function configurations
description: "Read this guide to learn about using function configurations in dbt."
meta:
  resource_type: Functions
  specific_configs: Function-specific configurations
---

import ConfigAvailableIntro from '/snippets/_config-available-intro.md';

<VersionCallout version="1.11" /> 

<IntroText>

Functions (user-defined functions, or UDFs) let you define SQL or Python logic once in your dbt project and call it from other queries. Configs control where they are built and how they are selected, including schema, database, alias, and tags. You can set them in `dbt_project.yml`, in a function's properties YAML file, or with a `{{ config() }}` block in the function's SQL file.

</IntroText>

## Available configurations

<ConfigAvailableIntro meta={frontMatter.meta} />

### Function-specific configurations

These configurations apply only to functions.

<Tabs
  groupId="config-languages"
  defaultValue="project-yaml"
  values={[
    { label: 'Project YAML file', value: 'project-yaml', },
    { label: 'Properties YAML file', value: 'property-yaml', },
    { label: 'SQL file config', value: 'config', },
  ]
}>
<TabItem value="project-yaml">

<File name='dbt_project.yml'>

```yml
functions:
  [<resource-path>](/reference/resource-configs/resource-path):
    [+](/reference/resource-configs/plus-prefix)[type](/reference/resource-configs/type): scalar | aggregate # optional, defaults to scalar
    [+](/reference/resource-configs/plus-prefix)[volatility](/reference/resource-configs/volatility): deterministic | stable | non-deterministic # optional
    [+](/reference/resource-configs/plus-prefix)[runtime_version](/reference/resource-configs/runtime-version): <string> # required for Python UDFs
    [+](/reference/resource-configs/plus-prefix)[entry_point](/reference/resource-configs/entry-point): <string> # required for Python UDFs
    [+](/reference/resource-configs/plus-prefix)[packages](/reference/resource-configs/packages): [<string>] # optional, Python UDFs only
    [+](/reference/resource-configs/plus-prefix)[external_libraries](/reference/resource-configs/external_libraries): [<string>] # optional, BigQuery JavaScript UDFs only, available in v2.1+
    [+](/reference/resource-configs/plus-prefix)snowflake:
      [quote_args](/reference/resource-configs/quote_args): true | false # optional, JavaScript UDFs on Snowflake only, available in 1.12+

```

</File>

</TabItem>


<TabItem value="property-yaml">

<File name='functions/properties.yml'>

```yaml

functions:
  - name: [<function-name>]
    config:
      [type](/reference/resource-configs/type): scalar | aggregate # optional, defaults to scalar
      [volatility](/reference/resource-configs/volatility): deterministic | stable | non-deterministic # optional
      [runtime_version](/reference/resource-configs/runtime-version): <string> # required for Python UDFs
      [entry_point](/reference/resource-configs/entry-point): <string> # required for Python UDFs
      [packages](/reference/resource-configs/packages): [<string>] # optional, Python UDFs only
      [external_libraries](/reference/resource-configs/external_libraries): [<string>] # optional, BigQuery JavaScript UDFs only, available in v2.1+
      snowflake:
        [quote_args](/reference/resource-configs/quote_args): true | false # optional, JavaScript UDFs on Snowflake only, available in 1.12+
      # standard configs that apply to functions
      [database](/reference/resource-configs/database): <string>
      [schema](/reference/resource-properties/schema): <string>
      [alias](/reference/resource-configs/alias): <string>
      [tags](/reference/resource-configs/tags): <string> | [<string>]
      [meta](/reference/resource-configs/meta): {<dictionary>}

```

</File>

</TabItem>

<TabItem value="config">

<File name='functions/<function_name>.sql'>

```sql
{{ config(
    [volatility](/reference/resource-configs/volatility)="deterministic" | "stable" | "non-deterministic",  # optional
    [database](/reference/resource-configs/database)="<string>",
    [schema](/reference/resource-properties/schema)="<string>",
    [alias](/reference/resource-configs/alias)="<string>",
    [tags](/reference/resource-configs/tags)="<string>" | ["<string>"],
    [meta](/reference/resource-configs/meta)={<dictionary>}
) }}

-- function body
```

</File>

</TabItem>

</Tabs>

### General configurations

General configurations apply across multiple resource types.


:::note Database, schema, and alias configuration
Functions support `database`, `schema`, and `alias` configurations just like models. These determine where the function is created in your warehouse. The function will use the standard dbt configuration precedence (specific config > project config > target profile defaults).
:::

<Tabs
  groupId="config-languages"
  defaultValue="project-yaml"
  values={[
    { label: 'Project YAML file', value: 'project-yaml', },
    { label: 'Properties YAML file', value: 'property-yaml', },
    { label: 'SQL file config', value: 'config', },
  ]
}>

<TabItem value="project-yaml">

<File name='dbt_project.yml'>

```yaml
functions:
  [<resource-path>](/reference/resource-configs/resource-path):
    [+](/reference/resource-configs/plus-prefix)[enabled](/reference/resource-configs/enabled): true | false
    [+](/reference/resource-configs/plus-prefix)[tags](/reference/resource-configs/tags): <string> | [<string>]
    [+](/reference/resource-configs/plus-prefix)[database](/reference/resource-configs/database): <string>
    [+](/reference/resource-configs/plus-prefix)[schema](/reference/resource-properties/schema): <string>
    [+](/reference/resource-configs/plus-prefix)[alias](/reference/resource-configs/alias): <string>
    [+](/reference/resource-configs/plus-prefix)[meta](/reference/resource-configs/meta): {<dictionary>}

```

</File>

</TabItem>


<TabItem value="property-yaml">

<File name='functions/properties.yml'>

```yaml

functions:
  - name: [<function-name>]
    config:
      [enabled](/reference/resource-configs/enabled): true | false
      [tags](/reference/resource-configs/tags): <string> | [<string>]
      [database](/reference/resource-configs/database): <string>
      [schema](/reference/resource-properties/schema): <string>
      [alias](/reference/resource-configs/alias): <string>
      [meta](/reference/resource-configs/meta): {<dictionary>}

```

</File>

</TabItem>

<TabItem value="config">

<File name='functions/<function_name>.sql'>

```sql
{{ config(
    [enabled](/reference/resource-configs/enabled)=true | false,
    [tags](/reference/resource-configs/tags)="<string>" | ["<string>"],
    [database](/reference/resource-configs/database)="<string>",
    [schema](/reference/resource-properties/schema)="<string>",
    [alias](/reference/resource-configs/alias)="<string>",
    [meta](/reference/resource-configs/meta)={<dictionary>}
) }}

-- function body
```

</File>

</TabItem>
</Tabs>


## Configuring functions

You can configure functions in `dbt_project.yml`, in a function's properties YAML file, or with `{{ config() }}` in the function's SQL file. The body lives in a SQL, Python, or JavaScript file under `functions/`. JavaScript bodies need <Constant name="dbt" /> v1.12+ on Snowflake and BigQuery. For language and adapter support, refer to [User-defined functions](/docs/build/udfs).

In the properties YAML file, put a `config` block on each function under `functions:`. dbt doesn't support a shared `config` at the `functions:` level. Use YAML anchors and aliases to reuse settings.

Function configurations, like model configurations, are applied hierarchically. For more info, refer to [config inheritance](/reference/define-configs#config-inheritance). 

Functions respect the same name-generation macros as models: [`generate_database_name`](/docs/build/custom-databases), [`generate_schema_name`](/docs/build/custom-schemas#how-does-dbt-generate-a-models-schema-name), and [`generate_alias_name`](/docs/build/custom-aliases).

### Examples

The following examples show how to apply the `schema` config to all functions, to functions in your project only, to a single function, and with a `{{ config() }}` block in the function SQL file.

#### Apply the `schema` configuration to all functions
To apply a configuration to all functions, including those in any installed [packages](/docs/build/packages), nest the configuration directly under the `functions` key:

<File name='dbt_project.yml'>

```yml

functions:
  +schema: udf_schema
```

</File>


#### Apply the `schema` configuration to all functions in your project
To apply a configuration to all functions in your project only (that is, _excluding_ any functions in installed packages), provide your [project name](/reference/project-configs/name.md) as part of the resource path.

For a project named `jaffle_shop`:

<File name='dbt_project.yml'>

```yml

functions:
  jaffle_shop:
    +schema: udf_schema
```

</File>

Similarly, you can use the name of an installed package to configure functions in that package.

#### Apply the `schema` configuration to one function only

To apply a configuration to one function only in a properties YAML file, specify the configuration in the function's `config` block:

<File name='functions/is_positive_int.yml'>

```yml

functions:
  - name: is_positive_int
    config:
      schema: udf_schema
```

</File>

To apply a configuration to one function only in `dbt_project.yml`, provide the full resource path (including the project name and subdirectories). For a project named `jaffle_shop`, with a function file at `functions/is_positive_int.sql`:

<File name='dbt_project.yml'>

```yml
functions:
  jaffle_shop:
    is_positive_int:
      +schema: udf_schema
```

</File>

#### Apply a config in the function SQL file

You can also set configs with a `{{ config() }}` block at the top of the function's SQL file:

<File name='functions/is_positive_int.sql'>

```sql
{{ config(
    schema='udf_schema'
) }}

select a_string rlike '^[0-9]+$'
```

</File>


## Example function configuration

The following example shows how to configure functions in a project named `jaffle_shop` that has two function files:
- `functions/is_positive_int.sql`
- `functions/marketing/clean_url.sql`


<File name='dbt_project.yml'>

```yml
name: jaffle_shop
...
functions:
  jaffle_shop:
    +enabled: true
    +schema: udf_schema
    # This configures functions/is_positive_int.sql
    is_positive_int:
      +tags: ['validation']
    marketing:
      +schema: marketing_udfs # this will take precedence
```

</File>

<File name='functions/is_positive_int.yml'>

```yml

functions:
  - name: is_positive_int
    description: Determines if a string represents a positive integer
    config:
      type: scalar
      volatility: deterministic
      database: analytics
      schema: udf_schema
    arguments:
      - name: a_string
        data_type: string
        description: The string to check
    returns:
      data_type: boolean
      description: Returns true if the string represents a positive integer
```

</File>
