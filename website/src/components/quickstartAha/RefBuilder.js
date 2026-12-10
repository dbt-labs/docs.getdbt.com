import React, { useState } from 'react';
import Frame from './Frame';
import styles from './styles.module.css';

const W = 150;
const H = 44;
const NODES = {
  raw_customers: { x: 8, y: 14, kind: 'src', label: 'raw.customers' },
  raw_orders: { x: 8, y: 102, kind: 'src', label: 'raw.orders' },
  stg_customers: { x: 195, y: 14, kind: 'mdl', label: 'stg_customers' },
  stg_orders: { x: 195, y: 102, kind: 'mdl', label: 'stg_orders' },
  customers: { x: 382, y: 58, kind: 'mdl', label: 'customers' },
};
const EDGES = [
  ['raw_customers', 'stg_customers'],
  ['raw_orders', 'stg_orders'],
  ['stg_customers', 'customers'],
  ['stg_orders', 'customers'],
];
const STEPS = [
  { id: 'stg_customers', btn: 'Create stg_customers', code: "select * from {{ source('jaffle_shop', 'customers') }}" },
  { id: 'stg_orders', btn: 'Create stg_orders', code: "select * from {{ source('jaffle_shop', 'orders') }}" },
  { id: 'customers', btn: 'Create customers', code: "select * from {{ ref('stg_customers') }}\nleft join {{ ref('stg_orders') }} using (customer_id)" },
];

function downstream(id) {
  const out = new Set([id]);
  let grew = true;
  while (grew) {
    grew = false;
    EDGES.forEach(([a, b]) => {
      if (out.has(a) && !out.has(b)) {
        out.add(b);
        grew = true;
      }
    });
  }
  return out;
}

export default function RefBuilder() {
  const [built, setBuilt] = useState([]);
  const [picked, setPicked] = useState(null);

  const done = built.length === STEPS.length;
  const next = STEPS.find((s) => !built.includes(s.id));
  const last = built.length ? STEPS.find((s) => s.id === built[built.length - 1]) : null;
  const visible = (id) => (NODES[id].kind === 'src' ? built.length > 0 : built.includes(id));
  const hit = picked ? downstream(picked) : new Set();
  const runs = Object.keys(NODES).filter((id) => picked && hit.has(id) && NODES[id].kind === 'mdl');
  const toggle = (id) => setPicked(picked === id ? null : id);

  return (
    <Frame
      label="Build a lineage graph with ref"
      crumb="Lineage"
      prompt={done ? 'Now click a model to see what runs if it changes.' : 'Create each model. Watch the graph draw itself.'}
    >
      <div className={styles.toolbar}>
        {next ? (
          <button type="button" className={styles.btn} onClick={() => setBuilt([...built, next.id])}>
            {next.btn}
          </button>
        ) : (
          <span className={styles.okText}>Lineage built. You drew none of it.</span>
        )}
        {built.length > 0 && (
          <button type="button" className={styles.btnGhost} onClick={() => { setBuilt([]); setPicked(null); }}>
            Start over
          </button>
        )}
      </div>

      {last && (
        <pre className={styles.codeLines}>
          <code>
            <span className={styles.cmt}>{`-- models/${last.id}.sql\n`}</span>
            {last.code}
          </code>
        </pre>
      )}

      <div className={styles.canvas}>
        <div className={styles.selector} aria-label="Selector">
          {picked ? `${picked}+` : 'select a model'}
        </div>
        <svg viewBox="0 0 540 170" className={styles.graph} role="img" aria-label="Lineage graph of your models">
          <defs>
            <marker id="qa-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
              <path d="M1 1L9 5L1 9" className={styles.arrow} />
            </marker>
          </defs>
          {EDGES.filter(([a, b]) => visible(a) && visible(b)).map(([a, b]) => {
            const x1 = NODES[a].x + W, y1 = NODES[a].y + H / 2, x2 = NODES[b].x, y2 = NODES[b].y + H / 2, mx = (x1 + x2) / 2;
            const on = picked && hit.has(a) && hit.has(b);
            return <path key={a + b} d={`M${x1} ${y1} C${mx} ${y1} ${mx} ${y2} ${x2} ${y2}`} className={`${styles.edge} ${on ? styles.edgeOn : ''}`} markerEnd="url(#qa-arrow)" />;
          })}
          {Object.entries(NODES).map(([id, n]) => {
            if (!visible(id)) return null;
            const click = done && n.kind === 'mdl';
            const on = picked && hit.has(id);
            return (
              <g
                key={id}
                transform={`translate(${n.x} ${n.y})`}
                className={`${styles.node} ${on ? styles.nodeOn : ''} ${click ? styles.nodeClick : ''}`}
                role={click ? 'button' : undefined}
                tabIndex={click ? 0 : undefined}
                aria-label={click ? `Select ${n.label}` : undefined}
                onClick={click ? () => toggle(id) : undefined}
                onKeyDown={click ? (e) => (e.key === 'Enter' || e.key === ' ') && toggle(id) : undefined}
              >
                <rect width={W} height={H} rx="6" className={styles.nodeBox} />
                <rect x="7" y="7" width="30" height="30" rx="5" className={n.kind === 'src' ? styles.svgSrc : styles.svgMdl} />
                <text x="22" y="29" textAnchor="middle" className={styles.tileText}>{n.kind === 'src' ? 'SRC' : 'MDL'}</text>
                <text x="46" y="26" className={styles.nodeLabel}>{n.label}</text>
              </g>
            );
          })}
        </svg>
      </div>

      {picked && (
        <div className={styles.panel}>
          <div className={styles.cmd}>dbt build --select {picked}+</div>
          <ul className={styles.runList}>
            {runs.map((id) => (
              <li key={id} className={styles.runRow}>
                <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="7" className={styles.dotOk} /><path d="M4.8 8.2l2.2 2.2 4.2-4.4" fill="none" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
                <b>{id}</b>
              </li>
            ))}
          </ul>
          <p className={styles.fine}>{runs.length === 1 ? 'Nothing downstream, so only this model runs.' : 'dbt works out the order. Everything else stays untouched.'}</p>
        </div>
      )}
    </Frame>
  );
}
