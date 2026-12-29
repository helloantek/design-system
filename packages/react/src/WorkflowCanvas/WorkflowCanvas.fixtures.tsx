import type { WorkflowStepState } from '@helloantek/ds-core';
import { RiFlashlightLine, RiGitBranchLine, RiMailSendLine, RiSlackFill, RiSparkling2Fill } from '@remixicon/react';
import { useEffect, useRef, useState } from 'react';
import { Button } from '../Button';
import { WorkflowCanvas, type WorkflowLink, type WorkflowStatus, type WorkflowStep } from './WorkflowCanvas';

// Figma's Workflow Canvas sample (8302:17760): new support tickets get drafted replies, sent by mail and posted in
// Slack; when the model hits its rate limit, Plan B hands the rest to a backup model.

export const TICKET_STEPS: WorkflowStep[] = [
  { id: 'trig', kind: 'Trigger', icon: <RiFlashlightLine />, title: '12 new tickets', description: 'Every 5 minutes', detail: '12 new tickets: checked every 5 minutes' },
  { id: 'ai', kind: 'AI step', icon: <RiSparkling2Fill />, title: 'Draft replies', description: 'Sonnet 5.6', detail: 'Draft replies: Sonnet 5.6 writes one reply per ticket' },
  { id: 'cond', kind: 'Condition', icon: <RiGitBranchLine />, title: 'All answered?', description: 'Per ticket', detail: 'All answered?: tickets with a draft go on, the rest take Plan B' },
  { id: 'send', kind: 'Action', icon: <RiMailSendLine />, title: 'Send replies', description: 'From support@', detail: 'Send replies: mailed from support@acme.com' },
  { id: 'post', kind: 'Action', icon: <RiSlackFill />, title: 'Post in Slack', description: 'To #support', detail: 'Post in Slack: a summary of what was answered' },
  { id: 'backup', kind: 'AI step', icon: <RiSparkling2Fill />, title: 'Backup model', description: 'Gemini 4', detail: 'Backup model: Gemini 4 drafts what Sonnet 5.6 could not' },
  { id: 'rest', kind: 'Action', icon: <RiMailSendLine />, title: 'Send the rest', description: 'From support@', detail: 'Send the rest: mailed from support@acme.com' },
];

export const TICKET_LINKS: WorkflowLink[] = [
  { from: 'trig', to: 'ai' },
  { from: 'ai', to: 'cond' },
  { from: 'cond', to: 'send', label: 'Yes' },
  { from: 'send', to: 'post' },
  { from: 'cond', to: 'backup', label: 'No' },
  { from: 'backup', to: 'rest' },
];

export type TicketState = 'finished' | 'running' | 'stopped' | 'planb';

const done = (...ids: string[]) => Object.fromEntries(ids.map((id) => [id, 'done'])) as Record<string, WorkflowStepState>;

const DRAWN: Record<TicketState, { status: WorkflowStatus; states: Record<string, WorkflowStepState>; text: string; ai: string; backup?: string }> = {
  finished: { status: 'live', states: { ...done('trig', 'ai', 'cond', 'send', 'post'), backup: 'skipped', rest: 'skipped' }, text: 'Finished in 3.5 s · 12 of 12 tickets answered', ai: '12 of 12 done' },
  running: { status: 'running', states: { trig: 'done', ai: 'running' }, text: 'Drafting replies · 7 of 12 so far', ai: '7 of 12 done' },
  stopped: { status: 'stopped', states: { trig: 'done', ai: 'failed' }, text: 'Sonnet 5.6 hit its rate limit after 7 tickets', ai: 'Rate limit at 7' },
  planb: { status: 'live', states: done('trig', 'ai', 'cond', 'send', 'post', 'backup', 'rest'), text: 'Finished in 4.1 s · 12 of 12 tickets answered', ai: '7 of 12 done', backup: '5 of 5 done' },
};

const BACKUP_DETAIL = 'Backup model: Gemini 4 answered 5 of 5 in 1.2 s';

const withText = (texts: Record<string, string | undefined>, details: Record<string, string | undefined> = {}) =>
  TICKET_STEPS.map((step) => ({ ...step, description: texts[step.id] ?? step.description, detail: details[step.id] ?? step.detail }));

/** Figma's four states, as they are drawn. */
export function TicketReplies({ state = 'finished' }: { state?: TicketState }) {
  const drawn = DRAWN[state];
  return (
    <WorkflowCanvas
      name="Ticket replies"
      description="Answers new support tickets"
      status={drawn.status}
      steps={withText({ ai: drawn.ai, backup: drawn.backup }, { backup: BACKUP_DETAIL })}
      links={TICKET_LINKS}
      states={drawn.states}
      statusText={drawn.text}
      defaultPlanB={state === 'planb'}
      defaultSelected={state === 'planb' ? 'backup' : null}
      retryLabel="Retry 5 tickets"
    />
  );
}

interface Frame {
  states: Record<string, WorkflowStepState>;
  texts: Record<string, string>;
  footer: string;
}

const TICKETS = 12;
const LIMIT = 7;

