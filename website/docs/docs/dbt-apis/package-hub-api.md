---
title: "dbt Package Hub API"
id: package-hub-api
sidebar_label: "Package Hub API"
description: "Read-only JSON API for browsing dbt packages on the dbt Package Hub."
availability: all_users
---

# dbt Package Hub API

The <Constant name="dbt" /> Package Hub API is a read-only JSON API for the packages listed on [hub.getdbt.com](https://hub.getdbt.com). Use it to list packages and look up the versions of a package. No account, API key, or token is required, and it's available regardless of your <Constant name="dbt" /> plan.

The API is served as static files, so there is no request quota to manage and no write access.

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

## Things to know about the data

- Some fields are optional. For example, `require_dbt_version` can be missing or an empty list.
- `published_at` is sometimes a placeholder date in 1970.
- A version `id` follows the package's git tag, so it can start with a `v`.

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
    className="external-link"
    target="_blank"
    rel="noopener noreferrer">
    <Icon name='fa-external-link' />
  </a>
</div>

</div>
