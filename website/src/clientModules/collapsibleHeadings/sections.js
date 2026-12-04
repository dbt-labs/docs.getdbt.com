/**
 * Pure helper for collapsible headings.
 *
 * Given the ordered children of an article, return which ones should be
 * hidden. Each item is `{ level, collapsed }`, where `level` is 2-6 for a
 * heading and `null` for any other element.
 *
 * A collapsed heading hides everything after it until the next heading of the
 * same or higher rank (an H2 hides its H3s; an H3 stops at the next H3 or H2).
 */
export function computeHidden(items) {
  let collapsedLevel = null;
  return items.map(({ level, collapsed }) => {
    if (level === null) {
      return collapsedLevel !== null;
    }
    if (collapsedLevel !== null && level > collapsedLevel) {
      return true;
    }
    collapsedLevel = collapsed ? level : null;
    return false;
  });
}
