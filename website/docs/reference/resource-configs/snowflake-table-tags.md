---
title: "Configuring table tags"
id: "snowflake-table-tags"
description: "Add Snowflake tags to tables, views, and dynamic tables."
sidebar_label: "Table tags"
tags: ['Snowflake', 'dbt v2', 'dbt v1']
---

<VersionBlock firstVersion="1.10">

<span id="configuring-table-tags"></span>

To add tags to tables, views, and dynamic tables, use the `table_tag` config. Note, the tag must already exist in Snowflake before you apply it.

<File name='models/<modelname>.sql'>

```sql
{{ config(
    table_tag = "my_tag_name = 'my_tag_value'"
) }}

select ...

```

</File>

</VersionBlock>
