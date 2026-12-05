import type { RunningNowTask } from './RunningNow';

// The support team's background tasks drawn in Figma (Running Now, 6155:3741), shared by the stories and the visual check.

export const REFUND_QUEUE: RunningNowTask = { id: 'refunds', title: 'Refund queue', detail: 'Refunding 18 of 24 orders', status: 'running', done: 3, total: 4 };
export const REFUND_ANA: RunningNowTask = { id: 'ana', title: 'Refund for Ana Silva', detail: 'Approve a $240 refund to her card', status: 'needs-you', done: 3, total: 8 };
export const REPORT: RunningNowTask = { id: 'report', title: 'Weekly support report', detail: 'Building 4 charts', status: 'running', done: 3, total: 5 };
export const TRANSLATE: RunningNowTask = { id: 'translate', title: 'Translate the help center', detail: 'Paused · 41 of 160 articles', status: 'paused', done: 1, total: 4 };
export const STALE: RunningNowTask = { id: 'stale', title: 'Close stale tickets', detail: 'Close 31 tickets older than 90 days?', status: 'needs-you', done: 1, total: 8 };
export const MERGE: RunningNowTask = { id: 'merge', title: 'Merge duplicate contacts', detail: 'Paused · 212 of 900 checked', status: 'paused', done: 2, total: 5 };
export const TAGGED: RunningNowTask = { id: 'tag', title: 'Tag new tickets', detail: 'Done · 420 tickets tagged', status: 'done', done: 3, total: 3 };
export const REPORT_FAILED: RunningNowTask = { ...REPORT, detail: 'Failed · the analytics export timed out', status: 'failed', done: 2, total: 5 };

export const TASKS = [REFUND_QUEUE, REFUND_ANA, REPORT, TRANSLATE, STALE];
export const FINISHED_TASKS = [TAGGED, REPORT_FAILED, REFUND_QUEUE];
export const PAUSED_TASKS = [TRANSLATE, MERGE];
