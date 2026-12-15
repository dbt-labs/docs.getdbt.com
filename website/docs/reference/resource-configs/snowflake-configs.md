---
title: "Snowflake configurations"
id: "snowflake-configs"
description: "Snowflake Configurations - Read this in-depth guide to learn about configurations in dbt."
tags: ['Snowflake', 'dbt v2', 'dbt v1']
---

import SnowflakeColumn from '/snippets/_snowflake-column-size.md';
import DocCardList from '@theme/DocCardList';
import PlatformConfigIntro from '/snippets/_platform-config-intro.md';

:::tip This page has a new layout
Each Snowflake setting now has its own page. This page lists the settings as cards. Select a card to open the full page.

Share any feedback by [opening a GitHub issue](https://github.com/dbt-labs/docs.getdbt.com/issues/new/choose), or answer **Was this page helpful?** at the bottom of the page.
:::

<PlatformConfigIntro platform="Snowflake" connectionNote={<>The default warehouse is set in <code>profiles.yml</code>. Set <code>snowflake_warehouse</code> on a model to override it.</>} summary="dynamic and interactive tables, transient and temporary tables, query tags, clustering, incremental merge behavior, Python models, virtual warehouses, grants and access policies, semantic views, table tags, and secure views." />

<SnowflakeColumn />

Snowflake Iceberg tables are covered on their own page, [Snowflake and Apache Iceberg](/docs/build/iceberg/adapters/snowflake-iceberg-support).

<DocCardList />
