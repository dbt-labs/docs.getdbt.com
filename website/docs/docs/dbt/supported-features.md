---
title: "Supported features"
id: "supported-features"
sidebar_label: "dbt v2 features"
description: "Feature support and parity information for dbt."
pagination_next: null
pagination_prev: null
---

# dbt v2 features

<IntroText>

Learn about the features supported by dbt v2, including requirements and limitations.

</IntroText>

import FusionFeatures from '/snippets/_v2-features.md';

Get started with many dbt features right away when you install dbt v2 and the dbt VS Code extension. When you install dbt, you get v2 by default.

<FusionFeatures/>

## Parity with dbt v1

dbt v2 supports nearly all of v1.x's capabilities today. Refer to [Limitations](#limitations) below for the small number of gaps that remain.

v2 has also removed some deprecated features and introduced more rigorous validation of erroneous project code compared to v1.x. Refer to the [Upgrade guide](/docs/dbt-versions/dbt-upgrade/upgrading-to-v2) for details.

### Limitations

If your dbt v1 project uses any of the following, full migration to dbt v2 may not be possible yet:

- Models that rely on materialization features v2 doesn't fully support, or that need configurations it's still missing
- Tooling that depends on v1.x's exact log output
- Workflows built around dbt platform features v2 doesn't yet support, like model-level notifications
- Using the dbt VS Code extension in Cursor's Agent mode &mdash; lineage visualization only renders in Editor mode, so switch there if you need the full lineage tab

## Package support

import FusionPackages from '/snippets/_v2-supported-packages.md';

<FusionPackages />

import AboutFusion from '/snippets/_about-v2.md';

<AboutFusion hideFeaturesLink/>
