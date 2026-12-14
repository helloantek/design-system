import { RiArrowDownLine, RiArrowDownSLine, RiArrowRightLine, RiArrowRightSLine, RiArrowUpLine, RiListUnordered } from '@remixicon/react';
import { useId, useState, type ReactNode } from 'react';
import { Button } from '../Button';

// Styles live in @helloantek/ds-css (classes ds-change-summary*); this component only renders the markup.

/** Which way the number went. */
export type ChangeDirection = 'up' | 'down' | 'flat';
/** What the change means: good (green), bad (red) or about the same (grey). */
export type ChangeTone = 'good' | 'bad' | 'same';

/** One metric that moved. */
export interface ChangeItem {
  id: string;
  /** "Active users". */
  metric: string;
  /** One sentence: "Up 6.1% to 18.2K". */
  text: string;
  direction: ChangeDirection;
  /** Good when it helps, even when the number goes down (churn); `same` when it barely moved. */
  tone: ChangeTone;
  /** Why it changed, a paragraph each; with them the row opens. */
  why?: string[];
  /** The row's one action when open: "Open the tickets". */
  action?: string;
}

export interface ChangeSummaryLabels {
  title: string;
  /** The tile read out. */
  tone: (tone: ChangeTone) => string;
}

const LABELS: ChangeSummaryLabels = {
  title: "What's changed",
  tone: (tone) => (tone === 'good' ? 'good' : tone === 'bad' ? 'bad' : 'about the same'),
};

export interface ChangeSummaryProps {
  /** The period: "This week". */
  period: string;
  changes: ChangeItem[];
  /** With no changes: a title and a line ("Not enough data yet", "The first summary comes after a full week."). */
  empty?: { title: ReactNode; text?: ReactNode };
  /** The row opened (its id). */
  open?: string | null;
  defaultOpen?: string | null;
  onOpenChange?: (id: string | null) => void;
  /** An open row's action. */
  onAction?: (id: string) => void;
  labels?: Partial<ChangeSummaryLabels>;
  className?: string;
}

const ARROWS = { up: RiArrowUpLine, down: RiArrowDownLine, flat: RiArrowRightLine };

/**
 * Figma pattern "Change Summary": what moved this week, in plain words. A row per metric with an arrow in a small
 * tile and one sentence: green when the change is good (even when the number goes down, like churn), red when it is
 * bad, grey when it barely moved. A row with reasons opens to why it changed, with one action; too little data says so.
 */
export function ChangeSummary({ period, changes, empty, open: openProp, defaultOpen = null, onOpenChange, onAction, labels, className }: ChangeSummaryProps) {
  const t = { ...LABELS, ...labels };
  const id = useId();
  const [openState, setOpenState] = useState<string | null>(defaultOpen);
  const open = openProp !== undefined ? openProp : openState;
  const toggle = (next: string) => {
    const value = open === next ? null : next;
    if (openProp === undefined) setOpenState(value);
    onOpenChange?.(value);
  };

  return (
    <section className={['ds-change-summary', className].filter(Boolean).join(' ')} aria-labelledby={`${id}-title`}>
      <header className="ds-change-summary__header">
        <RiListUnordered aria-hidden />
        <h3 className="ds-change-summary__title" id={`${id}-title`}>
          {t.title}
        </h3>
        <span className="ds-change-summary__period">{period}</span>
      </header>
      {changes.length ? (
        <ul className="ds-change-summary__rows">
          {changes.map((change) => {
            const Arrow = ARROWS[change.direction];
            const opens = !!change.why?.length;
            const isOpen = opens && open === change.id;
            const top = (
              <>
                <span className="ds-change-summary__metric">{change.metric}</span>
                <span className={`ds-change-summary__tile ds-change-summary__tile--${change.tone}`} role="img" aria-label={t.tone(change.tone)}>
                  <Arrow aria-hidden />
                </span>
                <span className="ds-change-summary__text">{change.text}</span>
                {opens && (isOpen ? <RiArrowDownSLine aria-hidden /> : <RiArrowRightSLine aria-hidden />)}
              </>
            );
            return (
              <li key={change.id} className={['ds-change-summary__row', isOpen && 'ds-change-summary__row--open'].filter(Boolean).join(' ')} data-change={change.id}>
                {opens ? (
                  <button type="button" className="ds-change-summary__top" aria-expanded={isOpen} aria-controls={isOpen ? `${id}-${change.id}` : undefined} onClick={() => toggle(change.id)}>
                    {top}
                  </button>
                ) : (
                  <div className="ds-change-summary__top">{top}</div>
                )}
                {isOpen && (
                  <div className="ds-change-summary__why" id={`${id}-${change.id}`}>
                    {change.why!.map((line, i) => (
                      <p key={i}>{line}</p>
                    ))}
                    {change.action && (
                      <div className="ds-change-summary__actions">
                        <Button variant="outline" size="sm" trailingIcon={<RiArrowRightLine />} onClick={() => onAction?.(change.id)}>
                          {change.action}
                        </Button>
                      </div>
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      ) : (
        empty && (
          <div className="ds-change-summary__empty">
            <strong>{empty.title}</strong>
            {empty.text && <span>{empty.text}</span>}
          </div>
        )
      )}
    </section>
  );
}
