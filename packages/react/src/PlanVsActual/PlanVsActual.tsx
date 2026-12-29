import { formatClock, formatGap, planTimeline } from '@helloantek/ds-core';
import { RiCheckLine } from '@remixicon/react';
import { useId, type HTMLAttributes, type ReactNode, type Ref } from 'react';
import { Badge } from '../Badge';
import { Spinner } from '../Spinner';
import { withRef } from '../internal/withRef';

// Styles live in @helloantek/ds-css (classes ds-plan-vs-actual*); this component only renders the markup.

/** Where a step stands: done, at work, or not started. */
export type PlanVsActualStepStatus = 'done' | 'running' | 'pending';

/** One step of the run, with its times in seconds. */
export interface PlanVsActualStep {
  id: string;
  label: ReactNode;
  status: PlanVsActualStepStatus;
  /** Seconds the plan gave it. */
  planned: number;
  /** Seconds it took, once done. */
  actual?: number;
}

export interface PlanVsActualLabels {
  title: string;
  steps: string;
  step: string;
  time: string;
  cost: string;
  plan: string;
  actual: string;
  over: string;
  eta: string;
  finished: string;
  /** Read out after each step's time: "planned 0:20". */
  planned: string;
  /** The badge: how far the ETA (or, finished, the end) is from the plan. */
  behind: (gap: string) => string;
  ahead: (gap: string) => string;
  overPlan: (gap: string) => string;
  underPlan: (gap: string) => string;
  onPlan: string;
  /** Read out for each step's mark. */
  status: Record<PlanVsActualStepStatus, string>;
}

const defaultLabels: PlanVsActualLabels = {
  title: 'Plan vs actual',
  steps: 'Steps',
  step: 'Step',
  time: 'Time',
  cost: 'Cost',
  plan: 'Plan',
  actual: 'Actual',
  over: 'Over plan',
  eta: 'ETA',
  finished: 'Finished',
  planned: 'planned',
  behind: (gap) => `${gap} behind`,
  ahead: (gap) => `${gap} ahead`,
  overPlan: (gap) => `${gap} over plan`,
  underPlan: (gap) => `${gap} under plan`,
  onPlan: 'On plan',
  status: { done: 'Done', running: 'Running', pending: 'Not started' },
};

export interface PlanVsActualProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  ref?: Ref<HTMLElement>;
  /** What it compares: defaults to "Plan vs actual". */
  title?: ReactNode;
  /** The run: "Migrate the billing tables". */
  task?: ReactNode;
  steps: PlanVsActualStep[];
  /** Seconds since the run started; the step at work has run since the done ones ended. */
  now?: number;
  /** Spent against the budget, already formatted: { spent: '$0.21', budget: '$0.60' }. */
  cost?: { spent: ReactNode; budget: ReactNode };
  /** Seconds the timeline spans; by default a round tick past the plan and the ETA. */
  scale?: number;
  /** Texts, for other languages. */
  labels?: Partial<PlanVsActualLabels>;
}

const pct = (seconds: number, scale: number) => `${Math.round((seconds / scale) * 1e6) / 1e4}%`;

/**
 * Figma pattern "Plan vs Actual": a run's steps on a timeline, the plan as dashed bars and what each step took in
 * blue, time over plan in amber; lines for now, the planned finish and the ETA. The header compares time and cost with
 * the plan and says how far off the run is.
 */
