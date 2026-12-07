---
title: "How does dbt pricing work?"
id: how-pricing-works
description: "Learn how dbt pricing works, including seats, usage, and successful models built."
sidebar_label: "How pricing works"
availability: platform
---

As a customer, you pay for the number of seats you have and the amount of usage consumed each month.  Seats are billed primarily on the amount of licenses purchased. 

Usage is based on the number of [Successful Models Built](#what-counts-as-a-successful-model-built) and, if purchased and used, <Constant name="semantic_layer" /> [Queried Metrics](#what-counts-as-a-queried-metric) subject to reasonable usage. All billing computations are conducted in Coordinated Universal Time (UTC).

### What counts as a seat license?
You can learn more about allocating users to your account in [Users and licenses](/docs/platform/manage-access/seats-and-users).
There are four types of possible seat licenses:
* **Analyst**\* &mdash; for permission sets assigned and shared amongst those who don't need day-to-day access.
* **Developer** &mdash; for permission sets that require day-to-day interaction with the <Constant name="dbt_platform" />.
* **IT** &mdash; for access to specific features related to account management (for example, configuring git integration).
* **Read-Only** &mdash; for access to view certain documents and reports.

\* The [Analyst license type](/docs/platform/manage-access/about-user-access?version=1.12#licenses) is not available for new purchase.

### What counts as a Successful Model Built?

A Successful Model Built is any <Term id="model">model</Term> successfully built in a <Constant name="dbt" /> deployment environment through <Constant name="dbt" />’s orchestration. This includes jobs run via the scheduler, CI builds (triggered by pull requests), and runs kicked off via the <Constant name="dbt" /> API. Models that build successfully are counted even if the overall run later fails. For example, if a job containing 100 models fails after 51 are built, only those 51 are counted.

Any models built in a <Constant name="dbt" /> development environment (for example, via the <Constant name="studio_ide" />) do not count towards your usage. Tests, seeds, ephemeral models, and snapshots also do not count. 

When a dynamic table is initially created, the model is counted (if the creation is successful). However, in subsequent runs, dbt skips these models unless the definition of the dynamic table has changed. This refers not to changes in the SQL logic but to changes in dbt's logic, specifically those governed by [`on_configuration_change config`](/reference/resource-configs/on_configuration_change)). The dynamic table continues to update on a cadence because the adapter is orchestrating that refresh rather than <Constant name="dbt" />. 


| What counts towards Successful Models Built |                     |
|---------------------------------------------|---------------------|
| View                                        | ✅                  |
| Table                                       | ✅                  |
| Incremental                                 | ✅                  |
| Ephemeral Models                            | ❌                  |
| Tests                                       | ❌                  |
| Seeds                                       | ❌                  |
| Snapshots                                   | ❌                  |

<br />
When [dbt State](/docs/deploy/dbt-state-about) is enabled, a reused model (skipped or cloned) doesn't count as a Successful Model Built. They're billed separately as daily active target tables (DATTs). For more information, refer to [dbt State usage](/docs/platform/billing/dbt-state-usage).

### What counts as a Queried Metric?

The <Constant name="semantic_layer" />, powered by MetricFlow, measures usage in distinct Queried Metrics.

- Every successful request you make to render or run SQL to the <Constant name="semantic_layer" /> API counts as at least one queried metric, even if no data is returned. 
- If the query calculates or renders SQL for multiple metrics, each calculated metric will be counted as a queried metric.
- If a request to run a query is not executed successfully in the data platform or if a query results in an error without completion, it is not counted as a queried metric. 
- Requests for metadata from the <Constant name="semantic_layer" /> are also not counted as queried metrics.

Examples of queried metrics include:

- Querying one metric, grouping by one or more dimensions → 1 queried metric

  ```shell
  dbt sl query --metrics revenue --group-by metric_time
  ```

- Querying two metrics, grouping by two dimensions → 2 queried metrics

  ```shell
  dbt sl query --metrics revenue,gross_sales --group-by metric_time,user__country
  ```

Compiling metrics counts the same way — one queried metric per metric compiled (for example, `dbt sl query --metrics revenue --compile` → 1 queried metric).

### Viewing usage in the product 

Viewing usage in the product is restricted to specific roles:

* Starter plan &mdash; Owner group
* Enterprise and Enterprise+ plans &mdash; Account and billing admin roles

If you have access to **Billing & Usage** (labeled **Billing** on some accounts) in **Account settings**, you can see an estimate of the month's usage, how your account tracks against it, and which projects are building the most models. Go to **Account settings** > **Billing & Usage**, then open **Overview** if it appears.

<Lightbox src="/img/docs/building-a-dbt-project/billing-usage-overview.png" width="80%" title="Account-level estimated usage on Billing & Usage Overview"/>

As a Starter and Developer plan user, you can see how the account is tracking against the included models built. As an Enterprise plan user, you can see how much you have drawn down from your annual commit and how much remains.

If Cost Insights isn't enabled, the **Project home** page shows how many models you build each month. Each **Environment** page shows which jobs build the most models.

<Lightbox src="/img/docs/building-a-dbt-project/billing-project-models-built.png" width="80%" title="Your Project home page displays how many models are built each month when Cost Insights is not enabled."/>

If Cost Insights isn't enabled, go to **Orchestration** > **Jobs**, open a job, then open the **Overview** section and select the **Models** tab to see **Models built** and **Models reused**. Choose **Last week**, **Last 14 days**, or **Last 30 days**.

<Lightbox src="/img/docs/building-a-dbt-project/billing-job-overview-models.png" width="80%" title="The Overview Models tab shows Models built and Models reused for the job when Cost Insights is not enabled."/>

If you have Cost Insights enabled, refer to [Project dashboard](/docs/explore/explore-cost-data#project-dashboard) and [Job details](/docs/explore/explore-cost-data#job-details) in [Explore cost data page](/docs/explore/explore-cost-data) for more information on the Cost Insights charts (**Cost**, **Usage**, **Query run time**, and **Builds**).

Usage data shown in <Constant name="dbt" /> is only an estimate and may be delayed, and some visualizations aren't available on legacy plans. Your final monthly usage appears on your monthly statements (Starter and Enterprise-tier plans).
