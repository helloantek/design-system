// Tool Access Map: one agent with every tool it can reach around it. Which side a tool sits on, what the header counts
// and the links on both sides.

import { busPaths, measureAnchors, type BusTap, type Point } from './graph.ts';

/** `granted`: given to the agent for its task (left); `available`: it may use it but has not been asked to (right);
 * `denied`: it has no access (right, behind a dashed link). */
export type ToolAccess = 'granted' | 'available' | 'denied';

export interface ToolAccessLike {
  id: string;
  access: ToolAccess;
  /** How many times the agent called it. */
  calls?: number;
  /** It is being called right now, or its last call failed. */
  state?: 'calling' | 'failed';
}

/** The tools on the left (granted) and on the right (available, then denied), each in the order given. */
export function toolAccessSides<T extends ToolAccessLike>(tools: readonly T[]): { used: T[]; unused: T[] } {
  return {
    used: tools.filter((tool) => tool.access === 'granted'),
    unused: [...tools.filter((tool) => tool.access === 'available'), ...tools.filter((tool) => tool.access === 'denied')],
  };
}

/** The header's counts: tools the agent can reach of all of them, calls, and how many tools are called now or failed. */
export function toolAccessTotals(tools: readonly ToolAccessLike[]) {
  return {
    reachable: tools.filter((tool) => tool.access !== 'denied').length,
    total: tools.length,
    calls: tools.reduce((sum, tool) => sum + (tool.calls ?? 0), 0),
    calling: tools.filter((tool) => tool.state === 'calling').length,
    failed: tools.filter((tool) => tool.state === 'failed').length,
  };
}

/** The links on both sides of the agent, in each links column's own coordinates. */
export interface ToolAccessLinks {
  /** Left: the tools it was given, joined to the agent; `at` is each tool's anchor, in the order given. */
  used: { d: string; at: Point[] } | null;
  /** Right: the solid links to tools it may use, and a dashed stub to each tool it has no access to. */
  unused: { d: string; dashed: string; at: Point[] } | null;
}

/** Where the trunk runs in a 44 px links column. */
export const TOOL_ACCESS_TRUNK = 22;

/**
 * Measures the links of a rendered map: the agent card and the tool cards on each side (`used`; `unused`, each with
 * whether it is denied), relative to the two links columns.
 */
export function measureToolAccessLinks(
  columns: { used: Element | null; unused: Element | null },
  agent: Element | null,
  used: readonly Element[],
  unused: readonly { el: Element; denied: boolean }[],
): ToolAccessLinks {
  const out: ToolAccessLinks = { used: null, unused: null };
  if (!agent) return out;
  const join = (paths: { trunk: string; stubs: (string | null)[] }, keep: (index: number) => boolean) => [paths.trunk, ...paths.stubs.filter((_, i) => keep(i))].filter(Boolean).join('');
  if (columns.used && used.length > 0) {
    const at = measureAnchors(columns.used, used, 'right');
    const [hub] = measureAnchors(columns.used, [agent], 'left');
    out.used = { d: join(busPaths([...at, hub], { trunk: TOOL_ACCESS_TRUNK }), () => true), at };
  }
  if (columns.unused && unused.length > 0) {
    const at = measureAnchors(
      columns.unused,
      unused.map((tool) => tool.el),
      'left',
    );
    const [hub] = measureAnchors(columns.unused, [agent], 'right');
    const taps: BusTap[] = [{ at: hub }, ...at.map((point, i) => ({ at: point, detached: unused[i].denied }))];
    const paths = busPaths(taps, { trunk: TOOL_ACCESS_TRUNK });
    out.unused = {
      d: join(paths, (i) => !taps[i].detached),
      dashed: paths.stubs.filter((_, i) => taps[i].detached).filter(Boolean).join(''),
      at,
    };
  }
  return out;
}

/** Two measurements are the same drawing. */
export function sameToolAccessLinks(a: ToolAccessLinks | null, b: ToolAccessLinks | null): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}
