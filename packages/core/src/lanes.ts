// Agent Lanes: one lane per agent on a shared time axis. Where each block sits, the dashed hand-offs between blocks,
// each lane's status and the header's counts.

/** Where a block stands: done, still running, waiting for you, or failed. */
export type LaneBlockStatus = 'done' | 'running' | 'needs-you' | 'failed';
/** Where a lane stands, from its blocks: a block waits for you, failed or runs; otherwise the agent is idle. */
export type LaneStatus = 'needs-you' | 'failed' | 'running' | 'idle';

export interface LaneBlockTimes {
  id: string;
  status: LaneBlockStatus;
  /** When it started, in minutes ago. */
  start: number;
  /** When it ended, in minutes ago; none: it is still going (running, or waiting for you). */
  end?: number;
  /** The block it took over from (its id): a dashed hand-off links that block's end to this one's start. */
  from?: string;
}

export interface LaneBlockPlace {
  /** Its left edge and width, in percent of the time axis. */
  left: number;
  width: number;
  /** It reaches now. */
  open: boolean;
}

const r = (v: number) => Math.round(v * 1000) / 1000;
const clamp = (v: number, span: number) => Math.min(span, Math.max(0, v));

/** Where a block sits on a `span`-minute axis that ends now. */
export function laneBlockPlace(block: Pick<LaneBlockTimes, 'start' | 'end'>, span = 30): LaneBlockPlace {
  const start = clamp(block.start, span);
  const end = block.end === undefined ? 0 : clamp(block.end, span);
  return { left: r(((span - start) / span) * 100), width: r((Math.max(0, start - end) / span) * 100), open: block.end === undefined || end === 0 };
}

/** A lane's status, from its blocks: needs you before failed before running; idle otherwise. */
export function laneStatus(blocks: readonly Pick<LaneBlockTimes, 'status'>[]): LaneStatus {
  for (const status of ['needs-you', 'failed', 'running'] as const) if (blocks.some((block) => block.status === status)) return status;
  return 'idle';
}

/** How many lanes run, need you and failed. */
export function lanesSummary(lanes: readonly { blocks: readonly Pick<LaneBlockTimes, 'status'>[] }[]) {
  const statuses = lanes.map((lane) => laneStatus(lane.blocks));
  const count = (status: LaneStatus) => statuses.filter((s) => s === status).length;
  return { running: count('running'), needs: count('needs-you'), failed: count('failed') };
}

/**
 * The dashed hand-offs, in a `0 0 width rows×row` box: from the bottom of the block handed off (just inside its end)
 * down to the top of the block that took over (just inside its start); upwards when that block's lane is higher. Blocks
 * sit `inset` from a lane's top and are `height` tall; the box draws the axis `width` wide (Figma's 440).
 */
export function laneHandoffs(
  lanes: readonly { blocks: readonly LaneBlockTimes[] }[],
  { span = 30, width = 440, row = 40, inset = 7, height = 26 }: { span?: number; width?: number; row?: number; inset?: number; height?: number } = {},
): string[] {
  const where = new Map<string, { lane: number; block: LaneBlockTimes }>();
  lanes.forEach((lane, i) => lane.blocks.forEach((block) => where.set(block.id, { lane: i, block })));
  const x = (ago: number) => ((span - clamp(ago, span)) / span) * width;
  const paths: string[] = [];
  lanes.forEach((lane, i) =>
    lane.blocks.forEach((block) => {
      const source = block.from === undefined ? undefined : where.get(block.from);
      if (!source || source.lane === i) return;
      const x1 = r(x(source.block.end ?? 0) - 2);
      const x2 = r(x(block.start) + 4);
      const down = source.lane < i;
      const y1 = source.lane * row + (down ? inset + height : inset);
      const y2 = i * row + (down ? inset : inset + height);
      const my = r((y1 + y2) / 2);
      paths.push(`M${x1} ${y1}C${x1} ${my} ${x2} ${my} ${x2} ${y2}`);
    }),
  );
  return paths;
}
