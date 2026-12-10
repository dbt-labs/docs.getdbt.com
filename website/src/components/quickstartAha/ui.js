import React from 'react';
import styles from './styles.module.css';

// Small pieces that mimic dbt platform's look: resource tiles, status dots,
// env pills, and the tab strip used under the Studio editor.

export function Cube({ size = 14 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" aria-hidden="true">
      <path d="M8 1.5l5.5 3v6.5L8 14.5 2.5 11V4.5L8 1.5z" />
      <path d="M2.5 4.5L8 7.5l5.5-3M8 7.5v7" />
    </svg>
  );
}

export function Check({ ok = true, size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" aria-label={ok ? 'passed' : 'failed'} role="img">
      <circle cx="8" cy="8" r="7" className={ok ? styles.dotOk : styles.dotBad} />
      {ok ? (
        <path d="M4.8 8.2l2.2 2.2 4.2-4.4" fill="none" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      ) : (
        <path d="M5.5 5.5l5 5M10.5 5.5l-5 5" fill="none" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" />
      )}
    </svg>
  );
}

export function Tile({ kind }) {
  const cls = kind === 'src' ? styles.tileSrc : styles.tileMdl;
  return (
    <span className={`${styles.tile} ${cls}`}>
      <Cube />
      <small>{kind === 'src' ? 'SRC' : 'MDL'}</small>
    </span>
  );
}

export function EnvPill({ env }) {
  return <span className={`${styles.pill} ${env === 'PROD' ? styles.pillProd : styles.pillDev}`}>{env}</span>;
}

export function Tabs({ tabs, active, onChange, counts }) {
  return (
    <div className={styles.tabs} role="tablist">
      {tabs.map((t) => (
        <button
          key={t}
          type="button"
          role="tab"
          aria-selected={active === t}
          className={`${styles.tab} ${active === t ? styles.tabOn : ''}`}
          onClick={() => onChange(t)}
        >
          {t}
          {counts && counts[t] !== undefined && <span className={styles.count}>{counts[t]}</span>}
        </button>
      ))}
    </div>
  );
}
