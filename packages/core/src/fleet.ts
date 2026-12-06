// Agent Fleet: what a lead agent's footer says about its sub-agents, and the connectors from an opened agent to them.

/** Where an agent stands: it runs, it is done, it failed or it waits for you. */
export type FleetStatus = 'running' | 'done' | 'failed' | 'needs-you';

export interface FleetRollupLabels {
  needYou: (count: number) => string;
  failed: (count: number) => string;
  runningOf: (running: number, total: number) => string;
  allDone: (total: number) => string;
}

/**
 * Sums up a lead agent's sub-agents: how many need you, else how many failed, else how many run, else that all are
 * done; with the status that colours it. Undefined without sub-agents.
 */
export function fleetRollup(subAgents: readonly { status: FleetStatus }[], labels: FleetRollupLabels): { status: FleetStatus; note: string } | undefined {
  if (subAgents.length === 0) return undefined;
  const count = (status: FleetStatus) => subAgents.filter((sub) => sub.status === status).length;
  if (count('needs-you') > 0) return { status: 'needs-you', note: labels.needYou(count('needs-you')) };
  if (count('failed') > 0) return { status: 'failed', note: labels.failed(count('failed')) };
  if (count('running') > 0) return { status: 'running', note: labels.runningOf(count('running'), subAgents.length) };
  return { status: 'done', note: labels.allDone(subAgents.length) };
}

/** The connectors from an opened agent to its sub-agents, in the links column's coordinates (half pixels). */
export interface FleetLinks {
  /** The opened agent's middle. */
  from: number;
  /** Each sub-agent's middle. */
  to: number[];
  /** The links column's width. */
  width: number;
}

const TRUNK = 10;
const ELBOW = 8;
const half = (value: number) => Math.round(value * 2) / 2;

/** The SVG paths: a stub from the opened agent to the trunk, then one per sub-agent with a rounded elbow. */
export function fleetPaths({ from, to, width }: FleetLinks): string[] {
  return [
    `M0 ${from}H${TRUNK}`,
    ...to.map((y) => {
      const turn = Math.min(ELBOW, Math.abs(y - from));
      if (turn < 1) return `M${TRUNK} ${y}H${width}`;
      const dir = y > from ? 1 : -1;
      return `M${TRUNK} ${from}V${y - dir * turn}Q${TRUNK} ${y} ${TRUNK + turn} ${y}H${width}`;
    }),
  ];
}

/** Two measurements are the same drawing. */
export function sameFleetLinks(a: FleetLinks | null, b: FleetLinks | null): boolean {
  return a === b || (a !== null && b !== null && a.from === b.from && a.width === b.width && a.to.join() === b.to.join());
}

/**
 * Measures the connectors in a rendered fleet body: the middle of the opened agent (`from`, an element) and of each
 * sub-agent (`to`) relative to the links column. Null when the column is missing.
 */
export function measureFleetLinks(column: Element | null, from: Element | null, to: Iterable<Element>): FleetLinks | null {
  if (!column || !from) return null;
  const box = column.getBoundingClientRect();
  const middle = (el: Element) => {
    const rect = el.getBoundingClientRect();
    return half(rect.top + rect.height / 2 - box.top);
  };
  return { from: middle(from), to: [...to].map(middle), width: half(box.width) };
}
