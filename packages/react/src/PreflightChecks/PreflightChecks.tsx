import { preflightSummary, type PreflightStatus, type PreflightSummary } from '@helloantek/ds-core';
import { RiCheckLine, RiCloseLine, RiErrorWarningLine, RiRefreshLine, RiShieldCheckLine } from '@remixicon/react';
import { useId, type ReactNode } from 'react';
import { Button } from '../Button';
import { Spinner } from '../Spinner';

// Styles live in @helloantek/ds-css (classes ds-preflight*); this component renders the markup. The checks are yours:
// `onRun`, `onCancel` and `onRecheck` report the buttons.

export type { PreflightStatus };

/** One check before the run. */
export interface PreflightCheck {
  id: string;
  label: ReactNode;
  status: PreflightStatus;
  /** What it found, on the right once it finished: "128 of 128", "$9.10 of $10", "3 failed". */
  result?: ReactNode;
  /** Opens under the row: why a warning matters, or what failed. */
  details?: ReactNode[];
  /** The details are code (test names, paths) in the mono face. */
  detailsAs?: 'text' | 'code';
}

export interface PreflightChecksLabels {
  title: string;
  /** The header counter: "2 of 5". */
  count: (done: number, total: number) => string;
  waiting: string;
  running: string;
  /** The footer line per state. */
  message: (summary: PreflightSummary) => string;
  run: string;
  runAnyway: string;
  cancel: string;
  recheck: string;
  /** The marks' names for screen readers. */
  status: Record<PreflightStatus, string>;
}

const LABELS: PreflightChecksLabels = {
  title: 'Preflight',
  count: (done, total) => `${done} of ${total}`,
  waiting: 'Waiting',
  running: 'Checking…',
  message: (s) =>
    s.state === 'checking'
      ? `Checking ${s.current || s.done + 1} of ${s.total}…`
      : s.state === 'passed'
        ? `All ${s.total} checks passed`
        : s.state === 'warning'
          ? `${s.warnings} ${s.warnings === 1 ? 'warning' : 'warnings'}`
          : `Fix ${s.failed} ${s.failed === 1 ? 'check' : 'checks'} to run`,
  run: 'Run',
  runAnyway: 'Run anyway',
  cancel: 'Cancel',
  recheck: 'Check again',
  status: { waiting: 'Waiting', running: 'Checking', passed: 'Passed', warning: 'Warning', failed: 'Failed' },
};

export interface PreflightChecksProps {
  /** What is about to run: "Deploy billing-api to production". */
  subject: ReactNode;
  checks: PreflightCheck[];
  onRun?: () => void;
  onCancel?: () => void;
  /** Check again, after a failure. */
  onRecheck?: () => void;
  labels?: Partial<PreflightChecksLabels>;
  className?: string;
}

function Mark({ status, label }: { status: PreflightStatus; label: string }) {
  return (
    <span className="ds-preflight__mark" role="img" aria-label={label}>
      {status === 'passed' && <RiCheckLine aria-hidden />}
      {status === 'failed' && <RiCloseLine aria-hidden />}
      {status === 'warning' && <RiErrorWarningLine aria-hidden />}
      {status === 'running' && <Spinner size="sm" decorative />}
    </span>
  );
}

/**
 * The checks before a run that is hard to undo: each with its status and what it found. Run waits for them, a warning
 * lets it run anyway with the reason in view, a failure holds it back and offers Check again.
 */
export function PreflightChecks({ subject, checks, onRun, onCancel, onRecheck, labels, className }: PreflightChecksProps) {
  const t = { ...LABELS, ...labels };
  const titleId = useId();
  const summary = preflightSummary(checks);
  const { state } = summary;
  return (
    <section aria-labelledby={titleId} aria-busy={state === 'checking'} className={['ds-preflight', `ds-preflight--${state}`, className].filter(Boolean).join(' ')}>
      <div className="ds-preflight__header">
        <RiShieldCheckLine aria-hidden />
        <h3 id={titleId} className="ds-preflight__title">
          {t.title}
        </h3>
        <span className="ds-preflight__subject">{subject}</span>
        <span className="ds-preflight__count">{t.count(summary.done, summary.total)}</span>
      </div>
      <ul className="ds-preflight__checks">
        {checks.map((check) => (
          <li key={check.id} className={`ds-preflight__check ds-preflight__check--${check.status}`}>
            <div className="ds-preflight__row">
              <Mark status={check.status} label={t.status[check.status]} />
              <span className="ds-preflight__label">{check.label}</span>
              <span className="ds-preflight__result">{check.status === 'waiting' ? t.waiting : check.status === 'running' ? t.running : check.result}</span>
            </div>
            {check.details && check.details.length > 0 && (
              <div className="ds-preflight__details">
                {check.details.map((detail, i) => (
                  <p key={i} className={['ds-preflight__detail', check.detailsAs === 'code' && 'ds-preflight__detail--code'].filter(Boolean).join(' ')}>
                    {detail}
                  </p>
                ))}
              </div>
            )}
          </li>
        ))}
      </ul>
      <div className="ds-preflight__footer">
        <p className="ds-preflight__message" role="status">
          {t.message(summary)}
        </p>
        {state === 'failed' ? (
          <Button variant="outline" size="sm" leadingIcon={<RiRefreshLine />} onClick={onRecheck}>
            {t.recheck}
          </Button>
        ) : (
          <Button variant="ghost" size="sm" onClick={onCancel}>
            {t.cancel}
          </Button>
        )}
        <Button size="sm" disabled={!summary.canRun} onClick={onRun}>
          {state === 'warning' ? t.runAnyway : t.run}
        </Button>
      </div>
    </section>
  );
}
