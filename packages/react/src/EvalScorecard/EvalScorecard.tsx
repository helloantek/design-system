import { RiFlaskLine, RiPlayLine } from '@remixicon/react';
import { evalChange, evalMetricPasses, evalPasses, formatEvalDelta, type EvalStatus } from '@helloantek/ds-core';
import { useEffect, useId, useRef, useState, type CSSProperties } from 'react';
import { Badge } from '../Badge';
import { Button } from '../Button';
import { Spinner } from '../Spinner';

// Styles live in @helloantek/ds-css (classes ds-eval-scorecard*); this component renders the markup and judges the
// scores against their marks. The eval runs on your side.

export type { EvalStatus };

/** A case the metric failed. */
export interface EvalCase {
  id: string;
  /** What was asked: "Refund after 30 days". */
  title: string;
  /** What was expected and what came back. */
  detail?: string;
}

export interface EvalMetric {
  id: string;
  name: string;
  /** In percent. */
  score: number;
  /** The least it has to score, in percent. */
  passMark: number;
  /** The change since the last version, in points. */
  delta?: number;
  /** How many cases failed it. */
  failing?: number;
  /** A few of them; they open under the metric, at first when it is below its mark. */
  cases?: EvalCase[];
}

/** A figure for the footer: "p95 latency 2.1 s", and its change ("−0.3 s", good or bad). */
export interface EvalFact {
  text: string;
  change?: { text: string; better: boolean };
}

export interface EvalScorecardLabels {
  title: string;
  status: Record<Exclude<EvalStatus, 'empty'>, string>;
  run: (name: string, version: string, cases: number) => string;
  progress: (done: number, cases: number) => string;
  soFar: string;
  summary: (passMark: number, delta: string | undefined, baseline: string | undefined) => string;
  /** The names of the bars and the changes for screen readers. */
  passMark: (passMark: number) => string;
  change: Record<'better' | 'worse' | 'same', string>;
  failing: (count: number, metric: string) => string;
  marks: string;
  blocks: (version: string) => string;
  stop: string;
  openCases: string;
  viewFailures: string;
  compare: string;
  emptyTitle: (version: string) => string;
  runEval: string;
  announce: (status: EvalStatus, score: number | undefined) => string;
}

const LABELS: EvalScorecardLabels = {
  title: 'Eval',
  status: { running: 'Running', passed: 'Passed', regressed: 'Regressed' },
  run: (name, version, cases) => `${name} · ${version} · ${cases} cases`,
  progress: (done, cases) => `${done} of ${cases} cases`,
  soFar: 'so far',
  summary: (passMark, delta, baseline) => `overall · pass mark ${passMark}%${delta !== undefined ? ` · ${delta}${baseline !== undefined ? ` since ${baseline}` : ''}` : ''}`,
  passMark: (passMark) => `pass mark ${passMark}%`,
  change: { better: 'better', worse: 'worse', same: 'no change' },
  failing: (count, metric) => `${count} ${count === 1 ? 'case' : 'cases'} failed ${metric}`,
  marks: 'Pass marks are set per metric',
  blocks: (version) => `Blocks the release of ${version}`,
  stop: 'Stop',
  openCases: 'Open cases',
  viewFailures: 'View all failures',
  compare: 'Compare runs',
  emptyTitle: (version) => `No eval for ${version} yet`,
  runEval: 'Run eval',
  announce: (status, score) => (status === 'running' ? 'The eval is running' : status === 'passed' ? `Passed, ${score}% overall` : status === 'regressed' ? `Regressed, ${score}% overall` : ''),
};

export interface EvalScorecardProps {
  /** The eval's name: "support-answers". */
  name: string;
  /** The version it judges: "v13". */
  version: string;
  /** How many cases the set has. */
  cases: number;
  /** While it runs: how many cases are done. */
  done?: number;
  /** While it runs: "about 4 min left". */
  remaining?: string;
  /** The overall pass rate, in percent, once it has finished. */
  score?: number;
  /** The least the overall score has to be, in percent. */
  passMark?: number;
  /** The change of the overall score since `baseline`, in points. */
  delta?: number;
  /** The version before: "v12". */
  baseline?: string;
  metrics?: EvalMetric[];
  /** The footer's figures once it passed. */
  facts?: EvalFact[];
  /** Before the first run, what it would take: "200 cases in the set · about 6 min · about $1.80". */
  estimate?: string;
  onRun?: () => void;
  onStop?: () => void;
  onCompare?: () => void;
  /** Open cases, or View all failures once it regressed. */
  onOpenCases?: () => void;
  /** Makes each failing case a button. */
  onOpenCase?: (id: string) => void;
  labels?: Partial<EvalScorecardLabels>;
  className?: string;
}

