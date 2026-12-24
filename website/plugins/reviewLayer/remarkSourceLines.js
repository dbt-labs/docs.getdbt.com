/**
 * Remark plugin for the preview review layer. Only registered on preview
 * builds (see plugins/reviewLayer/setup.js).
 *
 * Writes where each rendered block came from onto the block itself:
 *
 *   data-src-file="website/docs/docs/foo.md" data-src-start="12" data-src-end="14"
 *
 * so a reviewer's text selection can be traced back to a file and lines.
 * Blocks the pull request touched also get data-review-change="new|edited".
 * Plain-text paragraphs and headings carry their raw source in data-src-text,
 * which is what makes a suggested edit possible.
 *
 * Line numbers:
 * - Docusaurus compiles the whole file, front matter included, so node
 *   positions already match the file on disk.
 * - Content from website/snippets is compiled as its own file, so it points
 *   at the snippet file, not the page that imports it.
 * - `lineOffsets` undoes the front matter rewrite done by
 *   scripts/inject-last-updated.js on Vercel.
 */
import path from "path";

const overlaps = (ranges, start, end) => (ranges || []).some(([s, e]) => start <= e && end >= s);

// Components that inspect their children; wrapping those children breaks them.
const NEVER_WRAP = new Set(["TabItem", "Tabs"]);
const BLOCK_TYPES = new Set(["paragraph", "heading", "code", "table", "list", "blockquote"]);
const LINE_PREFIX = /^[\s>]*(?:(?:[-*+]|\d+[.)])\s+)?(?:\[[ xX]\]\s+)?$/;
const MAX_SOURCE_TEXT = 1500;

function hasBlockContent(node) {
  return (node.children || []).some((child) => BLOCK_TYPES.has(child.type) || hasBlockContent(child));
}

export default function remarkSourceLines(options = {}) {
  const { repoRoot, changes, lineOffsets } = options;

  return (tree, vfile) => {
    const absolute = vfile.path || (vfile.history && vfile.history[0]);
    if (!absolute || !repoRoot) return;
    const file = path.relative(repoRoot, absolute).split(path.sep).join("/");
    if (file.startsWith("..")) return;

    const delta = (lineOffsets && lineOffsets[file]) || 0;
    const fileChanges = changes && changes.files ? changes.files[file] : null;
    const source = String(vfile.value || "").split("\n");

    const propsFor = (node, { change = true, suggest = false } = {}) => {
      if (!node.position) return null;
      const start = node.position.start.line - delta;
      const end = node.position.end.line - delta;
      if (start < 1) return null;
      const props = {
        "data-src-file": file,
        "data-src-start": String(start),
        "data-src-end": String(end),
      };
      if (change && fileChanges) {
        if (overlaps(fileChanges.editedRanges, start, end)) props["data-review-change"] = "edited";
        else if (overlaps(fileChanges.newRanges, start, end)) props["data-review-change"] = "new";
      }
      if (suggest) {
        const text = sourceText(node);
        if (text !== null) props["data-src-text"] = text;
      }
      return props;
    };

    // Raw source lines of a block, when it is plain text that fills whole lines.
    const sourceText = (node) => {
      if (!node.children.length || !node.children.every((c) => c.type === "text")) return null;
      const { start, end } = node.position;
      const lines = source.slice(start.line - 1, end.line);
      if (!lines.length) return null;
      const before = lines[0].slice(0, start.column - 1);
      const after = lines[lines.length - 1].slice(end.column - 1);
      if (node.type === "paragraph" && !LINE_PREFIX.test(before)) return null;
      if (node.type === "heading" && before.trim()) return null;
      if (after.trim()) return null;
      const text = lines.join("\n");
      if (text.length > MAX_SOURCE_TEXT || /[<{]/.test(text)) return null;
      return text;
    };

    const setProps = (node, props) => {
      if (!props) return;
      node.data = node.data || {};
      node.data.hProperties = { ...(node.data.hProperties || {}), ...props };
    };

    const wrapper = (tagName, props, children, position) => ({
      type: "reviewLayerWrapper",
      position,
      children,
      data: { hName: tagName, hProperties: props },
    });

    const walk = (node) => {
      if (!node.children) return;
      for (let i = 0; i < node.children.length; i += 1) {
        const child = node.children[i];
        switch (child.type) {
          case "heading":
            setProps(child, propsFor(child, { suggest: true }));
            break;
          case "paragraph": {
            const props = propsFor(child, { suggest: true });
            if (!props) break;
            if (node.type === "listItem") {
              // In tight lists the <p> is dropped, so mark a span instead.
              child.children = [wrapper("span", props, child.children, child.position)];
            } else {
              setProps(child, props);
            }
            break;
          }
          case "code": {
            // Code blocks render through a theme component that drops
            // unknown attributes, so wrap them.
            const props = propsFor(child);
            if (props) node.children[i] = wrapper("div", props, [child], child.position);
            break;
          }
          case "tableRow":
            setProps(child, propsFor(child));
            break;
          case "listItem":
            setProps(child, propsFor(child, { change: false }));
            walk(child);
            break;
          case "mdxJsxFlowElement": {
            const isComponent = !child.name || /^[A-Z]/.test(child.name);
            const leaf = !hasBlockContent(child);
            if (!isComponent) {
              const props = propsFor(child, { change: leaf });
              if (props) {
                for (const [name, value] of Object.entries(props)) {
                  child.attributes.push({ type: "mdxJsxAttribute", name, value });
                }
              }
              walk(child);
            } else if (leaf) {
              const parentIsComponent =
                node.type === "mdxJsxFlowElement" && (!node.name || /^[A-Z]/.test(node.name));
              const props = propsFor(child);
              if (props && !parentIsComponent && !NEVER_WRAP.has(child.name)) {
                node.children[i] = wrapper("div", { ...props, "data-review-wrap": "" }, [child], child.position);
              }
            } else {
              walk(child);
            }
            break;
          }
          default:
            walk(child);
        }
      }
    };

    walk(tree);
  };
}
