import React, { useEffect, useRef, useState } from "react";
import styles from "./styles.module.css";
import { LOGS } from "./logs";

/**
 * A replay of a real `dbt build`, so readers can feel the run before they do
 * it themselves. It is a recording, not a live run: the lines come from
 * ./logs.js, captured from a real build of the sample project.
 *
 *   <BuildReplay log="jaffleShop" where="Wizard Desktop" />
 *
 * Props:
 * - log: name of a log in ./logs.js (required)
 * - where: where the reader will run it for real, used in the footer
 *
 * Dropped from the generated .md (data-md-hide). Agents get the final summary
 * line instead (data-md-only).
 */

const STEP_MS = 90;

function tone(line) {
  if (/^\s*Failed/.test(line)) {
    return styles.fail;
  }
  if (/^\s*(Succeeded|Passed)/.test(line)) {
    return styles.ok;
  }
  if (/^(Summary|Processed|Finished)/.test(line)) {
    return styles.summary;
  }
  return "";
}

export default function BuildReplay({ log, where = "the app" }) {
  const lines = LOGS[log];
  const [shown, setShown] = useState(0);
  const [running, setRunning] = useState(false);
  const timer = useRef(null);
  const bodyRef = useRef(null);

  useEffect(() => () => clearInterval(timer.current), []);

  useEffect(() => {
    if (bodyRef.current) {
      bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
    }
  }, [shown]);

  if (!lines) {
    return null;
  }

  const done = shown >= lines.length;
  const checks = lines.filter((l) => /^\s*(Succeeded|Passed)/.test(l));
  const counted = lines.slice(0, shown).filter((l) => /^\s*(Succeeded|Passed)/.test(l)).length;

  function start() {
    clearInterval(timer.current);
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    if (reduce) {
      setShown(lines.length);
      return;
    }
    setShown(0);
    setRunning(true);
    let n = 0;
    timer.current = setInterval(() => {
      n += 1;
      setShown(n);
      if (n >= lines.length) {
        clearInterval(timer.current);
        setRunning(false);
      }
    }, STEP_MS);
  }

  return (
    <>
      <div className={styles.card} data-md-hide="true">
        <div className={styles.header}>
          <span className={styles.title}>Preview: dbt build</span>
          <button type="button" className={styles.run} onClick={start} disabled={running}>
            {running ? "Running…" : shown ? "Run again" : "Run dbt build"}
          </button>
        </div>
        <div ref={bodyRef} className={styles.body} aria-hidden={!shown}>
          {shown === 0 ? (
            <span className={styles.idle}>$ dbt build</span>
          ) : (
            lines.slice(0, shown).map((line, i) => (
              <div key={i} className={`${styles.line} ${tone(line)}`}>
                {line}
              </div>
            ))
          )}
        </div>
        <div className={styles.progress} aria-hidden="true">
          <div
            className={styles.bar}
            style={{ width: `${(counted / checks.length) * 100}%` }}
          />
        </div>
        <div className={styles.footer} role="status" aria-live="polite">
          {done
            ? `All ${checks.length} resources passed. `
            : "A recording of a real run. "}
          You'll run the real thing in {where}.
        </div>
      </div>

      <div hidden data-md-only="true">
        <p>
          Expected build result: {lines[lines.length - 1]} ({lines[lines.length - 2]}).
        </p>
      </div>
    </>
  );
}
