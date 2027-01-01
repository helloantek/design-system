// Agent Dock and Live Pill (Sort UI 2.0 Patterns, stage 12): the parts both adapters need. The order of the dock's
// rows, what its folded pill counts, which ring a running agent shows, and how far a Live Pill's run got.

/** Where a background agent is: working, waiting for you (a question with Approve and Deny), finished or failed. */
export type AgentDockStatus = 'running' | 'waiting' | 'done' | 'failed';

const ORDER: Record<AgentDockStatus, number> = { waiting: 0, running: 1, done: 2, failed: 3 };

/** The dock's rows: what needs you first, then what runs, what is done and what failed; each group keeps its order. */
export function agentDockOrder<T extends { status: AgentDockStatus }>(agents: readonly T[]): T[] {
  return agents
    .map((agent, i) => ({ agent, i }))
    .sort((a, b) => ORDER[a.agent.status] - ORDER[b.agent.status] || a.i - b.i)
    .map(({ agent }) => agent);
}

/** What the folded pill counts: "3 running", "1 needs you" (null when nothing waits), and both as one label. */
export function agentDockSummary(agents: readonly { status: AgentDockStatus }[]) {
  const running = agents.filter((a) => a.status === 'running').length;
  const waiting = agents.filter((a) => a.status === 'waiting').length;
  const done = agents.filter((a) => a.status === 'done').length;
  const failed = agents.filter((a) => a.status === 'failed').length;
  const lead = running ? `${running} running` : waiting ? '' : done + failed ? `${done + failed} finished` : 'No agents';
  const needs = waiting ? `${waiting} needs you` : null;
  return { running, waiting, done, failed, lead, needs, label: [lead, needs].filter(Boolean).join(' · ') };
}

/** The Remix progress ring (1–8 eighths) a running agent shows for its progress (0–1): 20% → 2, 62% → 5, 80% → 6. */
export const progressRing = (progress: number) => Math.min(8, Math.max(1, Math.round(progress * 8))) as 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

/** The rings of the folded pill: one per agent that needs you or runs, in the dock's order, at most `max`. */
export function agentDockRings<T extends { status: AgentDockStatus }>(agents: readonly T[], max = 4): T[] {
  return agentDockOrder(agents)
    .filter((a) => a.status === 'waiting' || a.status === 'running')
    .slice(0, max);
}

/** Where a Live Pill's run is: running, done, or stopped by you. */
export type LivePillState = 'running' | 'done' | 'stopped';
export type LivePillStepState = 'done' | 'running' | 'upcoming';

/**
 * How far a run got: the step it is on (1-based, "Step 2 of 3"), the share for its bars (the step it is on over the
 * steps, as Figma draws 2 of 3 at two thirds), and each step's state.
 */
export function livePillProgress(count: number, current: number, state: LivePillState = 'running') {
  const finished = state === 'done';
  const at = finished ? count : Math.min(Math.max(current, 0), count);
  const step = finished ? count : Math.min(at + 1, count);
  const states: LivePillStepState[] = Array.from({ length: count }, (_, i) => (finished || i < at ? 'done' : i === at && state === 'running' ? 'running' : 'upcoming'));
  return { step, count, share: count ? step / count : 0, text: `${step} of ${count}`, states };
}
