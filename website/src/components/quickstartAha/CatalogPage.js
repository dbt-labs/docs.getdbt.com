import React, { useState } from 'react';
import Frame from './Frame';
import styles from './styles.module.css';
import { Check, Tile } from './ui';

const COLUMNS = [
  { name: 'customer_id', type: 'number', doc: 'Primary key', tests: ['unique', 'not_null'] },
  { name: 'first_order_date', type: 'date', doc: 'NULL when a customer has not yet placed an order.', tests: [] },
];

// Type a description in YAML on the left. The Catalog page on the right is
// what your teammates see.
export default function CatalogPage() {
  const [desc, setDesc] = useState('One record per customer');
  const [cols, setCols] = useState(false);

  return (
    <Frame label="Docs become a Catalog page" crumb="Catalog / customers" env="PROD" prompt="Edit the description. Your teammates see the page on the right.">
      <div className={styles.twoCol}>
        <div className={styles.editor}>
          <div className={styles.fileTab}>models/schema.yml</div>
          <pre className={styles.codeLines}>
            <code>
              {'models:\n  - name: customers\n    description: '}
              <input className={styles.yamlInput} aria-label="Model description" value={desc} maxLength={60} onChange={(e) => setDesc(e.target.value)} />
              {cols && COLUMNS.map((c) => `\n    - name: ${c.name}\n      description: ${c.doc}`).join('').replace('\n    - name', '\n    columns:\n    - name')}
            </code>
          </pre>
          <div className={styles.consoleBar}>
            <button type="button" className={styles.btnGhost} onClick={() => setCols(!cols)}>{cols ? 'Remove column descriptions' : 'Add column descriptions'}</button>
          </div>
        </div>

        <div className={styles.catPage} aria-live="polite">
          <div className={styles.catHead}><Tile kind="mdl" /> <b>customers</b> <span className={styles.lxType}>Model</span></div>
          <h4 className={styles.catH}>Description</h4>
          <p className={desc ? styles.catText : styles.muted}>{desc || 'No description yet. This is what an undocumented model looks like.'}</p>
          <h4 className={styles.catH}>Columns</h4>
          <table className={styles.grid}>
            <thead><tr><th>Name</th><th>Description</th><th>Tests</th></tr></thead>
            <tbody>
              {COLUMNS.map((c) => (
                <tr key={c.name}>
                  <td><code className={styles.plainCode}>{c.name}</code></td>
                  <td className={cols ? '' : styles.muted}>{cols ? c.doc : 'None'}</td>
                  <td>{c.tests.length ? <span className={styles.catTests}><Check size={14} /> {c.tests.length}</span> : <span className={styles.muted}>0</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <p className={styles.fine}>The page updates after a production job runs. Descriptions live next to the code, so they ship with it.</p>
    </Frame>
  );
}
