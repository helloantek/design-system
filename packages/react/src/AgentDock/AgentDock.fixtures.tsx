import { RiCalendarLine } from '@remixicon/react';
import { useEffect, useState, type ReactNode } from 'react';
import { Avatar } from '../Avatar';
import { AgentDock, LivePill, type AgentDockAgent, type LivePillState } from './AgentDock';

// Shared by the stories, the Figma visual renderer and (copied) the Angular stories: Figma's Agent Dock frames.
export const AGENTS: AgentDockAgent[] = [
  { id: 'invoice', name: 'Invoice agent', status: 'waiting', step: 'Pay £555.00 to Northwind Trade today?', time: 'now' },
  { id: 'research', name: 'Research agent', status: 'running', step: 'Reading 21 of 34 sources', progress: 0.62, shimmer: true },
  { id: 'inbox', name: 'Inbox triage', status: 'running', step: 'Sorting 40 new emails', progress: 0.2 },
  { id: 'release', name: 'Release notes', status: 'done', step: 'Draft ready for v2.80', time: '2 min ago' },
  { id: 'crm', name: 'CRM sync', status: 'failed', step: 'HubSpot sign-in expired', time: '5 min ago' },
];
/** Folded: one waits, three run. */
export const FOLDED: AgentDockAgent[] = [
  AGENTS[0],
  AGENTS[1],
  AGENTS[2],
  { id: 'release', name: 'Release notes', status: 'running', step: 'Writing the draft', progress: 0.74 },
];
/** After Approve and Clear done: the rows re-sort and a finished ring turns into a check. */
export const APPROVED: AgentDockAgent[] = [
  { id: 'invoice', name: 'Invoice agent', status: 'running', step: 'Paying Northwind Trade', progress: 0.8, shimmer: true },
  { id: 'research', name: 'Research agent', status: 'running', step: 'Reading 25 of 34 sources', progress: 0.74 },
  { id: 'inbox', name: 'Inbox triage', status: 'done', step: '40 emails sorted into 5 folders', time: 'now' },
];
const noop = () => {};
const handlers = { onApprove: noop, onDeny: noop, onOpen: noop, onRetry: noop, onClearDone: noop };

/** Figma's App corner: the dock sits in the corner of a page. */
export const Corner = ({ children }: { children: ReactNode }) => (
  <div style={{ alignItems: 'flex-end', background: 'var(--ds-muted)', borderRadius: 'var(--ds-radius-xl)', boxSizing: 'border-box', display: 'flex', height: 160, justifyContent: 'flex-end', padding: 16, width: 400 }}>{children}</div>
);

/** Figma's Agent Dock frames, as still moments. */
export function Dock({ moment }: { moment: 'folded' | 'open' | 'approved' }) {
  if (moment === 'folded')
    return (
      <Corner>
        <AgentDock agents={FOLDED} {...handlers} />
      </Corner>
    );
  return <AgentDock agents={moment === 'open' ? AGENTS : APPROVED} defaultOpen {...handlers} />;
}

/** The dock live: agents move along; Approve lets the invoice agent pay, Retry runs CRM sync again, Clear done clears. */
export function LiveAgentDock() {
  const [agents, setAgents] = useState<AgentDockAgent[]>(AGENTS);
  useEffect(() => {
    const timer = setInterval(() => {
      setAgents((list) =>
        list.map((a) => {
          if (a.status !== 'running') return { ...a, shimmer: false };
          const progress = Math.min(1, (a.progress ?? 0) + 0.06);
          if (progress >= 1) return { ...a, status: 'done', progress: undefined, shimmer: false, time: 'now', step: a.id === 'invoice' ? 'Paid £555.00 to Northwind Trade' : a.id === 'crm' ? 'HubSpot synced' : 'Finished' };
          return { ...a, progress, shimmer: a.id === 'research' || a.id === 'invoice' };
        }),
      );
    }, 1000);
    return () => clearInterval(timer);
  }, []);
  const set = (id: string, patch: Partial<AgentDockAgent>) => setAgents((list) => list.map((a) => (a.id === id ? { ...a, ...patch } : a)));
  return (
    <Corner>
      <AgentDock
        agents={agents}
        onApprove={(id) => set(id, { status: 'running', step: 'Paying Northwind Trade', progress: 0.7, shimmer: true })}
        onDeny={(id) => set(id, { status: 'done', step: 'Payment skipped', time: 'now' })}
        onRetry={(id) => set(id, { status: 'running', step: 'Signing in to HubSpot', progress: 0.1, shimmer: true })}
        onOpen={noop}
        onClearDone={() => setAgents((list) => list.filter((a) => a.status !== 'done' && a.status !== 'failed'))}
      />
    </Corner>
  );
}

