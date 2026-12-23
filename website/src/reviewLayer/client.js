// Preview review layer: the overlay reviewers see on pull request previews.
//
// Loaded as a Docusaurus client module, and only on preview builds
// (plugins/reviewLayer adds it; production builds never include this file).
//
// Everyone gets the change highlights and the list of changed pages.
// Commenting needs GitHub sign-in and membership of an allowed org, both of
// which are decided by the server (website/api/review), never in here.
import ExecutionEnvironment from "@docusaurus/ExecutionEnvironment";
import globalData from "@generated/globalData";
import "./overlay.css";

const data = (globalData["docusaurus-plugin-review-layer"] || {}).default || { pages: [], other: [] };
const API = "/api/review";
const DRAFTS_KEY = `reviewLayer.drafts.v1:${data.pr || "local"}`;
const HIDE_KEY = "reviewLayer.hideChanges";
const OPEN_KEY = "reviewLayer.panelOpen";
const MAX_LINES = 60;

const state = {
  session: null, // null while loading, { unavailable: true } when the API is missing
  drafts: [],
  open: false,
  result: null,
  error: "",
  sending: false,
};
let ui = null;

// ---- small helpers ---------------------------------------------------------

function h(tag, attrs, ...children) {
  const el = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs || {})) {
    if (value === false || value === null || value === undefined) continue;
    if (key === "class") el.className = value;
    else if (key.startsWith("on")) el.addEventListener(key.slice(2), value);
    else if (value === true) el.setAttribute(key, "");
    else el.setAttribute(key, value);
  }
  for (const child of children.flat()) {
    if (child === null || child === undefined || child === false) continue;
    el.append(child.nodeType ? child : document.createTextNode(String(child)));
  }
  return el;
}

/** replaceChildren that skips null/false, as h() does. */
function fill(el, ...children) {
  el.replaceChildren(...children.flat().filter((c) => c !== null && c !== undefined && c !== false));
}

function store(key, value) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage can be blocked; the overlay still works for this page view.
  }
}

