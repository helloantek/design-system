// Research Progress (Sort UI 2.0 Patterns, stage 12): the parts both adapters need. How far a web search got through
// its pages, what each step of a deep research plan is doing, and the counts and times they show.

/** A page a web search reads: done, being read, or waiting its turn. */
export type ResearchPageState = 'done' | 'reading' | 'queued';

/** How far a web search got through its pages: "3 of 6"; `share` (0–1) is the read part, for the meter. */
export function researchPagesProgress(states: readonly ResearchPageState[]): { done: number; total: number; text: string; share: number } {
  const total = states.length;
  const done = states.filter((s) => s === 'done').length;
  return { done, total, text: `${done} of ${total}`, share: total ? done / total : 0 };
}

/** A step of a deep research plan: done, the one it works on, the one it stopped at, or still to come. */
export type ResearchStepState = 'done' | 'running' | 'stopped' | 'upcoming';

/** Each plan step's state: the steps before `current` are done; `current` runs, or shows stopped; `count` means all done. */
export function researchStepStates(count: number, current: number, stopped = false): ResearchStepState[] {
  return Array.from({ length: count }, (_, i) => (i < current ? 'done' : i === current ? (stopped ? 'stopped' : 'running') : 'upcoming'));
}

/** Minutes and seconds, as the elapsed time shows: 161 → "2:41". */
export function formatElapsed(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

/** The first letter of a source's site, for its round badge: "gov.uk" → "G", "www.which.co.uk" → "W". */
export function sourceLetter(site: string): string {
  const host = site.replace(/^https?:\/\//, '').replace(/^www\./, '');
  return (host.match(/[a-z0-9]/i)?.[0] ?? '?').toUpperCase();
}
