import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import Frame from './Frame';
import styles from './styles.module.css';
import { EDGES as FULL_EDGES, NODES as FULL_NODES, NODE_H, NODE_W, STARTER_EDGES, STARTER_NODES, pos, resolveSelector } from './lineageData';

const LENSES = {
  'Resource type': {
    of: (n) => n.kind,
    legend: [['src', 'Source'], ['mdl', 'Model'], ['exp', 'Exposure']],
  },
  'Materialization type': {
    of: (n) => n.mat || 'none',
    legend: [['table', 'Table'], ['view', 'View'], ['none', 'Not applicable']],
  },
  'Model layer': {
    of: (n) => n.layer,
    legend: [['source', 'Source'], ['staging', 'Staging'], ['marts', 'Marts'], ['exposure', 'Exposure']],
  },
  'Test status': {
    of: (n) => n.tests,
    legend: [['pass', 'Passing'], ['fail', 'Failing'], ['none', 'No tests']],
  },
};
const GRAPHS = {
  full: { NODES: FULL_NODES, EDGES: FULL_EDGES, SUGGESTIONS: ['customers+', '+customer_segments', '2+orders+1', 'stg_orders,order_items+'] },
  starter: { NODES: STARTER_NODES, EDGES: STARTER_EDGES, SUGGESTIONS: ['+customers', 'stg_orders+', 'stg_customers'] },
};
const MIN_K = 0.2;
const MAX_K = 2.2;
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

