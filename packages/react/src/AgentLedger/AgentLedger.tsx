import { ledgerTotals, ledgerUndo, ledgerUndoable } from '@helloantek/ds-core';
import { RiArrowGoBackLine, RiArrowRightLine, RiErrorWarningLine, RiFileTextLine } from '@remixicon/react';
import { useId, useState, type ReactNode } from 'react';
import { Badge } from '../Badge';
import { Button } from '../Button';

// Styles live in @helloantek/ds-css (classes ds-agent-ledger*); this component only renders the markup.

/** Something the agent changed in one of your tools. */
export interface LedgerChange {
  id: string;
  /** What it did: "Sent email". */
  action: string;
  /** What it touched: "3,812 customers". */
  target?: string;
  /** The tool's icon, in `currentColor`. */
  icon?: ReactNode;
  /** What changed, when there is no before and after: "New price and the code LAUNCH20". */
  detail?: string;
  /** The value before and after, shown as before → after. */
  before?: string;
  after?: string;
  /** When, and where: "1m ago", "Slack". */
  time: string;
  source?: string;
  /** Undone already: struck through, with Redo. */
  undone?: boolean;
  /** Can't be undone at all (an email that went out). */
  final?: boolean;
  /** The changes undoing it also undoes, and what that means: "212 deals go back to $29 per seat." */
  also?: string[];
  alsoText?: string;
  /** The changes undoing it can't take back, and why: "the email to 3,812 customers already went out with $34." */
  cannot?: string[];
  cannotText?: string;
}

export interface AgentLedgerLabels {
  title: string;
  changes: (count: number) => string;
  undoneCount: (count: number) => string;
  undo: string;
  redo: string;
  undone: string;
  confirmTitle: (action: string) => string;
  alsoUndoes: (text: string) => string;
  cantTakeBack: (text: string) => string;
  confirm: (count: number) => string;
  cancel: string;
  alsoUndone: string;
  cantUndo: string;
  emptyTitle: string;
  emptyText: string;
  list: string;
}

const LABELS: AgentLedgerLabels = {
  title: 'Ledger',
  changes: (count) => `${count} ${count === 1 ? 'change' : 'changes'}`,
  undoneCount: (count) => `${count} undone`,
  undo: 'Undo',
  redo: 'Redo',
  undone: 'Undone',
  confirmTitle: (action) => `Undo "${action}"?`,
  alsoUndoes: (text) => `Also undoes: ${text}`,
  cantTakeBack: (text) => `Can't take back: ${text}`,
  confirm: (count) => (count === 1 ? 'Undo' : count === 2 ? 'Undo both' : `Undo all ${count}`),
  cancel: 'Cancel',
  alsoUndone: 'Also undone',
  cantUndo: "Can't undo",
  emptyTitle: 'No changes yet',
  emptyText: 'What the agent changes in your tools shows up here, with an undo.',
  list: 'Changes, newest first',
};

export interface AgentLedgerProps {
  /** The agent whose changes these are: "Launch agent". */
  agent: ReactNode;
  /** Newest first. */
  changes: LedgerChange[];
  /** The change whose undo is being confirmed (its id). */
  confirming?: string | null;
  defaultConfirming?: string | null;
  onConfirmingChange?: (id: string | null) => void;
  /** Undo a change, with what builds on it. */
  onUndo?: (id: string) => void;
  onRedo?: (id: string) => void;
  /** A note over the ledger after an undo, with an action: "See draft". */
  notice?: { text: ReactNode; action?: string };
  onNoticeAction?: () => void;
  labels?: Partial<AgentLedgerLabels>;
  className?: string;
}

/**
 * Figma pattern "Agent Ledger": everything an agent changed in your systems, newest on top, each change with its undo.
 * A row shows the action, what it touched and its before and after; pointing at a row shows Undo, and Undo asks first:
 * what goes with it (blue) and what can't be taken back (amber). An undone change stays in the ledger, struck through,
 * with Redo.
 */
