import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState, type ReactNode } from 'react';
import { BreakdownChart } from './BreakdownChart';
import { EMPTY, MEASURES, PRIORITIES, SEGMENT_OPTIONS, SLICES, STATUSES, TOTALS } from './BreakdownChart.fixtures';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6455-7027';

const meta = {
  title: 'Patterns/Breakdown Chart',
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Breakdown Chart** ([open in Figma](${FIGMA_URL})): a count split two ways at once. Pick what to measure (\`measures\`), what each bar is (\`slices\`) and how each bar is split (\`segmentOptions\`); the bars stack the \`segments\` of each of the \`rows\` in category colours, and the table under them holds the same numbers. Pointing at a bar, or focusing it, lights its row in the table and shows its breakdown (\`active\`); with no \`segments\` the bars are one colour and the table has two columns; with nothing to count the plot says \`empty\`.

**When to use:** a count split two ways at once, with people choosing what to measure and how to slice and stack it.
**When not to use:** one total split once (use Compact Breakdown), or the point is change over time (use KPI Chart).`,
      },
    },
  },
} satisfies Meta;

export default meta;

const box = (node: ReactNode) => <div style={{ width: 560 }}>{node}</div>;
const base = { title: 'Sprint 24', unit: 'tasks', measures: MEASURES, slices: SLICES, segmentOptions: SEGMENT_OPTIONS, sliceLabel: 'Status', measureLabel: 'Tasks', defaultMeasure: 'count', defaultSlice: 'status' };

function Live() {
  const [segmentBy, setSegmentBy] = useState('priority');
  const split = segmentBy === 'priority';
  return <BreakdownChart {...base} segmentBy={segmentBy} onSegmentByChange={setSegmentBy} segments={split ? PRIORITIES : []} rows={split ? STATUSES : TOTALS} />;
}

/** Point at a bar (or Tab to it) to see its breakdown; set Segment to None for plain bars. */
export const Playground: StoryObj = {
  render: () => box(<Live />),
};

/** Figma's By status and priority. */
export const ByStatusAndPriority: StoryObj = {
  render: () => box(<BreakdownChart {...base} defaultSegmentBy="priority" segments={PRIORITIES} rows={STATUSES} />),
};

/** Figma's Hovering a bar. */
export const HoveringABar: StoryObj = {
  render: () => box(<BreakdownChart {...base} defaultSegmentBy="priority" segments={PRIORITIES} rows={STATUSES} defaultActive="done" />),
};

/** Figma's No segment. */
export const NoSegment: StoryObj = {
  render: () => box(<BreakdownChart {...base} defaultSegmentBy="none" rows={TOTALS} />),
};

/** Figma's Empty sprint. */
export const EmptySprint: StoryObj = {
  render: () => box(<BreakdownChart {...base} defaultSegmentBy="none" rows={EMPTY} max={100} empty="No tasks in this sprint yet" />),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ display: 'grid' }}>
      {(['light', 'dark'] as const).map((scheme) => (
        <div key={scheme} data-ds-brand="theme-1" data-ds-scheme={scheme} style={{ background: 'var(--ds-background)', padding: 24, display: 'grid', gridTemplateColumns: 'repeat(2, 560px)', gap: 40, alignItems: 'start' }}>
          <BreakdownChart {...base} title={`Sprint 24 (${scheme})`} defaultSegmentBy="priority" segments={PRIORITIES} rows={STATUSES} defaultActive="done" />
          <BreakdownChart {...base} title={`Sprint 25 (${scheme})`} defaultSegmentBy="none" rows={EMPTY} max={100} empty="No tasks in this sprint yet" />
        </div>
      ))}
    </div>
  ),
};
