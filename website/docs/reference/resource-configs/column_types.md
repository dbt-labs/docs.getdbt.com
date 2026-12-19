---
description: "Optionally specify the data type of each column in a seed instead of letting dbt infer types from the column values."
resource_types: [seeds]
datatype: {column_name: datatype}
---

## Description
Optionally specify the database type of columns in a [seed](/docs/build/seeds), by providing a dictionary where the keys are the column names, and the values are a valid datatype (this varies across databases).

Without specifying this, dbt will infer the datatype based on the column values in your seed file.

## Usage
Specify column types in your `dbt_project.yml` file:

<File name='dbt_project.yml'>

```yml
seeds:
  jaffle_shop:
    country_codes:
      +column_types:
        country_code: varchar(2)
        country_name: varchar(32)
```

</File>



Or:

<File name='seeds/properties.yml'>

```yml

seeds:
  - name: country_codes
    config:
      column_types:
        country_code: varchar(2)
        country_name: varchar(32)
```

</File>

If you have previously run `dbt seed`, you'll need to run `dbt seed --full-refresh` for the changes to take effect.

Note that in `dbt_project.yml` you need to use the full folder path to the seed when configuring `column_types`. For example, for a seed file at `seeds/marketing/utm_mappings.csv`, you will need to configure it like so:

<File name='dbt_project.yml'>

```yml
seeds:
  jaffle_shop:
    marketing:
      utm_mappings:
        +column_types:
          utm_source: varchar(32)
          utm_campaign: varchar(64)
```

</File>

In a seed properties file, reference the seed by its name, which is the CSV file name, instead of its folder path. The properties file can live next to the seed:

<File name='seeds/marketing/properties.yml'>

```yml
seeds:
  - name: utm_mappings
    config:
      column_types:
        utm_source: varchar(32)
        utm_campaign: varchar(64)
```

</File>

## Examples

### Use a varchar column type to preserve leading zeros in a zipcode

<File name='dbt_project.yml'>

```yml
seeds:
  jaffle_shop: # you must include the project name
    warehouse_locations:
      +column_types:
        zipcode: varchar(5)
```

</File>

## Recommendation
Use this configuration when type inference doesn't give you the type you want. Otherwise, you can omit it.

<VersionBlock firstVersion="2.0">

If you need a seed column to stay text after you upgrade to v2, set `column_types` for that column and run `dbt seed --full-refresh`. Refer to [Column type inference](/docs/build/seeds#column-type-inference).

</VersionBlock>

## Troubleshooting
Note: The `column_types` configuration is case-sensitive, regardless of quoting configuration. If you specify a column as `Country_Name` in your Seed, you should reference it as `Country_Name`, and not `country_name`.  