export const TASK = "Move Thursday's visits to Friday";
export const STEPS = ['Find the 3 visits on Thursday', 'Ask patients for a Friday slot', 'Book the new times and send texts'];

/** Figma's App header: the Live Pill sits between the page's name and the avatar. */
export const AppHeader = ({ children }: { children: ReactNode }) => (
  <div style={{ alignItems: 'center', background: 'var(--ds-card)', borderRadius: 'var(--ds-radius-xl)', boxShadow: 'inset 0 0 0 1px var(--ds-border)', boxSizing: 'border-box', color: 'var(--ds-foreground)', display: 'flex', gap: 12, padding: '9px 17px', width: 600 }}>
    <RiCalendarLine aria-hidden style={{ flex: 'none', height: 20, width: 20 }} />
    <span style={{ fontFamily: 'var(--ds-font-sans)', fontSize: 'var(--ds-text-sm)', fontWeight: 'var(--ds-font-weight-medium)', letterSpacing: '-0.005em', lineHeight: 'var(--ds-text-sm--line-height)' }}>Clinic schedule</span>
    <span style={{ flex: '1 1 0' }} />
    {children}
    <span style={{ flex: '1 1 0' }} />
    <Avatar initials="RP" name="Riley Park" />
  </div>
);

/** Figma's Live Pill frames, as still moments. */
export function Pill({ moment }: { moment: 'running' | 'open' | 'done' }) {
  const state: LivePillState = moment === 'done' ? 'done' : 'running';
  return (
    <div style={{ height: moment === 'open' ? 315 : undefined, width: 600 }}>
      <AppHeader>
        <LivePill agent="Front Desk" activity="Moving 3 visits" icon={<RiCalendarLine />} task={TASK} steps={STEPS} current={1} started="Front Desk · started 10:42" state={state} result="3 visits moved" defaultExpanded={moment === 'open'} onStop={noop} onOpen={noop} onUndo={noop} />
      </AppHeader>
    </div>
  );
}

/** The Live Pill live: the agent works through the steps; Stop ends it, Undo starts it again. */
export function LiveLivePill() {
  const [current, setCurrent] = useState(0);
  const [state, setState] = useState<LivePillState>('running');
  useEffect(() => {
    if (state !== 'running') return;
    const timer = setTimeout(() => (current + 1 >= STEPS.length ? setState('done') : setCurrent(current + 1)), 2500);
    return () => clearTimeout(timer);
  }, [current, state]);
  const restart = () => (setCurrent(0), setState('running'));
  return (
    <div style={{ height: 315, width: 600 }}>
      <AppHeader>
        <LivePill
          agent="Front Desk"
          activity="Moving 3 visits"
          icon={<RiCalendarLine />}
          task={TASK}
          steps={STEPS}
          current={current}
          started="Front Desk · started 10:42"
          state={state}
          result={state === 'done' ? '3 visits moved' : `Stopped after ${current} of ${STEPS.length}`}
          onStop={() => setState('stopped')}
          onOpen={noop}
          onUndo={restart}
        />
      </AppHeader>
    </div>
  );
}
