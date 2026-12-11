import { amountAxis, costRows, costSum, costTop, costTotals, costValue, formatCount, formatDuration, formatMoney, type CostView } from '@helloantek/ds-core';
import { RiArrowDownSLine, RiArrowRightSLine, RiBankCardLine } from '@remixicon/react';
import { useId, useState, type CSSProperties, type ReactNode } from 'react';
import { Badge } from '../Badge';
import { ToggleGroup, ToggleGroupItem } from '../ToggleGroup';

// Styles live in @helloantek/ds-css (classes ds-cost-waterfall*); this component only renders the markup.

export type { CostView };
export type CostStepStatus = 'done' | 'running' | 'waiting' | 'failed';

/** An LLM call, a tool call or an agent with the steps it ran. */
export interface CostStep {
  id: string;
  name: string;
  /** The model, or what the tool did ("Opus 5.5", "31 links"). */
  detail?: string;
  /** Its 11 px logo, in `currentColor`. */
  icon?: ReactNode;
  status?: CostStepStatus;
  /** Dollars it cost itself (an agent's row adds its steps). */
  cost?: number;
  tokensIn?: number;
  tokensOut?: number;
  /** Seconds it took. */
  duration?: number;
  /** What it was asked and what it answered: the row opens to them. */
  prompt?: ReactNode;
  response?: ReactNode;
  children?: CostStep[];
}

export interface CostWaterfallLabels {
  title: string;
  views: string;
  cost: string;
  tokens: string;
  done: string;
  running: string;
  failed: string;
  totalCost: string;
  totalTokens: string;
  costSoFar: string;
  tokensSoFar: string;
  mostExpensive: string;
  mostTokens: string;
  /** Tokens in and out: "115k in · 10.4k out". */
  inOut: (tokensIn: string, tokensOut: string) => string;
  step: string;
  steps: string;
  in: string;
  out: string;
  time: string;
  top: string;
  waiting: string;
  prompt: string;
  response: string;
  /** The fold toggle's name: "Researcher: 4 steps". */
  fold: (name: string, count: number) => string;
  none: string;
  money: (amount: number) => string;
}

const LABELS: CostWaterfallLabels = {
  title: 'Run cost',
  views: 'Show',
  cost: 'Cost',
  tokens: 'Tokens',
  done: 'Done',
  running: 'Running',
  failed: 'Failed',
  totalCost: 'Total cost',
  totalTokens: 'Total tokens',
  costSoFar: 'Cost so far',
  tokensSoFar: 'Tokens so far',
  mostExpensive: 'Most expensive',
  mostTokens: 'Most tokens',
  inOut: (tokensIn, tokensOut) => `${tokensIn} in · ${tokensOut} out`,
  step: 'Step',
  steps: 'Steps',
  in: 'In',
  out: 'Out',
  time: 'Time',
  top: 'Top',
  waiting: 'waiting',
  prompt: 'Prompt',
  response: 'Response',
  fold: (name, count) => `${name}: ${count === 1 ? '1 step' : `${count} steps`}`,
  none: '–',
  money: formatMoney,
};

export interface CostWaterfallProps {
  /** What the run was asked to do: "Report on LLM API prices". */
  task?: ReactNode;
  steps: CostStep[];
  /** What the bars measure. Controlled. */
  view?: CostView;
  defaultView?: CostView;
  onViewChange?: (view: CostView) => void;
  /** Where each axis ends (dollars, tokens); by default a round number past the total. Pass the estimate while it runs. */
  scale?: Partial<Record<CostView, number>>;
  /** The folded steps. Controlled. */
  folded?: string[];
  defaultFolded?: string[];
  onFoldedChange?: (folded: string[]) => void;
  /** The step opened to its prompt and response. Controlled; `null` closes it. */
  opened?: string | null;
  defaultOpened?: string | null;
  onOpenedChange?: (opened: string | null) => void;
  labels?: Partial<CostWaterfallLabels>;
  className?: string;
}

const frac = (value: number, scale: number) => String(Math.round((value / scale) * 1e5) / 1e5);
const tickLabel = (value: number, view: CostView) => (view === 'cost' ? (value === 0 ? '$0' : formatMoney(value)) : value === 0 ? '0' : formatCount(value).replace('.0k', 'k'));

/**
 * Figma pattern "Cost Waterfall": where the money and tokens of an agent run go. Every LLM call, tool call and
 * sub-agent is a step in a waterfall: each bar starts where the one before it ended, so the run adds up to its total,
 * with tokens in and out, cost and time in columns. The most expensive step is marked and opens to its prompt and
 * response; a switch shows the same run in tokens.
 */
