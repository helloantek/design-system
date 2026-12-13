import { RiArrowRightSLine, RiCheckLine, RiCloseLine, RiTimeLine } from '@remixicon/react';
import { useId, useState } from 'react';
import { Button } from '../Button';

// Styles live in @helloantek/ds-css (classes ds-away-summary*); this component only renders the markup.

export type AwayStatus = 'needs' | 'failed' | 'done';

/** One thing that happened while you were away. */
export interface AwayItem {
  id: string;
  title: string;
  /** One line on it: "2.3 GB, last read 41 days ago". */
  detail?: string;
  status: AwayStatus;
  /** Its one action: "Approve", "Retry". */
  action?: string;
  /** What a person did about it, shown instead of the detail: "Dropped by you · 2.3 GB freed". */
  acted?: string;
}

export interface AwaySummaryLabels {
  title: string;
  /** "2h 14m · 8 updates". */
  summary: (away: string, updates: number) => string;
  /** "You were away 2h 14m · 8 updates", "You were away 40m · nothing new". */
  divider: (away: string, updates: number) => string;
  gotIt: string;
  needs: string;
  failed: string;
  done: string;
  more: (count: number) => string;
  show: string;
  undo: string;
}

const LABELS: AwaySummaryLabels = {
  title: 'While you were away',
  summary: (away, updates) => `${away} · ${updates} ${updates === 1 ? 'update' : 'updates'}`,
  divider: (away, updates) => `You were away ${away} · ${updates ? `${updates} ${updates === 1 ? 'update' : 'updates'}` : 'nothing new'}`,
  gotIt: 'Got it',
  needs: 'Needs you',
  failed: 'Failed',
  done: 'Done',
  more: (count) => `${count} more`,
  show: 'Show',
  undo: 'Undo',
};

export interface AwaySummaryProps {
  /** How long you were away: "2h 14m". */
  away: string;
  /** How many updates there were (defaults to the items). */
  updates?: number;
  items: AwayItem[];
  /** Done items shown before the rest fold behind a count. */
  doneLimit?: number;
  /** What the folded done items are: "Tests, docs and a cleanup". */
  moreText?: string;
  /** Folded into a one-line divider (after Got it). */
  folded?: boolean;
  defaultFolded?: boolean;
  onFoldedChange?: (folded: boolean) => void;
  /** A row's action, or Undo on one acted on. */
  onAction?: (item: string, action: string) => void;
  labels?: Partial<AwaySummaryLabels>;
  className?: string;
}

function Mark({ status }: { status: AwayStatus | 'more' }) {
  return (
    <span className={`ds-away-summary__mark ds-away-summary__mark--${status}`} aria-hidden="true">
      {status === 'done' ? <RiCheckLine aria-hidden /> : status === 'failed' ? <RiCloseLine aria-hidden /> : status === 'more' ? <RiArrowRightSLine aria-hidden /> : null}
    </span>
  );
}

/**
 * Figma pattern "Away Summary": the "While you were away" card in a chat thread, right where you left off. It says how
 * long you were gone and lists what needs you, what failed and what's done, one short row each with one action; done
 * items fold behind a count. Got it folds the card into a one-line divider in the thread, which opens it again.
 */
export function AwaySummary({ away, updates, items, doneLimit = 2, moreText, folded: foldedProp, defaultFolded = false, onFoldedChange, onAction, labels, className }: AwaySummaryProps) {
  const t = { ...LABELS, ...labels };
  const id = useId();
  const [foldedState, setFoldedState] = useState(defaultFolded);
  const [showAll, setShowAll] = useState(false);
  const folded = foldedProp !== undefined ? foldedProp : foldedState;
  const setFolded = (next: boolean) => {
    if (foldedProp === undefined) setFoldedState(next);
    onFoldedChange?.(next);
  };
  const count = updates ?? items.length;

  if (folded)
    return (
      <section className={['ds-away-summary', 'ds-away-summary--folded', className].filter(Boolean).join(' ')} aria-label={t.title}>
        <button type="button" className="ds-away-summary__divider" aria-expanded="false" onClick={() => setFolded(false)}>
          <span className="ds-away-summary__rule" aria-hidden="true" />
          <span className="ds-away-summary__label">
            {t.divider(away, count)}
            <RiArrowRightSLine aria-hidden />
          </span>
          <span className="ds-away-summary__rule" aria-hidden="true" />
        </button>
      </section>
    );

  const sections = (['needs', 'failed', 'done'] as const).map((status) => ({ status, rows: items.filter((item) => item.status === status) })).filter((s) => s.rows.length);
  const row = (item: AwayItem, status: AwayStatus) => (
    <li
      key={item.id}
      className={['ds-away-summary__row', `ds-away-summary__row--${status}`, item.acted && 'ds-away-summary__row--acted'].filter(Boolean).join(' ')}
      data-item={item.id}
    >
      <Mark status={item.acted ? 'done' : status} />
      <span className="ds-away-summary__text">
        <strong>{item.title}</strong>
        {(item.acted ?? item.detail) && <span className="ds-away-summary__detail">{item.acted ?? item.detail}</span>}
      </span>
      {item.acted ? (
        <Button variant="ghost" size="sm" onClick={() => onAction?.(item.id, t.undo)}>
          {t.undo}
        </Button>
      ) : (
        item.action && (
          <Button variant="outline" size="sm" onClick={() => onAction?.(item.id, item.action!)}>
            {item.action}
          </Button>
        )
      )}
    </li>
  );

  return (
    <section className={['ds-away-summary', className].filter(Boolean).join(' ')} aria-labelledby={`${id}-title`}>
      <header className="ds-away-summary__header">
        <RiTimeLine aria-hidden />
        <div className="ds-away-summary__heading">
          <h3 className="ds-away-summary__title" id={`${id}-title`}>
            {t.title}
          </h3>
          <span className="ds-away-summary__sub">{t.summary(away, count)}</span>
        </div>
        <Button variant="outline" size="sm" onClick={() => setFolded(true)}>
          {t.gotIt}
        </Button>
      </header>
      {sections.length > 0 && (
        <div className="ds-away-summary__body">
          {sections.map(({ status, rows }) => {
            const shown = status === 'done' && !showAll ? rows.slice(0, doneLimit) : rows;
            const hidden = rows.length - shown.length;
            return (
              <div key={status} className="ds-away-summary__section" role="group" aria-labelledby={`${id}-${status}`}>
                <h4 className="ds-away-summary__section-title" id={`${id}-${status}`}>
                  {status === 'needs' ? t.needs : status === 'failed' ? t.failed : t.done}
                </h4>
                <ul className="ds-away-summary__rows">
                  {shown.map((item) => row(item, status))}
                  {hidden > 0 && (
                    <li className="ds-away-summary__row ds-away-summary__row--more">
                      <Mark status="more" />
                      <span className="ds-away-summary__text">
                        <strong>{t.more(hidden)}</strong>
                        {moreText && <span className="ds-away-summary__detail">{moreText}</span>}
                      </span>
                      <Button variant="ghost" size="sm" onClick={() => setShowAll(true)}>
                        {t.show}
                      </Button>
                    </li>
                  )}
                </ul>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
