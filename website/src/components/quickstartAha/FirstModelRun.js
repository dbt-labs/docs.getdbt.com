import React, { useState } from 'react';
import Frame from './Frame';
import styles from './styles.module.css';
import { Check, Cube, Tabs, Tile } from './ui';

const ROWS = [
  [1, 'Michael', 'P.', '2018-01-01', '2018-02-10', 2],
  [2, 'Shawn', 'M.', '2018-01-11', '2018-01-11', 1],
  [3, 'Kathleen', 'P.', '2018-01-02', '2018-03-11', 3],
];
const COLS = ['customer_id', 'first_name', 'last_name', 'first_order_date', 'most_recent_order_date', 'number_of_orders'];
const COMPILED = ['create or replace view dbt_yourname.customers as (', '  with customers as ( ... ),', '  orders as ( ... ),', '  customer_orders as ( ... ),', '  final as ( ... )', '  select * from final', ');'];

// Mimics the Studio IDE console: Preview, Compile, and Build buttons under the
// editor, with Results, Compiled code, and Lineage tabs.
export default function FirstModelRun() {
  const [tab, setTab] = useState('Results');
  const [previewed, setPreviewed] = useState(false);
  const [built, setBuilt] = useState(false);

  return (
    <Frame label="Run your first model" crumb="Studio / customers.sql" prompt="Preview the query, then build it into your warehouse.">
      <div className={styles.editor}>
        <div className={styles.fileTab}><Cube /> customers.sql</div>
        <pre className={styles.codeLines}>
          <code>
            <span className={styles.ln}>1</span><span className={styles.kw}>with</span>{' customers '}<span className={styles.kw}>as</span>{' ( ... ),\n'}
            <span className={styles.ln}>2</span>{'orders '}<span className={styles.kw}>as</span>{' ( ... ),\n'}
            <span className={styles.ln}>3</span>{'customer_orders '}<span className={styles.kw}>as</span>{' ( ... ),\n'}
            <span className={styles.ln}>4</span>{'final '}<span className={styles.kw}>as</span>{' ( ... )\n'}
            <span className={styles.ln}>5</span><span className={styles.kw}>select</span>{' * '}<span className={styles.kw}>from</span>{' final'}
          </code>
        </pre>
        <div className={styles.consoleBar}>
          <button type="button" className={styles.btnGhost} onClick={() => { setPreviewed(true); setTab('Results'); }}>Preview</button>
          <button type="button" className={styles.btnGhost} onClick={() => setTab('Compiled code')}>Compile</button>
          <button type="button" className={styles.btn} onClick={() => { setBuilt(true); setTab('Results'); }}>Build</button>
        </div>
      </div>

      <Tabs tabs={['Results', 'Compiled code', 'Lineage']} active={tab} onChange={setTab} />
      <div className={styles.panel} aria-live="polite">
        {tab === 'Results' && !previewed && !built && <p className={styles.muted}>Select Preview to see the rows this query returns. Nothing is saved yet.</p>}
        {tab === 'Results' && built && (
          <>
            <div className={styles.cmd}>dbt build --select customers</div>
            <div className={styles.runRow}><Check /> <b>customers</b> <span className={styles.muted}>view</span><span className={styles.time}>1.92s</span></div>
            <p className={styles.okText}>dbt created <code>dbt_yourname.customers</code> in your warehouse.</p>
          </>
        )}
        {tab === 'Results' && previewed && (
          <div className={styles.scrollX}>
            <table className={styles.grid}>
              <thead><tr>{COLS.map((c) => <th key={c}>{c}</th>)}</tr></thead>
              <tbody>{ROWS.map((r) => <tr key={r[0]}>{r.map((v, i) => <td key={COLS[i]}>{v}</td>)}</tr>)}</tbody>
            </table>
          </div>
        )}
        {tab === 'Compiled code' && <pre className={styles.codePlain}><code>{COMPILED.join('\n')}</code></pre>}
        {tab === 'Lineage' && (
          <div className={styles.canvas}>
            <div className={styles.loneNode}><Tile kind="mdl" /> customers</div>
            <p className={styles.fine}>One lonely model for now. It gets neighbors when you use <code>ref</code> later.</p>
          </div>
        )}
      </div>
      <p className={styles.fine}>{built ? 'Anyone with access can now query that view. You only wrote a select.' : 'Preview reads data. Build creates the object in your development schema.'}</p>
    </Frame>
  );
}