export function CostWaterfall({
  task,
  steps,
  view: viewProp,
  defaultView = 'cost',
  onViewChange,
  scale: scaleProp,
  folded: foldedProp,
  defaultFolded = [],
  onFoldedChange,
  opened: openedProp,
  defaultOpened = null,
  onOpenedChange,
  labels,
  className,
}: CostWaterfallProps) {
  const t = { ...LABELS, ...labels };
  const id = useId();
  const [ownView, setOwnView] = useState(defaultView);
  const view = viewProp ?? ownView;
  const setView = (next: CostView) => {
    if (viewProp === undefined) setOwnView(next);
    onViewChange?.(next);
  };
  const [ownFolded, setOwnFolded] = useState(defaultFolded);
  const folded = foldedProp ?? ownFolded;
  const setFolded = (next: string[]) => {
    if (foldedProp === undefined) setOwnFolded(next);
    onFoldedChange?.(next);
  };
  const [ownOpened, setOwnOpened] = useState(defaultOpened);
  const opened = openedProp === undefined ? ownOpened : openedProp;
  const setOpened = (next: string | null) => {
    if (openedProp === undefined) setOwnOpened(next);
    onOpenedChange?.(next);
  };

  const totals = costTotals(steps);
  const failed = !totals.running && steps.some((step) => step.status === 'failed');
  const rows = costRows(steps, folded, view);
  const total = view === 'cost' ? totals.cost : totals.tokensIn + totals.tokensOut;
  const { scale, tick } = amountAxis(total, scaleProp?.[view]);
  const ticks = Array.from({ length: Math.ceil(scale / tick - 1e-9) }, (_, i) => Math.round(i * tick * 1e9) / 1e9);
  const top = costTop(steps, view);
  const topStep = steps.find((step) => step.id === top);
  const toggle = (step: string) => setFolded(folded.includes(step) ? folded.filter((f) => f !== step) : [...folded, step]);

  const tokens = `${formatCount(totals.tokensIn + totals.tokensOut)}`;
  const inOut = t.inOut(formatCount(totals.tokensIn), formatCount(totals.tokensOut));
  const stats: [string, string, string?][] =
    view === 'cost'
      ? [
          [totals.running ? t.costSoFar : t.totalCost, t.money(totals.cost)],
          [totals.running ? t.tokensSoFar : t.totalTokens, tokens, inOut],
          [t.mostExpensive, topStep?.name ?? t.none, topStep && t.money(costValue(topStep, 'cost'))],
        ]
      : [
          [totals.running ? t.tokensSoFar : t.totalTokens, tokens, inOut],
          [totals.running ? t.costSoFar : t.totalCost, t.money(totals.cost)],
          [t.mostTokens, topStep?.name ?? t.none, topStep && formatCount(costValue(topStep, 'tokens'))],
        ];

  return (
    <section
      className={['ds-cost-waterfall', `ds-cost-waterfall--${view}`, totals.running && 'ds-cost-waterfall--running', className].filter(Boolean).join(' ')}
      aria-labelledby={`${id}-title`}
    >
      <header className="ds-cost-waterfall__header">
        <RiBankCardLine aria-hidden />
        <h3 className="ds-cost-waterfall__title" id={`${id}-title`}>
          {t.title}
        </h3>
        {task !== undefined && <p className="ds-cost-waterfall__task">{task}</p>}
        <ToggleGroup type="single" value={view} onValueChange={(next) => next && setView(next as CostView)} aria-label={t.views} className="ds-cost-waterfall__views">
          <ToggleGroupItem value="cost">{t.cost}</ToggleGroupItem>
          <ToggleGroupItem value="tokens">{t.tokens}</ToggleGroupItem>
        </ToggleGroup>
        <Badge variant="tint" color={totals.running ? 'blue' : failed ? 'red' : 'green'}>
          {totals.running ? t.running : failed ? t.failed : t.done}
        </Badge>
      </header>
      <dl className="ds-cost-waterfall__stats">
        {stats.map(([label, value, sub]) => (
          <div key={label} className="ds-cost-waterfall__stat">
            <dt>{label}</dt>
            <dd>
              <span className="ds-cost-waterfall__value">{value}</span>
              {sub && <span className="ds-cost-waterfall__sub">{sub}</span>}
            </dd>
          </div>
        ))}
      </dl>
      <div className="ds-cost-waterfall__table">
        <div className="ds-cost-waterfall__grid" aria-hidden="true">
          {ticks.map((value) => (
            <span key={value} className="ds-cost-waterfall__gridline" style={{ '--cost-at': frac(value, scale) } as CSSProperties} />
          ))}
        </div>
        <div className="ds-cost-waterfall__columns" aria-hidden="true">
          <span className="ds-cost-waterfall__step-head">{t.step}</span>
          <span className="ds-cost-waterfall__ticks">
            {ticks.map((value) => (
              <span key={value} className="ds-cost-waterfall__tick" style={{ '--cost-at': frac(value, scale) } as CSSProperties}>
                {tickLabel(value, view)}
              </span>
            ))}
          </span>
          <span className="ds-cost-waterfall__number">{t.in}</span>
          <span className="ds-cost-waterfall__number">{t.out}</span>
          <span className="ds-cost-waterfall__number">{t.cost}</span>
          <span className="ds-cost-waterfall__number">{t.time}</span>
        </div>
        <ul className="ds-cost-waterfall__rows" aria-label={t.steps}>
          {rows.map(({ step, depth, start, value }) => {
            const count = step.children?.length ?? 0;
            const isFolded = count > 0 && folded.includes(step.id);
            const status = step.status ?? 'done';
            const sum = costSum(step);
            const detail = step.prompt !== undefined || step.response !== undefined;
            const isOpen = detail && step.id === opened;
            const none = <span className="ds-cost-waterfall__none">{t.none}</span>;
            return (
              <li
                key={step.id}
                data-step={step.id}
                className={['ds-cost-waterfall__step', count > 0 && 'ds-cost-waterfall__step--group', step.id === top && 'ds-cost-waterfall__step--top', isOpen && 'ds-cost-waterfall__step--open', `ds-cost-waterfall__step--${status}`].filter(Boolean).join(' ')}
                style={{ '--cost-depth': depth } as CSSProperties}
              >
                <div className="ds-cost-waterfall__row">
                  <span className="ds-cost-waterfall__label">
                    {count > 0 ? (
                      <button type="button" className="ds-cost-waterfall__toggle" aria-expanded={!isFolded} aria-label={t.fold(step.name, count)} onClick={() => toggle(step.id)}>
                        {isFolded ? <RiArrowRightSLine aria-hidden /> : <RiArrowDownSLine aria-hidden />}
                      </button>
                    ) : (
                      <span className="ds-cost-waterfall__toggle" aria-hidden="true" />
                    )}
                    <span className="ds-cost-waterfall__tile" aria-hidden="true">
                      {step.icon}
                    </span>
                    {detail ? (
                      <button type="button" className="ds-cost-waterfall__name" aria-expanded={isOpen} aria-controls={isOpen ? `${id}-${step.id}` : undefined} onClick={() => setOpened(isOpen ? null : step.id)}>
                        <span className="ds-cost-waterfall__text">{step.name}</span>
                        {step.detail && <span className="ds-cost-waterfall__detail">{step.detail}</span>}
                      </button>
                    ) : (
                      <span className="ds-cost-waterfall__name">
                        <span className="ds-cost-waterfall__text">{step.name}</span>
                        {step.detail && <span className="ds-cost-waterfall__detail">{step.detail}</span>}
                      </span>
                    )}
                    {isFolded && (
                      <Badge variant="tint" className="ds-cost-waterfall__count">
                        +{count}
                      </Badge>
                    )}
                    {step.id === top && (
                      <Badge variant="tint" color="amber" className="ds-cost-waterfall__top">
                        {t.top}
                      </Badge>
                    )}
                  </span>
                  <span className="ds-cost-waterfall__lane">
                    {status === 'waiting' ? (
                      <span className="ds-cost-waterfall__waiting" style={{ '--cost-at': frac(start, scale) } as CSSProperties}>
                        {t.waiting}
                      </span>
                    ) : (
                      <span
                        className={`ds-cost-waterfall__bar ds-cost-waterfall__bar--${status}${depth > 0 ? ' ds-cost-waterfall__bar--sub' : ''}`}
                        style={{ '--cost-at': frac(start, scale), '--cost-width': frac(value, scale) } as CSSProperties}
                      />
                    )}
                  </span>
                  <span className="ds-cost-waterfall__number">{sum.tokensIn ? formatCount(sum.tokensIn) : none}</span>
                  <span className="ds-cost-waterfall__number">{sum.tokensOut ? formatCount(sum.tokensOut) : none}</span>
                  <span className="ds-cost-waterfall__number ds-cost-waterfall__cost">{sum.cost ? t.money(sum.cost) : none}</span>
                  <span className={`ds-cost-waterfall__number${status === 'failed' ? ' ds-cost-waterfall__number--failed' : ''}`}>
                    {step.duration !== undefined ? formatDuration(step.duration) : none}
                  </span>
                </div>
                {isOpen && (
                  <div className="ds-cost-waterfall__panel" id={`${id}-${step.id}`}>
                    {step.prompt !== undefined && (
                      <div className="ds-cost-waterfall__message">
                        <span className="ds-cost-waterfall__message-label">{t.prompt}</span>
                        <p>{step.prompt}</p>
                      </div>
                    )}
                    {step.response !== undefined && (
                      <div className="ds-cost-waterfall__message">
                        <span className="ds-cost-waterfall__message-label">{t.response}</span>
                        <p>{step.response}</p>
                      </div>
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
