import type { ParallelAttempt } from './ParallelAttempts';

// The race drawn in Figma (Parallel Attempts, 6157:3552); the Angular stories use the same.
export const TASK = 'Speed up the search page';
export const SUMMARY = 'the fastest page with every test passing';

const A = { id: 'a', mark: 'A', model: 'Sonnet', approach: 'Add a search index' } as const;
const B = { id: 'b', mark: 'B', model: 'Opus', approach: 'Cache the results' } as const;
const C = { id: 'c', mark: 'C', model: 'Haiku', approach: 'Load results in pages' } as const;

/** Figma "Racing": every attempt with its step and a live bar. */
export const RACING: ParallelAttempt[] = [
  { ...A, status: 'running', detail: 'Writing the migration', progress: 32, cost: '$0.10' },
  { ...B, status: 'running', detail: 'Measuring the cache hits', progress: 41, cost: '$0.14' },
  { ...C, status: 'running', detail: 'Changing the API', progress: 28, cost: '$0.05' },
];

/** Figma "Mixed": one done with a score, one failed, one still running. */
export const MIXED: ParallelAttempt[] = [
  { ...A, status: 'done', detail: 'Done · page loads in 0.4 s', score: 92, time: '3:10', cost: '$0.21' },
  { ...B, status: 'failed', detail: 'Failed: 3 tests broke', progress: 64, time: '2:41', cost: '$0.24' },
  { ...C, status: 'running', detail: 'Running the tests', progress: 71, cost: '$0.08' },
];

/** Figma "Finished" and "Switched": all three settled. */
export const FINISHED: ParallelAttempt[] = [
  { ...A, status: 'done', detail: 'Page loads in 0.4 s · all tests pass', score: 92, time: '3:10', cost: '$0.21' },
  { ...B, status: 'failed', detail: 'Failed: 3 tests broke', progress: 64, time: '2:41', cost: '$0.24' },
  { ...C, status: 'done', detail: 'Page loads in 0.9 s · all tests pass', score: 78, time: '3:52', cost: '$0.09' },
];