export default function LineageExplorer({ graph = 'full' }) {
  const { NODES, EDGES, SUGGESTIONS } = GRAPHS[graph] || GRAPHS.full;
  const small = graph === 'starter';
  const [selector, setSelector] = useState('');
  const [focused, setFocused] = useState(false);
  const [lens, setLens] = useState('Resource type');
  const [selected, setSelected] = useState(null);
  const [view, setView] = useState({ x: 0, y: 0, k: 1 });
  const [dragging, setDragging] = useState(false);
  const canvasRef = useRef(null);
  const drag = useRef(null);

  const { ids, error } = useMemo(() => resolveSelector(selector, NODES, EDGES), [selector, NODES, EDGES]);
  const visible = useMemo(() => NODES.filter((n) => !ids || ids.has(n.id)), [ids, NODES]);
  const visibleSet = useMemo(() => new Set(visible.map((n) => n.id)), [visible]);

  const fit = useCallback((exact = false) => {
    const el = canvasRef.current;
    if (!el || !visible.length || el.clientWidth === 0) return;
    const xs = visible.map((n) => pos(n).x);
    const ys = visible.map((n) => pos(n).y);
    const minX = Math.min(...xs), maxX = Math.max(...xs) + NODE_W;
    const minY = Math.min(...ys), maxY = Math.max(...ys) + NODE_H;
    // The lens bar covers the bottom 60px of the canvas, so centre above it.
    const w = el.clientWidth, h = el.clientHeight - 60, pad = 36;
    const fitK = Math.min((w - pad * 2) / (maxX - minX), (h - pad * 2) / (maxY - minY));
    // Fitting a wide graph into a narrow column makes text unreadable, so start
    // at a readable zoom and let the reader drag. The fit button shows it all.
    const k = clamp(exact ? fitK : Math.max(fitK, 0.6), MIN_K, small ? 0.85 : 1.1);
    setView({ k, x: (w - (maxX - minX) * k) / 2 - minX * k, y: (h - (maxY - minY) * k) / 2 - minY * k });
  }, [visible, small]);

  useLayoutEffect(() => { fit(false); }, [fit]);

  // The quickstart pager mounts steps hidden (zero width), so refit whenever
  // the canvas actually gets a size.
  useEffect(() => {
    const el = canvasRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(() => { if (el.clientWidth > 0) fit(false); });
    ro.observe(el);
    return () => ro.disconnect();
  }, [fit]);

  const zoomAt = useCallback((factor, cx, cy) => {
    setView((v) => {
      const k = clamp(v.k * factor, MIN_K, MAX_K);
      const r = k / v.k;
      return { k, x: cx - (cx - v.x) * r, y: cy - (cy - v.y) * r };
    });
  }, []);
  const zoomCenter = (factor) => {
    const el = canvasRef.current;
    zoomAt(factor, el.clientWidth / 2, el.clientHeight / 2);
  };

  // Wheel zoom only with ctrl/cmd held, so the page still scrolls normally.
  useEffect(() => {
    const el = canvasRef.current;
    const onWheel = (e) => {
      if (!(e.ctrlKey || e.metaKey)) return;
      e.preventDefault();
      const r = el.getBoundingClientRect();
      zoomAt(e.deltaY < 0 ? 1.12 : 1 / 1.12, e.clientX - r.left, e.clientY - r.top);
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [zoomAt]);

  const onDown = (e) => {
    if (e.button !== undefined && e.button !== 0) return;
    drag.current = { sx: e.clientX, sy: e.clientY, ox: view.x, oy: view.y, moved: false };
  };
  const onMove = (e) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.sx, dy = e.clientY - d.sy;
    if (!d.moved && Math.hypot(dx, dy) > 4) {
      d.moved = true;
      setDragging(true);
      e.currentTarget.setPointerCapture?.(e.pointerId);
    }
    if (d.moved) setView((v) => ({ ...v, x: d.ox + dx, y: d.oy + dy }));
  };
  const onUp = () => {
    const moved = drag.current?.moved;
    drag.current = null;
    setDragging(false);
    if (!moved) return;
    // swallow the click that follows a drag
    canvasRef.current.dataset.justDragged = '1';
    setTimeout(() => { if (canvasRef.current) delete canvasRef.current.dataset.justDragged; }, 0);
  };
  const pick = (id) => {
    if (canvasRef.current?.dataset.justDragged) return;
    setSelected(selected === id ? null : id);
  };
  const onKey = (e) => {
    const step = 40;
    const moves = { ArrowLeft: [step, 0], ArrowRight: [-step, 0], ArrowUp: [0, step], ArrowDown: [0, -step] };
    if (moves[e.key]) {
      e.preventDefault();
      setView((v) => ({ ...v, x: v.x + moves[e.key][0], y: v.y + moves[e.key][1] }));
    } else if (e.key === '+' || e.key === '=') zoomCenter(1.2);
    else if (e.key === '-') zoomCenter(1 / 1.2);
  };

  const reset = () => { setSelector(''); setSelected(null); setLens('Resource type'); };
  const sel = NODES.find((n) => n.id === selected);
  const L = LENSES[lens];
  const cat = (n) => L.of(n);

  return (
    <Frame
      label={small ? 'See the lineage ref builds' : 'Explore your project lineage'}
      crumb="Lineage"
      env={small ? 'DEV' : 'PROD'}
      prompt={small ? 'This is the graph you are about to build. Click a model.' : 'Drag to move. Zoom with the buttons. Click a model.'}
    >
      <div className={styles.lxBar}>
        <button type="button" className={styles.lxIcon} onClick={reset} aria-label="Clear selector and reset">✕</button>
        <div className={styles.lxProject}>Docs Account / Jaffle Shop Project</div>
        <div className={styles.lxSearchWrap}>
          <input
            className={styles.lxSearch}
            value={selector}
            placeholder="Select resources, for example customers+"
            aria-label="Selector"
            onChange={(e) => setSelector(e.target.value)}
            onFocus={() => setFocused(true)}
            onBlur={() => setTimeout(() => setFocused(false), 150)}
            spellCheck={false}
          />
          {focused && (
            <div className={styles.lxMenu}>
              <div className={styles.lxMenuTitle}>Try a selector</div>
              {SUGGESTIONS.map((s) => (
                <button key={s} type="button" className={styles.lxSuggest} onMouseDown={(e) => { e.preventDefault(); setSelector(s); }}>
                  <code>{s}</code>
                </button>
              ))}
              <div className={styles.lxMenuFoot}>
                <code>,</code> means AND. A space means OR. <a href="/reference/node-selection/syntax">Selector syntax</a>
              </div>
            </div>
          )}
        </div>
        <button type="button" className={styles.lxIcon} onClick={() => fit(true)} aria-label="Fit whole graph">⛶</button>
      </div>
      {error && <p className={styles.errText} role="alert">{error}</p>}

      <div className={styles.lxMain}>
        <div
          ref={canvasRef}
          className={`${styles.lxCanvas} ${small ? styles.lxCanvasSmall : ''} ${dragging ? styles.lxGrab : ''}`}
          tabIndex={0}
          role="application"
          aria-label="Lineage graph. Drag to pan. Arrow keys pan, plus and minus zoom."
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          onKeyDown={onKey}
        >
          <svg className={styles.lxSvg}>
            <defs>
              <marker id="lx-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
                <path d="M1 1L9 5L1 9" className={styles.arrow} />
              </marker>
            </defs>
            <g transform={`translate(${view.x} ${view.y}) scale(${view.k})`}>
              {EDGES.filter(([a, b]) => visibleSet.has(a) && visibleSet.has(b)).map(([a, b]) => {
                const A = pos(NODES.find((n) => n.id === a)), B = pos(NODES.find((n) => n.id === b));
                const x1 = A.x + NODE_W, y1 = A.y + NODE_H / 2, x2 = B.x, y2 = B.y + NODE_H / 2, mx = (x1 + x2) / 2;
                const on = selected && (a === selected || b === selected);
                return <path key={a + b} d={`M${x1} ${y1} C${mx} ${y1} ${mx} ${y2} ${x2} ${y2}`} className={`${styles.edge} ${on ? styles.edgeOn : ''}`} markerEnd="url(#lx-arrow)" />;
              })}
              {visible.map((n) => {
                const p = pos(n);
                const on = selected === n.id;
                return (
                  <g
                    key={n.id}
                    transform={`translate(${p.x} ${p.y})`}
                    className={`${styles.node} ${styles.nodeClick} ${on ? styles.nodeOn : ''}`}
                    data-cat={cat(n)}
                    role="button"
                    tabIndex={0}
                    aria-label={`${n.label}, ${n.kind === 'src' ? 'source' : n.kind === 'exp' ? 'exposure' : 'model'}`}
                    onClick={() => pick(n.id)}
                    onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), setSelected(selected === n.id ? null : n.id))}
                  >
                    <rect width={NODE_W} height={NODE_H} rx="6" className={styles.nodeBox} />
                    <rect x="7" y="7" width="30" height="30" rx="5" className={styles.lxTile} />
                    <text x="22" y="26" textAnchor="middle" className={styles.lxTileText}>{n.kind === 'src' ? 'SRC' : n.kind === 'exp' ? 'EXP' : 'MDL'}</text>
                    <text x="46" y="26" className={styles.nodeLabel}>{n.label.length > 20 ? `${n.label.slice(0, 19)}…` : n.label}</text>
                  </g>
                );
              })}
            </g>
          </svg>

          {!visible.length && <div className={styles.lxEmpty}>No resources match that selector.</div>}

          <div className={styles.lxZoom}>
            <button type="button" onClick={() => zoomCenter(1.25)} aria-label="Zoom in">+</button>
            <button type="button" onClick={() => zoomCenter(1 / 1.25)} aria-label="Zoom out">−</button>
          </div>
          <div className={styles.lxHint}>Drag to pan · Ctrl or ⌘ + scroll to zoom</div>
        </div>

        {sel && (
          <aside className={styles.lxPanel} aria-label={`${sel.label} details`}>
            <div className={styles.lxPanelHead}>
              <span className={styles.lxType}>{sel.kind === 'src' ? 'Source' : sel.kind === 'exp' ? 'Exposure' : 'Model'}</span>
              <button type="button" className={styles.lxIcon} onClick={() => setSelected(null)} aria-label="Close details">✕</button>
            </div>
            <h4 className={styles.lxName}>{sel.label}</h4>
            <p className={styles.lxDesc}>{sel.desc}</p>
            <dl className={styles.lxMeta}>
              <dt>Owner</dt><dd>{sel.owner}</dd>
              {sel.mat && (<><dt>Materialization</dt><dd>{sel.mat}</dd></>)}
              <dt>Layer</dt><dd>{sel.layer}</dd>
              {sel.tags.length > 0 && (<><dt>Tags</dt><dd>{sel.tags.join(', ')}</dd></>)}
              <dt>Tests</dt>
              <dd className={sel.tests === 'fail' ? styles.errText : ''}>{sel.tests === 'pass' ? 'Passing' : sel.tests === 'fail' ? 'Failing' : 'None'}</dd>
            </dl>
            <div className={styles.lxActions}>
              <button type="button" className={styles.btn} onClick={() => { setSelector(`+${sel.id}+`); }}>Show upstream and downstream</button>
            </div>
          </aside>
        )}

      <div className={styles.lxLenses}>
        <label className={styles.lxLensPick}>
          <span>Lenses</span>
          <select value={lens} onChange={(e) => setLens(e.target.value)}>
            {Object.keys(LENSES).map((l) => <option key={l}>{l}</option>)}
          </select>
        </label>
        <ul className={styles.lxLegend}>
          {L.legend.map(([k, label]) => (
            <li key={k}><span className={styles.lxSwatch} data-cat={k} />{label}</li>
          ))}
        </ul>
      </div>
      </div>
    </Frame>
  );
}
