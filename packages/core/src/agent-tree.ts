// Agent Tree: an orchestrator and the sub-agents it started, as a tree. What a branch costs with everything under it,
// what the header counts, which branches a failure opens, and the connectors between a card and its sub-agents.

import { busPaths, measureAnchors, type Point } from './graph.ts';

export type TreeStatus = 'running' | 'done' | 'failed' | 'needs-you' | 'idle';

/** An agent in the tree: its own cost and the agents it started. */
export interface TreeAgentLike {
  id: string;
  status: TreeStatus;
  /** What this agent spent itself, without its sub-agents. */
  cost?: number;
  children?: readonly TreeAgentLike[];
}

/** Every agent of a tree, depth first, the root first. */
export function treeAgents<T extends TreeAgentLike>(root: T): T[] {
  const out: T[] = [];
  const walk = (agent: T) => {
    out.push(agent);
    for (const child of (agent.children ?? []) as T[]) walk(child);
  };
  walk(root);
  return out;
}

/** What a branch costs: the agent and everything under it. */
export function treeCost(agent: TreeAgentLike): number {
  return (agent.cost ?? 0) + (agent.children ?? []).reduce((sum, child) => sum + treeCost(child), 0);
}

/** What a folded branch hides: how many agents are under it and what they cost. */
export function treeBelow(agent: TreeAgentLike): { agents: number; cost: number } {
  const children = agent.children ?? [];
  return {
    agents: children.reduce((sum, child) => sum + treeAgents(child).length, 0),
    cost: children.reduce((sum, child) => sum + treeCost(child), 0),
  };
}

/** A failure to act on: the agent failed and none of its sub-agents did (else it failed because of them). */
export const treeRootFailure = (agent: TreeAgentLike) => agent.status === 'failed' && !(agent.children ?? []).some((child) => child.status === 'failed');

/**
 * The header's counts: agents in all, how many run or need you, the failures to act on (see `treeRootFailure`),
 * whether all are done, and the total cost.
 */
export function treeTotals(root: TreeAgentLike) {
  const all = treeAgents(root);
  const count = (status: TreeStatus) => all.filter((agent) => agent.status === status).length;
  return {
    agents: all.length,
    running: count('running'),
    needsYou: count('needs-you'),
    failed: all.filter(treeRootFailure).length,
    done: all.every((agent) => agent.status === 'done'),
    cost: treeCost(root),
  };
}

/** The agents that have one of `ids` somewhere under them: the branches to open so those agents show. */
export function treeAncestors(root: TreeAgentLike, ids: Iterable<string>): string[] {
  const wanted = new Set(ids);
  const out: string[] = [];
  const walk = (agent: TreeAgentLike): boolean => {
    let found = false;
    for (const child of agent.children ?? []) if (walk(child) || wanted.has(child.id)) found = true;
    if (found) out.push(agent.id);
    return found;
  };
  walk(root);
  return out;
}

/** The ids of the failed agents (a failure opens every branch above it). */
export function treeFailed(root: TreeAgentLike): string[] {
  return treeAgents(root)
    .filter((agent) => agent.status === 'failed')
    .map((agent) => agent.id);
}

/** The connectors under one open card: one SVG path, and the dot where they leave the orchestrator. */
export interface TreeLinks {
  d: string;
  dot?: Point;
}

/** Where the bus under the orchestrator runs (from the top of its links row), and the rail beside stacked sub-agents. */
export const TREE_BUS = 12;
export const TREE_RAIL = 10;

/**
 * Measures the connectors of a rendered tree. Each open card with sub-agents has a links element
 * (`[data-links="<id>"]`): under the orchestrator a row its sub-agents hang from, beside any other card a rail down
 * the left of its stacked sub-agents. Cards are `[data-agent="<id>"]`. Returns the paths by card id, in each links
 * element's own coordinates.
 */
export function measureTreeLinks(body: Element | null, root: TreeAgentLike): Record<string, TreeLinks> {
  const out: Record<string, TreeLinks> = {};
  if (!body) return out;
  const cards = new Map<string, Element>();
  body.querySelectorAll('[data-agent]').forEach((el) => cards.set(el.getAttribute('data-agent') ?? '', el));
  const boxes = new Map<string, Element>();
  body.querySelectorAll('[data-links]').forEach((el) => boxes.set(el.getAttribute('data-links') ?? '', el));
  const join = (paths: { trunk: string; stubs: (string | null)[] }) => [paths.trunk, ...paths.stubs].filter(Boolean).join('');
  for (const agent of treeAgents(root)) {
    const box = boxes.get(agent.id);
    const card = cards.get(agent.id);
    const children = (agent.children ?? []).map((child) => cards.get(child.id)).filter((el): el is Element => el !== undefined);
    if (!box || !card || children.length === 0) continue;
    if (agent === root) {
      const [from] = measureAnchors(box, [card], 'bottom');
      out[agent.id] = { d: join(busPaths([from, ...measureAnchors(box, children, 'top')], { trunk: TREE_BUS, axis: 'x' })), dot: from };
    } else {
      const [from] = measureAnchors(box, [card], 'bottom');
      out[agent.id] = { d: join(busPaths([[TREE_RAIL, from[1]] as Point, ...measureAnchors(box, children, 'left')], { trunk: TREE_RAIL })) };
    }
  }
  return out;
}

/** Two measurements are the same drawing. */
export function sameTreeLinks(a: Record<string, TreeLinks> | null, b: Record<string, TreeLinks> | null): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}
