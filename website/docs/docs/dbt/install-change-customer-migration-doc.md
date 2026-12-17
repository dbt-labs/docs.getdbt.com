---
title: "dbt namespace migration"
id: "dbt-namespace-migration"
description: "On February 2, 2027, unpinned installs of dbt-snowflake, dbt-bigquery, dbt-redshift, and dbt-core resolve to dbt v2. Learn who is affected and how to pin your version."
unlisted: true
---

Starting February 2, 2027, `pip` and `uv` will install dbt v2 by default when you install these packages without pinning a version.

- If you install `dbt-snowflake`, `dbt-bigquery`, or `dbt-redshift`, with or without `dbt-core`, you’ll get the full version of dbt v2 instead of <Constant name="dbtv1" />. It includes all adapters.
- If you install `dbt-core` on its own, you’ll get dbt OSS (`dbt-oss`), the Apache 2.0–licensed subset of dbt v2.

If you pin your dbt version, nothing changes for you. This is an install change, not a new release. <Constant name="dbtv2" /> includes every adapter, so these packages no longer need to pull in v1. The packages stay backward compatible, so your existing commands keep working.

## Who needs to take action

You're affected if you install dbt with pip or `uv` outside the <Constant name="dbt_platform" />, and any of these apply:

- You run an unpinned `pip install dbt-core dbt-snowflake`, `dbt-bigquery`, or `dbt-redshift` in CI pipelines, orchestrators, Docker images, or scripts.
- You use a lower-bound-only version range, such as `dbt-snowflake>=1.11`. A lower-bound-only range counts as unpinned. `uv add dbt-snowflake` writes this kind of range by default, so if you use `uv` and don't commit your `uv.lock`, you may be affected.
- You run an unpinned `pip install dbt-core` on its own.
- You install dbt as a tool from an adapter name, such as `uv tool install dbt-snowflake` or `pipx install dbt-snowflake`. The adapter package no longer ships a `dbt` command, so these installs stop working.

### Who isn't affected

You don't need to take action or make any updates at this time if:

- Your installs are pinned to an exact version (`==`) or capped below 2 (`<2`)
- Your environments are already installed, until you reinstall them or upgrade without a pin. For example, `pip install --upgrade dbt-snowflake` moves an existing environment to <Constant name="dbtv2" />.
- You use any other adapter. Other adapters keep installing <Constant name="dbtv1" />.
- You're on the <Constant name="dbt_platform" /> only (not using a hybrid setup with a local installation of dbt v1). Environments there run on [release tracks](/docs/dbt-versions/dbt-release-tracks), not pip installs. 
- You use homebrew, winget, or the standalone installer. These install the native `dbt` binary, which doesn't change.

## Take action

If you're [affected](#who-needs-to-take-action), take these steps to avoid disruption:

### 1. Pin your dbt version

Pin your version in requirements files, CI pipelines, orchestrators, and Docker images. Use an exact version (`==`) or cap below 2 (`<2`).

<File name="requirements.txt">

```txt
# Pin to v2.x
dbt==2.1

# Or pin to v1.x
dbt-core==1.12.0
dbt-snowflake==1.12.4
```

</File>

For example, to stay on v1 with Snowflake, pin both packages, such as `dbt-core==1.12.0` and `dbt-snowflake==1.12.4`.

### 2. Choose your install

Use the following table to choose a pip command for a new dbt install or see which version your existing command will install.

| Scenario | Run | You get |
| --- | --- | --- |
| Installing dbt v2 (recommended) | `pip install dbt` | The full version of dbt v2, with all adapters included |
| Running an existing unpinned `pip install dbt-core dbt-snowflake` (or `dbt-bigquery`, `dbt-redshift`) | No change needed | The full version of dbt v2. These commands stay backward compatible |
| Staying on dbt v1 | `pip install dbt-core==VERSION_1 dbt-ADAPTER==ADAPTER_VERSION_1` | dbt v1 with that adapter |

Use `pip install dbt` for new installs. Refer to [Install dbt](/docs/local/install-dbt) for other install methods.

### 3. Update tool installs

If you install dbt as a tool from an adapter name, install `dbt` instead:

```shell
# Before
uv tool install dbt-snowflake

# After
uv tool install dbt
```

## Other adapters

Only `dbt-snowflake`, `dbt-bigquery`, and `dbt-redshift` change. Every other adapter continues installing <Constant name="dbtv1" />.

- **Databricks and DuckDB:** Are generally available in dbt v2. To use v2, run `pip install dbt`. The `dbt-databricks` and `dbt-duckdb` packages are the v1 adapters.
- **Postgres, Spark, Athena, and third-party adapters:** Still install v1. Pin both packages for predictable installs. For example, `pip install dbt-core==VERSION_1 dbt-postgres==ADAPTER_VERSION_1`.

