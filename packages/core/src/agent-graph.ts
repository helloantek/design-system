// Agent Graph: agents and the tools they call as a network of placed nodes. The tiles' sizes, what the header counts and
// where a node's detail card opens.

export type GraphNodeKind = 'person' | 'agent' | 'tool';
export type GraphNodeStatus = 'running' | 'done' | 'needs-you' | 'failed' | 'idle';

export interface GraphNodeLike {
  id: string;
  kind: GraphNodeKind;
  status?: GraphNodeStatus;
  /** The agent that leads the others: a larger tile. */
  lead?: boolean;
}

/** Half a node's tile: 30 px for people and tools, 38 px for agents, 44 px for the lead. */
export function graphTileHalf(node: Pick<GraphNodeLike, 'kind' | 'lead'>): number {
  if (node.kind === 'agent') return node.lead ? 22 : 19;
  return 15;
}

/** The room a node's labels take under its tile (name, and an agent's model), with the gap before a link. */
export function graphLabelRoom(node: Pick<GraphNodeLike, 'kind'> & { model?: string }): number {
  return 2 + 20 + (node.kind === 'agent' && node.model ? 20 : 0) + 8;
}

/** The header's counts: agents, tools, and how many nodes need you or failed. */
export function graphTotals(nodes: readonly GraphNodeLike[]) {
  const count = (status: GraphNodeStatus) => nodes.filter((node) => node.status === status).length;
  return {
    agents: nodes.filter((node) => node.kind === 'agent').length,
    tools: nodes.filter((node) => node.kind === 'tool').length,
    needsYou: count('needs-you'),
    failed: count('failed'),
  };
}

/** The gap between a tile and its detail card. */
export const GRAPH_DETAIL_GAP = 13;

/**
 * Where a node's detail card opens: right of the tile and just below its middle; left of it when it would leave the
 * graph on the right, and above when the node sits in the lower part of the graph (the card's `bottom` then).
 */
export function graphDetailPlace(node: { x: number; y: number; half: number }, graph: { width: number; height: number }, cardWidth = 236) {
  const right = node.x + node.half + GRAPH_DETAIL_GAP;
  const left = right + cardWidth > graph.width ? Math.max(0, node.x - node.half - GRAPH_DETAIL_GAP - cardWidth) : right;
  const below = node.y <= graph.height * 0.75;
  return below ? { left, top: node.y + 24 } : { left, bottom: graph.height - node.y + 24 };
}
