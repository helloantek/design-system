import { useState } from 'react';
import { PreflightChecks, type PreflightCheck, type PreflightStatus } from './PreflightChecks';

// Figma's Preflight Checks sample (8091:14974): five checks before deploying billing-api to production. One component
// drives every state, so the stories, the visual check and the Angular build show the same card.

const BASE: Omit<PreflightCheck, 'status'>[] = [
  { id: 'tests', label: 'Tests pass', result: '128 of 128' },
  { id: 'migrations', label: 'Migrations can be undone', result: '2 migrations' },
  { id: 'secrets', label: 'Secrets are set', result: '4 of 4' },
  { id: 'budget', label: 'Budget for this run', result: '$4.20 of $10' },
  { id: 'on-call', label: 'Someone is on call', result: 'Dana until 18:00' },
];

const FAILED_TESTS = ['invoice.test.ts › rounds VAT per line', 'invoice.test.ts › credit note keeps the total', 'refunds.test.ts › partial refund in EUR'];

export type DeployPreflightStart = 'checking' | 'passed' | 'warning' | 'failed';

/** The checks of each Figma state. */
export function deployChecks(start: DeployPreflightStart): PreflightCheck[] {
  const status: PreflightStatus[] =
    start === 'checking' ? ['passed', 'passed', 'running', 'waiting', 'waiting'] : start === 'warning' ? ['passed', 'passed', 'passed', 'warning', 'passed'] : start === 'failed' ? ['failed', 'passed', 'passed', 'passed', 'passed'] : ['passed', 'passed', 'passed', 'passed', 'passed'];
  return BASE.map((check, i) => {
    const c: PreflightCheck = { ...check, status: status[i] };
    if (start === 'warning' && check.id === 'budget') Object.assign(c, { result: '$9.10 of $10', details: ['Earlier runs this week used $7.80 to $9.40. This one may stop before it ends.'] });
    if (start === 'failed' && check.id === 'tests') Object.assign(c, { result: '3 failed', details: FAILED_TESTS, detailsAs: 'code' });
    return c;
  });
}

export interface DeployPreflightProps {
  /** Figma's state: checking, all clear, a warning, or failed. */
  start?: DeployPreflightStart;
}

/** The deploy's preflight in every state: Check again after a failure runs the checks again, Cancel starts over. */
export function DeployPreflight({ start = 'checking' }: DeployPreflightProps) {
  const [checks, setChecks] = useState(() => deployChecks(start));
  return <PreflightChecks subject="Deploy billing-api to production" checks={checks} onRecheck={() => setChecks(deployChecks('checking'))} onCancel={() => setChecks(deployChecks(start))} />;
}
