---
title: "Databricks configurations"
sidebar_label: "Databricks"
description: "Configure Databricks-specific settings for models in dbt, including file formats, table properties, and materializations."
id: "databricks-configs"
tags: ['Databricks', 'dbt v2', 'dbt v1']
---

import DocCardList from '@theme/DocCardList';
import PlatformConfigIntro from '/snippets/_platform-config-intro.md';

:::tip This page has a new layout
Each Databricks setting now has its own page. This page lists the settings as cards. Select a card to open the full page.

Share any feedback by [opening a GitHub issue](https://github.com/dbt-labs/docs.getdbt.com/issues/new/choose), or answer **Was this page helpful?** at the bottom of the page.
:::

<PlatformConfigIntro platform="Databricks" connectionNote={<>Compute and <code>query_tags</code> can be set in <code>profiles.yml</code> and on a model.</>} summary="tables, columns, row filters, incremental models, Python models, compute, query tags, file formats, materialized views, streaming tables, and metric views." />

<DocCardList />
