import React, { useMemo, useState } from "react";
import styles from "./styles.module.css";
import { TABLES } from "./data";

/**
 * A look at the data your model produced, with a table and a chart, so
 * readers see the result of the build before they query it themselves.
 * The rows in ./data.js are real output from the sample project.
 *
 *   <DataPreview table="dailyRevenue" name="daily_revenue" where="Wizard Desktop" />
 *
 * Props:
 * - table: name of a table in ./data.js (required)
 * - name: model name shown in the header
 * - where: where the reader will see the real thing, used in the footer
 *
 * Dropped from the generated .md (data-md-hide). Agents get a short
 * description of the columns instead (data-md-only).
 */

const PREVIEW_ROWS = 10;

function format(value, column) {
  if (typeof value !== "number") {
    return value;
  }
  return column.includes("amount")
    ? value.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 })
    : String(value);
}

export default function DataPreview({ table, name, where = "the app" }) {
  const data = TABLES[table];
  const [view, setView] = useState("table");
  const [sort, setSort] = useState({ col: 0, dir: 1 });
  const [all, setAll] = useState(false);
  const [query, setQuery] = useState("");

  const sorted = useMemo(() => {
    if (!data) {
      return [];
    }
    const q = query.trim().toLowerCase();
    const rows = q
      ? data.rows.filter((r) => r.some((v) => String(v).toLowerCase().includes(q)))
      : data.rows;
    return [...rows].sort((a, b) => {
      const x = a[sort.col];
      const y = b[sort.col];
      return (x < y ? -1 : x > y ? 1 : 0) * sort.dir;
    });
  }, [data, sort, query]);

  if (!data) {
    return null;
  }

  const shown = all ? sorted : sorted.slice(0, PREVIEW_ROWS);
  const byDate = [...data.rows].sort((a, b) => (a[0] < b[0] ? -1 : 1));
  const max = Math.max(...byDate.map((r) => r[1]));
  const W = 640;
  const H = 200;
  const barW = W / byDate.length;

  return (
    <>
      <div className={styles.card} data-md-hide="true">
        <div className={styles.header}>
          <span className={styles.title}>{name ?? table}</span>
          <div className={styles.tabs} role="tablist" aria-label="View">
            {["table", "chart"].map((v) => (
              <button
                key={v}
                type="button"
                role="tab"
                aria-selected={view === v}
                className={`${styles.tab} ${view === v ? styles.active : ""}`}
                onClick={() => setView(v)}
              >
                {v === "table" ? "Table" : "Chart"}
              </button>
            ))}
          </div>
        </div>

        {view === "table" ? (
          <div className={styles.tableWrap}>
            <input
              type="search"
              className={styles.search}
              placeholder="Search table..."
              aria-label="Search table"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <table className={styles.table}>
              <thead>
                <tr>
                  {data.columns.map((c, i) => (
                    <th
                      key={c}
                      aria-sort={
                        sort.col === i ? (sort.dir === 1 ? "ascending" : "descending") : "none"
                      }
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setSort((s) => ({ col: i, dir: s.col === i ? -s.dir : 1 }))
                        }
                      >
                        {c}
                        {sort.col === i ? (sort.dir === 1 ? " ↑" : " ↓") : ""}
                      </button>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {shown.map((row) => (
                  <tr key={row[0]}>
                    {row.map((v, i) => (
                      <td key={i} className={i === 0 ? "" : styles.num}>
                        {format(v, data.columns[i])}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
            {sorted.length > PREVIEW_ROWS && (
              <button type="button" className={styles.more} onClick={() => setAll(!all)}>
                {all ? "Show fewer rows" : `Show all ${sorted.length} rows`}
              </button>
            )}
          </div>
        ) : (
          <div className={styles.chart}>
            <svg viewBox={`0 0 ${W} ${H + 24}`} role="img" aria-label={`Total order amount per day, ${byDate.length} days`}>
              {byDate.map((r, i) => {
                const h = (r[1] / max) * H;
                return (
                  <rect
                    key={r[0]}
                    x={i * barW + 1}
                    y={H - h}
                    width={Math.max(barW - 2, 1)}
                    height={h}
                    rx="1.5"
                    className={styles.barRect}
                  >
                    <title>{`${r[0]}: ${r[1]} across ${r[2]} order${r[2] === 1 ? "" : "s"}`}</title>
                  </rect>
                );
              })}
              <text x="0" y={H + 16} className={styles.axis}>{byDate[0][0]}</text>
              <text x={W} y={H + 16} className={styles.axis} textAnchor="end">
                {byDate[byDate.length - 1][0]}
              </text>
            </svg>
            <div className={styles.caption}>total_order_amount by order_date. Hover a bar for the day's numbers.</div>
          </div>
        )}

        <div className={styles.footer}>
          Real output from the sample project. You'll see your own in {where}.
        </div>
      </div>

      <div hidden data-md-only="true">
        <p>
          Expected result: {name ?? table} has {data.rows.length} rows with columns{" "}
          {data.columns.join(", ")}. First row: {data.rows[0].join(", ")}.
        </p>
      </div>
    </>
  );
}
