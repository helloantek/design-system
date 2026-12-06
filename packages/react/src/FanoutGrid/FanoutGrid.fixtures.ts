import type { FanoutTask, FanoutTaskStatus } from './FanoutGrid';

// The grids drawn in Figma (Fan-out Grid, 6355:4789): 240 leads, 40 to a row, in the order Figma draws them. The
// Angular stories build the same.

const COMPANIES = ['Acme', 'Globex', 'Hooli', 'Umbrella', 'Stark', 'Wayne', 'Wonka', 'Tyrell', 'Initech', 'Soylent'];

const DETAIL: Record<FanoutTaskStatus, string> = {
  done: 'Website, size and industry found.',
  running: 'Reading the company website.',
  retrying: 'The website timed out; trying again.',
  failed: 'No company website found after 2 tries.',
  waiting: 'Waiting for a worker.',
};

/** Tasks from runs of statuses: [['done', 57], ['failed', 1], …]. */
export function fanoutTasks(runs: [FanoutTaskStatus, number][]): FanoutTask[] {
  const tasks: FanoutTask[] = [];
  for (const [status, count] of runs) {
    for (let i = 0; i < count; i++) {
      const n = tasks.length + 1;
      tasks.push({
        id: `lead-${n}`,
        status,
        label: `Lead #${n} · ${COMPANIES[n % COMPANIES.length]}`,
        detail: DETAIL[status],
        meta: status === 'waiting' ? undefined : ['Haiku 5.5', '$0.01', status === 'failed' ? '4.2s' : '3.1s'],
      });
    }
  }
  return tasks;
}

export const RUNNING = fanoutTasks([
  ['done', 57],
  ['failed', 1],
  ['done', 47],
  ['retrying', 1],
  ['done', 2],
  ['retrying', 1],
  ['done', 25],
  ['running', 14],
  ['waiting', 92],
]);

export const FINISHED_WITH_FAILURES = fanoutTasks([
  ['done', 57],
  ['failed', 1],
  ['done', 72],
  ['failed', 1],
  ['done', 40],
  ['failed', 1],
  ['done', 50],
  ['failed', 1],
  ['done', 17],
]);

export const ALL_DONE = fanoutTasks([['done', 240]]);
