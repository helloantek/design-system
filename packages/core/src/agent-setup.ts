// Agent Card, Agent Gallery and Agent Builder (Sort UI 2.0 Patterns, stage 11): the parts both adapters need. Whether
// an agent takes work, which agents a category shows, and how far a run of steps has got.

/** An agent's state on its card. */
export type AgentStatus = 'ready' | 'working' | 'paused' | 'offline';

/** Whether an agent can be given work now: a paused or offline agent waits. */
export const agentTakesWork = (status: AgentStatus) => status === 'ready' || status === 'working';

/** Whether a gallery filtered to `category` (`all`, or a category's id) shows an agent. */
export const galleryShows = (agent: { category: string }, category: string) => category === 'all' || agent.category === category;

/** A step of a run: checked off, the one going on now, or still waiting. */
export type RunStepState = 'done' | 'running' | 'waiting';

/**
 * The state of each of `count` steps while step `current` runs: the ones before it are done, the ones after it wait.
 * `current` at `count` or past it means every step is done; below 0, none has started.
 */
export function runStepStates(count: number, current: number): RunStepState[] {
  return Array.from({ length: count }, (_, i) => (i < current ? 'done' : i === current ? 'running' : 'waiting'));
}

/** "127 / 1,000": how much of a limit some text takes, and whether it is over. */
export function textCount(length: number, limit: number): { text: string; over: boolean } {
  return { text: `${length.toLocaleString('en-US')} / ${limit.toLocaleString('en-US')}`, over: length > limit };
}
