// Run Logs: the lines a level and a search leave, their matches, and the lines that arrived since following stopped.

export type LogLevel = 'debug' | 'info' | 'warn' | 'error';
export type LogFilter = 'all' | LogLevel;

export const LOG_LEVELS: readonly LogLevel[] = ['debug', 'info', 'warn', 'error'];

/** What the filters read of a line. */
export interface LogLineLike {
  id: string;
  /** "12:04:34.020". */
  time: string;
  level: LogLevel;
  /** What wrote it: "fetch". */
  source: string;
  message: string;
  /** A stack or other lines under it. */
  details?: string[];
}

/** How many lines each level has, and all of them. */
export function logCounts(lines: readonly LogLineLike[]): Record<LogFilter, number> {
  const counts: Record<LogFilter, number> = { all: lines.length, debug: 0, info: 0, warn: 0, error: 0 };
  for (const line of lines) counts[line.level]++;
  return counts;
}

/** The lines of a level whose message holds the words searched for (upper and lower case alike). */
export function filterLogs<T extends LogLineLike>(lines: readonly T[], level: LogFilter, query: string): T[] {
  const words = query.trim().toLowerCase();
  return lines.filter((line) => (level === 'all' || line.level === level) && (words === '' || line.message.toLowerCase().includes(words)));
}

/** A message cut at the words searched for: "GET /contacts?page=42" by "page=42" → "GET /contacts?", then the match. */
export function logMatches(message: string, query: string): { text: string; match: boolean }[] {
  const words = query.trim().toLowerCase();
  if (words === '') return [{ text: message, match: false }];
  const parts: { text: string; match: boolean }[] = [];
  const lower = message.toLowerCase();
  let at = 0;
  for (let found = lower.indexOf(words); found >= 0; found = lower.indexOf(words, at)) {
    if (found > at) parts.push({ text: message.slice(at, found), match: false });
    at = found + words.length;
    parts.push({ text: message.slice(found, at), match: true });
  }
  if (at < message.length) parts.push({ text: message.slice(at), match: false });
  return parts;
}

/** The lines that arrived after the one the view stopped at. */
export function logLinesSince(lines: readonly LogLineLike[], id: string) {
  const at = lines.findIndex((line) => line.id === id);
  return at < 0 ? 0 : lines.length - 1 - at;
}

/** Lines as text for the clipboard, details included. */
export function logText(lines: readonly LogLineLike[]) {
  return lines.map((l) => [`${l.time} ${l.level.toUpperCase()} ${l.source} ${l.message}`, ...(l.details ?? []).map((d) => `  ${d}`)].join('\n')).join('\n');
}

/** The line a key moves to: the arrows by one, Page Up and Page Down by ten, Home and End to the ends. */
export function logKeyTarget(key: string, index: number, count: number): number | undefined {
  const by: Record<string, number> = { ArrowUp: -1, ArrowDown: 1, PageUp: -10, PageDown: 10 };
  if (count === 0) return undefined;
  if (key === 'Home') return 0;
  if (key === 'End') return count - 1;
  return key in by ? Math.min(count - 1, Math.max(0, index + by[key])) : undefined;
}
