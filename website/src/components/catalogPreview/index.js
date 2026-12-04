import React, { useState } from "react";
import styles from "./styles.module.css";
import LineageGraph from "../lineageGraph";

/**
 * A preview of a model page in dbt Catalog, so readers can see where the model
 * they just built ends up. It mimics the General, Code, and Columns tabs of the
 * Catalog model page. It is not connected to anything: the reader still opens
 * Catalog in the dbt platform to see their own project.
 *
 *   <CatalogPreview />
 *
 * The content is real output from the quickstart's sample project (the model's
 * SQL, columns, tests, and row count). Labels follow the Catalog model page.
 * Performance and Recommendations are shown but not part of the preview.
 *
 * Dropped from the generated .md (data-md-hide). Agents get a one-line
 * description instead (data-md-only).
 */

const MODEL = {
  name: "daily_revenue",
  rows: 69,
  description: "Total order amount and order count per order date",
  code: `with orders as (

    select
        order_date,
        amount
    from {{ ref('orders') }}

),

final as (

    select
        order_date,
        sum(amount) as total_order_amount,
        count(*) as order_count

    from orders

    group by order_date

)

select * from final`,
  columns: [
    ["order_date", "Date (UTC) that the orders were placed"],
    ["total_order_amount", "Total amount of orders placed on this date"],
    ["order_count", "Number of orders placed on this date"],
  ],
  tests: ["not_null_daily_revenue_order_date", "unique_daily_revenue_order_date"],
};

const TABS = ["General", "Code", "Columns"];
const DISABLED_TABS = ["Performance", "Recommendations"];

export default function CatalogPreview() {
  const [tab, setTab] = useState("General");
  const [testsOpen, setTestsOpen] = useState(false);

  return (
    <>
      <div className={styles.root} data-md-hide="true">
        <div className={styles.crumbs}>
          Your account <span className={styles.env}>PROD</span> / Jaffle Shop Project / Models /{" "}
          {MODEL.name}
        </div>

        <div className={styles.top}>
          <div>
            <h4 className={styles.name}>{MODEL.name}</h4>
            <div className={styles.meta}>
              <span>Model</span>
              <span>Last run just now</span>
              <span>Table</span>
              <span>{MODEL.rows} rows</span>
            </div>
          </div>
          <span className={styles.studio}>Open in Studio</span>
        </div>

        <div className={styles.tabs} role="tablist">
          {TABS.map((t) => (
            <button
              key={t}
              type="button"
              role="tab"
              aria-selected={tab === t}
              className={`${styles.tab} ${tab === t ? styles.active : ""}`}
              onClick={() => setTab(t)}
            >
              {t}
            </button>
          ))}
          {DISABLED_TABS.map((t) => (
            <span key={t} className={styles.tabOff} title="Not part of this preview">
              {t}
            </span>
          ))}
        </div>

        {tab === "General" && (
          <div className={styles.panel}>
            <div className={styles.label}>Description</div>
            <div className={styles.box}>{MODEL.description}</div>

            <div className={styles.label}>Latest status</div>
            <div className={styles.box}>
              <div className={styles.row}>
                <span>
                  <span className={styles.dotOk} /> Last run status
                </span>
                <span className={styles.link}>View run</span>
              </div>
              <button
                type="button"
                className={`${styles.row} ${styles.rowButton}`}
                aria-expanded={testsOpen}
                onClick={() => setTestsOpen(!testsOpen)}
              >
                <span>
                  <span className={styles.chev}>{testsOpen ? "▾" : "▸"}</span>
                  <span className={styles.dotPass}>✓</span> Test results
                </span>
                <span className={styles.muted}>{MODEL.tests.length} passed</span>
              </button>
              {testsOpen && (
                <ul className={styles.tests}>
                  {MODEL.tests.map((t) => (
                    <li key={t}>
                      <span className={styles.dotPass}>✓</span> {t}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className={styles.label}>Lineage</div>
            <div className={styles.lineage}>
              <LineageGraph graph="jaffleShopWithRevenue" focus="daily_revenue" height={240} embedded />
            </div>
          </div>
        )}

        {tab === "Code" && (
          <div className={styles.panel}>
            <pre className={styles.code}>
              <code>{MODEL.code}</code>
            </pre>
          </div>
        )}

        {tab === "Columns" && (
          <div className={styles.panel}>
            <table className={styles.cols}>
              <thead>
                <tr>
                  <th>Column</th>
                  <th>Description</th>
                </tr>
              </thead>
              <tbody>
                {MODEL.columns.map(([n, d]) => (
                  <tr key={n}>
                    <td className={styles.mono}>{n}</td>
                    <td>{d}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className={styles.footer}>
          A preview of a Catalog model page, built from the sample project. You'll see your own in
          Catalog.
        </div>
      </div>

      <div hidden data-md-only="true">
        <p>
          Expected result in Catalog: a page for the daily_revenue model ({MODEL.rows} rows, table)
          with its description, a passing last run, {MODEL.tests.length} passing tests, its SQL,
          columns, and lineage back to orders.
        </p>
      </div>
    </>
  );
}
