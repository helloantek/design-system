// Project Card (Sort UI 2.0 Patterns, 6464:7762): a ring with one segment per subtask, coloured by its status, and
// the number still open in the middle.

export type ProjectStatus = 'todo' | 'progress' | 'review' | 'done';

/** The statuses in the order the card lists them (filters, picker). */
export const PROJECT_STATUSES: readonly ProjectStatus[] = ['todo', 'progress', 'review', 'done'];

/** One segment of the ring: its subtask's status and its SVG path (an annular sector). */
export interface RingSegment {
  status: ProjectStatus;
  d: string;
}

const r2 = (v: number) => Math.round(v * 100) / 100;

/**
 * The ring's segments, one per subtask in order, clockwise from the top. As drawn: 30 px across, 3.3 px thick, the
 * segments 10.3° apart (fewer degrees when there are many, so a gap never takes more than a third of a segment). One
 * subtask is a whole ring; none is an empty list.
 */
export function projectRing(statuses: readonly ProjectStatus[], { size = 30, thickness = 3.3, gap = 10.3 } = {}): RingSegment[] {
  const n = statuses.length;
  const c = size / 2;
  const outer = size / 2;
  const inner = outer - thickness;
  if (n === 0) return [];
  if (n === 1) {
    const ring = (r: number) => `M${r2(c)} ${r2(c - r)}A${r2(r)} ${r2(r)} 0 1 1 ${r2(c - 0.001)} ${r2(c - r)}Z`;
    return [{ status: statuses[0], d: `${ring(outer)}${ring(inner)}` }];
  }
  const step = 360 / n;
  const g = Math.min(gap, step / 3);
  const point = (r: number, deg: number) => {
    const a = ((deg - 90) * Math.PI) / 180;
    return `${r2(c + r * Math.cos(a))} ${r2(c + r * Math.sin(a))}`;
  };
  return statuses.map((status, i) => {
    const a0 = i * step + g / 2;
    const a1 = (i + 1) * step - g / 2;
    const large = a1 - a0 > 180 ? 1 : 0;
    const d = `M${point(outer, a0)}A${r2(outer)} ${r2(outer)} 0 ${large} 1 ${point(outer, a1)}L${point(inner, a1)}A${r2(inner)} ${r2(inner)} 0 ${large} 0 ${point(inner, a0)}Z`;
    return { status, d };
  });
}

/** How many subtasks are still open (not done). */
export function projectOpen(statuses: readonly ProjectStatus[]) {
  return statuses.filter((s) => s !== 'done').length;
}

/** How many subtasks have each status. */
export function projectCounts(statuses: readonly ProjectStatus[]): Record<ProjectStatus, number> {
  const counts = { todo: 0, progress: 0, review: 0, done: 0 };
  for (const s of statuses) counts[s]++;
  return counts;
}
