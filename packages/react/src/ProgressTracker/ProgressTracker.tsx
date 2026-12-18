import { nextStep, stepsDone, toggleId } from '@helloantek/ds-core';
import { RiArrowDownSLine, RiCheckLine } from '@remixicon/react';
import { useId, useState } from 'react';
import { Button } from '../Button';
import { Progress, ProgressCircle } from '../Progress';

// Styles live in @helloantek/ds-css (classes ds-progress-tracker*); this component renders the markup. The count and
// the next step come from ds-core (onboarding.ts), shared with the Angular adapter.

export interface ProgressTrackerStep {
  id: string;
  label: string;
}

export interface ProgressTrackerLabels {
  start: string;
  allSet: string;
  dismiss: string;
  /** Read for the bar and the ring: "2 of 5 steps done". */
  progress: (done: number, total: number) => string;
  /** Read for the header, which folds the card: "Fold Getting started". */
  fold: (title: string) => string;
  /** Read for the folded bar, which opens it again. */
  unfold: (title: string) => string;
  /** A step done, read after its label. */
  done: string;
}

const LABELS: ProgressTrackerLabels = {
  start: 'Start',
  allSet: 'You’re all set.',
  dismiss: 'Dismiss',
  progress: (done, total) => `${done} of ${total} steps done`,
  fold: (title) => `Fold ${title}`,
  unfold: (title) => `Open ${title}`,
  done: 'done',
};

export interface ProgressTrackerProps {
  /** "Getting started". */
  title: string;
  steps: ProgressTrackerStep[];
  /** The steps done (ids); leave out for uncontrolled. */
  done?: string[];
  defaultDone?: string[];
  onDoneChange?: (done: string[]) => void;
  /** Start on the next step. Uncontrolled, it marks the step done. */
  onStart?: (id: string) => void;
  /** Folded into a small bar with a ring. */
  folded?: boolean;
  defaultFolded?: boolean;
  onFoldedChange?: (folded: boolean) => void;
  /** Dismiss, once every step is done. */
  onDismiss?: () => void;
  labels?: Partial<ProgressTrackerLabels>;
  className?: string;
}

/**
 * A short onboarding checklist that shows how far you are: a count and a bar on top, a row per step that ticks and
 * strikes through when done, and Start on the next step. When every step is done it says so and offers Dismiss. The
 * header folds it into a small bar with a ring and the count, which opens it again.
 */
export function ProgressTracker({ title, steps, done: doneProp, defaultDone = [], onDoneChange, onStart, folded: foldedProp, defaultFolded = false, onFoldedChange, onDismiss, labels = {}, className }: ProgressTrackerProps) {
  const t = { ...LABELS, ...labels };
  const id = useId();
  const [uncontrolledDone, setUncontrolledDone] = useState(defaultDone);
  const done = doneProp ?? uncontrolledDone;
  const [uncontrolledFolded, setUncontrolledFolded] = useState(defaultFolded);
  const folded = foldedProp ?? uncontrolledFolded;
  const count = stepsDone(steps, done);
  const next = nextStep(steps, done);

  const setFolded = (value: boolean) => {
    if (foldedProp === undefined) setUncontrolledFolded(value);
    onFoldedChange?.(value);
  };
  const start = (stepId: string) => {
    onStart?.(stepId);
    if (doneProp === undefined) setUncontrolledDone(toggleId(done, stepId, true));
    onDoneChange?.(toggleId(done, stepId, true));
  };

  if (folded)
    return (
      <section className={['ds-progress-tracker', 'ds-progress-tracker--folded', className].filter(Boolean).join(' ')} aria-label={title}>
        <button type="button" className="ds-progress-tracker__folded" aria-expanded={false} aria-label={t.unfold(title)} onClick={() => setFolded(false)}>
          <ProgressCircle value={count.done} max={count.total} aria-label={t.progress(count.done, count.total)} />
          <span className="ds-progress-tracker__title">{title}</span>
          <span className="ds-progress-tracker__spacer" />
          <span className="ds-progress-tracker__fraction">
            {count.done}/{count.total}
          </span>
          <span className="ds-progress-tracker__chevron" aria-hidden>
            <RiArrowDownSLine />
          </span>
        </button>
      </section>
    );

  return (
    <section className={['ds-progress-tracker', className].filter(Boolean).join(' ')} aria-labelledby={`${id}-title`}>
      <button type="button" className="ds-progress-tracker__header" aria-expanded aria-label={t.fold(title)} onClick={() => setFolded(true)}>
        <span className="ds-progress-tracker__title" id={`${id}-title`}>
          {title}
        </span>
        <span className="ds-progress-tracker__spacer" />
        <span className="ds-progress-tracker__count" aria-hidden>
          <span className="ds-progress-tracker__done">{count.done}</span>/{count.total}
        </span>
      </button>
      <div className="ds-progress-tracker__bar">
        <Progress value={count.done} max={count.total} valueLabel={false} aria-label={t.progress(count.done, count.total)} />
      </div>
      <ul className="ds-progress-tracker__steps">
        {steps.map((step) => {
          const isDone = done.includes(step.id);
          const isNext = step.id === next;
          return (
            <li key={step.id} className={['ds-progress-tracker__step', isDone && 'ds-progress-tracker__step--done', isNext && 'ds-progress-tracker__step--next'].filter(Boolean).join(' ')}>
              <span className={isDone ? 'ds-progress-tracker__status ds-progress-tracker__status--done' : 'ds-progress-tracker__status'} aria-hidden>
                {isDone && <RiCheckLine />}
              </span>
              <span className="ds-progress-tracker__label">
                {step.label}
                {isDone && <span className="ds-progress-tracker__hidden">, {t.done}</span>}
              </span>
              {isNext && (
                <Button variant="outline" size="xs" onClick={() => start(step.id)}>
                  {t.start}
                </Button>
              )}
            </li>
          );
        })}
      </ul>
      {next === null && (
        <>
          <div className="ds-progress-tracker__separator" aria-hidden />
          <div className="ds-progress-tracker__footer">
            <p className="ds-progress-tracker__all-set">{t.allSet}</p>
            <span className="ds-progress-tracker__spacer" />
            <Button variant="ghost" size="sm" onClick={onDismiss}>
              {t.dismiss}
            </Button>
          </div>
        </>
      )}
    </section>
  );
}
