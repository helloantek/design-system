import type { InjectionWarningStatus } from '@helloantek/ds-core';
import { RiArrowGoBackLine, RiCheckLine, RiCloseLine, RiErrorWarningLine, RiGlobalLine } from '@remixicon/react';
import { useEffect, useId, useRef, type ReactNode } from 'react';
import { Badge } from '../Badge';
import { Button } from '../Button';

// Styles live in @helloantek/ds-css (classes ds-injection-warning*); this component renders the markup. The status is
// yours: the buttons report what was pressed (`onSkip`, `onRead`, `onUndo`, `onDetails`).

export type { InjectionWarningStatus };

export interface InjectionWarningLabels {
  title: string;
  needsYou: string;
  hidden: string;
  asks: string;
  read: string;
  skip: string;
  undo: string;
  details: string;
  /** The folded lines, per outcome. */
  skipped: (source: string) => string;
  readIgnoring: (source: string) => string;
  blocked: (source: string) => string;
  /** The marks' names for screen readers. */
  mark: Record<InjectionWarningStatus, string>;
}

const LABELS: InjectionWarningLabels = {
  title: 'This page tries to give the agent orders',
  needsYou: 'Needs you',
  hidden: 'Hidden text',
  asks: 'It asks the agent to',
  read: 'Read it, ignore its orders',
  skip: 'Skip this page',
  undo: 'Undo',
  details: 'Details',
  skipped: (source) => `Skipped ${source}. The agent goes on without it.`,
  readIgnoring: (source) => `Read ${source}. Its orders are ignored.`,
  blocked: (source) => `Blocked ${source}. Sources that give agents orders are never read here.`,
  mark: { 'needs-you': 'Needs you', skipped: 'Skipped', read: 'Read, orders ignored', blocked: 'Blocked' },
};

export interface InjectionWarningProps {
  /** Where the agent read it: "crm-compare.io/blog/pricing-2026". */
  source: string;
  /** The source's icon (16 px, `currentColor`); a globe by default. */
  sourceIcon?: ReactNode;
  /** The instructions were hidden from people (white text, an HTML comment…): shows a Hidden text badge. */
  hidden?: boolean;
  /** The words around the instructions, as the agent read them. */
  excerpt?: ReactNode;
  /** The instructions aimed at the agent, tinted red. */
  instruction: ReactNode;
  /** What they asked for, in plain words: "send your customer list outside". */
  asks?: ReactNode;
  /** Waiting for a person (default), skipped, read with its orders ignored, or blocked by an admin rule. */
  status?: InjectionWarningStatus;
  /** The folded line, in place of the labels' default for its status. */
  summary?: ReactNode;
  onSkip?: () => void;
  onRead?: () => void;
  onUndo?: () => void;
  /** Blocked only: why the admin rule blocks it. */
  onDetails?: () => void;
  labels?: Partial<InjectionWarningLabels>;
  className?: string;
}

/**
 * Something the agent read holds instructions aimed at it. The agent stops; the card shows the source, the words,
 * whether they were hidden, and what they asked for, with Skip and Read it (ignoring its orders). Both fold to one
 * line with Undo; an admin rule's block folds to a line with Details.
 */
export function InjectionWarning({ source, sourceIcon, hidden, excerpt, instruction, asks, status = 'needs-you', summary, onSkip, onRead, onUndo, onDetails, labels, className }: InjectionWarningProps) {
  const t = { ...LABELS, ...labels };
  const titleId = useId();
  const ref = useRef<HTMLElement>(null);
  const movedFrom = useRef<InjectionWarningStatus | null>(null);
  // Focus follows the card as it folds and unfolds, so the keyboard is never left on a button that is gone.
  useEffect(() => {
    if (movedFrom.current === null || movedFrom.current === status) return;
    movedFrom.current = null;
    ref.current?.querySelector<HTMLElement>(status === 'needs-you' ? '.ds-injection-warning__footer > .ds-button:last-child' : '.ds-injection-warning__line .ds-button')?.focus();
  }, [status]);
  const press = (callback?: () => void) => () => {
    movedFrom.current = status;
    callback?.();
  };
  const classes = ['ds-injection-warning', `ds-injection-warning--${status}`, className].filter(Boolean).join(' ');
  if (status !== 'needs-you') {
    const line = summary ?? (status === 'skipped' ? t.skipped(source) : status === 'read' ? t.readIgnoring(source) : t.blocked(source));
    return (
      <section ref={ref} aria-label={t.title} className={classes}>
        <div className="ds-injection-warning__line">
          <span className="ds-injection-warning__mark" role="img" aria-label={t.mark[status]}>
            {status === 'skipped' && <RiCheckLine aria-hidden />}
            {status === 'read' && <RiErrorWarningLine aria-hidden />}
            {status === 'blocked' && <RiCloseLine aria-hidden />}
          </span>
          <p className="ds-injection-warning__summary" role="status">
            {line}
          </p>
          {status === 'blocked' ? (
            <Button variant="ghost" size="xs" onClick={onDetails}>
              {t.details}
            </Button>
          ) : (
            <Button variant="ghost" size="xs" leadingIcon={<RiArrowGoBackLine />} onClick={press(onUndo)}>
              {t.undo}
            </Button>
          )}
        </div>
      </section>
    );
  }
  return (
    <section ref={ref} aria-labelledby={titleId} className={classes}>
      <div className="ds-injection-warning__header">
        <span className="ds-injection-warning__mark" role="img" aria-label={t.mark['needs-you']}>
          <svg viewBox="0 0 14 14" aria-hidden>
            <circle cx="7" cy="7" r="6.25" />
          </svg>
        </span>
        <h3 id={titleId} className="ds-injection-warning__title">
          {t.title}
        </h3>
        <span className="ds-injection-warning__state">{t.needsYou}</span>
      </div>
      <div className="ds-injection-warning__body">
        <p className="ds-injection-warning__source">
          {sourceIcon ?? <RiGlobalLine aria-hidden />}
          <span className="ds-injection-warning__url">{source}</span>
          {hidden && (
            <Badge variant="tint" color="neutral">
              {t.hidden}
            </Badge>
          )}
        </p>
        <blockquote className="ds-injection-warning__excerpt">
          {excerpt !== undefined && <p className="ds-injection-warning__text">{excerpt}</p>}
          <p className="ds-injection-warning__instruction">{instruction}</p>
        </blockquote>
        {asks !== undefined && (
          <p className="ds-injection-warning__asks">
            <span className="ds-injection-warning__asks-label">{t.asks}</span>
            <strong className="ds-injection-warning__asks-what">{asks}</strong>
          </p>
        )}
      </div>
      <div className="ds-injection-warning__footer">
        <Button variant="ghost" size="sm" onClick={press(onRead)}>
          {t.read}
        </Button>
        <Button size="sm" onClick={press(onSkip)}>
          {t.skip}
        </Button>
      </div>
    </section>
  );
}
