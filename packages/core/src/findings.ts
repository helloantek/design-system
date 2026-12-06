// Agent Findings: a swarm of agents checking something at once. What the header adds up, how far each agent is and
// in which order the feed lists the findings.

/** An agent's progress and what it found so far. */
export interface FindingAgentLike {
  /** Checks done and in all ("11/24"). */
  checked: number;
  checks: number;
  /** Critical issues and warnings it found. */
  critical?: number;
  warnings?: number;
}

/** A finding in the feed. */
export interface FindingLike {
  severity: 'critical' | 'warning' | 'note';
}

/** The header's totals: checks done and in all, critical issues and warnings, summed over the agents. */
export function findingTotals(agents: readonly FindingAgentLike[]) {
  let checked = 0;
  let checks = 0;
  let critical = 0;
  let warnings = 0;
  for (const agent of agents) {
    checked += Math.min(agent.checked, agent.checks);
    checks += agent.checks;
    critical += agent.critical ?? 0;
    warnings += agent.warnings ?? 0;
  }
  return { checked, checks, critical, warnings, done: checks > 0 && checked >= checks };
}

/** An agent is done when it ran all its checks. */
export const agentDone = (agent: FindingAgentLike) => agent.checks > 0 && agent.checked >= agent.checks;

/** The progress icon of an agent still checking: a pie in eighths, at least one and at most seven. */
export function findingProgressStep(agent: FindingAgentLike): number {
  const share = agent.checks ? agent.checked / agent.checks : 0;
  return Math.min(7, Math.max(1, Math.round(share * 8)));
}

const RANK = { critical: 0, warning: 1, note: 2 } as const;

/**
 * The feed's order. While the agents check, findings arrive newest on top, as given. Once all are done the list is
 * every finding, most severe first; findings of one severity keep their order.
 */
export function findingsOrder<F extends FindingLike>(findings: readonly F[], done: boolean): F[] {
  if (!done) return [...findings];
  return findings
    .map((finding, index) => ({ finding, index }))
    .sort((a, b) => RANK[a.finding.severity] - RANK[b.finding.severity] || a.index - b.index)
    .map(({ finding }) => finding);
}
