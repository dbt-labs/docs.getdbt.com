import React, { useRef } from 'react';
import { useDoc } from '@docusaurus/plugin-content-docs/client';
import styles from './styles.module.css';
import { track } from './track';

// A widget window: one header strip (badge, what to do, and a note that it is
// a simulation), then the widget body. Explainer widgets pass their own badge
// text. Concepts are simulated, not a copy of the real tool. data-md-hide
// keeps the widget out of the generated markdown and llms output.
export default function Frame({ label, prompt, badge = 'Try it', children }) {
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
      <figcaption className={styles.tryStrip}>
        <span className={styles.badge}>{badge}</span>
        <span className={styles.tryText}>
          {prompt} <span className={styles.simNote}>This is a simulation.</span>
        </span>
      </figcaption>
      <div className={styles.body} onClickCapture={onInteract}>{children}</div>
    </figure>
  );
}
