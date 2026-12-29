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

// Tool Catalog, MCP Servers and Automation Card (stage 11, batch 2).

/** What a tool in a Tool Catalog can do: only read, only write, or both (then it has a Read / Read and write choice). */
export type ToolScope = 'read' | 'write' | 'both';
/** How much a tool that can do both may do. */
export type ToolGrant = 'read' | 'write';

/** Which tools are on, and how much each that can do both may do (`write` when left out). */
export interface ToolSettings {
  on: string[];
  access: Record<string, ToolGrant>;
}

/** Whether a tool, with these settings, can change data: it is on and writes, or may read and write. */
export function toolChangesData(tool: { id: string; scope: ToolScope }, settings: ToolSettings): boolean {
  if (!settings.on.includes(tool.id)) return false;
  return tool.scope === 'write' || (tool.scope === 'both' && (settings.access[tool.id] ?? 'write') === 'write');
}

/** Whether two settings switch on the same tools with the same access (for the tools that can do both). */
export function sameToolSettings(a: ToolSettings, b: ToolSettings, tools: { id: string; scope: ToolScope }[]): boolean {
  return tools.every((tool) => {
    const on = a.on.includes(tool.id);
    if (on !== b.on.includes(tool.id)) return false;
    return !on || tool.scope !== 'both' || (a.access[tool.id] ?? 'write') === (b.access[tool.id] ?? 'write');
  });
}

/** Whether a search finds a tool: every word of the query is in its name or its description, case ignored. */
export function toolMatches(tool: { name: string; description?: string }, query: string): boolean {
  const text = `${tool.name} ${tool.description ?? ''}`.toLowerCase();
  return query
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => text.includes(word));
}

/** A step of an automation: checked off, running now, still to run, the one that broke, or at rest (no run). */
export type AutomationStepState = 'done' | 'running' | 'waiting' | 'failed' | 'idle';

/**
 * The state of each of `count` steps: while step `running` runs, the ones before it are done and the ones after it
 * wait; when step `failed` broke, it is failed and the others rest. With neither, every step rests.
 */
export function automationStepStates(count: number, run: { running?: number; failed?: number } = {}): AutomationStepState[] {
  return Array.from({ length: count }, (_, i) => {
    if (run.failed !== undefined) return i === run.failed ? 'failed' : 'idle';
    if (run.running !== undefined) return i < run.running ? 'done' : i === run.running ? 'running' : 'waiting';
    return 'idle';
  });
}

/** The link from a step to the next one: lit up to the running step, red into the step that broke, plain otherwise. */
export function automationLinkState(states: AutomationStepState[], index: number): 'active' | 'failed' | 'idle' {
  const next = states[index + 1];
  return next === 'running' || next === 'done' ? 'active' : next === 'failed' ? 'failed' : 'idle';
}
