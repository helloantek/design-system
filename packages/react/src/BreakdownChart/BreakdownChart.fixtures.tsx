import { RiCheckLine, RiCloseCircleLine, RiListUnordered, RiSearchLine, RiStackLine, RiTimeLine } from '@remixicon/react';
import type { SelectOption } from '../Select';
import type { BreakdownRow, BreakdownSegment } from './BreakdownChart';

// The sprint drawn in Figma (Breakdown Chart, 6455:7027): 212 tasks by status and priority. The Angular stories use
// the same, with icons by name.

export const MEASURES: SelectOption[] = [
  { value: 'count', label: 'Task count' },
  { value: 'points', label: 'Story points' },
];
export const SLICES: SelectOption[] = [
  { value: 'status', label: 'Status' },
  { value: 'assignee', label: 'Assignee' },
];
export const SEGMENT_OPTIONS: SelectOption[] = [
  { value: 'priority', label: 'Priority' },
  { value: 'none', label: 'None' },
];

export const PRIORITIES: BreakdownSegment[] = [
  { id: 'urgent', label: 'Urgent', color: 'var(--ds-palette-pink-solid)' },
  { id: 'high', label: 'High', color: 'var(--ds-palette-violet-solid)' },
  { id: 'medium', label: 'Medium', color: 'var(--ds-palette-cyan-solid)' },
  { id: 'low', label: 'Low', color: 'var(--ds-palette-teal-solid)' },
  { id: 'none', label: 'None', color: 'var(--ds-border)' },
];

const parts = (urgent: number, high: number, medium: number, low: number, none: number) => ({ urgent, high, medium, low, none });

export const STATUSES: BreakdownRow[] = [
  { id: 'backlog', label: 'Backlog', icon: <RiStackLine />, parts: parts(3, 6, 6, 8, 3) },
  { id: 'todo', label: 'Todo', icon: <RiListUnordered />, parts: parts(1, 7, 12, 11, 5) },
  { id: 'progress', label: 'In progress', icon: <RiTimeLine />, parts: parts(1, 9, 12, 7, 5) },
  { id: 'review', label: 'In review', icon: <RiSearchLine />, parts: parts(0, 1, 6, 4, 2) },
  { id: 'done', label: 'Done', icon: <RiCheckLine />, parts: parts(7, 14, 23, 25, 27) },
  { id: 'canceled', label: 'Canceled', icon: <RiCloseCircleLine />, parts: parts(0, 1, 3, 1, 2) },
];

/** The same sprint with no segment: one total per status. */
export const TOTALS: BreakdownRow[] = STATUSES.map(({ parts: p, ...row }) => ({ ...row, total: Object.values(p ?? {}).reduce((a, b) => a + b, 0) }));

/** A sprint with nothing in it yet. */
export const EMPTY: BreakdownRow[] = STATUSES.map(({ parts: _, ...row }) => ({ ...row, total: 0 }));
