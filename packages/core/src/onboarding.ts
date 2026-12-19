// Onboarding checklists (Sort UI 2.0 Patterns, stage 7): Progress Tracker (6703:10216), Setup Guide (6711:10320) and
// Tips Panel (6721:10510). How far a list has got, which step comes next, which tasks are ready or still locked, which
// group stands open, and what a panel of tips shows.

export interface OnboardingStepLike {
  id: string;
}

export interface OnboardingGroupLike {
  id: string;
  tasks: readonly OnboardingStepLike[];
}

/** How many of `steps` are done, of how many. */
export function stepsDone(steps: readonly OnboardingStepLike[], done: readonly string[]): { done: number; total: number } {
  return { done: steps.filter((s) => done.includes(s.id)).length, total: steps.length };
}

/** The first step not done yet (it offers Start), or `null` when every step is done. */
export function nextStep(steps: readonly OnboardingStepLike[], done: readonly string[]): string | null {
  return steps.find((s) => !done.includes(s.id))?.id ?? null;
}

/** A task in a group: done, ready (the first one not done) or locked (after a task not done yet). */
export type GuideTaskState = 'done' | 'ready' | 'locked';

/** The state of each task of a group, in order: each task unlocks the next. */
export function guideTaskStates(group: OnboardingGroupLike, done: readonly string[]): GuideTaskState[] {
  let open = true;
  return group.tasks.map((t) => {
    if (done.includes(t.id)) return 'done';
    if (open) {
      open = false;
      return 'ready';
    }
    return 'locked';
  });
}

/** A group is done when all its tasks are. */
export const guideGroupDone = (group: OnboardingGroupLike, done: readonly string[]) => group.tasks.every((t) => done.includes(t.id));

/** The groups that count (not hidden in Edit), and their tasks done of all. */
export function guideProgress<G extends OnboardingGroupLike>(groups: readonly G[], done: readonly string[], hidden: readonly string[] = []) {
  const shown = groups.filter((g) => !hidden.includes(g.id));
  const tasks = shown.flatMap((g) => g.tasks);
  return { groups: shown, ...stepsDone(tasks, done) };
}

/** The group that opens by itself: the first shown one not done yet, or `null` when all are. */
export function guideOpenGroup(groups: readonly OnboardingGroupLike[], done: readonly string[], hidden: readonly string[] = []): string | null {
  return groups.find((g) => !hidden.includes(g.id) && !guideGroupDone(g, done))?.id ?? null;
}

/** The tips the panel shows (the first `limit`, taken or not), how many wait below, and how many are taken. */
export function tipsShown<T extends OnboardingStepLike>(tips: readonly T[], taken: readonly string[], limit = 6) {
  return { shown: tips.slice(0, limit), more: Math.max(0, tips.length - limit), ...stepsDone(tips, taken) };
}

/** Adds or removes one id (a step done, a tip taken, a group hidden), keeping the list's order. */
export function toggleId(list: readonly string[], id: string, on = !list.includes(id)): string[] {
  const without = list.filter((x) => x !== id);
  return on ? [...without, id] : without;
}
