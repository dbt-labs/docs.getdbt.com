import React, { useRef } from 'react';
import { useDoc } from '@docusaurus/plugin-content-docs/client';
import styles from './styles.module.css';
import { EnvPill } from './ui';
import { signupUrl, track } from './track';

// A mini dbt platform window: breadcrumb bar on top, a "try it" strip, the
// widget body, then a link to do it for real. Explainer widgets pass no
// crumb and their own badge text. Concepts are simulated, not a
// copy of the real tool. data-md-hide keeps the widget out of the generated
// markdown and llms output.
export default function Frame({ label, crumb, env = 'DEV', prompt, badge = 'Try it', children }) {
  const { metadata } = useDoc();
  const guide = metadata.id.split('/').pop();
  const widget = label.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const touched = useRef(false);

  const onInteract = (e) => {
    if (touched.current || !e.target.closest('button, input, select, [role="button"]')) return;
    touched.current = true;
    track('quickstart_widget_interact', { widget, guide });
  };

  return (
    <figure className={styles.frame} aria-label={label} data-md-hide="true">
      {crumb && (
        <div className={styles.crumbs}>
          <span>Jaffle Shop Project</span>
          <span className={styles.sep}>/</span>
          <span className={styles.crumbLast}>{crumb}</span>
          <EnvPill env={env} />
        </div>
      )}
      <figcaption className={styles.tryStrip}>
        <span className={styles.badge}>{badge}</span>
        {prompt}
      </figcaption>
      <div className={styles.body} onClickCapture={onInteract}>{children}</div>
      <div className={styles.cta}>
        <span>This is a simulation. The real thing runs on your data.</span>
        <a className={styles.ctaLink} href={signupUrl(guide, widget)} target="_blank" rel="noopener noreferrer" onClick={() => track('quickstart_widget_cta', { widget, guide })}>
          Try it in dbt platform
        </a>
      </div>
    </figure>
  );
}
