// Scheduled Runs logic shared by the adapters: how full a usage-limited session is, how tall a row of sessions
// stands, and Auto's placing of the tasks left to schedule.

export interface ScheduleTaskLike {
  id: string;
  /** How much of a session it needs, in percent. */
  share: number;
  /** The session it is placed in (its id); none while it waits to be scheduled. */
  session?: string;
}

export interface ScheduleSessionLike {
  id: string;
  /** Already over: nothing more goes in. */
  past?: boolean;
}

/** A task's share is high when it takes 80% of a session or more. */
export const scheduleShareHigh = (share: number) => share >= 80;

/** How full a session is: its tasks' shares added up, and how that reads. */
export function sessionUsage(tasks: readonly ScheduleTaskLike[], session: string) {
  const used = tasks.filter((t) => t.session === session).reduce((sum, t) => sum + t.share, 0);
  return { used, state: used > 100 ? ('over' as const) : used >= 90 ? ('full' as const) : used === 0 ? ('free' as const) : ('used' as const) };
}

/**
 * A row's height, as Sort UI 2.0 draws it: 135 px for rows of one task, 222 px for two, and 81 px more for each
 * further task in its fullest session.
 */
export const scheduleRowHeight = (most: number) => (most <= 1 ? 135 : 222 + (most - 2) * 81);

/**
 * Auto: places each task left to schedule into the first session it fits in (in the sessions' order, skipping past
 * ones), biggest first. Returns the tasks with their sessions, and the ones that did not fit anywhere.
 */
export function autoPlace<T extends ScheduleTaskLike>(tasks: readonly T[], sessions: readonly ScheduleSessionLike[]) {
  const placed = tasks.map((t) => ({ ...t }));
  const left = placed.filter((t) => !t.session).sort((a, b) => b.share - a.share);
  const unplaced: string[] = [];
  for (const task of left) {
    const target = sessions.find((s) => !s.past && sessionUsage(placed, s.id).used + task.share <= 100);
    if (target) task.session = target.id;
    else unplaced.push(task.id);
  }
  return { tasks: placed as T[], unplaced, moved: left.length - unplaced.length };
}
