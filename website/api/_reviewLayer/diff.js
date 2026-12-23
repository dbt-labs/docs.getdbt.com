// Shared unified-diff helpers for the preview review layer.
// Used at build time (change highlighting) and by the submit endpoint
// (deciding whether a comment's lines are inside the pull request diff).

function toRanges(lines) {
  const sorted = [...new Set(lines)].sort((a, b) => a - b);
  const ranges = [];
  for (const n of sorted) {
    const last = ranges[ranges.length - 1];
    if (last && n === last[1] + 1) last[1] = n;
    else ranges.push([n, n]);
  }
  return ranges;
}

/**
 * Parse the hunks of one file's unified diff (GitHub's `patch` field, or the
 * hunk section of `git diff`). Line numbers are for the new side of the diff.
 *
 * - newRanges:    added lines with nothing removed in the same change
 * - editedRanges: added lines that replace removed lines
 * - removedAt:    new-side line numbers where text was removed with no replacement
 * - hunks:        new-side line ranges that GitHub accepts review comments on
 */
function parsePatch(patch) {
  const added = [];
  const edited = [];
  const removedAt = [];
  const hunks = [];
  let additions = 0;
  let deletions = 0;
  if (!patch) return { newRanges: [], editedRanges: [], removedAt, hunks, additions, deletions };

  let newLine = 0;
  let inHunk = false;
  let group = { del: 0, add: [] };
  const flush = () => {
    if (group.add.length && group.del) {
      const paired = Math.min(group.del, group.add.length);
      edited.push(...group.add.slice(0, paired));
      added.push(...group.add.slice(paired));
    } else if (group.add.length) {
      added.push(...group.add);
    } else if (group.del) {
      removedAt.push(newLine);
    }
    group = { del: 0, add: [] };
  };

  for (const line of patch.split("\n")) {
    const header = /^@@ -\d+(?:,\d+)? \+(\d+)(?:,(\d+))? @@/.exec(line);
    if (header) {
      flush();
      inHunk = true;
      newLine = Number(header[1]);
      const count = header[2] === undefined ? 1 : Number(header[2]);
      if (count > 0) hunks.push([newLine, newLine + count - 1]);
      continue;
    }
    if (!inHunk) continue;
    if (line.startsWith("+")) {
      group.add.push(newLine);
      newLine += 1;
      additions += 1;
    } else if (line.startsWith("-")) {
      group.del += 1;
      deletions += 1;
    } else if (line.startsWith("\\")) {
      // "\ No newline at end of file"
    } else {
      flush();
      newLine += 1;
    }
  }
  flush();
  return {
    newRanges: toRanges(added),
    editedRanges: toRanges(edited),
    removedAt: [...new Set(removedAt)],
    hunks,
    additions,
    deletions,
  };
}

/** Parse full `git diff` output into { path: fileEntry }. */
function parseGitDiff(text) {
  const files = {};
  const chunks = text.split(/^diff --git /m).slice(1);
  for (const chunk of chunks) {
    const lines = chunk.split("\n");
    let status = "modified";
    let oldPath = null;
    let newPath = null;
    let bodyStart = lines.length;
    for (let i = 0; i < lines.length; i += 1) {
      const l = lines[i];
      if (l.startsWith("@@ ")) {
        bodyStart = i;
        break;
      }
      if (l.startsWith("new file mode")) status = "added";
      else if (l.startsWith("deleted file mode")) status = "removed";
      else if (l.startsWith("rename from ")) {
        status = "renamed";
        oldPath = l.slice("rename from ".length);
      } else if (l.startsWith("rename to ")) newPath = l.slice("rename to ".length);
      else if (l.startsWith("--- a/")) oldPath = oldPath || l.slice(6);
      else if (l.startsWith("+++ b/")) newPath = newPath || l.slice(6);
    }
    if (!newPath && !oldPath) {
      const m = /^a\/(.+?) b\/(.+)$/.exec(lines[0]);
      if (m) {
        oldPath = m[1];
        newPath = m[2];
      }
    }
    const path = status === "removed" ? oldPath : newPath || oldPath;
    if (!path) continue;
    const parsed = parsePatch(lines.slice(bodyStart).join("\n"));
    files[path] = { status, ...(status === "renamed" ? { previous: oldPath } : {}), ...parsed };
  }
  return files;
}

/** True when every line from start to end sits inside one diff hunk. */
function rangeInHunks(hunks, start, end) {
  return (hunks || []).some(([s, e]) => start >= s && end <= e);
}

function overlaps(ranges, start, end) {
  return (ranges || []).some(([s, e]) => start <= e && end >= s);
}

module.exports = { parsePatch, parseGitDiff, rangeInHunks, overlaps, toRanges };
