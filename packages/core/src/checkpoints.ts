// Agent Checkpoints: the line beside each checkpoint. The way to the current checkpoint is blue ("path"), the rest
// grey ("off"). After a rewind the new attempt branches out into a second lane, past the checkpoints it left.

export type CheckpointStatus = 'done' | 'running' | 'failed' | 'stopped';

export interface CheckpointNode {
  status?: CheckpointStatus;
  /** Left behind by a rewind: it stays, faded, on the old lane. */
  abandoned?: boolean;
}

export type CheckpointTone = 'path' | 'off';

export interface CheckpointLine {
  /** 0: the run's lane; 1: the new attempt after a rewind. */
  lane: 0 | 1;
  /** A small dot (path or off), or the current checkpoint's larger one (blue, or red when it failed). */
  dot: CheckpointTone | 'current' | 'failed';
  /** The line into the dot from above and on from it below, in its own lane. */
  up?: CheckpointTone;
  down?: CheckpointTone;
  /** A row left behind with the new attempt after it: the branch curves out past it (the first) or runs by. */
  branch?: { shape: 'curve' | 'through'; tone: CheckpointTone };
}

/** The current checkpoint: the last one not left behind or stopped. */
export function currentCheckpoint(nodes: CheckpointNode[]) {
  for (let i = nodes.length - 1; i >= 0; i--) if (!nodes[i].abandoned && nodes[i].status !== 'stopped') return i;
  return -1;
}

/** How to draw the line beside each checkpoint, with `current` (an index) as the end of the blue way. */
export function checkpointLines(nodes: CheckpointNode[], current = currentCheckpoint(nodes)): CheckpointLine[] {
  const firstAbandoned = nodes.findIndex((n) => n.abandoned);
  const lane = (i: number): 0 | 1 => (firstAbandoned >= 0 && i > firstAbandoned && !nodes[i].abandoned ? 1 : 0);
  const onPath = (i: number) => !nodes[i].abandoned && i <= current;
  // A segment is blue when it joins two blue checkpoints; a failed one is red, so the way into it is grey.
  const blue = (i: number) => onPath(i) && !(i === current && nodes[i].status === 'failed');
  const tone = (a: number, b: number): CheckpointTone => (blue(a) && blue(b) ? 'path' : 'off');
  const branchStart = nodes.findIndex((_, i) => lane(i) === 1);

  return nodes.map((node, i): CheckpointLine => {
    const own = lane(i);
    const line: CheckpointLine = {
      lane: own,
      dot: i === current ? (node.status === 'failed' ? 'failed' : 'current') : blue(i) ? 'path' : 'off',
    };
    if (i > 0 && lane(i - 1) === own) line.up = tone(i - 1, i);
    else if (own === 1 && i === branchStart) line.up = tone(firstAbandoned - 1 >= 0 ? firstAbandoned - 1 : i, i);
    const branchTone = branchStart >= 0 ? tone(firstAbandoned > 0 ? firstAbandoned - 1 : branchStart, branchStart) : 'off';
    // The checkpoint the new attempt branches from leads into the curve, so its line down takes the branch's tone.
    if (branchStart >= 0 && i === firstAbandoned - 1) line.down = branchTone;
    else if (i < nodes.length - 1 && lane(i + 1) === own) line.down = tone(i, i + 1);
    if (node.abandoned && branchStart > i) line.branch = { shape: i === firstAbandoned ? 'curve' : 'through', tone: branchTone };
    return line;
  });
}