export function AgentLedger({ agent, changes, confirming: confirmingProp, defaultConfirming = null, onConfirmingChange, onUndo, onRedo, notice, onNoticeAction, labels, className }: AgentLedgerProps) {
  const t = { ...LABELS, ...labels };
  const id = useId();
  const [confirmingState, setConfirmingState] = useState<string | null>(defaultConfirming);
  const confirming = confirmingProp !== undefined ? confirmingProp : confirmingState;
  const setConfirming = (next: string | null) => {
    if (confirmingProp === undefined) setConfirmingState(next);
    onConfirmingChange?.(next);
  };
  const totals = ledgerTotals(changes);
  const affected = confirming ? ledgerUndo(changes, confirming) : { also: [], cannot: [] };

  return (
    <section className={['ds-agent-ledger', className].filter(Boolean).join(' ')} aria-labelledby={`${id}-title ${id}-agent`}>
      <header className="ds-agent-ledger__header">
        <RiFileTextLine aria-hidden />
        <h3 className="ds-agent-ledger__title" id={`${id}-title`}>
          {t.title}
        </h3>
        <span className="ds-agent-ledger__agent" id={`${id}-agent`}>
          {agent}
        </span>
        <span className="ds-agent-ledger__count">{[t.changes(totals.changes), totals.undone ? t.undoneCount(totals.undone) : ''].filter(Boolean).join(' · ')}</span>
      </header>
      {notice && (
        <div className="ds-agent-ledger__notice" role="status">
          <RiArrowGoBackLine aria-hidden />
          <p>{notice.text}</p>
          {notice.action && (
            <Button variant="outline" size="sm" onClick={onNoticeAction}>
              {notice.action}
            </Button>
          )}
        </div>
      )}
      {changes.length === 0 ? (
        <div className="ds-agent-ledger__changes">
          <div className="ds-agent-ledger__empty">
            <RiFileTextLine aria-hidden />
            <strong>{t.emptyTitle}</strong>
            <span>{t.emptyText}</span>
          </div>
        </div>
      ) : (
        <ol className="ds-agent-ledger__changes" aria-label={t.list}>
          {changes.map((change) => {
            const isConfirming = confirming === change.id;
            const also = affected.also.includes(change.id);
            const cannot = affected.cannot.includes(change.id);
            const count = 1 + affected.also.length;
            return (
              <li
                key={change.id}
                className={[
                  'ds-agent-ledger__change',
                  change.undone && 'ds-agent-ledger__change--undone',
                  isConfirming && 'ds-agent-ledger__change--confirming',
                  also && 'ds-agent-ledger__change--also',
                  cannot && 'ds-agent-ledger__change--cannot',
                ]
                  .filter(Boolean)
                  .join(' ')}
                data-change={change.id}
                onKeyDown={isConfirming ? (event) => event.key === 'Escape' && setConfirming(null) : undefined}
              >
                <span className="ds-agent-ledger__tile" aria-hidden="true">
                  {change.icon}
                </span>
                <span className="ds-agent-ledger__text">
                  <span className="ds-agent-ledger__top">
                    <strong className="ds-agent-ledger__action">{change.action}</strong>
                    {change.target && <span className="ds-agent-ledger__target">{change.target}</span>}
                  </span>
                  <span className="ds-agent-ledger__detail">
                    {change.before !== undefined && (
                      <>
                        <s className="ds-agent-ledger__before">{change.before}</s>
                        <RiArrowRightLine aria-hidden />
                      </>
                    )}
                    <span>{change.after ?? change.detail}</span>
                  </span>
                </span>
                {also ? (
                  <Badge variant="tint" color="blue" className="ds-agent-ledger__flag">
                    {t.alsoUndone}
                  </Badge>
                ) : cannot ? (
                  <Badge variant="tint" color="amber" className="ds-agent-ledger__flag">
                    {t.cantUndo}
                  </Badge>
                ) : change.undone ? (
                  <>
                    <span className="ds-agent-ledger__undone">{t.undone}</span>
                    <Button variant="ghost" size="sm" onClick={() => onRedo?.(change.id)}>
                      {t.redo}
                    </Button>
                  </>
                ) : (
                  <span className="ds-agent-ledger__meta">{[change.time, change.source].filter(Boolean).join(' · ')}</span>
                )}
                {ledgerUndoable(change) && !also && !cannot && (
                  <span className="ds-agent-ledger__undo">
                    <Button
                      variant="outline"
                      size="sm"
                      leadingIcon={<RiArrowGoBackLine />}
                      aria-expanded={isConfirming}
                      aria-controls={isConfirming ? `${id}-confirm` : undefined}
                      onClick={() => setConfirming(isConfirming ? null : change.id)}
                    >
                      {t.undo}
                    </Button>
                  </span>
                )}
                {isConfirming && (
                  <div
                    className="ds-agent-ledger__confirm"
                    role="dialog"
                    id={`${id}-confirm`}
                    aria-labelledby={`${id}-confirm-title`}
                  >
                    <h4 id={`${id}-confirm-title`}>{t.confirmTitle(change.action)}</h4>
                    {affected.also.length > 0 && change.alsoText && (
                      <p className="ds-agent-ledger__line ds-agent-ledger__line--also">
                        <RiArrowGoBackLine aria-hidden />
                        <span>{t.alsoUndoes(change.alsoText)}</span>
                      </p>
                    )}
                    {affected.cannot.length > 0 && change.cannotText && (
                      <p className="ds-agent-ledger__line ds-agent-ledger__line--cannot">
                        <RiErrorWarningLine aria-hidden />
                        <span>{t.cantTakeBack(change.cannotText)}</span>
                      </p>
                    )}
                    <div className="ds-agent-ledger__confirm-actions">
                      <Button
                        size="sm"
                        onClick={() => {
                          setConfirming(null);
                          onUndo?.(change.id);
                        }}
                      >
                        {t.confirm(count)}
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => setConfirming(null)}>
                        {t.cancel}
                      </Button>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
