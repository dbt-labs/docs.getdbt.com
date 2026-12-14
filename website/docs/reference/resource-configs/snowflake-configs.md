---
title: "Snowflake configurations"
id: "snowflake-configs"
description: "Snowflake Configurations - Read this in-depth guide to learn about configurations in dbt."
tags: ['Snowflake', 'dbt v2', 'dbt v1']
---

import SnowflakeColumn from '/snippets/_snowflake-column-size.md';
import PlatformConfigIntro from '/snippets/_platform-config-intro.md';

:::tip This page has a new layout
Each Snowflake setting now has its own page. This page lists the settings. Use the link under a heading to open the full page.

Share any feedback by [opening a GitHub issue](https://github.com/dbt-labs/docs.getdbt.com/issues/new/choose), or answer **Was this page helpful?** at the bottom of the page.
:::

<PlatformConfigIntro platform="Snowflake" connectionNote={<>The default warehouse is set in <code>profiles.yml</code>. Set <code>snowflake_warehouse</code> on a model to override it.</>} summary="dynamic and interactive tables, transient and temporary tables, query tags, clustering, incremental merge behavior, Python models, virtual warehouses, grants and access policies, semantic views, table tags, and secure views." />

<SnowflakeColumn />

## Iceberg table format

You can store a Snowflake model as an Iceberg table. The setup depends on whether Snowflake manages the catalog or you point the model at a catalog you define.

For more information on Snowflake Iceberg tables, visit [Snowflake and Apache Iceberg](/docs/build/iceberg/adapters/snowflake-iceberg-support).

## Dynamic tables

A dynamic table is a Snowflake materialization that Snowflake refreshes for you. Use it when the model should stay up to date between dbt runs.

For more information on dynamic tables, visit [Dynamic tables](/reference/resource-configs/snowflake-dynamic-tables).

<VersionBlock firstVersion="1.12">

## Interactive tables <Lifecycle status="preview" /> {#interactive-tables}

An interactive table is a Snowflake table built for fast queries. dbt's support for this materialization is in preview. You can leave the table static, or have Snowflake refresh it on its own.

For more information on interactive tables, visit [Interactive tables](/reference/resource-configs/snowflake-interactive-tables).

</VersionBlock>

<VersionBlock lastVersion="1.99">

## Semantic Views

A Semantic View stores metric definitions in Snowflake so those definitions can be shared across tools. You create them in dbt with the `dbt_semantic_view` package.

For more information on Semantic Views, visit [Semantic Views](/reference/resource-configs/snowflake-semantic-views).

</VersionBlock>

## Temporary tables

During an incremental build, dbt can use a view or a temporary table for the intermediate step. This setting chooses which one.

For more information on temporary tables, visit [Temporary tables](/reference/resource-configs/snowflake-temporary-tables).

## Transient tables

A transient table keeps less history than a permanent table, which can lower storage cost. dbt creates Snowflake tables as transient unless you change this setting.

For more information on transient tables, visit [Transient tables](/reference/resource-configs/snowflake-transient-tables).

## Query tags

A query tag is a label Snowflake stores with a query. You can use it later to find that query in Snowflake's query history.

For more information on query tags, visit [Query tags](/reference/resource-configs/snowflake-query-tags).

## Merge behavior (incremental models)

This setting chooses how dbt updates an incremental model in Snowflake, such as merging new rows into the existing table or replacing the table contents.

For more information on merge behavior, visit [Merge behavior (incremental models)](/reference/resource-configs/snowflake-merge-behavior).

## Configuring table clustering

Clustering groups similar rows together so Snowflake scans less data. You choose the columns with `cluster_by`.

For more information on table clustering, visit [Configuring table clustering](/reference/resource-configs/snowflake-table-clustering).

## Python model configuration

Python models on Snowflake run in Snowpark. This page covers the Python version, packages, and other settings those models use.

For more information on Python model configuration, visit [Python model configuration](/reference/resource-configs/snowflake-python-model-configuration).

## Configuring virtual warehouses

You can run a model or a test on a different Snowflake warehouse than the one in your connection profile.

For more information on virtual warehouses, visit [Configuring virtual warehouses](/reference/resource-configs/snowflake-virtual-warehouses).

## Copying grants

When dbt rebuilds a table or view, Snowflake can drop the privileges already granted on it. This setting keeps those privileges in place.

For more information on copying grants, visit [Copying grants](/reference/resource-configs/snowflake-copying-grants).

<VersionBlock firstVersion="1.10">

## Setting row access policies 

A row access policy controls which rows a role can see. You attach a policy that already exists in Snowflake to a model.

For more information on row access policies, visit [Setting row access policies](/reference/resource-configs/snowflake-row-access-policies).

## Configuring table tags 

A table tag is a label you add to a table, view, or dynamic table. The tag has to exist in Snowflake before you can apply it.

For more information on table tags, visit [Configuring table tags](/reference/resource-configs/snowflake-table-tags).

</VersionBlock>

## Secure views

A secure view hides how the view is defined from roles that can still query it. Use it when that definition should stay private.

For more information on secure views, visit [Secure views](/reference/resource-configs/snowflake-secure-views).

## Source freshness known limitation

On Snowflake, a freshness result can change when the table is altered, even if the data itself did not change.

For more information on source freshness, visit [Source freshness known limitation](/reference/resource-configs/snowflake-source-freshness).

<VersionBlock firstVersion="1.9">

## Pagination for object results

When a schema contains a lot of objects, dbt reads the list in pages. You can change the page size and how many pages dbt reads.

For more information on pagination, visit [Pagination for object results](/reference/resource-configs/snowflake-pagination).

</VersionBlock>

