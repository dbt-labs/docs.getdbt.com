/**
 * Collapsible headings for docs pages.
 *
 * Adds a hover-only caret to every h2-h6 in the article body. Collapsing a
 * heading hides the content below it up to the next heading of the same or
 * higher rank. Clicking a collapsed heading anywhere expands it. State is held
 * in memory only, so it resets on refresh or navigation. No authoring changes
 * are needed. Collapsed content uses `hidden="until-found"` so browser
 * find-in-page can match it and expand the section (Chromium browsers). Styles live in custom.css under "Collapsible headings".
 */
import { computeHidden } from './sections';

const CONTAINER = '.theme-doc-markdown.markdown';
const HIDDEN_CLASS = 'heading-section-hidden';
const HEADING_RE = /^H([2-6])$/;

let observer = null;

const levelOf = (el) => {
  const match = HEADING_RE.exec(el.tagName);
  return match ? Number(match[1]) : null;
};

function applyVisibility(container, collapsedSet) {
  const children = Array.from(container.children);
  const hidden = computeHidden(
    children.map((el) => ({
      level: levelOf(el),
      collapsed: collapsedSet.has(el),
    })),
  );
  children.forEach((el, i) => {
    el.classList.toggle(HIDDEN_CLASS, hidden[i]);
    // `until-found` keeps collapsed text searchable with the browser's find-in-page.
    if (hidden[i]) el.setAttribute('hidden', 'until-found');
    else el.removeAttribute('hidden');
  });
}

function setCollapsed(container, collapsedSet, heading, collapsed) {
  if (collapsed) collapsedSet.add(heading);
  else collapsedSet.delete(heading);
  heading.classList.toggle('heading-collapsed', collapsed);
  const button = heading.querySelector(':scope > .heading-toggle');
  if (button) button.setAttribute('aria-expanded', String(!collapsed));
  applyVisibility(container, collapsedSet);
}

function decorateHeadings(container, collapsedSet) {
  Array.from(container.children).forEach((el) => {
    if (levelOf(el) === null || el.dataset.collapsible) return;
    el.dataset.collapsible = 'true';
    el.classList.add('heading-collapsible');

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'heading-toggle';
    button.setAttribute('aria-expanded', 'true');
    button.setAttribute('aria-label', 'Toggle section');
    button.addEventListener('click', (event) => {
      event.stopPropagation();
      setCollapsed(container, collapsedSet, el, !collapsedSet.has(el));
    });
    el.prepend(button);

    // A collapsed heading expands when clicked anywhere, except on its anchor link.
    el.addEventListener('click', (event) => {
      if (!collapsedSet.has(el) || event.target.closest('a')) return;
      setCollapsed(container, collapsedSet, el, false);
    });
  });
}

// If the URL hash points inside a collapsed section, expand until it is visible.
function revealHash(container, collapsedSet) {
  if (!window.location.hash) return;
  let target;
  try {
    target = document.getElementById(decodeURIComponent(window.location.hash.slice(1)));
  } catch (e) {
    return;
  }
  if (!target || !container.contains(target)) return;

  revealElement(container, collapsedSet, target);
}

// Expand collapsed headings until the given element is visible.
function revealElement(container, collapsedSet, el) {
  let child = el;
  while (child && child.parentElement !== container) child = child.parentElement;
  if (!child) return;

  const children = Array.from(container.children);
  while (child.classList.contains(HIDDEN_CLASS)) {
    const opener = children
      .slice(0, children.indexOf(child))
      .reverse()
      .find((node) => collapsedSet.has(node));
    if (!opener) break;
    setCollapsed(container, collapsedSet, opener, false);
  }
}

function init() {
  const container = document.querySelector(CONTAINER);
  if (!container) return;

  const collapsedSet = new Set();
  const refresh = () => {
    decorateHeadings(container, collapsedSet);
    applyVisibility(container, collapsedSet);
  };
  refresh();
  revealHash(container, collapsedSet);

  // Re-apply when children change, for example when a version block swaps content.
  observer = new MutationObserver(refresh);
  observer.observe(container, { childList: true });

  window.addEventListener('hashchange', () => revealHash(container, collapsedSet));

  // Fired by the browser when find-in-page (Cmd/Ctrl+F) matches text inside a
  // `hidden="until-found"` element. Expand the sections that were hiding it.
  container.addEventListener('beforematch', (event) =>
    revealElement(container, collapsedSet, event.target),
  );
}

export function onRouteDidUpdate() {
  if (typeof document === 'undefined') return;
  if (observer) {
    observer.disconnect();
    observer = null;
  }
  // Wait a tick so the new route's content is in the DOM.
  window.setTimeout(init, 0);
}
