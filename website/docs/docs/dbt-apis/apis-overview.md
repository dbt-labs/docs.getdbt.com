---
title: "APIs Overview"
description: "Learn how dbt accounts on the Enterprise-tier plans can query the dbt APIs."
id: "overview"
pagination_next: "docs/dbt-apis/rate-limits"
pagination_prev: null
availability:
  surface: platform
  access: paid_plan
  minPlan: starter
---

import ApiRateLimitsCallout from '/snippets/_api-rate-limits-callout.md';

# APIs overview

dbt offers these APIs for administering accounts, reading project metadata, querying metrics, and listing packages, along with webhook notifications for job events. Accounts on the Starter, Enterprise, and Enterprise+ plans can query the <Constant name="dbt" /> APIs, except for the Package Hub API, which is open to everyone.

<Constant name="dbt" /> provides the following APIs:

- The [<Constant name="dbt" /> Administrative API](/docs/dbt-apis/admin-api) can be used to administrate a <Constant name="dbt" /> account. It can be called manually or with [the <Constant name="dbt" /> Terraform provider](https://registry.terraform.io/providers/dbt-labs/dbtcloud/latest).
- The [<Constant name="dbt" /> Discovery API](/docs/dbt-apis/discovery-api) can be used to fetch metadata related to the state and health of your dbt project.
- The [<Constant name="semantic_layer" /> APIs](/docs/dbt-apis/sl-api-overview) provides multiple API options which allow you to query your metrics defined in the <Constant name="semantic_layer" />.
- The [<Constant name="dbt" /> Package Hub API](/docs/dbt-apis/package-hub-api) is a read-only API for listing dbt packages and their versions. Unlike the other APIs, it needs no token and is open to everyone.

If you want to learn more about webhooks, refer to [Webhooks for your jobs](/docs/deploy/webhooks).

<ApiRateLimitsCallout />

## How to Access the APIs

<Constant name="dbt" /> supports two types of API Tokens: [personal access tokens](/docs/dbt-apis/user-tokens) and [service account tokens](/docs/dbt-apis/service-tokens). Requests to the <Constant name="dbt" /> APIs can be authorized using these tokens.
