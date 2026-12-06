// Agent Cursors: agents editing a document. Which suggestions a document holds, in reading order, and what the bar
// says is waiting.

/** A suggested edit inside a block's text or a code line. */
export interface DocSuggestionLike {
  kind: 'suggestion';
  id: string;
}

/** A block of the document: prose (`text`, or the text beside an image) or code (`lines`). */
export interface DocBlockLike {
  text?: readonly unknown[];
  lines?: readonly (readonly unknown[])[];
}

const isSuggestion = (run: unknown): run is DocSuggestionLike =>
  typeof run === 'object' && run !== null && (run as { kind?: unknown }).kind === 'suggestion';

/** The suggestions in `blocks`, in reading order: each block's text, then its code lines top to bottom. */
export function docSuggestions<S extends DocSuggestionLike>(blocks: readonly DocBlockLike[]): S[] {
  const found: S[] = [];
  for (const block of blocks) {
    for (const run of block.text ?? []) if (isSuggestion(run)) found.push(run as S);
    for (const line of block.lines ?? []) for (const run of line) if (isSuggestion(run)) found.push(run as S);
  }
  return found;
}

/** What waits for you, as the bar says it: "2 suggestions", "1 comment", "2 suggestions · 1 comment", or "" for nothing. */
export function docPending(suggestions: number, comments: number): string {
  const parts: string[] = [];
  if (suggestions > 0) parts.push(`${suggestions} ${suggestions === 1 ? 'suggestion' : 'suggestions'}`);
  if (comments > 0) parts.push(`${comments} ${comments === 1 ? 'comment' : 'comments'}`);
  return parts.join(' · ');
}
