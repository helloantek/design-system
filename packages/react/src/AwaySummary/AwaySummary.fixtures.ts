import type { AwayItem } from './AwaySummary';

// The thread drawn in Figma (Away Summary, 6402:7109): an agent getting ingest onto staging while you were out. Each
// state is one moment of it; the Angular stories use the same.

export const AWAY = '2h 14m';

export const ITEMS: AwayItem[] = [
  { id: 'drop', title: 'Drop the old events table', detail: '2.3 GB, last read 41 days ago', status: 'needs', action: 'Approve' },
  { id: 'rotate', title: 'Rotate the staging key', detail: 'Expires tomorrow at 9:00', status: 'needs', action: 'Rotate' },
  { id: 'schema', title: 'Schema check on orders', detail: '2 columns differ from prod', status: 'failed', action: 'Retry' },
  { id: 'ingest', title: 'Ingest is on staging', detail: '12 tables, 4.1M rows', status: 'done' },
  { id: 'backfill', title: 'Backfill finished', detail: '2 days of events, 38 min', status: 'done' },
  { id: 'tests', title: 'Tests pass on staging', detail: '214 of 214', status: 'done' },
  { id: 'docs', title: 'Updated the ingest docs', detail: 'README and the runbook', status: 'done' },
  { id: 'cleanup', title: 'Cleaned up temp tables', detail: '6 tables, 410 MB', status: 'done' },
];

export const MORE = 'Tests, docs and a cleanup';

/** After approving the drop: the row turns green with Undo. */
export const ACTED: AwayItem[] = ITEMS.map((item) => (item.id === 'drop' ? { ...item, acted: 'Dropped by you · 2.3 GB freed' } : item));
