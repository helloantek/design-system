// Delegate Board: hand tasks to agents by dragging them (or picking them up with the keyboard). When an agent will be
// free once it takes a task, and which agent the arrow keys move to while a task is picked up.

/** A clock time "13:17" plus `minutes`, as "13:29" (wrapping past midnight). Not a time: returned as given. */
export function delegateBusyUntil(time: string, minutes: number): string {
  const match = /^(\d{1,2}):(\d{2})$/.exec(time.trim());
  if (!match || !Number.isFinite(minutes)) return time;
  const total = (((Number(match[1]) * 60 + Number(match[2]) + Math.round(minutes)) % 1440) + 1440) % 1440;
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}

/**
 * The agent a key moves to from `index` among `count` agents while a task is picked up: Up and Down (Left and Right)
 * one at a time, stopping at the ends; Home and End to the first and last. Null: the key does not move.
 */
export function delegateKeyTarget(index: number, key: string, count: number): number | null {
  if (count <= 0) return null;
  switch (key) {
    case 'ArrowDown':
    case 'ArrowRight':
      return Math.min(count - 1, index + 1);
    case 'ArrowUp':
    case 'ArrowLeft':
      return Math.max(0, index - 1);
    case 'Home':
      return 0;
    case 'End':
      return count - 1;
    default:
      return null;
  }
}
