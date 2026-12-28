// Prompt Versions: the saved versions of one prompt. The word diff between two of them, the picks to compare, the change
// against the version before and the bars of the last scores.

/** A run of words two versions share, or that one took out or put in. */
export interface PromptDiffPart {
  type: 'same' | 'removed' | 'added';
  text: string;
}

export interface PromptDiff {
  parts: PromptDiffPart[];
  /** How many words went in and out. */
  added: number;
  removed: number;
}

interface Token {
  /** The space before it. */
  space: string;
  text: string;
}

const tokens = (text: string): Token[] => [...text.matchAll(/(\s*)([^\s.,;:!?()"“”]+|[.,;:!?()"“”]|$)/g)].map((m) => ({ space: m[1], text: m[2] })).filter((t) => t.space + t.text !== '');
const isWord = (token: Token) => /[\p{L}\p{N}]/u.test(token.text);
const joined = (list: Token[]) => list.map((t, i) => (i === 0 ? '' : t.space) + t.text).join('');

/**
 * Compares two versions word by word (longest common subsequence). Each change comes whole, the words taken out before
 * the words put in, with the space around it left to the shared text.
 */
export function promptDiff(before: string, after: string): PromptDiff {
  const a = tokens(before);
  const b = tokens(after);
  const lcs: number[][] = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) lcs[i][j] = a[i].text === b[j].text ? lcs[i + 1][j + 1] + 1 : Math.max(lcs[i + 1][j], lcs[i][j + 1]);
  const parts: PromptDiffPart[] = [];
  const push = (type: PromptDiffPart['type'], text: string) => {
    if (text === '') return;
    const last = parts[parts.length - 1];
    if (last?.type === type) last.text += text;
    else parts.push({ type, text });
  };
  let added = 0;
  let removed = 0;
  let i = 0;
  let j = 0;
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && a[i].text === b[j].text) {
      push('same', b[j].space + b[j].text);
      i++;
      j++;
      continue;
    }
    const out: Token[] = [];
    const put: Token[] = [];
    while ((i < a.length || j < b.length) && !(i < a.length && j < b.length && a[i].text === b[j].text)) {
      if (j === b.length || (i < a.length && lcs[i + 1][j] >= lcs[i][j + 1])) out.push(a[i++]);
      else put.push(b[j++]);
    }
    removed += out.filter(isWord).length;
    added += put.filter(isWord).length;
    push('same', (out[0] ?? put[0]).space);
    push('removed', joined(out));
    if (out.length > 0 && put.length > 0) push('same', put[0].space || ' ');
    push('added', joined(put));
  }
  return { parts, added, removed };
}

/** The picks after ticking or unticking a version: two at most, a third drops the oldest pick. */
export function promptPicks(picks: readonly string[], id: string): string[] {
  return picks.includes(id) ? picks.filter((p) => p !== id) : [...picks, id].slice(-2);
}

/** A version's change in score against the one before it, "+6%"; none for the first. `versions` come newest first. */
export function promptScoreChange(versions: readonly { score?: number }[], index: number): number | undefined {
  const score = versions[index]?.score;
  const before = versions[index + 1]?.score;
  return score === undefined || before === undefined ? undefined : score - before;
}

/** The heights of the score bars, from 0 to 1: the lowest score a third of the highest, so that every one shows. */
export function promptScoreBars(scores: readonly number[]): number[] {
  const low = Math.min(...scores);
  const high = Math.max(...scores);
  return scores.map((s) => (high === low ? 1 : (1 + (2 * (s - low)) / (high - low)) / 3));
}
