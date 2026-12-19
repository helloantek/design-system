// Tag Input (Sort UI 2.0 Patterns, 6729:11887): several short values in one field. How typed or pasted text becomes
// values, which ones are already there, and what a limit leaves out.

/** Splits typed or pasted text at commas, semicolons, spaces and new lines, dropping empty pieces. */
export function splitTags(text: string): string[] {
  return text
    .split(/[\s,;]+/)
    .map((piece) => piece.trim())
    .filter(Boolean);
}

/** The index of a value already in the list (case does not count), or -1. */
export function tagIndex(values: readonly string[], value: string): number {
  const key = value.trim().toLowerCase();
  return values.findIndex((v) => v.toLowerCase() === key);
}

export interface TagsAdded {
  /** The list with the new values at the end. */
  values: string[];
  /** Values that were already there (or twice in the text): the first one's index in `values`, to flash that chip. */
  duplicates: { value: string; index: number }[];
  /** Values left out because the list reached `max`. */
  overflow: string[];
}

/** Adds the values in `text` (split as {@link splitTags}) to `values`, skipping duplicates and stopping at `max`. */
export function addTags(values: readonly string[], text: string, max = Infinity): TagsAdded {
  const next = [...values];
  const duplicates: TagsAdded['duplicates'] = [];
  const overflow: string[] = [];
  for (const value of splitTags(text)) {
    const at = tagIndex(next, value);
    if (at >= 0) duplicates.push({ value, index: at });
    else if (next.length >= max) overflow.push(value);
    else next.push(value);
  }
  return { values: next, duplicates, overflow };
}

/** A plain check for an email address: something@domain.tld, with no spaces. */
export function looksLikeEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@.]{2,}$/.test(value);
}
