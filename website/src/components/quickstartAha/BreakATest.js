import React, { useState } from 'react';
import Frame from './Frame';
import styles from './styles.module.css';
import { Check } from './ui';

const BASE = [
  { id: 1, name: 'Michael P.' },
  { id: 2, name: 'Shawn M.' },
  { id: 3, name: 'Kathleen P.' },
];

export default function BreakATest() {
  const [dup, setDup] = useState(false);
  const [nul, setNul] = useState(false);
  const [ran, setRan] = useState(false);

  const rows = [
    ...BASE,
    ...(dup ? [{ id: 3, name: 'Kathleen P. (again)' }] : []),
    ...(nul ? [{ id: null, name: 'Mystery customer' }] : []),
  ];
  const bad = (r, i) => ran && ((r.id === null && nul) || (r.id === 3 && dup && i >= 2));
  const change = (fn) => { fn(); setRan(false); };
  const failed = (dup ? 1 : 0) + (nul ? 1 : 0);

  const tests = [
    { name: 'unique_customers_customer_id', fail: dup },
    { name: 'not_null_customers_customer_id', fail: nul },
  ];

  return (
    <Frame label="Catch bad data with a test" crumb="Models / customers" prompt="Break the data, then run the tests.">
      <div className={styles.toolbar}>
        <button type="button" className={styles.btnGhost} onClick={() => change(() => setDup(!dup))}>
          {dup ? 'Remove duplicate' : 'Add a duplicate customer'}
        </button>
        <button type="button" className={styles.btnGhost} onClick={() => change(() => setNul(!nul))}>
          {nul ? 'Remove missing id' : 'Add a customer with no id'}
        </button>
        <button type="button" className={styles.btn} onClick={() => setRan(true)}>Run dbt test</button>
      </div>

      <div className={styles.twoCol}>
        <table className={styles.grid}>
          <thead><tr><th>customer_id</th><th>name</th></tr></thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i} className={bad(r, i) ? styles.rowBad : ''}>
                <td>{r.id === null ? <em>null</em> : r.id}</td>
                <td>{r.name}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className={styles.statusCard} aria-live="polite">
          <div className={styles.statusRow}>
            {ran ? <Check ok={failed === 0} /> : <span className={styles.dotIdle} />}
            <b>Test results</b>
            <span className={styles.muted}>{ran ? (failed ? `${failed} failed` : 'All passed') : 'Not run yet'}</span>
          </div>
          {ran &&
            tests.map((t) => (
              <div key={t.name} className={styles.statusSub}>
                <Check ok={!t.fail} size={14} />
                <code>{t.name}</code>
                {t.fail && <span className={styles.errText}>Got 1 result, configured to fail if != 0</span>}
              </div>
            ))}
        </div>
      </div>
      {ran && failed > 0 && <p className={styles.note}>dbt caught it before a dashboard did. The highlighted rows are the culprits.</p>}
      {ran && failed === 0 && <p className={styles.okText}>All green. Now break something and run it again.</p>}
    </Frame>
  );
}
