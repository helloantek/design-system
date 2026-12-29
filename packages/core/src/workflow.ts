// Workflow Canvas (stage 11): an automation drawn as a graph of fixed-size steps linked left to right. Where Tidy up
// puts each step, the route and label of each link, and what a link shows from the step it leads to. The links are
// drawn with graph.ts's rounded paths.

import { LINK_RADIUS, roundedPath, type Point } from './graph.ts';

/** A step at rest (no run), running now, checked off, broken, or on a branch the run did not take. */
export type WorkflowStepState = 'idle' | 'running' | 'done' | 'failed' | 'skipped';

/** A link shows the step it leads to: blue into the running step, green into a done one, red into a broken one. */
export type WorkflowLinkState = 'idle' | 'active' | 'done' | 'failed' | 'skipped';

/** Where a step's box sits on the canvas: its top left corner, in CSS pixels. */
export interface WorkflowPosition {
  x: number;
  y: number;
}

export interface WorkflowLinkLike {
  from: string;
  to: string;
}

/** Sort UI 2.0's step box (120 × 82) and the spacing of Figma's Workflow Canvas. */
export const WORKFLOW_STEP = { width: 120, height: 82 } as const;

export interface WorkflowLayoutOptions {
  width?: number;
  height?: number;
  /** Between two columns (24). */
  gap?: number;
  /** After a step that branches, room for the Yes / No labels (72). */
  branchGap?: number;
  /** Between two rows (5). */
  rowGap?: number;
  /** The first column's left edge (16) and the first row's top (117). */
  left?: number;
  top?: number;
}

/**
 * Tidy up: each step in the column of its longest path from a trigger, left to right; a step that branches spreads
 * its next steps over the rows above and below its own (two branches: one row up, one down), and every other step stays in the row of the step before it.
 * Steps not linked from any other start a column of their own at the left. Returns each step's top left corner.
 */
export function workflowLayout(ids: readonly string[], links: readonly WorkflowLinkLike[], options: WorkflowLayoutOptions = {}): Record<string, WorkflowPosition> {
  const { width = WORKFLOW_STEP.width, height = WORKFLOW_STEP.height, gap = 24, branchGap = 72, rowGap = 5, left = 16, top = 117 } = options;
  const known = new Set(ids);
  const used = links.filter((link) => known.has(link.from) && known.has(link.to) && link.from !== link.to);
  const next = (id: string) => used.filter((link) => link.from === id).map((link) => link.to);
  const prev = (id: string) => used.filter((link) => link.to === id).map((link) => link.from);

  // Column: the longest path from a step nothing leads to (cycles are cut where they close).
  const column = new Map<string, number>();
  const depth = (id: string, seen: Set<string>): number => {
    if (column.has(id)) return column.get(id)!;
    if (seen.has(id)) return 0;
    seen.add(id);
    const before = prev(id).filter((p) => !seen.has(p));
    const value = before.length ? Math.max(...before.map((p) => depth(p, seen) + 1)) : 0;
    seen.delete(id);
    column.set(id, value);
    return value;
  };
  ids.forEach((id) => depth(id, new Set()));

  // Row: from the first step that leads to it; a branch spreads its next steps around the row it is in.
  const row = new Map<string, number>();
  const order = [...ids].sort((a, b) => column.get(a)! - column.get(b)! || ids.indexOf(a) - ids.indexOf(b));
  for (const id of order) {
    if (!row.has(id)) row.set(id, 0);
    const after = next(id).filter((n) => !row.has(n));
    after.forEach((n, i) => row.set(n, row.get(id)! + (after.length === 2 ? i * 2 - 1 : i - (after.length - 1) / 2)));
  }

  // x: columns side by side, a wider gap after a column with a step that branches.
  const columns = Math.max(0, ...column.values()) + 1;
  const xs: number[] = [];
  for (let c = 0, x = left; c < columns; c++) {
    xs.push(x);
    const branches = ids.some((id) => column.get(id) === c && next(id).length > 1);
    x += width + (branches ? branchGap : gap);
  }
  const out: Record<string, WorkflowPosition> = {};
  for (const id of ids) out[id] = { x: xs[column.get(id)!], y: top + row.get(id)! * (height + rowGap) };
  return out;
}

/**
 * A link from the right side of one step to the left side of the next: straight when they are level, else across
 * `bend` px, along, and across again, with rounded corners.
 */
export function workflowRoute(from: WorkflowPosition, to: WorkflowPosition, options: { width?: number; height?: number; bend?: number } = {}): Point[] {
  const { width = WORKFLOW_STEP.width, height = WORKFLOW_STEP.height, bend = 16 } = options;
  const start: Point = [from.x + width, Math.round(from.y + height / 2)];
  const stop: Point = [to.x, Math.round(to.y + height / 2)];
  if (Math.abs(start[1] - stop[1]) < 0.5) return [start, [stop[0], start[1]]];
  const turn = start[0] + bend;
  return [start, [turn, start[1]], [turn, stop[1]], stop];
}

/** The link as an SVG path (graph.ts's rounded corners, radius 8). */
export function workflowPath(points: readonly Point[]): string {
  return roundedPath(points, LINK_RADIUS);
}

/** Where a link's label (a 20 px badge) sits: above the link's last run, 32 px from where it leaves. */
export function workflowLabelAt(points: readonly Point[]): WorkflowPosition {
  const [start] = points;
  const stop = points[points.length - 1];
  return { x: start[0] + 32, y: stop[1] - 24 };
}

/** What a link shows, from the step it leads to. */
export function workflowLinkState(states: Readonly<Record<string, WorkflowStepState | undefined>>, to: string): WorkflowLinkState {
  const state = states[to] ?? 'idle';
  return state === 'running' ? 'active' : state;
}

/** Where a dragged step lands: moved by the pointer's travel, in whole pixels, kept inside the canvas. */
export function workflowDrag(start: WorkflowPosition, dx: number, dy: number, area: { width: number; height: number }, step: { width: number; height: number } = WORKFLOW_STEP): WorkflowPosition {
  const clamp = (value: number, max: number) => Math.round(Math.min(Math.max(value, 0), Math.max(0, max)));
  return { x: clamp(start.x + dx, area.width - step.width), y: clamp(start.y + dy, area.height - step.height) };
}

/** Two layouts put every step in the same place (Tidy up has nothing to do). */
export function sameLayout(a: Readonly<Record<string, WorkflowPosition>>, b: Readonly<Record<string, WorkflowPosition>>): boolean {
  const keys = Object.keys(a);
  return keys.length === Object.keys(b).length && keys.every((key) => b[key] && a[key].x === b[key].x && a[key].y === b[key].y);
}
