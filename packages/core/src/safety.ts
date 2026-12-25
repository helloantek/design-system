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

/** Where an Injection Warning stands: waiting for a person, the source skipped, read with its orders ignored, or blocked by an admin rule. */
export type InjectionWarningStatus = 'needs-you' | 'skipped' | 'read' | 'blocked';

/** The next status after an action on an Injection Warning; Undo brings a choice back. A blocked source offers no choice. */
export function injectionWarningNext(status: InjectionWarningStatus, action: 'skip' | 'read' | 'undo'): InjectionWarningStatus {
  if (status === 'needs-you' && action === 'skip') return 'skipped';
  if (status === 'needs-you' && action === 'read') return 'read';
  if ((status === 'skipped' || status === 'read') && action === 'undo') return 'needs-you';
  return status;
}

export interface ChangeRecordLike {
  id: string;
  /** The fields it changes, from before to after. */
  fields: readonly unknown[];
  /** Left out of the change by a person. */
  left?: boolean;
}

/** What a Change Preview would apply: every field change, and those of the records that stay in. */
export interface ChangePreviewCount {
  /** Field changes in all the records ("4 changes"). */
  total: number;
  /** Field changes of the records that stay in ("Apply 3 changes"). */
  kept: number;
  /** Records that stay in ("Updated 2 customer records"). */
  records: number;
}

export function changePreviewCount(records: readonly ChangeRecordLike[]): ChangePreviewCount {
  const kept = records.filter((r) => !r.left);
  return { total: records.reduce((n, r) => n + r.fields.length, 0), kept: kept.reduce((n, r) => n + r.fields.length, 0), records: kept.length };
}

/** Leaves a record out of the change, or puts it back (`left` false). */
export function leaveChangeRecord<T extends ChangeRecordLike>(records: readonly T[], id: string, left = true): T[] {
  return records.map((r) => (r.id === id ? { ...r, left } : r));
}

export type TerminalCommandStatus = 'done' | 'running' | 'waiting' | 'denied' | 'failed';

export interface TerminalCommandLike {
  status: TerminalCommandStatus;
}

/** What an Agent Terminal's header says: a command waits for a person, one runs, or the last one was denied or failed. */
export type AgentTerminalState = 'waiting' | 'running' | 'denied' | 'failed' | 'idle';

export function agentTerminalState(commands: readonly TerminalCommandLike[]): { state: AgentTerminalState; waiting: number } {
  const waiting = commands.filter((c) => c.status === 'waiting').length;
  if (waiting) return { state: 'waiting', waiting };
  if (commands.some((c) => c.status === 'running')) return { state: 'running', waiting };
  const last = commands.at(-1)?.status;
  return { state: last === 'denied' || last === 'failed' ? last : 'idle', waiting };
}

export type HunkVerdict = 'accepted' | 'rejected';

export interface ChangesetHunkLike {
  id: string;
  verdict?: HunkVerdict;
}

export interface ChangesetFileLike {
  added: number;
  removed: number;
  hunks: readonly ChangesetHunkLike[];
}

/** A file's hunks and how many of them a person decided. */
export interface ChangesetFileCount {
  hunks: number;
  decided: number;
  accepted: number;
  rejected: number;
}

export function changesetFileCount(file: ChangesetFileLike): ChangesetFileCount {
  const accepted = file.hunks.filter((h) => h.verdict === 'accepted').length;
  const rejected = file.hunks.filter((h) => h.verdict === 'rejected').length;
  return { hunks: file.hunks.length, decided: accepted + rejected, accepted, rejected };
}

/** A whole changeset: its files and lines (the header), its hunks and verdicts (the footer and Apply). */
export interface ChangesetCount extends ChangesetFileCount {
  files: number;
  added: number;
  removed: number;
  /** Files with at least one accepted hunk ("Applied 4 of 5 hunks in 4 files"). */
  acceptedFiles: number;
}

export function changesetCount(files: readonly ChangesetFileLike[]): ChangesetCount {
  const each = files.map(changesetFileCount);
  const sum = (key: keyof ChangesetFileCount) => each.reduce((n, c) => n + c[key], 0);
  return {
    files: files.length,
    added: files.reduce((n, f) => n + f.added, 0),
    removed: files.reduce((n, f) => n + f.removed, 0),
    hunks: sum('hunks'),
    decided: sum('decided'),
    accepted: sum('accepted'),
    rejected: sum('rejected'),
    acceptedFiles: each.filter((c) => c.accepted > 0).length,
  };
}

/** Gives a hunk its verdict, or takes it back (`verdict` undefined: Undo). */
export function decideHunk<T extends ChangesetFileLike>(files: readonly T[], hunkId: string, verdict?: HunkVerdict): T[] {
  return files.map((f) => (f.hunks.some((h) => h.id === hunkId) ? { ...f, hunks: f.hunks.map((h) => (h.id === hunkId ? { ...h, verdict } : h)) } : f));
}

/** Reject the rest: every hunk without a verdict is rejected. */
export function rejectUndecidedHunks<T extends ChangesetFileLike>(files: readonly T[]): T[] {
  return files.map((f) => ({ ...f, hunks: f.hunks.map((h) => (h.verdict ? h : { ...h, verdict: 'rejected' as const })) }));
}

/** Trust Levels: how far an agent may go with one action. */
export type TrustLevel = 'ask' | 'risky' | 'auto';
export type TrustRisk = 'safe' | 'risky' | 'destructive';

export interface TrustActionLike {
  id: string;
  risk?: TrustRisk;
  /** Set by an admin: the action always asks and its level cannot change. */
  locked?: boolean;
}

export const TRUST_LEVELS: readonly TrustLevel[] = ['ask', 'risky', 'auto'];

/** The levels a person may pick for an action: a locked one keeps Ask first only. */
export function trustLevelEnabled(action: TrustActionLike, level: TrustLevel): boolean {
  return !action.locked || level === 'ask';
}

/** A risky or destructive action set to Just do it runs without anyone seeing it first: the card warns. */
export function trustLevelWarns(action: TrustActionLike, level: TrustLevel): boolean {
  return level === 'auto' && (action.risk ?? 'safe') !== 'safe';
}

/** The actions whose level differs from the saved one, in the actions' order. */
export function trustLevelChanges(actions: readonly TrustActionLike[], saved: Readonly<Record<string, TrustLevel>>, levels: Readonly<Record<string, TrustLevel>>): string[] {
  return actions.filter((a) => (levels[a.id] ?? saved[a.id]) !== saved[a.id]).map((a) => a.id);
}

/**
 * The level an arrow key moves to inside one action's levels, as in a radio group: Right/Down next, Left/Up back,
 * wrapping and skipping levels the action may not take; Home and End the first and last it may. Null for other keys.
 */
export function trustLevelKeyTarget(action: TrustActionLike, current: TrustLevel, key: string): TrustLevel | null {
  const enabled = TRUST_LEVELS.filter((l) => trustLevelEnabled(action, l));
  if (!enabled.length) return null;
  if (key === 'Home') return enabled[0];
  if (key === 'End') return enabled[enabled.length - 1];
  const step = key === 'ArrowRight' || key === 'ArrowDown' ? 1 : key === 'ArrowLeft' || key === 'ArrowUp' ? -1 : 0;
  if (!step) return null;
  const i = Math.max(0, enabled.indexOf(current));
  return enabled[(i + step + enabled.length) % enabled.length];
}
