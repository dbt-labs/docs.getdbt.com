---
title: "Secure views"
id: "snowflake-secure-views"
description: "Hide a Snowflake view's definition from other roles."
sidebar_label: "Secure views"
tags: ['Snowflake', 'dbt v2', 'dbt v1']
---

<span id="secure-views"></span>

To create a Snowflake [secure view](https://docs.snowflake.net/manuals/user-guide/views-secure.html), use the `secure` config for view models. Secure views can be used to limit access to sensitive data. Note: secure views may incur a performance penalty, so you should only use them if you need them.

The following example configures the models in the `sensitive/` folder to be configured as secure views.

<File name='dbt_project.yml'>

```yaml
name: my_project
version: 1.0.0

models:
  my_project:
    sensitive:
      +materialized: view
      +secure: true
```

</File>
