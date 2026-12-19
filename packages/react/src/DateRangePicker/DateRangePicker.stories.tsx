import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';
import { DateRangePicker } from './DateRangePicker';
import { LAST_30, START_ONLY, TODAY } from './DateRangePicker.fixtures';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6721-10783';

const meta = {
  title: 'Patterns/Date Range Picker',
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Date Range Picker** ([open in Figma](${FIGMA_URL})): a field for a span of dates (\`value\` / \`defaultValue\` / \`onValueChange\`, \`{ from, to }\`). The trigger names the range, or the preset and the comparison; it opens a card with \`presets\` on the left (Last 30 days and the like, counted from \`today\`) and two months side by side (the Calendar). Picking a start and an end selects the days between (the preset becomes Custom), the footer names the range and its length, **Compare** adds the previous period or the previous year (\`compare\`), and nothing changes until **Apply**; Cancel, Escape or a click outside drop the draft.

**When to use:** reports, dashboards and filters that look at a span of time, where common spans are one click away and a comparison helps.
**When not to use:** a single date (use Date Picker), or dates far in the past such as a birthday (typing is faster).`,
      },
    },
  },
} satisfies Meta;

export default meta;

const box = (node: ReactNode, height = 500) => <div style={{ width: 680, height }}>{node}</div>;

/** Pick a preset or two days, compare, Apply. */
export const Playground: StoryObj = {
  render: () => box(<DateRangePicker defaultValue={LAST_30} today={TODAY} />),
};

/** Figma's Closed: the trigger names the range (and the comparison). */
export const Closed: StoryObj = {
  render: () => (
    <div style={{ display: 'grid', gap: 8, justifyItems: 'start' }}>
      <DateRangePicker defaultValue={LAST_30} today={TODAY} />
      <DateRangePicker defaultValue={LAST_30} defaultCompare="previous-period" today={TODAY} />
    </div>
  ),
};

/** Figma's Open: a preset picked, its days selected. */
export const Open: StoryObj = {
  render: () => box(<DateRangePicker defaultValue={LAST_30} today={TODAY} defaultOpen />),
};

/** Figma's Custom: the start picked, waiting for the end. */
export const Custom: StoryObj = {
  render: () => box(<DateRangePicker defaultValue={LAST_30} defaultDraft={START_ONLY} today={TODAY} defaultOpen />),
};

/** Figma's Compare: the previous period is named too. */
export const Compare: StoryObj = {
  render: () => box(<DateRangePicker defaultValue={LAST_30} defaultDraftCompare="previous-period" today={TODAY} defaultOpen />),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ display: 'grid' }}>
      {(['light', 'dark'] as const).map((scheme) => (
        <div key={scheme} data-ds-brand="theme-1" data-ds-scheme={scheme} style={{ background: 'var(--ds-background)', padding: 24 }}>
          {box(<DateRangePicker defaultValue={LAST_30} defaultDraftCompare="previous-period" today={TODAY} defaultOpen />, 480)}
        </div>
      ))}
    </div>
  ),
};
