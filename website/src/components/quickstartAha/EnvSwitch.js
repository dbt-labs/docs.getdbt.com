import React, { useEffect, useRef, useState } from 'react';
import Frame from './Frame';
import styles from './styles.module.css';
import { EnvPill } from './ui';

const MODELS = ['customers', 'stg_customers', 'stg_orders'];
const CONSUMERS = ['Dashboards', 'AI assistants', 'Teammates'];

// The pipeline has five places, in order: dev schema, Git repository, job,
// production schema, and the people who read production. Each stage names the
// place the models have reached (at), the connectors carrying them onward
// (flow, counted from 1), and one line of plain explanation.
const STAGES = [
  { label: 'Build', at: 0, flow: [], text: 'You build models in your own dev schema. Only you can see them.' },
  { label: 'Commit', at: 1, flow: [1], text: 'You commit and merge your work. Git saves your code (not your data) to the main branch of the project repository.' },
  { label: 'Run job', at: 2, flow: [2, 3], text: 'A job takes the code from the main branch and runs dbt build against production, on a schedule or when you click Run now.' },
  { label: 'Production', at: 3, flow: [], text: 'Your models now exist in the production schema, the shared copy everyone trusts.' },
  { label: 'Everyone', at: 4, flow: [4], text: 'Dashboards, AI assistants, and teammates read production. They never touch your dev schema.' },
];
const GIT_STATUS = ['No new commits', 'main has your code', 'main has your code', 'main has your code', 'main has your code'];
const JOB_STATUS = ['Waiting to run', 'Waiting to run', 'Running dbt build', 'Succeeded', 'Succeeded'];

const SchemaIcon = () => (
  <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true">
    <rect x="5.5" y="1.5" width="5" height="3.5" rx="0.8" /><rect x="1.5" y="11" width="5" height="3.5" rx="0.8" /><rect x="9.5" y="11" width="5" height="3.5" rx="0.8" /><path d="M8 5v3M4 11V8h8v3" />
  </svg>
);
const TableIcon = () => (
  <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true">
    <rect x="2" y="2.5" width="12" height="11" rx="1.2" /><path d="M2 6.2h12M6.5 6.2v7.3" />
  </svg>
);
const JobIcon = () => (
  <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true">
    <circle cx="8" cy="8" r="6" /><path d="M6.5 5.5v5l4-2.5z" />
  </svg>
);

const GitIcon = () => (
  <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true">
    <circle cx="4.5" cy="3.5" r="1.7" /><circle cx="4.5" cy="12.5" r="1.7" /><circle cx="11.5" cy="5.5" r="1.7" /><path d="M4.5 5.2v5.6M11.5 7.2c0 2.3-2.5 2.6-7 3" />
  </svg>
);
const Arrow = ({ back }) => (
  <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={back ? { transform: 'scaleX(-1)' } : undefined}>
    <path d="M3 8h10M9 4l4 4-4 4" />
  </svg>
);

// One place in the pipeline. Places the models have not reached yet are
// dimmed; the place they are in now gets a stronger border.
function Place({ index, at, head, who, children }) {
  const state = index === at ? styles.plNow : index > at ? styles.whDim : '';
  return (
    <div className={`${styles.whBox} ${styles.plPlace} ${state}`}>
      <div className={styles.whBoxHead}>{head}</div>
      <p className={styles.whWho}>{who}</p>
      {children}
    </div>
  );
}

function Rows({ items, icon, lit, empty }) {
  return (
    <ul className={styles.tree}>
      {items.map((o) => (
        <li key={o} className={`${styles.trRow} ${lit ? styles.trFlag : ''}`}>
          {icon && <TableIcon />} <span>{o}</span>
        </li>
      ))}
      {items.length === 0 && <li className={styles.trEmpty}>{empty}</li>}
    </ul>
  );
}

// The arrow between two places. It fills in once the models have passed it,
// and shows a moving dot while it is carrying them.
function Link({ index, stage }) {
  const S = STAGES[stage];
  const passed = S.at >= index || S.flow.includes(index);
  return (
    <div className={`${styles.plLink} ${passed ? styles.plLinkOn : ''}`} aria-hidden="true">
      {S.flow.includes(index) && <span className={styles.plDot} />}
    </div>
  );
}

