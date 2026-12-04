// Line and word diffs (longest common subsequence) for the Diff component: the rows of a unified diff from two texts,
// and the changed words of a line against its counterpart.

/** One line of `diffLines`: its type, its numbers in the old and new text, and its text. */
export interface DiffRow {
  type: 'context' | 'added' | 'removed';
  oldNumber?: number;
  newNumber?: number;
  text: string;
}

/** Compares two texts line by line (longest common subsequence) and returns the unified rows. */
export function diffLines(before: string, after: string): DiffRow[] {
  const a = before.split('\n');
  const b = after.split('\n');
  const n = a.length;
  const m = b.length;
  // lcs[i][j]: length of the longest common subsequence of a[i..] and b[j..].
  const lcs: number[][] = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) lcs[i][j] = a[i] === b[j] ? lcs[i + 1][j + 1] + 1 : Math.max(lcs[i + 1][j], lcs[i][j + 1]);
  const rows: DiffRow[] = [];
  let i = 0;
  let j = 0;
  while (i < n || j < m) {
    if (i < n && j < m && a[i] === b[j]) {
      rows.push({ type: 'context', oldNumber: i + 1, newNumber: j + 1, text: a[i] });
      i++;
      j++;
    } else if (j < m && (i === n || lcs[i][j + 1] >= lcs[i + 1][j])) {
      rows.push({ type: 'added', newNumber: j + 1, text: b[j] });
      j++;
    } else {
      rows.push({ type: 'removed', oldNumber: i + 1, text: a[i] });
      i++;
    }
  }
  // Removed lines first within each change, as diffs show them.
  for (let k = 0; k < rows.length; k++) {
    if (rows[k].type === 'context') continue;
    let end = k;
    while (end < rows.length && rows[end].type !== 'context') end++;
    const change = rows.slice(k, end);
    rows.splice(k, change.length, ...change.filter((r) => r.type === 'removed'), ...change.filter((r) => r.type === 'added'));
    k = end - 1;
  }
  return rows;
}

/** The words of `line` that are not in `other` (longest common subsequence of words, spaces and symbols), as [start, end) ranges for DiffWord. */
export function diffWords(line: string, other: string): [number, number][] {
  const split = (t: string) => t.match(/\w+|\s+|[^\w\s]/g) ?? [];
  const a = split(line);
  const b = split(other);
  const lcs: number[][] = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) lcs[i][j] = a[i] === b[j] ? lcs[i + 1][j + 1] + 1 : Math.max(lcs[i + 1][j], lcs[i][j + 1]);
  const ranges: [number, number][] = [];
  let pos = 0;
  let i = 0;
  let j = 0;
  while (i < a.length) {
    if (j < b.length && a[i] === b[j]) {
      pos += a[i].length;
      i++;
      j++;
    } else if (j < b.length && lcs[i][j + 1] >= lcs[i + 1][j]) {
      j++;
    } else {
      const last = ranges[ranges.length - 1];
      if (last && last[1] === pos) last[1] += a[i].length;
      else ranges.push([pos, pos + a[i].length]);
      pos += a[i].length;
      i++;
    }
  }
  return ranges;
}
