/** What the relay needs to know about a handoff: the agent it goes to. */
export interface HandoffLike {
  id: string;
  /** The agent it is handed to; it comes from the agent before it in the relay. */
  to: string;
  /** Already passed on further: shown faded, and it cannot be moved. */
  past?: boolean;
}

/**
 * The handoff columns between the agents, in relay order: column i holds the handoffs from agent i to agent i + 1, in
 * the order given (latest on top). Handoffs to the first agent, or to an agent not in the relay, are left out.
 */
export function handoffColumns<T extends HandoffLike>(agentIds: readonly string[], handoffs: readonly T[]): T[][] {
  const columns = agentIds.slice(1).map(() => [] as T[]);
  for (const handoff of handoffs) {
    const index = agentIds.indexOf(handoff.to);
    if (index > 0) columns[index - 1]!.push(handoff);
  }
  return columns;
}

/** The agents a handoff can be given to: only further down the relay than the one it goes to now. None once past. */
export function handoffTargets(agentIds: readonly string[], handoff: HandoffLike): string[] {
  if (handoff.past) return [];
  const index = agentIds.indexOf(handoff.to);
  return index < 0 ? [] : agentIds.slice(index + 1);
}

/** Gives a handoff to another agent: it goes to that agent's column, on top (the latest). */
export function giveHandoff<T extends HandoffLike>(handoffs: readonly T[], id: string, to: string): T[] {
  const handoff = handoffs.find((h) => h.id === id);
  if (!handoff) return [...handoffs];
  return [{ ...handoff, to }, ...handoffs.filter((h) => h !== handoff)];
}