Check an adapter's setup page under [Supported data platforms](/docs/supported-data-platforms) for its current dbt v2 status.

## Use the open-source version

If you have a strict requirement to use open source software, run `pip install dbt-oss` for the Apache 2.0 subset of the engine. It has the same foundation as dbt, with a narrower set of capabilities. Refer to [Install dbt OSS](/docs/local/install-dbt-v2).

## Frequently asked questions

<Expandable alt_header="Why is this changing?">

In dbt v2, every adapter is bundled with the dbt engine, so adapter packages no longer need to pull in dbt v1. Unpinned `dbt-snowflake`, `dbt-bigquery`, and `dbt-redshift` installs still resolved to v1, a leftover from how we packaged v1. This change cleans that up.

</Expandable>

<Expandable alt_header="Is this a new release or product?">

No. It changes how existing package names resolve when they aren't pinned. dbt v2 itself doesn't change.

</Expandable>

<Expandable alt_header="Did you relicense dbt and the adapters?">

No. Every existing release of `dbt-snowflake`, `dbt-bigquery`, and `dbt-redshift` stays Apache 2.0 and installs exactly as before when pinned. Unpinned installs now resolve to the full version of dbt v2, which runs locally with no account required. For open source only, use `pip install dbt-oss`.

</Expandable>

<Expandable alt_header="Is this a forced upgrade?">

No. Pin your version and nothing changes. dbt v1 remains supported, and dbt v2 uses the same language specification, so upgrading later is low risk.

</Expandable>

<Expandable alt_header="Does this change the dbt platform?">

No. Environments in the <Constant name="dbt_platform" /> run on [release tracks](/docs/dbt-versions/dbt-release-tracks). This only changes what an unpinned pip-style install of these packages resolves to.

If you're using a hybrid setup with both <Constant name="dbt_platform" /> and a self-hosted installation of dbt v1, only the local installation could potentially be impacted. 

</Expandable>

<Expandable alt_header="Will this change my existing installs?">

Not on their own. An environment that's already installed only moves to dbt v2 if you reinstall it or run an unpinned upgrade. Pinned installs resolve exactly as they do today.

</Expandable>

<Expandable alt_header="Do I need to update my scripts?">

Usually not. `dbt-core` and `dbt-ADAPTER` stay backward compatible. The exception is tool installs: `uv tool install dbt-snowflake` and `pipx install dbt-snowflake` stop working because the adapter package no longer ships a `dbt` command. Use `uv tool install dbt` instead.

</Expandable>

<Expandable alt_header="What happens to an unpinned pip install dbt-core?">

On February 2, 2027, it installs dbt OSS instead of dbt v1. To stay on v1, for example, pin `dbt-core==1.12.0`.

</Expandable>

<Expandable alt_header="Does this affect Homebrew or winget?">

No. Homebrew, winget, and the standalone installer install the native `dbt` binary, which doesn't change. If you also installed dbt with pip, the first `dbt` on your `PATH` wins. Check which one runs with `which dbt` (`where dbt` on Windows).

</Expandable>

<Expandable alt_header="I use a third-party adapter that has no dbt v2 support. What should I do?">

Pin both packages. We're working with adapter maintainers so their v1 releases declare a dbt v1 dependency and never pull in dbt v2.

</Expandable>

## Troubleshooting

<Expandable alt_header="dbt stops with 'dbt packages are at different versions'">

This error means `dbt`, `dbt-core`, and `dbt-oss` have different versions, usually because you upgraded only one of them. Run the `pip install` command that dbt prints. It pins them all to the same version.

</Expandable>

<Expandable alt_header="dbt says an older dbt or dbt-oss is installed">

Run `pip install -U dbt` (or `pip install -U dbt-oss`). Don't uninstall the old package, because that removes the `dbt` command.

</Expandable>

<Expandable alt_header="The dbt command disappeared">

If you remove one of `dbt`, `dbt-core`, or `dbt-oss` on its own, you also remove the `dbt` command. Run `pip install --force-reinstall --no-deps dbt-core` to restore it.

</Expandable>

<Expandable alt_header="I need to stay on dbt v1">

Reinstall with both packages pinned to 1.x. For example, `pip install dbt-core==1.12.0 dbt-snowflake==1.12.4`.

</Expandable>

## Related docs

- [Install dbt](/docs/local/install-dbt)
- [Install dbt OSS](/docs/local/install-dbt-v2)
- [Supported data platforms](/docs/supported-data-platforms)
- [Upgrade to dbt v2](/docs/dbt-versions/dbt-upgrade/upgrading-to-v2)
