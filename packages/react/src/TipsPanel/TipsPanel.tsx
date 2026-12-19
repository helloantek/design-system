import { tipsShown, toggleId } from '@helloantek/ds-core';
import { RiCheckLine } from '@remixicon/react';
import { useId, useState } from 'react';
import { Button } from '../Button';

// Styles live in @helloantek/ds-css (classes ds-tips-panel*); this component renders the markup. What it shows and
// counts comes from ds-core (onboarding.ts), shared with the Angular adapter.

export interface TipsPanelTip {
  id: string;
  title: string;
  /** What the feature does: "Press ⌘K to jump to any page, project or setting." */
  description: string;
  /** Its one action: "Try it". */
  action: string;
  /** The action as a Default button (the one tip that matters most), not Outline. */
  primary?: boolean;
  /** What happened once taken: "3 people invited". */
  doneText?: string;
}

export interface TipsPanelLabels {
  /** The header's count: "2/9 done". */
  count: (done: number, total: number) => string;
  /** The footer: "3 more below". */
  more: (count: number) => string;
  nothingLeft: string;
  undo: string;
  close: string;
  allDoneTitle: string;
  allDoneText: string;
  /** Read after a taken tip's title. */
  taken: string;
}

const LABELS: TipsPanelLabels = {
  count: (done, total) => `${done}/${total} done`,
  more: (count) => `${count} more below`,
  nothingLeft: 'Nothing left',
  undo: 'Undo',
  close: 'Close',
  allDoneTitle: 'You have tried everything',
  allDoneText: 'Tips for new features show up here when they arrive.',
  taken: 'done',
};

export interface TipsPanelProps {
  /** "Tips". */
  title: string;
  tips: TipsPanelTip[];
  /** The tips taken (ids); leave out for uncontrolled. */
  taken?: string[];
  defaultTaken?: string[];
  onTakenChange?: (taken: string[]) => void;
  /** A tip's action. Uncontrolled, it marks the tip taken (Undo takes it back). */
  onAction?: (id: string) => void;
  /** How many tips the grid shows (default 6, two rows); the rest are counted below. */
  limit?: number;
  /** The footer's Close. */
  onClose?: () => void;
  labels?: Partial<TipsPanelLabels>;
  className?: string;
}

/**
 * A grid of short tips for features people have not tried yet, each with one action. A tip that is taken turns into a
 * quiet done state that says what happened, with Undo; the header counts what is done and the footer what waits
 * below; when every tip is taken the panel says so and can be closed.
 */
export function TipsPanel({ title, tips, taken: takenProp, defaultTaken = [], onTakenChange, onAction, limit = 6, onClose, labels = {}, className }: TipsPanelProps) {
  const t = { ...LABELS, ...labels };
  const id = useId();
  const [uncontrolled, setUncontrolled] = useState(defaultTaken);
  const taken = takenProp ?? uncontrolled;
  const { shown, more, done, total } = tipsShown(tips, taken, limit);
  const allTaken = total > 0 && done === total;

  const setTaken = (tipId: string, on: boolean) => {
    const next = toggleId(taken, tipId, on);
    if (takenProp === undefined) setUncontrolled(next);
    onTakenChange?.(next);
  };

  return (
    <section className={['ds-tips-panel', className].filter(Boolean).join(' ')} aria-labelledby={`${id}-title`}>
      <div className="ds-tips-panel__header">
        <h3 className="ds-tips-panel__title" id={`${id}-title`}>
          {title}
        </h3>
        <span className="ds-tips-panel__spacer" />
        <span className="ds-tips-panel__count">{t.count(done, total)}</span>
      </div>
      <div className="ds-tips-panel__separator" aria-hidden />
      {allTaken ? (
        <div className="ds-tips-panel__done">
          <span className="ds-tips-panel__check ds-tips-panel__check--lg" aria-hidden>
            <RiCheckLine />
          </span>
          <p className="ds-tips-panel__done-title">{t.allDoneTitle}</p>
          <p className="ds-tips-panel__done-text">{t.allDoneText}</p>
        </div>
      ) : (
        <ul className="ds-tips-panel__grid">
          {shown.map((tip) => {
            const isTaken = taken.includes(tip.id);
            return (
              <li key={tip.id} className={isTaken ? 'ds-tips-panel__tip ds-tips-panel__tip--taken' : 'ds-tips-panel__tip'}>
                <div className="ds-tips-panel__name">
                  {isTaken && (
                    <span className="ds-tips-panel__check" aria-hidden>
                      <RiCheckLine />
                    </span>
                  )}
                  <h4 className="ds-tips-panel__tip-title" aria-description={isTaken ? t.taken : undefined}>
                    {tip.title}
                  </h4>
                </div>
                <p className="ds-tips-panel__text">{isTaken ? (tip.doneText ?? tip.description) : tip.description}</p>
                <span className="ds-tips-panel__push" />
                {isTaken ? (
                  <Button variant="ghost" size="xs" aria-label={`${t.undo}: ${tip.title}`} onClick={() => setTaken(tip.id, false)}>
                    {t.undo}
                  </Button>
                ) : (
                  <Button
                    variant={tip.primary ? 'default' : 'outline'}
                    size="xs"
                    onClick={() => {
                      onAction?.(tip.id);
                      setTaken(tip.id, true);
                    }}
                  >
                    {tip.action}
                  </Button>
                )}
              </li>
            );
          })}
        </ul>
      )}
      <div className="ds-tips-panel__separator" aria-hidden />
      <div className="ds-tips-panel__footer">
        <p className="ds-tips-panel__more">{allTaken || more === 0 ? t.nothingLeft : t.more(more)}</p>
        <span className="ds-tips-panel__spacer" />
        <Button variant="outline" size="sm" onClick={onClose}>
          {t.close}
        </Button>
      </div>
    </section>
  );
}
