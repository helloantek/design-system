import { RiCoinsLine, RiErrorWarningLine } from '@remixicon/react';
import { estimateCredits, formatRoughTime, formatTokenAmount } from '@helloantek/ds-core';
import { useEffect, useId, useRef, type CSSProperties } from 'react';
import { Button } from '../Button';
import { Spinner } from '../Spinner';
import { ToggleGroup, ToggleGroupItem } from '../ToggleGroup';
import { useControlled } from '../internal/useControlled';
import { useCounted } from '../internal/useCounted';

// Styles live in @helloantek/ds-css (classes ds-cost-estimate*); this component renders the markup and counts the
// figures to their new values when the model changes. The estimates are yours.

/** What the run would take on one model. */
export interface CostEstimateModel {
  id: string;
  /** "Small". */
  name: string;
  tokens: number;
  /** In `currency`. */
  cost: number;
  /** How long it would run, in seconds. */
  seconds: number;
  /** A line under the credits while it is picked: "Small scored 82% on the last eval of this prompt, Large 91%." */
  hint?: string;
}

export interface CostEstimateLabels {
  title: string;
  model: string;
  tokens: string;
  cost: string;
  time: string;
  credits: string;
  left: (cost: string, credits: string) => string;
  missing: (amount: string) => string;
  /** What to do about it. */
  advice: string;
  topUp: string;
  cancel: string;
  /** Run while the price is not known yet. */
  run: string;
  runFor: (cost: string) => string;
  /** Read out when the estimate changes. */
  announce: (model: string, tokens: string, cost: string, time: string) => string;
}

const LABELS: CostEstimateLabels = {
  title: 'Estimate',
  model: 'Model',
  tokens: 'Tokens',
  cost: 'Cost',
  time: 'Time',
  credits: 'Credits',
  left: (cost, credits) => `${cost} of ${credits} left`,
  missing: (amount) => `${amount} more than you have left`,
  advice: 'Top up or pick a smaller model.',
  topUp: 'Top up',
  cancel: 'Cancel',
  run: 'Run',
  runFor: (cost) => `Run for ~${cost}`,
  announce: (model, tokens, cost, time) => `${model}: ${tokens} tokens, ${cost}, about ${time.replace('~', '')}`,
};

export interface CostEstimateProps {
  /** What is about to run: "Summarise 1,240 support tickets". */
  task?: string;
  models: CostEstimateModel[];
  /** The picked model's id. */
  model?: string;
  /** The first one by default. */
  defaultModel?: string;
  onModelChange?: (model: string) => void;
  /** The credits left, in `currency`; shows how much of them the run takes, and stops a run that takes more. */
  credits?: number;
  /** While the estimate is being worked out: the figures dim and Run waits. */
  estimating?: boolean;
  /** What the estimate waits for: "Counting tokens in 1,240 tickets…". */
  progress?: string;
  /** An ISO code (default USD). */
  currency?: string;
  /** Run, with the picked model's id. */
  onRun?: (model: string) => void;
  onCancel?: () => void;
  /** Shows Top up when the run costs more than the credits left. */
  onTopUp?: () => void;
  labels?: Partial<CostEstimateLabels>;
  className?: string;
}

/**
 * Figma pattern "Cost Estimate": what a run will cost before it starts. Picking a model counts the tokens, the cost and
 * the time to that model's figures; Run names its price. When it costs more than the credits left, Run waits and Top up
 * is offered; once there are enough, focus moves to Run.
 */
