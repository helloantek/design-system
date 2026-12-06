// Collaboration Stream: what agents say to each other. Which messages a filter shows, and who the composer writes to.

/** Who a message is from or for: an agent's id, `you`, or (as a recipient) `everyone`. */
export interface StreamAddressed {
  from: string;
  to: string;
}

/**
 * Whether the stream shows an item under `filter` (`everyone`, `you` or an agent's id). Everyone shows all; a filter
 * shows the messages from or to that participant, and no events (null: an event such as "Orchestrator started…").
 */
export function streamShows(item: StreamAddressed | null, filter: string): boolean {
  if (filter === 'everyone') return true;
  if (item === null) return false;
  return item.from === filter || item.to === filter;
}

/**
 * Who the composer writes to: the agent whose question you answer (`answering`, its sender), else the agent the stream
 * is filtered to, else everyone.
 */
export function streamTarget(filter: string, answering?: string | null): string {
  if (answering) return answering;
  return filter === 'everyone' || filter === 'you' ? 'everyone' : filter;
}