// A walk-through of what "deploy" means, drawn as one pipeline: your models
// move from your dev schema, through a job, into production, and on to the
// people who use them. It plays on a loop; Pause, the arrows, or picking a
// stage stops it so the reader can go at their own pace.
export default function EnvSwitch() {
  const [stage, setStage] = useState(0);
  const [playing, setPlaying] = useState(true);
  const held = useRef(false);
  const ref = useRef(null);
  const last = STAGES.length - 1;

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) setPlaying(false);
  }, []);

  // Autoplay only while the widget is on screen and the reader isn't hovering
  // over it. The quickstart pager hides and moves steps, so check the box on
  // each tick instead of observing. The last stage holds a little longer
  // before the loop starts over.
  useEffect(() => {
    if (!playing) return undefined;
    const hold = stage === last ? 5000 : 3000;
    let shown = 0;
    const t = setInterval(() => {
      const r = ref.current && ref.current.getBoundingClientRect();
      if (!r || r.width === 0 || r.bottom < 0 || r.top > window.innerHeight || document.hidden || held.current) return;
      shown += 250;
      if (shown >= hold) setStage((s) => (s + 1) % STAGES.length);
    }, 250);
    return () => clearInterval(t);
  }, [playing, stage, last]);

  const go = (i) => { setPlaying(false); setStage((i + STAGES.length) % STAGES.length); };
  const S = STAGES[stage];
  const inProd = S.at >= 3;

  return (
    <Frame label="What deploying dbt means" badge="How it works" prompt="Follow your models from your dev schema to the people who use them.">
      <div
        ref={ref}
        className={styles.plWrap}
        onMouseEnter={() => { held.current = true; }}
        onMouseLeave={() => { held.current = false; }}
      >
        <ol className={styles.plSteps}>
          {STAGES.map((s, i) => (
            <li key={s.label}>
              <button type="button" className={`${styles.plStep} ${i === stage ? styles.plStepOn : ''} ${i > stage ? styles.plStepNext : ''}`} aria-current={i === stage ? 'step' : undefined} onClick={() => go(i)}>{s.label}</button>
            </li>
          ))}
        </ol>

        <div className={styles.plFlow}>
          <Place index={0} at={S.at} head={<><span className={styles.plName}><SchemaIcon /> <b>dbt_yourname</b></span> <EnvPill env="DEV" /></>} who="Your private copy.">
            <Rows items={MODELS} icon lit={stage === 0} />
          </Place>
          <Link index={1} stage={stage} />
          <Place index={1} at={S.at} head={<><span className={styles.plName}><GitIcon /> <b>Git repository</b></span></>} who="Stores your project code.">
            <p className={`${styles.plStatus} ${stage === 1 ? styles.plStatusOk : ''}`}>{GIT_STATUS[stage]}</p>
          </Place>
          <Link index={2} stage={stage} />
          <Place index={2} at={S.at} head={<><span className={styles.plName}><JobIcon /> <b>Deploy job</b></span></>} who="Runs your code in production.">
            <p className={`${styles.plStatus} ${stage >= 3 ? styles.plStatusOk : ''}`}>{JOB_STATUS[stage]}</p>
          </Place>
          <Link index={3} stage={stage} />
          <Place index={3} at={S.at} head={<><span className={styles.plName}><SchemaIcon /> <b>analytics</b></span> <EnvPill env="PROD" /></>} who="The shared copy.">
            <Rows items={inProd ? MODELS : []} icon lit={inProd} empty="Nothing here yet" />
          </Place>
          <Link index={4} stage={stage} />
          <Place index={4} at={S.at} head={<b>Who uses it</b>} who="They read production.">
            <Rows items={CONSUMERS} lit={S.at >= 4} />
          </Place>
        </div>

        <div className={styles.plFoot}>
          <p className={styles.plText} aria-live={playing ? 'off' : 'polite'}>{S.text}</p>
          <div className={styles.plBtns}>
            <button type="button" className={styles.btnGhost} onClick={() => { held.current = false; setPlaying(!playing); }} aria-label={playing ? 'Pause the walk-through' : 'Play the walk-through'}>{playing ? 'Pause' : 'Play'}</button>
            <button type="button" className={`${styles.btnGhost} ${styles.plArrow}`} onClick={() => go(stage - 1)} aria-label="Previous stage"><Arrow back /></button>
            <button type="button" className={`${styles.btnGhost} ${styles.plArrow}`} onClick={() => go(stage + 1)} aria-label="Next stage"><Arrow /></button>
          </div>
        </div>
      </div>
    </Frame>
  );
}
