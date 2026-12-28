// Token Budget: a month's tokens, shared out among agents or teams.

export interface TokenBudgetItemLike {
  id: string;
  name: string;
  /** The team it counts towards in the Teams view. */
  team?: string;
  used: number;
  /** Its share of the month's tokens. */
  share: number;
}

/** Under the alert, past it, or over the whole share. */
export type TokenBudgetState = 'ok' | 'alert' | 'over';

/** How much of its share is used, in whole percent (more than 100 when it is over). */
export const tokenBudgetPercent = (used: number, share: number) => (share > 0 ? Math.round((used / share) * 100) : used > 0 ? 100 : 0);

/** `alert` is a percent of the share: a row turns at it, not after it. */
export function tokenBudgetState({ used, share }: { used: number; share: number }, alert: number): TokenBudgetState {
  if (used > share) return 'over';
  return share > 0 && (used / share) * 100 >= alert ? 'alert' : 'ok';
}

/** The month's end at today's pace: the tokens so far, spread over the days so far, times all its days. */
export function tokenBudgetPace(used: number, day: number, days: number, budget: number): { total: number; over: number } {
  const total = day > 0 ? (used / day) * days : used;
  return { total, over: Math.max(0, total - budget) };
}

/** The items by the share they have used, the fullest first. */
export const tokenBudgetOrder = <T extends { used: number; share: number }>(items: readonly T[]): T[] => {
  const fill = (i: T) => (i.share > 0 ? i.used / i.share : i.used > 0 ? Infinity : 0);
  return [...items].sort((a, b) => (fill(a) === fill(b) ? 0 : fill(b) - fill(a)));
};

/** The items summed per team, in the order the teams first come; an item without a team is left out. */
export function tokenBudgetTeams(items: readonly TokenBudgetItemLike[]): { id: string; name: string; agents: number; used: number; share: number }[] {
  const teams = new Map<string, { id: string; name: string; agents: number; used: number; share: number }>();
  for (const { team, used, share } of items) {
    if (team === undefined) continue;
    const sum = teams.get(team) ?? { id: team, name: team, agents: 0, used: 0, share: 0 };
    teams.set(team, { ...sum, agents: sum.agents + 1, used: sum.used + used, share: sum.share + share });
  }
  return [...teams.values()];
}

/** How many rows are past the alert, those over their share among them. */
export function tokenBudgetPast(items: readonly { used: number; share: number }[], alert: number): { past: number; over: number } {
  const states = items.map((i) => tokenBudgetState(i, alert));
  return { past: states.filter((s) => s !== 'ok').length, over: states.filter((s) => s === 'over').length };
}

/** The pace in one decimal of the month's own unit: 5.72M and 220k over a 5.5M month read "5.7M" and "0.2M". */
export function formatTokenPace(tokens: number, budget: number): string {
  const [size, unit] = budget >= 1e9 ? [1e9, 'B'] : budget >= 1e6 ? [1e6, 'M'] : budget >= 1e3 ? [1e3, 'k'] : [1, ''];
  return `${Math.round((tokens / size) * 10) / 10}${unit}`;
}
