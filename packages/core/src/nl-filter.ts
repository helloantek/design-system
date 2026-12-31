// NL Filter (Sort UI 2.0 Patterns, stage 12): the parts both adapters need. Which words of a sentence a condition
// came from (they are underlined).

/** A run of a sentence: plain, or the words a condition was read from. */
export interface SentenceSegment {
  text: string;
  /** The condition read from these words, by id. */
  condition?: string;
}

/**
 * Splits `sentence` into plain runs and the runs conditions were read from. `from` gives each condition's words as
 * [start, end) character offsets; overlapping or out-of-range ones are dropped.
 */
export function sentenceSegments(sentence: string, read: readonly { id: string; from?: readonly [number, number] }[]): SentenceSegment[] {
  const marks = read
    .filter((c): c is { id: string; from: readonly [number, number] } => !!c.from && c.from[0] >= 0 && c.from[1] <= sentence.length && c.from[0] < c.from[1])
    .slice()
    .sort((a, b) => a.from[0] - b.from[0]);
  const out: SentenceSegment[] = [];
  let at = 0;
  for (const m of marks) {
    const [start, end] = m.from;
    if (start < at) continue;
    if (start > at) out.push({ text: sentence.slice(at, start) });
    out.push({ text: sentence.slice(start, end), condition: m.id });
    at = end;
  }
  if (at < sentence.length || out.length === 0) out.push({ text: sentence.slice(at) });
  return out;
}

/** Where the words of `phrase` sit in `sentence` (case ignored), or undefined. */
export function findPhrase(sentence: string, phrase: string): [number, number] | undefined {
  const at = sentence.toLowerCase().indexOf(phrase.toLowerCase());
  return at === -1 ? undefined : [at, at + phrase.length];
}
