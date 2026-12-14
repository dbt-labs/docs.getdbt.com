---
title: "dbt Package Hub API"
id: package-hub-api
sidebar_label: "Package Hub API"
description: "Read-only JSON API for browsing dbt packages on the dbt Package Hub."
availability: all_users
---

# dbt Package Hub API

You can use the <Constant name="dbt" /> Package Hub API to programmatically look up packages versions and list packages available on [hub.getdbt.com](https://hub.getdbt.com). The Package Hub API serves static JSON files, so it's read-only and doesn't require authentication. No account, API key, or token is required, and it's available  to everyone, regardless of how you're using <Constant name="dbt" />. 

For instructions on installing packages in your dbt project, refer to [Packages](/docs/build/packages).

## Endpoints

The base URL is `https://hub.getdbt.com`.

| Endpoint | Returns |
| --- | --- |
| `GET /api/v1/index.json` | Every package on the Hub, as `namespace/package` |
| `GET /api/v1/{namespace}/{package}.json` | One package and all of its versions |

```bash
# List all packages
curl https://hub.getdbt.com/api/v1/index.json

# Get one package and its versions
curl https://hub.getdbt.com/api/v1/dbt-labs/dbt_utils.json
```

## About the data

- Some fields are optional. For example, `require_dbt_version` can be missing or an empty list.
- For package versions released prior to January 2027, `published_at` is unreliable and may be the Unix epoch (1970-01-01).
- A version `id` has the format `namespace/package/tag`. The `tag` can start with `v`, but the `version` field never does.

The full field descriptions are in the API reference.

## API reference and OpenAPI definition

<div className="grid--2-col">

<Card
    title="API reference"
    body="Browse the endpoints and try example requests."
    link="/dbt-hub/api"
    icon="pencil-paper"/>

<div className="card-container">
 <Card
    title="OpenAPI definition"
    link="https://hub.getdbt.com/api/v1/openapi.yaml"
    body="Download the OpenAPI 3.1 spec to generate clients or import into your tools."
    icon="pencil-paper"/>
    <a href="https://hub.getdbt.com/api/v1/openapi.yaml"
    aria-label="OpenAPI definition (opens in a new tab)"
    className="external-link"
    target="_blank"
    rel="noopener noreferrer">
    <Icon name='fa-external-link' />
  </a>
</div>

</div>
