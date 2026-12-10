import React, { useState } from 'react';
import Frame from './Frame';
import styles from './styles.module.css';
import { Check, Cube, Tabs } from './ui';

const MODES = {
  view: {
    ddl: ['create or replace view analytics.customers as (', '  select * from analytics.stg_customers', ');'],
    note: 'Nothing is stored. The query runs every time someone reads it.',
  },
  table: {
    ddl: ['drop view if exists analytics.customers;', 'create table analytics.customers as (', '  select * from analytics.stg_customers', ');'],
    note: 'Results are stored, so reads are fast. The data refreshes each time dbt runs.',
  },
};

export default function MaterializeToggle() {
  const [mode, setMode] = useState('view');
  const [tab, setTab] = useState('Compiled code');
  const m = MODES[mode];

  return (
    <Frame label="Change a materialization" crumb="Models / customers" prompt="Change one word. Watch what dbt writes for you.">
      <div className={styles.editor}>
        <div className={styles.fileTab}>
          <Cube /> customers.sql
          <div className={styles.segment} role="group" aria-label="Materialization">
            {Object.keys(MODES).map((k) => (
              <button key={k} type="button" aria-pressed={mode === k} className={`${styles.segBtn} ${mode === k ? styles.segOn : ''}`} onClick={() => setMode(k)}>
                {k}
              </button>
            ))}
          </div>
        </div>
        <pre className={styles.codeLines}>
          <code>
            <span className={styles.ln}>1</span>
            {'{{ '}
            <span className={styles.fn}>config</span>
            {'(materialized='}
            <mark className={styles.hl}>
              <span className={styles.str}>{`'${mode}'`}</span>
            </mark>
            {') }}\n'}
            <span className={styles.ln}>2</span>
            {'\n'}
            <span className={styles.ln}>3</span>
            <span className={styles.kw}>select</span>
            {' * '}
            <span className={styles.kw}>from</span>
            {' {{ '}
            <span className={styles.fn}>ref</span>
            {'('}
            <span className={styles.str}>'stg_customers'</span>
            {') }}'}
          </code>
        </pre>
      </div>

      <Tabs tabs={['Commands', 'Compiled code']} active={tab} onChange={setTab} />
      <div className={styles.panel} aria-live="polite">
        {tab === 'Compiled code' ? (
          <pre className={styles.codePlain}>
            <code>{m.ddl.join('\n')}</code>
          </pre>
        ) : (
          <div className={styles.runRow}>
            <Check /> <b>customers</b> <span className={styles.muted}>{mode}</span>
            <span className={styles.time}>2.85s</span>
          </div>
        )}
      </div>
      <p className={styles.note}>{m.note}</p>
      <p className={styles.fine}>Exact SQL depends on your warehouse. You never write it.</p>
    </Frame>
  );
}