function load(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function saveDrafts() {
  store(DRAFTS_KEY, state.drafts);
}

function currentPath() {
  return window.location.pathname.replace(/\/$/, "") || "/";
}

function lineLabel(start, end) {
  return start === end ? `line ${start}` : `lines ${start} to ${end}`;
}

function shortFile(file) {
  return file.replace(/^website\//, "");
}

function canComment() {
  return Boolean(state.session && state.session.canComment && !data.fork);
}

// ---- mapping a selection to source lines -------------------------------------

function selectedTextIn(range, el) {
  const part = document.createRange();
  part.selectNodeContents(el);
  if (range.compareBoundaryPoints(Range.START_TO_START, part) > 0) {
    part.setStart(range.startContainer, range.startOffset);
  }
  if (range.compareBoundaryPoints(Range.END_TO_END, part) < 0) {
    part.setEnd(range.endContainer, range.endOffset);
  }
  return !part.collapsed && part.toString().trim().length > 0;
}

function stampedLeaves(range) {
  const root =
    range.commonAncestorContainer.nodeType === 1
      ? range.commonAncestorContainer
      : range.commonAncestorContainer.parentElement;
  if (!root) return [];
  const own = root.closest("[data-src-file]");
  const inside = [...root.querySelectorAll("[data-src-file]")].filter((el) => range.intersectsNode(el));
  const all = inside.length ? inside : own ? [own] : [];
  // Keep the innermost stamped elements only.
  const leaves = all.filter((el) => !all.some((other) => other !== el && el.contains(other)));
  // A triple-click ends the selection at the start of the next block. Drop
  // blocks the selection only touches without taking any text from them.
  const withText = leaves.filter((el) => selectedTextIn(range, el));
  return withText.length ? withText : leaves;
}

/** Returns { path, start, end, quote, sourceText } or { problem }. */
function describeSelection() {
  const selection = window.getSelection();
  if (!selection || selection.isCollapsed || !selection.rangeCount) return null;
  const range = selection.getRangeAt(0);
  const quote = selection.toString().trim();
  if (!quote) return null;
  if (ui && ui.root.contains(range.commonAncestorContainer)) return null;
  const leaves = stampedLeaves(range);
  if (!leaves.length) return null;

  const files = new Set(leaves.map((el) => el.dataset.srcFile));
  if (files.size > 1) {
    return { problem: "This selection covers text from more than one file. Select a smaller piece." };
  }
  const start = Math.min(...leaves.map((el) => Number(el.dataset.srcStart)));
  const end = Math.max(...leaves.map((el) => Number(el.dataset.srcEnd)));
  if (end - start + 1 > MAX_LINES) {
    return { problem: "That's a lot of text for one comment. Select a smaller piece." };
  }
  // A suggested edit needs one block of plain text that fills whole source lines.
  const sourceText = leaves.length === 1 && leaves[0].dataset.srcText ? leaves[0].dataset.srcText : null;
  return {
    path: [...files][0],
    start,
    end,
    quote: quote.slice(0, 500),
    sourceText,
    rect: range.getBoundingClientRect(),
  };
}

// ---- drafts on the page ----------------------------------------------------------

function markDrafts() {
  document.querySelectorAll(".rl-has-draft").forEach((el) => el.classList.remove("rl-has-draft"));
  for (const draft of state.drafts) {
    const selector = `[data-src-file="${CSS.escape(draft.path)}"]`;
    document.querySelectorAll(selector).forEach((el) => {
      if (el.querySelector("[data-src-file]")) return;
      const start = Number(el.dataset.srcStart);
      const end = Number(el.dataset.srcEnd);
      if (start <= draft.line && end >= draft.start_line) el.classList.add("rl-has-draft");
    });
  }
}

function changedBlocks() {
  return [...document.querySelectorAll("[data-review-change]")]
    .map((el) => (el.hasAttribute("data-review-wrap") ? el.firstElementChild : el))
    .filter((el) => el && !el.querySelector("[data-src-file]") && el.getClientRects().length > 0);
}

let changeIndex = -1;
function jump(step) {
  const blocks = changedBlocks();
  if (!blocks.length) return;
  changeIndex = (changeIndex + step + blocks.length) % blocks.length;
  const el = blocks[changeIndex];
  el.scrollIntoView({ block: "center", behavior: "smooth" });
  el.classList.remove("rl-flash");
  void el.offsetWidth;
  el.classList.add("rl-flash");
}

// ---- server calls ----------------------------------------------------------------

async function refreshSession() {
  try {
    const res = await fetch(`${API}/session`, { credentials: "same-origin" });
    state.session = res.ok ? await res.json() : { unavailable: true };
  } catch {
    state.session = { unavailable: true };
  }
  render();
}

async function signOut() {
  await fetch(`${API}/logout`, { method: "POST", credentials: "same-origin" }).catch(() => null);
  state.session = null;
  refreshSession();
}

async function finishReview(summary) {
  state.sending = true;
  state.error = "";
  render();
  try {
    const res = await fetch(`${API}/submit`, {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json", "X-Review-Layer": "1" },
      body: JSON.stringify({
        summary,
        comments: state.drafts.map((d) => ({
          path: d.path,
          start_line: d.start_line,
          line: d.line,
          body: d.body,
          quote: d.quote,
          ...(typeof d.suggestion === "string" ? { suggestion: d.suggestion } : {}),
        })),
      }),
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
      state.error = body.message || "The review couldn't be sent. Try again.";
      if (res.status === 401 || res.status === 403) refreshSession();
    } else {
      state.result = body;
      if (!body.dryRun) {
        state.drafts = [];
        saveDrafts();
        markDrafts();
      }
    }
  } catch {
    state.error = "The review couldn't be sent. Check your connection and try again.";
  }
  state.sending = false;
  render();
}

// ---- composer ---------------------------------------------------------------------

function openComposer(target, mode) {
  hideToolbar();
  const note = h("textarea", {
    placeholder: mode === "suggest" ? "Why this change? (optional)" : "Your comment",
    "aria-label": mode === "suggest" ? "Note" : "Comment",
  });
  const replacement =
    mode === "suggest"
      ? h("textarea", { class: "rl-source", "aria-label": "Suggested text", spellcheck: "true" })
      : null;
  if (replacement) replacement.value = target.sourceText;

  const save = () => {
    const body = note.value.trim();
    const suggestion = replacement ? replacement.value.replace(/\s+$/, "") : null;
    if (mode === "comment" && !body) return note.focus();
    if (mode === "suggest" && suggestion === target.sourceText) return replacement.focus();
    state.drafts.push({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      path: target.path,
      start_line: target.start,
      line: target.end,
      quote: target.quote,
      body,
      ...(mode === "suggest" ? { suggestion } : {}),
      page: currentPath(),
      pageTitle: document.title.split(" | ")[0],
    });
    saveDrafts();
    closeComposer();
    state.open = true;
    store(OPEN_KEY, true);
    render();
    markDrafts();
    return undefined;
  };

  fill(
    ui.composer,
    h("strong", null, mode === "suggest" ? "Suggest an edit" : "Add a comment"),
    h("div", { class: "rl-muted rl-code" }, `${shortFile(target.path)}, ${lineLabel(target.start, target.end)}`),
    h("div", { class: "rl-quote" }, target.quote),
    mode === "suggest"
      ? h("div", { class: "rl-muted" }, "Edit the text below. This is the page's source, so keep any list markers or # signs.")
      : null,
    replacement,
    note,
    h(
      "div",
      { class: "rl-row" },
      h("button", { class: "rl-btn rl-btn-primary", type: "button", onclick: save }, "Save to review"),
      h("button", { class: "rl-btn", type: "button", onclick: closeComposer }, "Cancel")
    )
  );
  ui.composer.hidden = false;
  (replacement || note).focus();
}

function closeComposer() {
  ui.composer.hidden = true;
  ui.composer.replaceChildren();
}

// ---- selection toolbar ----------------------------------------------------------

function hideToolbar() {
  if (ui) ui.toolbar.hidden = true;
}

function showToolbar() {
  if (!ui || !canComment() || !ui.composer.hidden) return hideToolbar();
  const target = describeSelection();
  if (!target) return hideToolbar();
  const keep = (fn) => ({
    type: "button",
    onmousedown: (event) => event.preventDefault(),
    onclick: fn,
  });
  fill(
    ui.toolbar,
    ...(target.problem
      ? [h("span", { class: "rl-toolbar-note" }, target.problem)]
      : [
          h("button", keep(() => openComposer(target, "comment")), "Comment"),
          target.sourceText
            ? h("button", keep(() => openComposer(target, "suggest")), "Suggest edit")
            : h("span", { class: "rl-toolbar-note" }, "Suggested edits work on plain-text paragraphs and headings."),
        ])
  );
  ui.toolbar.hidden = false;
  const rect = target.rect || window.getSelection().getRangeAt(0).getBoundingClientRect();
  ui.toolbar.style.top = `${window.scrollY + rect.bottom + 8}px`;
  ui.toolbar.style.left = `${Math.max(8, window.scrollX + rect.left)}px`;
  return undefined;
}

// ---- panel ------------------------------------------------------------------------

function pageBadges(page) {
  return [
    page.status === "added" ? h("span", { class: "rl-badge rl-badge-new" }, "New page") : null,
    page.status !== "added" && page.newLines ? h("span", { class: "rl-badge rl-badge-new" }, `${page.newLines} new`) : null,
    page.editedLines ? h("span", { class: "rl-badge rl-badge-edited" }, `${page.editedLines} edited`) : null,
    page.removals ? h("span", { class: "rl-badge rl-badge-removed" }, "Text removed") : null,
  ];
}

function renderChanges() {
  const here = currentPath();
  const count = changedBlocks().length;
  const hidden = document.documentElement.hasAttribute("data-rl-hide-changes");
  const toggle = h("input", {
    type: "checkbox",
    checked: !hidden,
    onchange: (event) => {
      document.documentElement.toggleAttribute("data-rl-hide-changes", !event.target.checked);
      store(HIDE_KEY, !event.target.checked);
    },
  });

  const parts = [
    h("h3", null, "On this page"),
    h(
      "div",
      { class: "rl-row" },
      h("span", null, count === 1 ? "1 changed block" : `${count} changed blocks`),
      count
        ? [
            h("button", { class: "rl-btn", type: "button", onclick: () => jump(-1) }, "Previous"),
            h("button", { class: "rl-btn", type: "button", onclick: () => jump(1) }, "Next"),
          ]
        : null
    ),
    h("label", { class: "rl-row", style: "margin-top:6px" }, toggle, "Highlight changes"),
    h("h3", null, "Pages changed in this pull request"),
  ];

  if (data.source === "none") {
    parts.push(
      h(
        "div",
        { class: "rl-notice" },
        "Couldn't work out what this pull request changed, so nothing is highlighted.",
        data.reason ? h("div", { class: "rl-muted" }, data.reason) : null
      )
    );
  } else if (!data.pages.length && !data.other.length) {
    parts.push(h("div", { class: "rl-muted" }, "No docs pages changed."));
  }

  if (data.pages.length) {
    parts.push(
      h(
        "ul",
        { class: "rl-list" },
        data.pages.map((page) =>
          h(
            "li",
            null,
            h("a", { href: page.permalink, class: page.permalink.replace(/\/$/, "") === here ? "rl-current" : "" }, page.title || page.permalink),
            h("div", null, pageBadges(page)),
            page.via.length
              ? h("div", { class: "rl-muted" }, `Uses changed snippet: ${page.via.map(shortFile).join(", ")}`)
              : null,
            page.removals
              ? h("div", { class: "rl-muted" }, "Removed text can't be shown on the page. Check the pull request diff.")
              : null
          )
        )
      )
    );
  }
  if (data.other.length) {
    parts.push(
      h("h3", null, "Other changed files"),
      h(
        "ul",
        { class: "rl-list" },
        data.other.map((item) =>
          h(
            "li",
            null,
            item.status === "removed" ? h("span", { class: "rl-badge rl-badge-removed" }, "Removed") : null,
            h("span", { class: "rl-code" }, shortFile(item.file)),
            item.note ? h("div", { class: "rl-muted" }, item.note) : null
          )
        )
      )
    );
  }
  return parts;
}

function renderDrafts() {
  if (!state.drafts.length) {
    return [h("div", { class: "rl-muted" }, "Select text on the page to comment or suggest an edit.")];
  }
  const summary = h("textarea", { placeholder: "Overall comment (optional)", "aria-label": "Overall comment" });
  return [
    h(
      "ul",
      { class: "rl-list" },
      state.drafts.map((draft) =>
        h(
          "li",
          null,
          h(
            "div",
            null,
            typeof draft.suggestion === "string" ? h("span", { class: "rl-badge rl-badge-suggest" }, "Suggestion") : null,
            h("a", { href: draft.page }, draft.pageTitle || draft.page)
          ),
          h("div", { class: "rl-muted rl-code" }, `${shortFile(draft.path)}, ${lineLabel(draft.start_line, draft.line)}`),
          h("div", { class: "rl-quote" }, draft.quote),
          typeof draft.suggestion === "string" ? h("div", { class: "rl-code" }, draft.suggestion) : null,
          draft.body ? h("div", null, draft.body) : null,
          h(
            "button",
            {
              class: "rl-btn-link",
              type: "button",
              onclick: () => {
                state.drafts = state.drafts.filter((d) => d.id !== draft.id);
                saveDrafts();
                markDrafts();
                render();
              },
            },
            "Delete"
          )
        )
      )
    ),
    summary,
    h(
      "button",
      {
        class: "rl-btn rl-btn-primary",
        type: "button",
        disabled: state.sending,
        onclick: () => finishReview(summary.value),
      },
      state.sending ? "Sending" : `Finish review (${state.drafts.length})`
    ),
  ];
}

function renderReview() {
  const s = state.session;
  const parts = [h("h3", null, "Review")];
  const back = encodeURIComponent(window.location.pathname + window.location.search + window.location.hash);

  if (data.fork) {
    parts.push(h("div", { class: "rl-notice" }, "Comments are turned off for pull requests from forks."));
    return parts;
  }
  if (!s) {
    parts.push(h("div", { class: "rl-muted" }, "Checking sign-in"));
    return parts;
  }
  if (s.unavailable) {
    parts.push(h("div", { class: "rl-notice" }, "Comments aren't available on this build."));
    return parts;
  }
  if (state.error) parts.push(h("div", { class: "rl-notice rl-notice-error" }, state.error));

  if (!s.signedIn) {
    parts.push(
      s.signInConfigured
        ? h("a", { class: "rl-btn rl-btn-primary", href: `${API}/login?return=${back}` }, "Sign in with GitHub")
        : h("div", { class: "rl-notice" }, "GitHub sign-in isn't set up for previews yet, so comments are off."),
      h("div", { class: "rl-muted", style: "margin-top:6px" }, `Sign in to comment. Review is limited to members of ${s.allowedOrgs.join(", ")}.`)
    );
    if (s.fakeSignIn) {
      parts.push(
        h(
          "div",
          { class: "rl-notice" },
          "Local test sign-in (never available on Vercel): ",
          h("a", { href: `${API}/dev-login?as=member&return=${back}` }, "as a member"),
          " or ",
          h("a", { href: `${API}/dev-login?as=nonmember&return=${back}` }, "as a non-member")
        )
      );
    }
    return parts;
  }

  parts.push(
    h(
      "div",
      { class: "rl-row" },
      h("span", null, "Signed in as ", h("strong", null, s.user.login)),
      h("button", { class: "rl-btn-link", type: "button", onclick: signOut }, "Sign out")
    )
  );
  if (!s.canComment) {
    parts.push(h("div", { class: "rl-notice" }, `Review is limited to members of ${s.allowedOrgs.join(", ")}.`));
    return parts;
  }
  if (s.dryRun) {
    parts.push(h("div", { class: "rl-muted" }, "Test mode: Finish review shows the request instead of sending it to GitHub."));
  }
  parts.push(...renderDrafts());
  return parts;
}

function renderResult() {
  const result = state.result;
  if (!result) {
    ui.modal.hidden = true;
    return;
  }
  const close = () => {
    state.result = null;
    render();
  };
  const facts = `Inline comments: ${result.inline}. Moved into the review summary: ${result.foldedIntoBody}. Suggestions sent as plain comments: ${result.suggestionsDowngraded}.`;
  fill(
    ui.modal,
    h(
      "div",
      { class: "rl-modal-card", role: "dialog", "aria-modal": "true" },
      result.dryRun
        ? [
            h("h2", null, "Test run: nothing was sent"),
            h("p", null, `This is the request that would go to GitHub for pull request #${result.pullRequest}. ${facts}`),
            h("pre", { id: "rl-request" }, JSON.stringify(result.request, null, 2)),
          ]
        : [
            h("h2", null, "Review sent"),
            h("p", null, `Posted to pull request #${result.pullRequest}. ${facts}`),
            result.reviewUrl ? h("p", null, h("a", { href: result.reviewUrl, target: "_blank", rel: "noreferrer" }, "Open the review on GitHub")) : null,
          ],
      h("button", { class: "rl-btn rl-btn-primary", type: "button", onclick: close }, "Close")
    )
  );
  ui.modal.hidden = false;
}

function render() {
  if (!ui) return;
  const count = changedBlocks().length;
  fill(
    ui.launcher,
    state.open ? "Close review" : "Review",
    !state.open && count ? h("span", { class: "rl-count" }, String(count)) : null,
    !state.open && state.drafts.length ? h("span", { class: "rl-count", style: "background:var(--rl-draft)" }, String(state.drafts.length)) : null
  );
  ui.panel.hidden = !state.open;
  if (state.open) {
    fill(
      ui.panel,
      h("h2", null, "Pull request preview"),
      h(
        "div",
        { class: "rl-muted" },
        data.pr
          ? ["Pull request ", data.prUrl ? h("a", { href: data.prUrl, target: "_blank", rel: "noreferrer" }, `#${data.pr}`) : `#${data.pr}`]
          : "Not linked to a pull request yet."
      ),
      ...renderChanges(),
      ...renderReview()
    );
  }
  renderResult();
}

// ---- start-up ----------------------------------------------------------------------

function start() {
  if (ui) return;
  state.drafts = load(DRAFTS_KEY, []);
  state.open = load(OPEN_KEY, false);
  if (load(HIDE_KEY, false)) document.documentElement.setAttribute("data-rl-hide-changes", "");

  const params = new URLSearchParams(window.location.search);
  if (params.has("review_error")) {
    const messages = {
      sign_in_cancelled: "Sign-in was cancelled.",
      sign_in_expired: "Sign-in took too long. Try again.",
    };
    state.error = messages[params.get("review_error")] || "Sign-in didn't work. Try again.";
    state.open = true;
    params.delete("review_error");
    const query = params.toString();
    window.history.replaceState(null, "", window.location.pathname + (query ? `?${query}` : "") + window.location.hash);
  }

  ui = {
    root: h("div", { class: "rl-root", "data-review-layer": "" }),
    launcher: h("button", {
      class: "rl-launcher",
      type: "button",
      onclick: () => {
        state.open = !state.open;
        store(OPEN_KEY, state.open);
        render();
      },
    }),
    panel: h("div", { class: "rl-panel", hidden: true }),
    toolbar: h("div", { class: "rl-toolbar", hidden: true }),
    composer: h("div", { class: "rl-composer", hidden: true }),
    modal: h("div", { class: "rl-modal", hidden: true }),
  };
  ui.root.append(ui.launcher, ui.panel, ui.toolbar, ui.composer, ui.modal);
  document.body.append(ui.root);

  let timer = null;
  document.addEventListener("selectionchange", () => {
    clearTimeout(timer);
    timer = setTimeout(showToolbar, 150);
  });

  render();
  markDrafts();
  refreshSession();
}

function afterRoute() {
  changeIndex = -1;
  render();
  markDrafts();
}

if (ExecutionEnvironment.canUseDOM) {
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
}

export function onRouteDidUpdate() {
  if (!ExecutionEnvironment.canUseDOM) return;
  start();
  // Page content can land a moment after the route changes.
  afterRoute();
  setTimeout(afterRoute, 400);
}
