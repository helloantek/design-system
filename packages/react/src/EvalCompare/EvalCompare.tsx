import { RiArrowRightSLine, RiScales2Line } from '@remixicon/react';
import { evalCompareCounts, evalCompareShows, evalVerdict, type EvalCompareFilter, type EvalVerdict } from '@helloantek/ds-core';
import { useEffect, useId, useRef, useState } from 'react';
import { Badge } from '../Badge';
import { Button } from '../Button';
import { ToggleGroup, ToggleGroupItem } from '../ToggleGroup';
import { useControlled } from '../internal/useControlled';

// Styles live in @helloantek/ds-css (classes ds-eval-compare*); this component renders the markup, works out the
// verdicts and filters the cases.

export type { EvalCompareFilter, EvalVerdict };

/** What one of the runs answered. */
export interface EvalCompareResult {
  /** From 0 to 1. */
  score: number;
  pass: boolean;
  output: string;
}

export interface EvalCompareCase {
  id: string;
  /** "Refund after 30 days is refused". */
  name: string;
  /** Over both outputs: "the refund amount in EUR". */
  expected?: string;
  before: EvalCompareResult;
  after: EvalCompareResult;
}

export interface EvalCompareLabels {
  title: string;
  runs: (before: string, after: string, cases: number) => string;
  filter: string;
  filters: Record<EvalCompareFilter, string>;
  case: string;
  verdict: string;
  verdicts: Record<EvalVerdict, string>;
  expected: (expected: string) => string;
  /** Over an output: "0.88 · pass". */
  result: (score: string, pass: boolean) => string;
  fixed: (count: number) => string;
  regressed: (count: number) => string;
  /** The footer under Failing: "6 of 120 fail in v14, 4 of them new". */
  failing: (failing: number, cases: number, version: string, fresh: number) => string;
  none: Record<Exclude<EvalCompareFilter, 'all'>, (before: string, after: string) => string>;
  more: (count: number) => string;
  openRun: (version: string) => string;
}

const LABELS: EvalCompareLabels = {
  title: 'Compare runs',
  runs: (before, after, cases) => `${before} → ${after} · ${cases} cases`,
  filter: 'Show cases',
  filters: { all: 'All', changed: 'Changed', failing: 'Failing' },
  case: 'Case',
  verdict: 'Verdict',
  verdicts: { fixed: 'Fixed', regressed: 'Regressed', pass: 'pass', fail: 'fail' },
  expected: (expected) => `Expected: ${expected}`,
  result: (score, pass) => `${score} · ${pass ? 'pass' : 'fail'}`,
  fixed: (count) => `${count} fixed`,
  regressed: (count) => `${count} regressed`,
  failing: (failing, cases, version, fresh) => `${failing} of ${cases} fail in ${version}${fresh > 0 ? `, ${fresh} of them new` : ''}`,
  none: { changed: (before, after) => `Nothing changed between ${before} and ${after}`, failing: (_, after) => `No case fails in ${after}` },
  more: (count) => `Show ${count} more`,
  openRun: (version) => `Open ${version} run`,
};

export interface EvalCompareProps {
  /** The baseline's version: "v13". */
  before: string;
  /** The candidate's: "v14". */
  after: string;
  cases: EvalCompareCase[];
  filter?: EvalCompareFilter;
  defaultFilter?: EvalCompareFilter;
  onFilterChange?: (filter: EvalCompareFilter) => void;
  /** The open case's id, or null. */
  openCase?: string | null;
  defaultOpenCase?: string | null;
  onOpenCaseChange?: (id: string | null) => void;
  /** How many cases show before Show more (default 7). */
  visibleRows?: number;
  /** Shows Open run under Failing. */
  onOpenRun?: () => void;
  labels?: Partial<EvalCompareLabels>;
  className?: string;
}

/**
 * Figma pattern "Eval Compare": two runs of the same eval side by side, a row per case with both scores and what became
 * of it: Fixed, Regressed, or pass and fail when it did not move. All, Changed and Failing filter the cases and carry
 * their counts; a row opens in place to show both outputs. Show more reveals the rest and moves focus to its first row.
 */
