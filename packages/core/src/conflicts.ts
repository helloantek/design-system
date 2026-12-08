// Conflict Radar: agents on their own branches, a row per file and a column per agent. Which mark each cell gets, which
// conflict the panel opens and what the header says.

/** A file the agents changed. */
export interface ConflictFileLike {
  id: string;
  /** The agents (ids) that changed it. */
  changes: readonly string[];
  /** They changed the same lines. */
  conflict?: boolean;
  /** The agent whose way was kept, once the conflict is settled. */
  kept?: string | null;
}

export type ConflictMark = 'changed' | 'conflict' | 'kept' | null;

/** A conflict still to settle: the agents changed the same lines and no way was kept yet. */
export const conflictOpen = (file: ConflictFileLike) => Boolean(file.conflict) && file.changes.length > 1 && !file.kept;

/** A row's marks, one per agent column, and the columns its amber line joins (first to last conflicting agent). */
export function conflictRow(file: ConflictFileLike, agents: readonly string[]): { marks: ConflictMark[]; line: { from: number; to: number } | null } {
  const open = conflictOpen(file);
  const marks = agents.map((agent): ConflictMark => {
    if (file.kept) return agent === file.kept ? 'kept' : null;
    if (!file.changes.includes(agent)) return null;
    return open ? 'conflict' : 'changed';
  });
  const columns = marks.flatMap((mark, index) => (mark === 'conflict' ? [index] : []));
  return { marks, line: columns.length > 1 ? { from: columns[0], to: columns[columns.length - 1] } : null };
}

/** How many conflicts there were and how many are still to settle. */
export function conflictTotals(files: readonly ConflictFileLike[]) {
  const conflicts = files.filter((file) => file.conflict && file.changes.length > 1);
  const open = conflicts.filter(conflictOpen).length;
  return { conflicts: conflicts.length, open, settled: conflicts.length - open };
}

/**
 * The conflict the panel shows: the one asked for while it is still open, else the first open one, else none (the
 * footer then says everything is settled).
 */
export function openConflictFile<F extends ConflictFileLike>(files: readonly F[], asked: string | null | undefined): F | null {
  const wanted = files.find((file) => file.id === asked);
  if (wanted && conflictOpen(wanted)) return wanted;
  return files.find(conflictOpen) ?? null;
}
