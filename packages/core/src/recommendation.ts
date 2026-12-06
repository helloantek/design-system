/** How sure a suggestion is: three, two or one of its three bars lit. */
export type SignalLevel = 'strong' | 'fair' | 'weak';

const BARS: Record<SignalLevel, number> = { strong: 3, fair: 2, weak: 1 };

/** How many of a signal's three bars are lit. */
export function signalBars(level: SignalLevel): number {
  return BARS[level];
}

/**
 * Splits a reason around the first mention of the option it names, so the name can stand out:
 * `markTerm('moving to Team plan saves €96', 'Team plan')` → `['moving to ', 'Team plan', ' saves €96']`.
 * Without a mention the whole text comes back as `[text, '', '']`.
 */
export function markTerm(text: string, term: string): [string, string, string] {
  const at = term ? text.indexOf(term) : -1;
  if (at < 0) return [text, '', ''];
  return [text.slice(0, at), term, text.slice(at + term.length)];
}