export function EvalCompare({ before, after, cases, filter: filterProp, defaultFilter = 'all', onFilterChange, openCase: openProp, defaultOpenCase = null, onOpenCaseChange, visibleRows = 7, onOpenRun, labels, className }: EvalCompareProps) {
  const t = { ...LABELS, ...labels };
  const id = useId();
  const [filter, setFilter] = useControlled(filterProp, defaultFilter, onFilterChange);
  const [openCase, setOpenCase] = useControlled(openProp, defaultOpenCase, onOpenCaseChange);
  const [expanded, setExpanded] = useState(false);
  const listRef = useRef<HTMLUListElement>(null);
  const focusRow = useRef<number | null>(null);
  const counts = evalCompareCounts(cases);
  const matching = cases.filter((c) => evalCompareShows(c, filter));
  const shown = expanded ? matching : matching.slice(0, visibleRows);
  const hidden = matching.length - shown.length;

  // Show more goes away: focus moves to the first case it revealed.
  useEffect(() => {
    if (focusRow.current === null) return;
    listRef.current?.querySelectorAll<HTMLElement>('.ds-eval-compare__case')[focusRow.current]?.focus();
    focusRow.current = null;
  }, [expanded]);

  const score = (value: number) => value.toFixed(2);
  const pick = (next: EvalCompareFilter) => {
    setExpanded(false);
    setFilter(next);
  };

  return (
    <section aria-labelledby={`${id}-title`} className={['ds-eval-compare', className].filter(Boolean).join(' ')}>
      <div className="ds-eval-compare__header">
        <RiScales2Line aria-hidden />
        <h3 id={`${id}-title`} className="ds-eval-compare__title">
          {t.title}
        </h3>
        <span className="ds-eval-compare__runs">{t.runs(before, after, cases.length)}</span>
        <ToggleGroup type="single" size="sm" aria-label={t.filter} value={filter} onValueChange={(v) => v && pick(v as EvalCompareFilter)}>
          {(['all', 'changed', 'failing'] as const).map((f) => (
            <ToggleGroupItem key={f} value={f}>{`${t.filters[f]} ${counts[f]}`}</ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>
      <div className="ds-eval-compare__body">
        <div aria-hidden className="ds-eval-compare__columns">
          <span>{t.case}</span>
          <span>{before}</span>
          <span>{after}</span>
          <span>{t.verdict}</span>
        </div>
        <ul ref={listRef} className="ds-eval-compare__cases">
          {shown.map((c) => {
            const verdict = evalVerdict(c);
            const open = c.id === openCase;
            return (
              <li key={c.id}>
                <button type="button" aria-expanded={open} aria-controls={open ? `${id}-case-${c.id}` : undefined} className="ds-eval-compare__case" onClick={() => setOpenCase(open ? null : c.id)}>
                  <RiArrowRightSLine aria-hidden />
                  <span className="ds-eval-compare__name">{c.name}</span>
                  <span className="ds-eval-compare__score">
                    <span className="ds-eval-compare__hidden">{`${before}: `}</span>
                    {score(c.before.score)}
                  </span>
                  <span className="ds-eval-compare__score ds-eval-compare__score--after">
                    <span className="ds-eval-compare__hidden">{`${after}: `}</span>
                    {score(c.after.score)}
                  </span>
                  <span className={`ds-eval-compare__verdict ds-eval-compare__verdict--${verdict}`}>
                    {verdict === 'fixed' || verdict === 'regressed' ? (
                      <Badge variant="tint" color={verdict === 'fixed' ? 'green' : 'red'}>
                        {t.verdicts[verdict]}
                      </Badge>
                    ) : (
                      t.verdicts[verdict]
                    )}
                  </span>
                </button>
                {open && (
                  <div id={`${id}-case-${c.id}`} className="ds-eval-compare__outputs">
                    {c.expected !== undefined && <p className="ds-eval-compare__expected">{t.expected(c.expected)}</p>}
                    <div className="ds-eval-compare__sides">
                      {[
                        { version: before, ...c.before },
                        { version: after, ...c.after },
                      ].map((side, i) => (
                        <div key={i} className="ds-eval-compare__side">
                          <p className="ds-eval-compare__side-title">
                            <strong>{side.version}</strong>
                            <span className={side.pass ? undefined : 'ds-eval-compare__fail'}>{t.result(score(side.score), side.pass)}</span>
                          </p>
                          <p>{side.output}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
        {matching.length === 0 && filter !== 'all' && <p className="ds-eval-compare__none">{t.none[filter](before, after)}</p>}
      </div>
      <div className="ds-eval-compare__footer">
        <span role="status" className="ds-eval-compare__note">
          {filter === 'failing' ? (
            t.failing(counts.failing, cases.length, after, counts.regressed)
          ) : (
            <>
              <span className="ds-eval-compare__fixed">{t.fixed(counts.fixed)}</span>
              <span className="ds-eval-compare__regressed">{t.regressed(counts.regressed)}</span>
            </>
          )}
        </span>
        {hidden > 0 && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              focusRow.current = shown.length;
              setExpanded(true);
            }}
          >
            {t.more(hidden)}
          </Button>
        )}
        {filter === 'failing' && onOpenRun && (
          <Button variant="ghost" size="sm" onClick={onOpenRun}>
            {t.openRun(after)}
          </Button>
        )}
      </div>
    </section>
  );
}
