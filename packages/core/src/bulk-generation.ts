// Bulk Generation (Sort UI 2.0 Patterns, stage 12): the parts both adapters need. The {column} marks of the
// instruction, inserting a column at the caret, the counts of a run, and what review keeps.

/** Where one row of a bulk run is. */
export type BulkRowStatus = 'queued' | 'running' | 'done' | 'failed';

/** Where the run is: being set up, writing, paused, waiting for review, or applied. */
export type BulkGenerationStatus = 'setup' | 'running' | 'paused' | 'review' | 'applied';

export interface InstructionSegment {
  text: string;
  /** Set for a {column} mark: the column's name. */
  column?: string;
}

/** The instruction cut into plain text and {column} marks: "from {Name}" → "from ", {Name}. */
export function instructionSegments(text: string): InstructionSegment[] {
  const out: InstructionSegment[] = [];
  const re = /\{([^{}\n]+)\}/g;
  let at = 0;
  for (let m = re.exec(text); m; m = re.exec(text)) {
    if (m.index > at) out.push({ text: text.slice(at, m.index) });
    out.push({ text: m[0], column: m[1] });
    at = m.index + m[0].length;
  }
  if (at < text.length) out.push({ text: text.slice(at) });
  return out;
}

/** Puts {column} where the caret is (or over the selection), with a space before it when it would touch a word. */
export function insertColumn(text: string, start: number, end: number, column: string): { text: string; caret: number } {
  const before = text.slice(0, start);
  const mark = `${before && !/\s$/.test(before) ? ' ' : ''}{${column}}`;
  return { text: before + mark + text.slice(end), caret: before.length + mark.length };
}

const money = (value: number) => `$${value.toFixed(2)}`;

/** A run's counts over every row: done, failed, running, waiting, the share done, and what the done rows cost. */
export function bulkProgress(states: readonly BulkRowStatus[], costPerRow = 0) {
  const count = (s: BulkRowStatus) => states.filter((x) => x === s).length;
  const done = count('done');
  const total = states.length;
  return { done, failed: count('failed'), running: count('running'), queued: count('queued'), total, percent: total ? Math.round((done / total) * 100) : 0, cost: money(done * costPerRow) };
}

/** What review keeps: every done row but the dropped ones. "38 of 39 kept · 1 failed"; Keep all is mixed in between. */
export function bulkReview(rows: readonly { id: string; status: BulkRowStatus }[], dropped: readonly string[]) {
  const done = rows.filter((r) => r.status === 'done');
  const failed = rows.filter((r) => r.status === 'failed').length;
  const kept = done.filter((r) => !dropped.includes(r.id));
  const keepAll: boolean | 'mixed' = kept.length === done.length ? true : kept.length === 0 ? false : 'mixed';
  const label = `${kept.length} of ${done.length} kept${failed ? ` · ${failed} failed` : ''}`;
  return { kept: kept.map((r) => r.id), done: done.length, failed, keepAll, label };
}

/** After Apply: what kept its old text. "1 dropped (Desk lamp, black) and 1 failed (Glass carafe) keep their old text." */
export function bulkAppliedNote(rows: readonly { id: string; name: string; status: BulkRowStatus }[], dropped: readonly string[]): string | null {
  const list = (names: string[]) => (names.length <= 2 ? names.join(', ') : `${names.slice(0, 2).join(', ')} and ${names.length - 2} more`);
  const droppedNames = rows.filter((r) => r.status === 'done' && dropped.includes(r.id)).map((r) => r.name);
  const failedNames = rows.filter((r) => r.status === 'failed').map((r) => r.name);
  const parts = [droppedNames.length ? `${droppedNames.length} dropped (${list(droppedNames)})` : '', failedNames.length ? `${failedNames.length} failed (${list(failedNames)})` : ''].filter(Boolean);
  if (!parts.length) return null;
  const many = droppedNames.length + failedNames.length > 1;
  return `${parts.join(' and ')} ${many ? 'keep their' : 'keeps its'} old text.`;
}
