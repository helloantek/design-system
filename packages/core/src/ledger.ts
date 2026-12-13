// Agent Ledger logic shared by the adapters: what undoing a change takes with it, what it can't take back, and the
// header's counts.

export interface LedgerChangeLike {
  id: string;
  /** Undone already (struck through, with Redo). */
  undone?: boolean;
  /** Can't be undone at all (an email that went out). */
  final?: boolean;
  /** What undoing it also undoes: the changes that build on it. */
  also?: readonly string[];
  /** What undoing it can't take back: changes that already reached people. */
  cannot?: readonly string[];
}

/** The changes, and how many are undone. */
export function ledgerTotals(changes: readonly LedgerChangeLike[]) {
  return { changes: changes.length, undone: changes.filter((c) => c.undone).length };
}

/** A change can be undone when it is not undone yet and not final. */
export const ledgerUndoable = (change: LedgerChangeLike) => !change.undone && !change.final;

/**
 * What undoing `id` touches: the changes undone with it (still in place ones only) and the ones it can't take back.
 * Each list keeps the ledger's order.
 */
export function ledgerUndo(changes: readonly LedgerChangeLike[], id: string) {
  const change = changes.find((c) => c.id === id);
  const also = new Set(change?.also ?? []);
  const cannot = new Set(change?.cannot ?? []);
  return {
    also: changes.filter((c) => also.has(c.id) && !c.undone).map((c) => c.id),
    cannot: changes.filter((c) => cannot.has(c.id)).map((c) => c.id),
  };
}

/** The changes after undoing `id` with what builds on it (they stay in the ledger, marked undone). */
export function ledgerApplyUndo<T extends LedgerChangeLike>(changes: readonly T[], id: string): T[] {
  const { also } = ledgerUndo(changes, id);
  const undo = new Set([id, ...also]);
  return changes.map((c) => (undo.has(c.id) ? { ...c, undone: true } : c));
}