export const PlanVsActual = withRef(function PlanVsActual({ ref, title, task, steps, now = 0, cost, scale: scaleProp, labels: labelsProp = {}, className, ...rest }: PlanVsActualProps) {
  const t = { ...defaultLabels, ...labelsProp };
  const id = useId();
  const { rows, plan, eta, finished, scale, tick } = planTimeline(steps, now, scaleProp);
  const at = (seconds: number) => pct(seconds, scale);
  const gap = eta - plan;
  const state = finished ? 'finished' : gap > 0 ? 'behind' : 'ahead';
  const badge = gap === 0 ? t.onPlan : finished ? (gap > 0 ? t.overPlan : t.underPlan)(formatGap(gap)) : (gap > 0 ? t.behind : t.ahead)(formatGap(gap));
  const lines = Array.from({ length: Math.floor(scale / tick) + 1 }, (_, i) => i * tick);

  return (
    <section {...rest} ref={ref} className={['ds-plan-vs-actual', `ds-plan-vs-actual--${state}`, className].filter(Boolean).join(' ')} aria-labelledby={task === undefined ? `${id}-title` : `${id}-title ${id}-task`}>
      <header className="ds-plan-vs-actual__header">
        <div className="ds-plan-vs-actual__heading">
          <h3 className="ds-plan-vs-actual__title" id={`${id}-title`}>
            {title ?? t.title}
          </h3>
          {task !== undefined && (
            <p className="ds-plan-vs-actual__task" id={`${id}-task`}>
              {task}
            </p>
          )}
        </div>
        <p className="ds-plan-vs-actual__figure">
          <span>{t.time}</span>
          <span className="ds-plan-vs-actual__value">{formatClock(finished ? eta : now)}</span>
          <span>/ {formatClock(plan)}</span>
        </p>
        {cost !== undefined && (
          <p className="ds-plan-vs-actual__figure">
            <span>{t.cost}</span>
            <span className="ds-plan-vs-actual__value">{cost.spent}</span>
            <span>/ {cost.budget}</span>
          </p>
        )}
        <Badge variant="tint" color={gap > 0 ? 'amber' : 'green'}>
          {badge}
        </Badge>
      </header>
      <div className="ds-plan-vs-actual__chart">
        <div className="ds-plan-vs-actual__grid" aria-hidden="true">
          {lines.map((s) => (
            <span key={s} className="ds-plan-vs-actual__gridline" style={{ left: at(s) }} />
          ))}
        </div>
        <div className="ds-plan-vs-actual__axis" aria-hidden="true">
          <span className="ds-plan-vs-actual__step-head">{t.step}</span>
          <div className="ds-plan-vs-actual__ticks">
            {lines.slice(1, -1).map((s) => (
              <span key={s} className="ds-plan-vs-actual__tick" style={{ left: at(s) }}>
                {formatClock(s)}
              </span>
            ))}
          </div>
        </div>
        <ol className="ds-plan-vs-actual__rows" aria-label={t.steps}>
          {steps.map((step, index) => {
            const row = rows[index];
            return (
              <li key={step.id} data-step={step.id} className={`ds-plan-vs-actual__row ds-plan-vs-actual__row--${step.status}`}>
                <span className="ds-plan-vs-actual__step">
                  <span className={`ds-plan-vs-actual__mark ds-plan-vs-actual__mark--${step.status}`} role="img" aria-label={t.status[step.status]}>
                    {step.status === 'done' && <RiCheckLine aria-hidden />}
                    {step.status === 'running' && <Spinner decorative />}
                  </span>
                  <span className="ds-plan-vs-actual__label">{step.label}</span>
                </span>
                <span className="ds-plan-vs-actual__track">
                  <span className="ds-plan-vs-actual__planned" style={{ left: at(row.start), width: at(row.planned) }} />
                  {row.actual !== undefined && (
                    <span className="ds-plan-vs-actual__actual" style={{ left: at(row.start), width: row.over > 0 ? `calc(${at(row.planned)} - 2px)` : at(row.actual) }} />
                  )}
                  {row.over > 0 && <span className="ds-plan-vs-actual__over" style={{ left: at(row.start + row.planned), width: at(row.over) }} />}
                  <span className="ds-plan-vs-actual__figures" style={{ left: at(row.end) }}>
                    <span className="ds-plan-vs-actual__time">{formatClock(row.actual ?? row.planned)}</span>
                    <span className="ds-plan-vs-actual__hidden">{row.actual === undefined ? t.planned : `${t.planned} ${formatClock(row.planned)}`}</span>
                    {row.delta !== undefined && (
                      <span className={`ds-plan-vs-actual__delta ds-plan-vs-actual__delta--${row.delta > 0 ? 'over' : 'under'}`}>{formatGap(row.delta, true)}</span>
                    )}
                  </span>
                </span>
              </li>
            );
          })}
        </ol>
        <div className="ds-plan-vs-actual__lines" aria-hidden="true">
          <span className="ds-plan-vs-actual__plan-line" style={{ left: at(plan) }} />
          {!finished && <span className="ds-plan-vs-actual__eta-line" style={{ left: at(eta) }} />}
          {!finished && <span className="ds-plan-vs-actual__now" style={{ left: at(now) }} />}
        </div>
      </div>
      <footer className="ds-plan-vs-actual__legend">
        <span className="ds-plan-vs-actual__key">
          <span className="ds-plan-vs-actual__swatch ds-plan-vs-actual__swatch--plan" />
          {t.plan}
        </span>
        <span className="ds-plan-vs-actual__key">
          <span className="ds-plan-vs-actual__swatch ds-plan-vs-actual__swatch--actual" />
          {t.actual}
        </span>
        <span className="ds-plan-vs-actual__key">
          <span className="ds-plan-vs-actual__swatch ds-plan-vs-actual__swatch--over" />
          {t.over}
        </span>
        {finished ? (
          <span className="ds-plan-vs-actual__key ds-plan-vs-actual__key--finished">
            {t.finished} {formatClock(eta)}
          </span>
        ) : (
          <span className="ds-plan-vs-actual__key ds-plan-vs-actual__key--eta">
            <span className="ds-plan-vs-actual__swatch ds-plan-vs-actual__swatch--eta" />
            {t.eta} {formatClock(eta)}
          </span>
        )}
        <span className="ds-plan-vs-actual__key">
          <span className="ds-plan-vs-actual__swatch ds-plan-vs-actual__swatch--finish" />
          {t.plan} {formatClock(plan)}
        </span>
      </footer>
    </section>
  );
});
