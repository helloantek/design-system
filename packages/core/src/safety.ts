// Preflight Checks, Policy Block and Guardrail Hits (Sort UI 2.0 patterns, stage 9 "Safety and control"): the
// counting both adapters share.

/** Where one preflight check stands. */
export type PreflightStatus = 'waiting' | 'running' | 'passed' | 'warning' | 'failed';

export interface PreflightCheckLike {
  status: PreflightStatus;
}

/** What a set of preflight checks adds up to, for the header counter, the footer line and Run. */
export interface PreflightSummary {
  /** `checking` while any check waits or runs; then `failed` over `warning` over `passed`. */
  state: 'checking' | 'passed' | 'warning' | 'failed';
  /** Checks finished, whatever their outcome ("2 of 5"). */
  done: number;
  total: number;
  /** The check being run now, counted from 1 ("Checking 3 of 5…"); 0 when none runs. */
  current: number;
  warnings: number;
  failed: number;
  /** Run may start: every check finished and none failed (a warning lets it run anyway). */
  canRun: boolean;
}

export function preflightSummary(checks: readonly PreflightCheckLike[]): PreflightSummary {
  const total = checks.length;
  const done = checks.filter((c) => c.status !== 'waiting' && c.status !== 'running').length;
  const running = checks.findIndex((c) => c.status === 'running');
  const warnings = checks.filter((c) => c.status === 'warning').length;
  const failed = checks.filter((c) => c.status === 'failed').length;
  const state = done < total ? 'checking' : failed > 0 ? 'failed' : warnings > 0 ? 'warning' : 'passed';
  return { state, done, total, current: running + 1, warnings, failed, canRun: state === 'passed' || state === 'warning' };
}

/** Where a Policy Block stands: stopped, an exception asked for, approved for this run, or declined. */
export type PolicyBlockStatus = 'blocked' | 'asked' | 'approved' | 'declined';

/** The next status after an action on a Policy Block; the same status when the action does not apply to it. */
export function policyBlockNext(status: PolicyBlockStatus, action: 'ask' | 'cancel' | 'approve' | 'decline'): PolicyBlockStatus {
  if (action === 'ask' && status === 'blocked') return 'asked';
  if (action === 'cancel' && status === 'asked') return 'blocked';
  if (action === 'approve' && status === 'asked') return 'approved';
  if (action === 'decline' && status === 'asked') return 'declined';
  return status;
}

/** What a guardrail did with a message: stopped it, or hid a part of it from the model. */
export type GuardrailAction = 'blocked' | 'redacted';

export interface GuardrailHitLike {
  id: string;
  action: GuardrailAction;
  /** Marked "Not a hit" by a person: it no longer counts. */
  notHit?: boolean;
}

export type GuardrailFilter = 'all' | GuardrailAction;

/** The hits a filter shows (marked ones stay in the list, so they can be undone). */
export function guardrailHitsShown<T extends GuardrailHitLike>(hits: readonly T[], filter: GuardrailFilter): T[] {
  return filter === 'all' ? [...hits] : hits.filter((h) => h.action === filter);
}

/** The counts on the filter: every hit that still counts, and those of each action. */
export function guardrailCounts(hits: readonly GuardrailHitLike[]): Record<GuardrailFilter, number> {
  const counting = hits.filter((h) => !h.notHit);
  return {
    all: counting.length,
    blocked: counting.filter((h) => h.action === 'blocked').length,
    redacted: counting.filter((h) => h.action === 'redacted').length,
  };
}

/** Marks a hit "Not a hit" (or takes the mark back with `notHit` false). */
export function markGuardrailHit<T extends GuardrailHitLike>(hits: readonly T[], id: string, notHit = true): T[] {
  return hits.map((h) => (h.id === id ? { ...h, notHit } : h));
}
