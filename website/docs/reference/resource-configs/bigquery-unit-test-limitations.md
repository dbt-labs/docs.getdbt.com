---
title: "Unit test limitations"
id: "bigquery-unit-test-limitations"
description: "Include every field of a BigQuery STRUCT in a unit test."
sidebar_label: "Unit test limitations"
tags: ['BigQuery', 'dbt v2', 'dbt v1']
---

<span id="unit-test-limitations"></span>

You must specify all fields in a BigQuery `STRUCT` for [unit tests](/docs/build/unit-tests). You cannot use only a subset of fields in a `STRUCT`.
