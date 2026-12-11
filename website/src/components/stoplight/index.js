import { API } from "@stoplight/elements";
import React from "react";
import useBaseUrl from "@docusaurus/useBaseUrl";

const ADMIN_SPEC_BASE =
  "https://raw.githubusercontent.com/dbt-labs/dbt-cloud-openapi-spec/master/openapi-";

const SPECS = {
  v1: `${ADMIN_SPEC_BASE}v1.yaml`,
  v2: `${ADMIN_SPEC_BASE}v2.yaml`,
  v3: `${ADMIN_SPEC_BASE}v3.yaml`,
  private: `${ADMIN_SPEC_BASE}private.yaml`,
  // Package Hub API. TEMPORARY: points at the api-docs-page branch of
  // dbt-labs/hub.getdbt.com (PR #4968) so the page can be previewed.
  // Before merging this PR, change `api-docs-page` to `master` once #4968 is
  // merged. After the Hub's vercel.json sends CORS headers for /api/*, switch
  // to https://hub.getdbt.com/api/v1/openapi.yaml.
  hub: "https://raw.githubusercontent.com/dbt-labs/hub.getdbt.com/api-docs-page/source/api/v1/openapi.yaml",
};

export default function Stoplight({ version }) {
  const baseUrl = useBaseUrl("/");
  const specUrl = SPECS[version];

  if (!specUrl) {
    return null;
  }

  return (
    <>
      <link href="/css/stoplight-base.css" type="text/css" rel="stylesheet" />
      <link href="/css/stoplight-custom.css" type="text/css" rel="stylesheet" />
      <API
        apiDescriptionUrl={specUrl}
        platformUrl={baseUrl}
        router="hash"
        basePath="/"
        hideSchemas
      />
    </>
  );
}
