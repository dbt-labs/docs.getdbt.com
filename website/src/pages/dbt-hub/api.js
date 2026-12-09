import React, { Suspense } from "react";
import Layout from "@theme/Layout";
import BrowserOnly from "@docusaurus/BrowserOnly";

const LazyStoplight = React.lazy(() => import("../../components/stoplight"));
const Fallback = (
  <div style={{ minHeight: "calc(100vh - var(--ifm-navbar-height))" }} />
);

function dbtHubAPI() {
  return (
    <Layout permalink="/" title="dbt Package Hub API reference">
      <BrowserOnly>
        {() => (
          <Suspense fallback={Fallback}>
            <LazyStoplight version="hub" />
          </Suspense>
        )}
      </BrowserOnly>
    </Layout>
  );
}

export default dbtHubAPI;
