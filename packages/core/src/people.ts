// Reaction Bar, Notification Stack and Profile Menu (Sort UI 2.0 patterns, stage 8): the counting both adapters share.

/** A reaction under a post: how many people gave it and whether you did. */
export interface ReactionLike {
  id: string;
  count: number;
  pressed?: boolean;
}

/** Gives or takes back your reaction `id`: it flips `pressed` and adds or removes your one from the count. */
export function toggleReaction<T extends ReactionLike>(reactions: readonly T[], id: string): T[] {
  return reactions.map((r) => (r.id === id ? { ...r, pressed: !r.pressed, count: Math.max(0, r.count + (r.pressed ? -1 : 1)) } : r));
}

/**
 * Which notice of a batch is in front: `remaining` are still waiting out of `total`. 3 of 3 waiting → 1, one dismissed
 * → 2. Null when the batch has only one notice (no counter then) or none is left.
 */
export function noticePosition(total: number, remaining: number): { index: number; total: number } | null {
  if (total <= 1 || remaining <= 0) return null;
  return { index: Math.min(total, total - remaining + 1), total };
}

/** The decorative cards drawn behind the front notice of a stack: one per notice waiting, at most two. */
export const noticesBehind = (remaining: number) => Math.max(0, Math.min(2, remaining - 1));

/** Where a profile's setup stands: `step` of `total` done; done at the last step. */
export function setupProgress(step: number, total: number): { step: number; total: number; done: boolean } {
  const t = Math.max(1, Math.round(total));
  const s = Math.min(t, Math.max(0, Math.round(step)));
  return { step: s, total: t, done: s >= t };
}
