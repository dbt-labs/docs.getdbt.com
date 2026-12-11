import React from 'react';
import styles from './styles.module.css';

// The DEV / PROD environment pill shown in widget headers and schema boxes.
export function EnvPill({ env }) {
  return <span className={`${styles.pill} ${env === 'PROD' ? styles.pillProd : styles.pillDev}`}>{env}</span>;
}
