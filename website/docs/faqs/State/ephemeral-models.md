---
title: How does dbt State handle ephemeral models?
description: "Learn how dbt State evaluates and tracks changes in ephemeral models."
sidebar_label: 'How does dbt State handle ephemeral models?'
id: ephemeral-models
---

Ephemeral models don't exist as objects in the warehouse, so dbt State can't reuse or clone them directly. Here's how dbt State tracks changes:

- **Code changes**: dbt compiles an ephemeral model's SQL into each downstream model as a CTE. When you change an ephemeral model's logic, the compiled SQL of its downstream models changes, too. dbt State detects this and rebuilds those downstream models, regardless of data freshness or `lag_tolerance`. Changes that don't affect the logic (such as comments or whitespace) don't trigger a rebuild.
- **Data freshness**: Since ephemeral models don't exist in the warehouse, they have no last-modified timestamp of their own. dbt State determines freshness from the upstream tables and sources the ephemeral model queries. So, for example, if the ephemeral model `recent_orders` queries the upstream `orders` table, dbt State uses the last-modified timestamp of `orders` to determine freshness.
