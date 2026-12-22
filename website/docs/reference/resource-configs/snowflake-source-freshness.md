---
title: "Source freshness known limitation"
id: "snowflake-source-freshness"
description: "Understand how Snowflake source freshness uses the LAST_ALTERED column."
sidebar_label: "Source freshness"
tags: ['Snowflake', 'dbt v2', 'dbt v1']
---

<span id="source-freshness-known-limitation"></span>

Snowflake calculates source freshness using information from the `LAST_ALTERED` column, meaning it relies on a field updated whenever any object undergoes modification, not only data updates. No action must be taken, but analytics teams should note this caveat. 

Per the [Snowflake documentation](https://docs.snowflake.com/en/sql-reference/info-schema/tables#usage-notes): 

  >The `LAST_ALTERED` column is updated when the following operations are performed on an object:
  >- DDL operations.
  >- DML operations (for tables only).
  >- Background maintenance operations on metadata performed by Snowflake.
