import React, { useEffect, useState } from 'react';
import Frame from './Frame';
import styles from './styles.module.css';

const PROMPT = "Create a customers model that joins orders and customers, and includes each customer's most recent order date and total number of orders.";
const SQL = ['with customers as ( ... ),', 'orders as ( ... ),', 'customer_orders as (', '  select customer_id,', '    max(order_date) as most_recent_order_date,', '    count(order_id) as number_of_orders', '  from orders group by 1', ')', 'select * from customers', 'left join customer_orders using (customer_id)'];

function Row({ children }) {
  return <div className={styles.wzRow}><span className={styles.wzCaret} aria-hidden="true">›</span><span>{children}</span></div>;
}

// The numbered Yes / Yes, and allow / No list Wizard shows before it edits a
// file or runs a command.
function Options({ options, onPick }) {
  return (
    <ul className={styles.wzOptions}>
      {options.map(([label, hint, go], i) => (
        <li key={label}>
          <button type="button" className={styles.wzOption} onClick={() => onPick(go)}>
            <span className={styles.wzNum}>{i + 1}</span>
            <span className={styles.wzOptLabel}><b>{label}</b>{hint && <small>{hint}</small>}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}

function Answer({ label }) {
  return <div className={styles.wzAnswer}><small>Your answer</small><b>{label}</b></div>;
}

// A scripted walk-through of the dbt Wizard pane in the Studio IDE. Steps:
// 0 idle, 1-3 reasoning and tool calls, 4 file edit approval, 5 command
// permission, 6 done.
export default function WizardBuild() {
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (step < 1 || step > 3) return undefined;
    const still = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const t = setTimeout(() => setStep(step + 1), still ? 0 : 650);
    return () => clearTimeout(t);
  }, [step]);

  return (
    <Frame label="Build a model with dbt Wizard" crumb="Studio / dbt Wizard" prompt="Send the prompt. Wizard reads your project, then asks before it changes anything.">
      <div className={styles.wzShell}>
        <div className={styles.wzHeader}>
          <b>{step === 0 ? 'New chat' : 'Create customers model'}</b>
          <span className={styles.wzHeaderIcons} aria-hidden="true"><span>+</span><span>✕</span></span>
        </div>

        <div className={styles.wzBody} aria-live="polite">
          {step > 0 && <div className={styles.wzUser}>{PROMPT}</div>}
          {step >= 1 && <Row>Reasoning</Row>}
          {step >= 2 && <Row>Calling <code className={styles.wzChip}>get_all_models</code></Row>}
          {step >= 3 && <Row>Calling <code className={styles.wzChip}>execute_sql</code></Row>}
          {step > 0 && step < 4 && <p className={styles.muted}>Working...</p>}

          {step >= 4 && (
            <div className={styles.wzCard}>
              <div className={styles.wzCardHead}>customers.sql <span className={styles.wzDiff}>+{SQL.length}</span></div>
              {step === 4 && (
                <>
                  <pre className={styles.wzAdded}><code>{SQL.join('\n')}</code></pre>
                  <div className={styles.wzAsk}>
                    <p>Do you want to make this edit to <strong>customers.sql</strong>?</p>
                    <Options
                      onPick={setStep}
                      options={[['Yes', null, 5], ['Yes, and allow all file edits', 'Updates mode to "Apply edits automatically"', 5], ['No', null, 0]]}
                    />
                  </div>
                </>
              )}
            </div>
          )}
          {step >= 5 && <Answer label="Yes" />}

          {step === 5 && (
            <div className={styles.wzCard}>
              <div className={styles.wzCardHead}>Permission requested</div>
              <div className={styles.wzAsk}>
                <p><b>dbt Wizard wants to run this command:</b></p>
                <code className={styles.wzCmd}>dbt run --select customers</code>
                <Options
                  onPick={setStep}
                  options={[['Yes, run once', null, 6], ['Yes, and allow dbt run for the session', null, 6], ['No', null, 0]]}
                />
              </div>
            </div>
          )}
          {step === 6 && (
            <>
              <Row>Ran <code className={styles.wzChip}>dbt run --select customers</code></Row>
              <p className={styles.wzAgent}>Done. <code className={styles.wzChip}>customers</code> is built in your development schema, with one row per customer.</p>
            </>
          )}
        </div>

        <div className={styles.wzInputBar}>
          <div className={styles.wzInputRow}>
            <span className={step === 0 ? styles.wzTyped : styles.wzPlaceholder}>{step === 0 ? PROMPT : 'Type to ask dbt Wizard, @ for context...'}</span>
            {step === 0 && <button type="button" className={styles.wzSend} onClick={() => setStep(1)} aria-label="Send">↑</button>}
            {step === 6 && <button type="button" className={styles.btnGhost} onClick={() => setStep(0)}>Start over</button>}
          </div>
          <div className={styles.wzStatus}>Ask for approval</div>
        </div>
        <p className={styles.wzDisclosure}>AI can make mistakes. Review output for accuracy.</p>
      </div>
      <p className={styles.fine}>Scripted example. The real Wizard writes SQL from your own project.</p>
    </Frame>
  );
}
