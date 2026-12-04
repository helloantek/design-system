import { diffWords, type DiffRow } from '@helloantek/ds-core';
import type { DiffTokenKind } from './diff';

// Story helpers (not part of the package build), ds-react's Diff.fixtures for Angular templates: a small
// TypeScript/JSON highlighter for the demos (not a parser) and a renderer that turns diffLines rows into dsDiffLine
// markup, with the changed words of paired removed and added lines marked. Code goes into the template as
// interpolations of a `t` array (exact whitespace, and `{`, `}` and `@` need no escaping); pass `code.t` as the story's
// `t` prop.

export class Code {
  readonly t: string[] = [];
  /** `text` as an interpolation. */
  text(text: string) {
    this.t.push(text);
    return `{{ t[${this.t.length - 1}] }}`;
  }
}

const KEYWORDS = new Set(['const', 'let', 'var', 'for', 'of', 'in', 'if', 'else', 'return', 'export', 'function', 'new', 'await', 'async', 'import', 'from', 'continue', 'break', 'typeof']);
const CONSTANTS = new Set(['null', 'undefined', 'true', 'false', 'string', 'number', 'boolean']);
const TOKEN = /("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`)|(\b\d+(?:\.\d+)*\b)|([A-Za-z_$][\w$]*)|(=>|\|\||&&|[=!+*<>-])|(\s+|.)/g;

/** Splits a line of code into dsDiffToken spans (keywords, strings, numbers and types, calls, keys). */
export function highlight(c: Code, code: string): string[] {
  const out: string[] = [];
  let prev = '';
  let m: RegExpExecArray | null;
  TOKEN.lastIndex = 0;
  while ((m = TOKEN.exec(code))) {
    const [text, str, num, word, op] = m;
    const rest = code.slice(TOKEN.lastIndex);
    let kind: DiffTokenKind | undefined;
    if (str) kind = /^\s*:/.test(rest) ? 'constant' : 'string';
    else if (num) kind = 'constant';
    else if (op) kind = 'keyword';
    else if (word) {
      if (KEYWORDS.has(word)) kind = 'keyword';
      else if (CONSTANTS.has(word) || /^[A-Z]/.test(word) || prev === 'const' || prev === 'let') kind = 'constant';
      else if (/^\(/.test(rest)) kind = 'function';
      else if (/^\??:/.test(rest)) kind = 'variable';
    }
    out.push(kind ? `<span dsDiffToken="${kind}">${c.text(text)}</span>` : c.text(text));
    if (text.trim()) prev = text;
  }
  return out;
}

/** A line's code, highlighted, with the given ranges wrapped in dsDiffWord. */
export function codeWithWords(c: Code, code: string, ranges: [number, number][] = []): string {
  let out = '';
  let pos = 0;
  const plain = (text: string) => highlight(c, text).map((n) => `<span>${n}</span>`).join('');
  for (const [start, end] of ranges) {
    if (start > pos) out += plain(code.slice(pos, start));
    out += `<mark dsDiffWord>${highlight(c, code.slice(start, end)).join('')}</mark>`;
    pos = end;
  }
  if (pos < code.length) out += plain(code.slice(pos));
  return out;
}

/** Changed-word ranges for each row: the n-th removed line of a change is paired with its n-th added line. */
export function wordRanges(rows: DiffRow[]): [number, number][][] {
  const ranges: [number, number][][] = rows.map(() => []);
  for (let k = 0; k < rows.length; k++) {
    if (rows[k].type === 'context') continue;
    let end = k;
    while (end < rows.length && rows[end].type !== 'context') end++;
    const removed = rows.slice(k, end).map((r, i) => ({ r, i: k + i })).filter((x) => x.r.type === 'removed');
    const added = rows.slice(k, end).map((r, i) => ({ r, i: k + i })).filter((x) => x.r.type === 'added');
    for (let p = 0; p < Math.min(removed.length, added.length); p++) {
      const before = diffWords(removed[p].r.text, added[p].r.text);
      const after = diffWords(added[p].r.text, removed[p].r.text);
      // Pairs where both lines changed more than half their text were rewritten, not edited: no words are marked.
      const changed = (rs: [number, number][], text: string) => rs.reduce((n, [a, b]) => n + b - a, 0) / Math.max(1, text.trim().length);
      if (Math.min(changed(before, removed[p].r.text), changed(after, added[p].r.text)) > 0.5) continue;
      ranges[removed[p].i] = before;
      ranges[added[p].i] = after;
    }
    k = end - 1;
  }
  return ranges;
}

/** The attributes of a dsDiffLine: its type and numbers (left out when undefined). */
export function lineAttrs(attrs: { type?: string; oldNumber?: number; newNumber?: number; number?: number; indent?: number }) {
  return Object.entries(attrs)
    .filter(([, v]) => v !== undefined)
    .map(([k, v]) => (k === 'type' ? `type="${v}"` : `[${k}]="${v}"`))
    .join(' ');
}

/** dsDiffLines for diffLines rows, highlighted, with changed words marked. */
export function renderRows(c: Code, rows: DiffRow[], { words = true }: { words?: boolean } = {}) {
  const ranges = words ? wordRanges(rows) : rows.map(() => []);
  return rows
    .map((r, i) => {
      const attrs = lineAttrs({ type: r.type, oldNumber: r.oldNumber, newNumber: r.newNumber, number: r.type === 'removed' ? r.oldNumber : r.newNumber, indent: r.text.length - r.text.trimStart().length });
      return `<div dsDiffLine ${attrs}>${codeWithWords(c, r.text, ranges[i])}</div>`;
    })
    .join('\n');
}
