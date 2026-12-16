---
title: "BigQuery configurations"
sidebar_label: "BigQuery"
description: "Reference guide for BigQuery configurations in dbt."
id: "bigquery-configs"
tags: ['BigQuery', 'dbt v2', 'dbt v1']
---

import DocCardList from '@theme/DocCardList';
import PlatformConfigIntro from '/snippets/_platform-config-intro.md';

:::tip This page has a new layout
Each BigQuery setting now has its own page. This page lists the settings as cards. Select a card to open the full page.

Share any feedback by [opening a GitHub issue](https://github.com/dbt-labs/docs.getdbt.com/issues/new/choose), or answer **Was this page helpful?** at the bottom of the page.
:::

<PlatformConfigIntro platform="BigQuery" connectionNote={<><code>reservation</code> can be set in <code>profiles.yml</code>, in <code>dbt_project.yml</code>, or on a model.</>} summary="using project and dataset instead of database and schema, partitioning and clustering, reservations, encryption keys, labels and tags, incremental merge behavior, table expiration, authorized views, materialized views, and Python models." />

<DocCardList />