/** The frames of one run, from `start` tickets already drafted: the model stops at the limit unless it is lifted. */
function runFrames(start: number, limited: boolean, planB: boolean): { frames: Frame[]; stopped: boolean } {
  const frames: Frame[] = [];
  const stop = limited && start < LIMIT ? LIMIT : TICKETS;
  for (let n = start; n <= stop; n++) frames.push({ states: { trig: 'done', ai: 'running' }, texts: { ai: `${n} of ${TICKETS} done` }, footer: `Drafting replies · ${n} of ${TICKETS} so far` });
  if (stop < TICKETS && !planB) {
    frames.push({ states: { trig: 'done', ai: 'failed' }, texts: { ai: `Rate limit at ${LIMIT}` }, footer: `Sonnet 5.6 hit its rate limit after ${LIMIT} tickets` });
    return { frames, stopped: true };
  }
  const ai = { ai: `${stop} of ${TICKETS} done` };
  const base = done('trig', 'ai');
  frames.push({ states: { ...base, cond: 'running' }, texts: ai, footer: 'Checking which tickets have a reply' });
  if (stop === TICKETS) {
    const skip = { backup: 'skipped', rest: 'skipped' } as const;
    frames.push({ states: { ...base, cond: 'done', send: 'running', ...skip }, texts: ai, footer: `Sending ${TICKETS} replies` });
    frames.push({ states: { ...base, cond: 'done', send: 'done', post: 'running', ...skip }, texts: ai, footer: 'Posting in #support' });
    frames.push({ states: { ...done('trig', 'ai', 'cond', 'send', 'post'), ...skip }, texts: ai, footer: '' });
    return { frames, stopped: false };
  }
  const rest = TICKETS - stop;
  for (let n = 0; n <= rest; n++)
    frames.push({
      states: { ...base, cond: 'done', send: n === 0 ? 'running' : 'done', post: n === 0 ? 'idle' : n === rest ? 'done' : 'running', backup: 'running' },
      texts: { ...ai, backup: `${n} of ${rest} done` },
      footer: `Plan B: Gemini 4 drafting ${n} of ${rest}`,
    });
  frames.push({ states: { ...done('trig', 'ai', 'cond', 'send', 'post', 'backup'), rest: 'running' }, texts: { ...ai, backup: `${rest} of ${rest} done` }, footer: `Sending the other ${rest} replies` });
  frames.push({ states: done('trig', 'ai', 'cond', 'send', 'post', 'backup', 'rest'), texts: { ...ai, backup: `${rest} of ${rest} done` }, footer: '' });
  return { frames, stopped: false };
}

const seconds = (ms: number) => `${(ms / 1000).toFixed(1)} s`;

/**
 * The workflow live: Run drafts the 12 tickets one by one until Sonnet 5.6 hits its rate limit at 7, and the run
 * stops; Retry sends the other 5 once the limit lifts. With Plan B on, the backup model answers them in the same run.
 * Lift the rate limit to see a clean run. Drag steps around and Tidy up puts them back; click a step to see what it did.
 */
export function LiveWorkflowCanvas({ stepMs = 350 }: { stepMs?: number }) {
  const [status, setStatus] = useState<WorkflowStatus>('live');
  const [frame, setFrame] = useState<Frame>({ states: {}, texts: {}, footer: 'Waiting for new tickets · runs every 5 minutes' });
  const [limited, setLimited] = useState(true);
  const [planB, setPlanB] = useState(false);
  const [backupDetail, setBackupDetail] = useState<string | undefined>(undefined);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const play = (start: number, limit: boolean) => {
    clearTimeout(timer.current);
    const { frames, stopped } = runFrames(start, limit, planB);
    const backupFrames = frames.filter((f) => f.states.backup === 'running').length;
    setStatus('running');
    setBackupDetail(undefined);
    const show = (index: number) => {
      const next = frames[index];
      const last = index === frames.length - 1;
      if (last && !stopped) {
        setFrame({ ...next, footer: `Finished in ${seconds(frames.length * stepMs)} · ${TICKETS} of ${TICKETS} tickets answered` });
        if (backupFrames) setBackupDetail(`Backup model: Gemini 4 answered ${TICKETS - LIMIT} of ${TICKETS - LIMIT} in ${seconds(backupFrames * stepMs)}`);
        setStatus('live');
        return;
      }
      setFrame(next);
      if (last) {
        setStatus('stopped');
        return;
      }
      timer.current = setTimeout(() => show(index + 1), stepMs);
    };
    show(0);
  };

  return (
    <div style={{ display: 'grid', gap: 12 }}>
      <WorkflowCanvas
        name="Ticket replies"
        description="Answers new support tickets"
        status={status}
        steps={withText(frame.texts, { backup: backupDetail })}
        links={TICKET_LINKS}
        states={frame.states}
        statusText={frame.footer}
        planB={planB}
        onPlanBChange={setPlanB}
        onRun={() => play(0, limited)}
        retryLabel={`Retry ${TICKETS - LIMIT} tickets`}
        onRetry={() => play(LIMIT, false)}
      />
      <div style={{ display: 'flex', gap: 8 }}>
        <Button variant="outline" size="sm" aria-pressed={!limited} disabled={status === 'running'} onClick={() => setLimited(!limited)}>
          {limited ? 'Lift the rate limit' : 'Bring back the rate limit'}
        </Button>
      </div>
    </div>
  );
}