export function CostEstimate({ task, models, model: modelProp, defaultModel, onModelChange, credits, estimating = false, progress, currency = 'USD', onRun, onCancel, onTopUp, labels, className }: CostEstimateProps) {
  const t = { ...LABELS, ...labels };
  const id = useId();
  const [picked, setPicked] = useControlled(modelProp, defaultModel ?? models[0]?.id, onModelChange);
  const current = models.find((m) => m.id === picked) ?? models[0];
  const [tokens, cost, seconds] = useCounted([current.tokens, current.cost, current.seconds]);
  const money = (amount: number) => amount.toLocaleString('en-US', { style: 'currency', currency });
  const { share, missing } = estimateCredits(current.cost, credits ?? Infinity);
  const over = missing > 0 && !estimating;
  const rootRef = useRef<HTMLElement>(null);
  const toppedUp = useRef(false);

  // Top up goes away once there are credits enough: focus moves on to Run.
  useEffect(() => {
    if (over || !toppedUp.current) return;
    toppedUp.current = false;
    if (document.activeElement === document.body) rootRef.current?.querySelector<HTMLElement>('.ds-cost-estimate__footer .ds-button:last-child')?.focus();
  }, [over]);

  const figures = [
    { key: 'tokens', name: t.tokens, shown: formatTokenAmount(tokens), value: formatTokenAmount(current.tokens) },
    { key: 'cost', name: t.cost, shown: money(cost), value: money(current.cost) },
    { key: 'time', name: t.time, shown: formatRoughTime(seconds), value: formatRoughTime(current.seconds) },
  ];

  return (
    <section ref={rootRef} aria-labelledby={`${id}-title`} className={['ds-cost-estimate', estimating && 'ds-cost-estimate--estimating', over && 'ds-cost-estimate--over', className].filter(Boolean).join(' ')}>
      <div className="ds-cost-estimate__header">
        <RiCoinsLine aria-hidden />
        <h3 id={`${id}-title`} className="ds-cost-estimate__title">
          {t.title}
        </h3>
        {task !== undefined && <span className="ds-cost-estimate__task">{task}</span>}
      </div>
      <div className="ds-cost-estimate__body" aria-busy={estimating || undefined}>
        <div className="ds-cost-estimate__model">
          <span className="ds-cost-estimate__label">{t.model}</span>
          <ToggleGroup type="single" size="sm" aria-label={t.model} value={current.id} onValueChange={(v) => v && setPicked(v)}>
            {models.map((m) => (
              <ToggleGroupItem key={m.id} value={m.id}>
                {m.name}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>
        <dl className="ds-cost-estimate__figures">
          {figures.map((f, i) => (
            <div key={f.key} className="ds-cost-estimate__figure">
              <dt className="ds-cost-estimate__name">
                {f.name}
                {i === 0 && estimating && <Spinner size="sm" decorative />}
              </dt>
              <dd className="ds-cost-estimate__value">
                <span aria-hidden>{f.shown}</span>
                <span className="ds-cost-estimate__hidden">{f.value}</span>
              </dd>
            </div>
          ))}
        </dl>
        {credits !== undefined && (
          <div className="ds-cost-estimate__credits">
            <div className="ds-cost-estimate__credits-row">
              <span className="ds-cost-estimate__label">{t.credits}</span>
              <span className="ds-cost-estimate__left">{t.left(money(current.cost), money(credits))}</span>
            </div>
            <div role="meter" aria-label={t.credits} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(share * 100)} aria-valuetext={t.left(money(current.cost), money(credits))} className="ds-cost-estimate__bar">
              <span className="ds-cost-estimate__used" style={{ '--used': share } as CSSProperties} />
            </div>
          </div>
        )}
        {current.hint !== undefined && !over && !estimating && <p className="ds-cost-estimate__hint">{current.hint}</p>}
        <div role="status" className="ds-cost-estimate__alert">
          {over && (
            <div className="ds-cost-estimate__warning">
              <RiErrorWarningLine aria-hidden />
              <div className="ds-cost-estimate__warning-text">
                <p className="ds-cost-estimate__warning-title">{t.missing(money(missing))}</p>
                <p>{t.advice}</p>
              </div>
              {onTopUp && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    toppedUp.current = true;
                    onTopUp();
                  }}
                >
                  {t.topUp}
                </Button>
              )}
            </div>
          )}
        </div>
      </div>
      <div className="ds-cost-estimate__footer">
        <span className="ds-cost-estimate__note">{estimating ? progress : ''}</span>
        <Button variant="ghost" size="sm" onClick={onCancel}>
          {t.cancel}
        </Button>
        <Button size="sm" disabled={estimating || over} onClick={() => onRun?.(current.id)}>
          {estimating ? t.run : t.runFor(money(current.cost))}
        </Button>
      </div>
      <span role="status" className="ds-cost-estimate__hidden">
        {estimating ? '' : t.announce(current.name, figures[0].value, figures[1].value, figures[2].value)}
      </span>
    </section>
  );
}
