import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { riCheckLine, riCloseCircleLine, riListUnordered, riSearchLine, riStackLine, riTimeLine } from '../internal/remix';
import type { SelectOption } from '../select/select';
import { DsBreakdownChart, DsBreakdownChartIcon, type BreakdownRow, type BreakdownSegment } from './breakdown-chart';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6455-7027';

const meta = {
  title: 'Patterns/Breakdown Chart',
  decorators: [moduleMetadata({ imports: [DsBreakdownChart, DsBreakdownChartIcon] })],
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Breakdown Chart** ([open in Figma](${FIGMA_URL})) for Angular: \`<section dsBreakdownChart>\` with the same markup and \`ds-breakdown-chart\` classes as the React BreakdownChart. Give it a \`title\` and \`unit\`, the pickers' \`[measures]\`, \`[slices]\` and \`[segmentOptions]\` (\`[(measure)]\`, \`[(slice)]\`, \`[(segmentBy)]\`), the table heads \`sliceLabel\` and \`measureLabel\`, the \`[segments]\` and the \`[rows]\` (icons as named \`<ng-template dsBreakdownChartIcon="…">\`s), and an \`empty\` text. \`[(active)]\` is the bar pointed at.`,
      },
    },
  },
} satisfies Meta;

export default meta;

// The sprint drawn in Figma (Breakdown Chart, 6455:7027); the React stories' fixtures, with icons by name.
const ICONS = [
  ['stack', riStackLine],
  ['list', riListUnordered],
  ['time', riTimeLine],
  ['search', riSearchLine],
  ['check', riCheckLine],
  ['close', riCloseCircleLine],
]
  .map(([name, svg]) => `<ng-template dsBreakdownChartIcon="${name}">${svg}</ng-template>`)
  .join('');

const MEASURES: SelectOption[] = [
  { value: 'count', label: 'Task count' },
  { value: 'points', label: 'Story points' },
];
const SLICES: SelectOption[] = [
  { value: 'status', label: 'Status' },
  { value: 'assignee', label: 'Assignee' },
];
const SEGMENT_OPTIONS: SelectOption[] = [
  { value: 'priority', label: 'Priority' },
  { value: 'none', label: 'None' },
];
const PRIORITIES: BreakdownSegment[] = [
  { id: 'urgent', label: 'Urgent', color: 'var(--ds-palette-pink-solid)' },
  { id: 'high', label: 'High', color: 'var(--ds-palette-violet-solid)' },
  { id: 'medium', label: 'Medium', color: 'var(--ds-palette-cyan-solid)' },
  { id: 'low', label: 'Low', color: 'var(--ds-palette-teal-solid)' },
  { id: 'none', label: 'None', color: 'var(--ds-border)' },
];
const parts = (urgent: number, high: number, medium: number, low: number, none: number) => ({ urgent, high, medium, low, none });
const STATUSES: BreakdownRow[] = [
  { id: 'backlog', label: 'Backlog', icon: 'stack', parts: parts(3, 6, 6, 8, 3) },
  { id: 'todo', label: 'Todo', icon: 'list', parts: parts(1, 7, 12, 11, 5) },
  { id: 'progress', label: 'In progress', icon: 'time', parts: parts(1, 9, 12, 7, 5) },
  { id: 'review', label: 'In review', icon: 'search', parts: parts(0, 1, 6, 4, 2) },
  { id: 'done', label: 'Done', icon: 'check', parts: parts(7, 14, 23, 25, 27) },
  { id: 'canceled', label: 'Canceled', icon: 'close', parts: parts(0, 1, 3, 1, 2) },
];
const TOTALS: BreakdownRow[] = STATUSES.map(({ parts: p, ...row }) => ({ ...row, total: Object.values(p ?? {}).reduce((a, b) => a + b, 0) }));
const EMPTY: BreakdownRow[] = STATUSES.map(({ parts: _, ...row }) => ({ ...row, total: 0 }));

const BASE = `unit="tasks" [measures]="MEASURES" [slices]="SLICES" [segmentOptions]="SEGMENT_OPTIONS" sliceLabel="Status" measureLabel="Tasks" measure="count" slice="status"`;
const base = { MEASURES, SLICES, SEGMENT_OPTIONS, PRIORITIES, STATUSES, TOTALS, EMPTY };
const story = (attrs: string): StoryObj => ({
  render: () => ({ props: base, template: `<div style="width: 560px;"><section dsBreakdownChart title="Sprint 24" ${BASE} ${attrs}>${ICONS}</section></div>` }),
});

/** Point at a bar (or Tab to it) to see its breakdown; set Segment to None for plain bars. */
export const Playground: StoryObj = {
  render: () => ({
    props: { ...base, segmentBy: 'priority' },
    template: `<div style="width: 560px;"><section dsBreakdownChart title="Sprint 24" ${BASE} [(segmentBy)]="segmentBy" [segments]="segmentBy === 'priority' ? PRIORITIES : []" [rows]="segmentBy === 'priority' ? STATUSES : TOTALS">${ICONS}</section></div>`,
  }),
};

/** Figma's By status and priority. */
export const ByStatusAndPriority = story(`segmentBy="priority" [segments]="PRIORITIES" [rows]="STATUSES"`);

/** Figma's Hovering a bar. */
export const HoveringABar = story(`segmentBy="priority" [segments]="PRIORITIES" [rows]="STATUSES" active="done"`);

/** Figma's No segment. */
export const NoSegment = story(`segmentBy="none" [rows]="TOTALS"`);

/** Figma's Empty sprint. */
export const EmptySprint = story(`segmentBy="none" [rows]="EMPTY" [max]="100" empty="No tasks in this sprint yet"`);

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    props: base,
    template: `<div style="display: grid;">
      @for (scheme of ['light', 'dark']; track scheme) {
        <div data-ds-brand="theme-1" [attr.data-ds-scheme]="scheme" style="background: var(--ds-background); padding: 24px; display: grid; grid-template-columns: repeat(2, 560px); gap: 40px; align-items: start;">
          <section dsBreakdownChart [title]="'Sprint 24 (' + scheme + ')'" ${BASE} segmentBy="priority" [segments]="PRIORITIES" [rows]="STATUSES" active="done">${ICONS}</section>
          <section dsBreakdownChart [title]="'Sprint 25 (' + scheme + ')'" ${BASE} segmentBy="none" [rows]="EMPTY" [max]="100" empty="No tasks in this sprint yet">${ICONS}</section>
        </div>
      }
    </div>`,
  }),
};
