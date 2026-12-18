// Jaffle Shop graph from the dbt platform screenshots. Positions are in
// world units (column * COL_W, row * ROW_H); the explorer pans and zooms over them.
export const NODES = [
  { id: 'raw_customers', label: 'ecom.raw_customers', kind: 'src', col: 0, row: 0, layer: 'source', mat: null, tests: 'pass', desc: 'Raw customer records from the ecommerce app.', owner: 'engineering', tags: ['raw'] },
  { id: 'raw_orders', label: 'ecom.raw_orders', kind: 'src', col: 0, row: 2, layer: 'source', mat: null, tests: 'pass', desc: 'Raw orders, one row per order.', owner: 'engineering', tags: ['raw'] },
  { id: 'raw_items', label: 'ecom.raw_items', kind: 'src', col: 0, row: 4, layer: 'source', mat: null, tests: 'pass', desc: 'Raw line items, one row per product in an order.', owner: 'engineering', tags: ['raw'] },
  { id: 'stg_customers', label: 'stg_customers', kind: 'mdl', col: 1, row: 0, layer: 'staging', mat: 'view', tests: 'pass', desc: 'Cleaned customers. Renames columns and nothing else.', owner: 'data-eng', tags: ['staging'] },
  { id: 'stg_orders', label: 'stg_orders', kind: 'mdl', col: 1, row: 2, layer: 'staging', mat: 'view', tests: 'pass', desc: 'Cleaned orders. Converts cents to dollars.', owner: 'data-eng', tags: ['staging'] },
  { id: 'stg_order_items', label: 'stg_order_items', kind: 'mdl', col: 1, row: 4, layer: 'staging', mat: 'view', tests: 'pass', desc: 'Cleaned order line items.', owner: 'data-eng', tags: ['staging'] },
  { id: 'order_items', label: 'order_items', kind: 'mdl', col: 2, row: 3, layer: 'marts', mat: 'table', tests: 'pass', desc: 'One row per item in an order, with product details joined on.', owner: 'finance', tags: ['marts'] },
  { id: 'orders', label: 'orders', kind: 'mdl', col: 3, row: 2, layer: 'marts', mat: 'table', tests: 'pass', desc: 'One row per order, with totals rolled up from its items.', owner: 'finance', tags: ['marts'] },
  { id: 'customers', label: 'customers', kind: 'mdl', col: 4, row: 1, layer: 'marts', mat: 'table', tests: 'fail', desc: 'One row per customer, with their first and most recent order dates.', owner: 'marketing', tags: ['marts'] },
  { id: 'customer_segments', label: 'customer_segments', kind: 'mdl', col: 5, row: 1, layer: 'marts', mat: 'table', tests: 'pass', desc: 'RFM-scored segments such as Champions, Loyal Customers, At Risk, and Lost.', owner: 'marketing', tags: ['python', 'segmentation'] },
  { id: 'marketing_customer_report', label: 'marketing_customer_report', kind: 'exp', col: 6, row: 0, layer: 'exposure', mat: null, tests: 'none', desc: 'The dashboard marketing uses to target campaigns.', owner: 'marketing', tags: [] },
  { id: 'executive_dashboard', label: 'jaffle_shop_executive_dashboard', kind: 'exp', col: 5, row: 3, layer: 'exposure', mat: null, tests: 'none', desc: 'Weekly revenue and customer view for leadership.', owner: 'finance', tags: [] },
];

export const EDGES = [
  ['raw_customers', 'stg_customers'],
  ['raw_orders', 'stg_orders'],
  ['raw_items', 'stg_order_items'],
  ['stg_order_items', 'order_items'],
  ['stg_orders', 'order_items'],
  ['order_items', 'orders'],
  ['stg_orders', 'orders'],
  ['stg_customers', 'customers'],
  ['orders', 'customers'],
  ['customers', 'customer_segments'],
  ['customer_segments', 'marketing_customer_report'],
  ['orders', 'executive_dashboard'],
  ['customers', 'executive_dashboard'],
];

export const COL_W = 205;
export const ROW_H = 58;
export const NODE_W = 168;
export const NODE_H = 44;

export const pos = (n) => ({ x: n.col * COL_W, y: n.row * ROW_H });

// Selector support: `name`, `+name`, `n+name`, `name+`, `name+n`, `a,b` (AND), `a b` (OR).
export function resolveSelector(sel, nodes = NODES, edges = EDGES) {
  const tokens = sel.trim().split(/\s+/).filter(Boolean);
  if (!tokens.length) return { ids: null, error: null };

  const walk = (start, depth, dir) => {
    const out = new Set([start]);
    let frontier = [start];
    for (let d = 0; d < depth && frontier.length; d += 1) {
      const next = [];
      edges.forEach(([a, b]) => {
        const [from, to] = dir === 'down' ? [a, b] : [b, a];
        if (frontier.includes(from) && !out.has(to)) {
          out.add(to);
          next.push(to);
        }
      });
      frontier = next;
    }
    return out;
  };

  const union = new Set();
  let error = null;
  tokens.forEach((tok) => {
    let acc = null;
    tok.split(',').forEach((part) => {
      const m = part.match(/^(?:(\d*)\+)?([A-Za-z0-9_.]+)(?:\+(\d*))?$/);
      const name = m && m[2].split('.').pop();
      const node = name && nodes.find((n) => n.id === name);
      if (!node) {
        error = `No match for "${part}"`;
        acc = new Set();
        return;
      }
      const up = m[1] === undefined ? 0 : m[1] === '' ? Infinity : Number(m[1]);
      const down = m[3] === undefined ? 0 : m[3] === '' ? Infinity : Number(m[3]);
      const s = new Set([...walk(node.id, up, 'up'), ...walk(node.id, down, 'down')]);
      acc = acc ? new Set([...acc].filter((x) => s.has(x))) : s;
    });
    (acc || []).forEach((x) => union.add(x));
  });
  return { ids: union, error };
}

// The three-model graph the quickstart builds in "Build models on top of
// other models": two staging models feeding customers.
export const STARTER_NODES = [
  { id: 'stg_customers', label: 'stg_customers', kind: 'mdl', col: 0, row: 0, layer: 'staging', mat: 'view', tests: 'none', desc: 'Cleans up raw customers: renames id to customer_id.', owner: 'you', tags: [] },
  { id: 'stg_orders', label: 'stg_orders', kind: 'mdl', col: 0, row: 2, layer: 'staging', mat: 'view', tests: 'none', desc: 'Cleans up raw orders: renames id and user_id.', owner: 'you', tags: [] },
  { id: 'customers', label: 'customers', kind: 'mdl', col: 1, row: 1, layer: 'marts', mat: 'view', tests: 'none', desc: 'One row per customer. Selects from both staging models with ref.', owner: 'you', tags: [] },
];
export const STARTER_EDGES = [
  ['stg_customers', 'customers'],
  ['stg_orders', 'customers'],
];