/**
 * Figma pattern "Eval Scorecard": one eval run. With `done` it runs, with `score` it has finished, with neither no eval
 * has run yet. It passed when the overall score and every metric reach their marks. A metric with failing `cases` opens
 * them; those below their mark start open.
 */
export function EvalScorecard({ name, version, cases, done, remaining, score, passMark = 85, delta, baseline, metrics = [], facts = [], estimate, onRun, onStop, onCompare, onOpenCases, onOpenCase, labels, className }: EvalScorecardProps) {
  const t = { ...LABELS, ...labels };
  const id = useId();
  const status: EvalStatus = done !== undefined ? 'running' : score === undefined ? 'empty' : evalPasses({ score, passMark }, metrics) ? 'passed' : 'regressed';
  const [folds, setFolds] = useState<Record<string, boolean>>({});
  const rootRef = useRef<HTMLElement>(null);
  const seen = useRef(status);
  const acted = useRef(false);

  // Run eval and Stop go away with their state: focus moves to what took their place.
  useEffect(() => {
    if (seen.current === status) return;
    seen.current = status;
    if (!acted.current) return;
    if (status !== 'running') acted.current = false;
    if (document.activeElement !== document.body) return;
    rootRef.current?.querySelector<HTMLElement>(status === 'running' ? '.ds-eval-scorecard__footer .ds-button' : status === 'empty' ? '.ds-eval-scorecard__empty .ds-button' : '.ds-eval-scorecard__overall')?.focus();
  }, [status]);

  const act = (action?: () => void) => () => {
    acted.current = true;
    action?.();
  };
  const bar = (value: number, mark: number) => (
    <>
      <span className="ds-eval-scorecard__fill" style={{ '--fill': value / 100 } as CSSProperties} />
      <span className="ds-eval-scorecard__mark" style={{ '--at': mark / 100 } as CSSProperties} />
    </>
  );

  return (
    <section ref={rootRef} aria-labelledby={`${id}-title`} className={['ds-eval-scorecard', `ds-eval-scorecard--${status}`, className].filter(Boolean).join(' ')}>
      <div className="ds-eval-scorecard__header">
        <RiFlaskLine aria-hidden />
        <h3 id={`${id}-title`} className="ds-eval-scorecard__title">
          {t.title}
        </h3>
        <span className="ds-eval-scorecard__run">{t.run(name, version, cases)}</span>
        {status !== 'empty' && (
          <Badge variant="tint" color={status === 'running' ? 'blue' : status === 'passed' ? 'green' : 'red'}>
            {t.status[status]}
          </Badge>
        )}
      </div>
      {status === 'empty' ? (
        <div className="ds-eval-scorecard__empty">
          <p className="ds-eval-scorecard__empty-title">{t.emptyTitle(version)}</p>
          {estimate !== undefined && <p>{estimate}</p>}
          <Button size="sm" leadingIcon={<RiPlayLine />} onClick={act(onRun)}>
            {t.runEval}
          </Button>
        </div>
      ) : (
        <>
          <div className="ds-eval-scorecard__body">
            {status === 'running' ? (
              <div className="ds-eval-scorecard__progress">
                <div className="ds-eval-scorecard__progress-row">
                  <Spinner size="sm" decorative />
                  <span>{t.progress(done!, cases)}</span>
                  <span>{remaining}</span>
                </div>
                <div role="progressbar" aria-labelledby={`${id}-title`} aria-valuemin={0} aria-valuemax={cases} aria-valuenow={done} aria-valuetext={t.progress(done!, cases)} className="ds-eval-scorecard__bar">
                  <span className="ds-eval-scorecard__done" style={{ '--fill': cases > 0 ? done! / cases : 0 } as CSSProperties} />
                </div>
              </div>
            ) : (
              <div tabIndex={-1} className={`ds-eval-scorecard__overall ds-eval-scorecard__overall--${evalMetricPasses({ score: score!, passMark }) ? 'pass' : 'fail'}`}>
                <p className="ds-eval-scorecard__score">
                  <strong>{`${score}%`}</strong>
                  <span>{t.summary(passMark, delta === undefined ? undefined : formatEvalDelta(delta), baseline)}</span>
                </p>
                <span aria-hidden className="ds-eval-scorecard__meter">
                  {bar(score!, passMark)}
                </span>
              </div>
            )}
            <ul className="ds-eval-scorecard__metrics">
              {metrics.map((m) => {
                const passes = evalMetricPasses(m);
                const opens = status !== 'running' && !!m.cases?.length;
                const open = opens && (folds[m.id] ?? !passes);
                const change = evalChange(m.delta ?? 0);
                const state = status === 'running' ? '' : passes ? ' ds-eval-scorecard__metric--pass' : ' ds-eval-scorecard__metric--fail';
                const row = (
                  <>
                    <span className="ds-eval-scorecard__name">{m.name}</span>
                    <span aria-hidden className="ds-eval-scorecard__meter">
                      {bar(m.score, m.passMark)}
                    </span>
                    <span className="ds-eval-scorecard__value">
                      {`${m.score}%`}
                      <span className="ds-eval-scorecard__hidden">{`, ${t.passMark(m.passMark)}, `}</span>
                    </span>
                    <span className={status === 'running' || change === 'same' ? 'ds-eval-scorecard__change' : `ds-eval-scorecard__change ds-eval-scorecard__change--${change}`}>
                      {status === 'running' ? t.soFar : m.delta !== undefined && formatEvalDelta(m.delta)}
                      {status !== 'running' && m.delta !== undefined && <span className="ds-eval-scorecard__hidden">{` (${t.change[change]})`}</span>}
                    </span>
                  </>
                );
                return (
                  <li key={m.id}>
                    {opens ? (
                      <button type="button" aria-expanded={open} aria-controls={open ? `${id}-cases-${m.id}` : undefined} className={`ds-eval-scorecard__metric${state}`} onClick={() => setFolds({ ...folds, [m.id]: !open })}>
                        {row}
                      </button>
                    ) : (
                      <div className={`ds-eval-scorecard__metric${state}`}>{row}</div>
                    )}
                    {open && (
                      <div id={`${id}-cases-${m.id}`} className="ds-eval-scorecard__cases">
                        <p className="ds-eval-scorecard__cases-title">{t.failing(m.failing ?? m.cases!.length, m.name)}</p>
                        {m.cases!.map((c) => {
                          const line = (
                            <>
                              <span className="ds-eval-scorecard__id">{c.id}</span>
                              <span className="ds-eval-scorecard__case-name">{c.title}</span>
                              {c.detail !== undefined && <span className="ds-eval-scorecard__got">{c.detail}</span>}
                            </>
                          );
                          return onOpenCase ? (
                            <button key={c.id} type="button" className="ds-eval-scorecard__case" onClick={() => onOpenCase(c.id)}>
                              {line}
                            </button>
                          ) : (
                            <div key={c.id} className="ds-eval-scorecard__case">
                              {line}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
          <div className="ds-eval-scorecard__footer">
            <span className="ds-eval-scorecard__note">
              {status === 'running'
                ? t.marks
                : status === 'regressed'
                  ? t.blocks(version)
                  : facts.map((f, i) => (
                      <span key={i}>
                        {`${i > 0 ? ' · ' : ''}${f.text}${f.change ? ', ' : ''}`}
                        {f.change && <span className={`ds-eval-scorecard__change--${f.change.better ? 'better' : 'worse'}`}>{f.change.text}</span>}
                      </span>
                    ))}
            </span>
            {status === 'running' && (
              <Button variant="ghost" size="sm" onClick={act(onStop)}>
                {t.stop}
              </Button>
            )}
            {status === 'passed' && onOpenCases && (
              <Button variant="ghost" size="sm" onClick={onOpenCases}>
                {t.openCases}
              </Button>
            )}
            {status !== 'running' && onCompare && (
              <Button variant={status === 'passed' ? 'outline' : 'ghost'} size="sm" onClick={onCompare}>
                {t.compare}
              </Button>
            )}
            {status === 'regressed' && onOpenCases && (
              <Button variant="outline" size="sm" onClick={onOpenCases}>
                {t.viewFailures}
              </Button>
            )}
          </div>
        </>
      )}
      <span role="status" className="ds-eval-scorecard__hidden">
        {t.announce(status, score)}
      </span>
    </section>
  );
}
