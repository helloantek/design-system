import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';
import { LiveSync, NightlySync } from './RunLogs.fixtures';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=8133-15709';

const meta = {
  title: 'Patterns/Run Logs',
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Run Logs** ([open in Figma](${FIGMA_URL})): the console of one run as it streams. Append to \`lines\` (time, level, source, message) as they arrive; the view follows the newest one. Scrolling up or Pause stops it, the footer counts what arrived since, and Jump to latest goes on. The switch filters by level and shows the \`counts\` of the whole run, the field filters by text and marks the matches (Esc clears). A click copies a line; in a level filter it opens the line's \`details\`, such as a stack.

The log is one Tab stop: the arrow keys, Page Up, Page Down, Home and End move between lines, Enter copies or opens one, C copies it. New lines are not read out, because a run writes faster than a screen reader speaks.

**When to use:** watching a job or an agent run as it happens, and finding the line that explains a failure.
**When not to use:** the steps and their timing matter more than the text (use Trace Waterfall), or the run is over and is to be walked through (use Session Replay).`,
      },
    },
  },
} satisfies Meta;

export default meta;

const box = (node: ReactNode) => <div style={{ width: 640 }}>{node}</div>;

/** Press Stream new lines, then scroll up, pause, filter, search and copy while they arrive. */
export const Playground: StoryObj = {
  render: () => box(<LiveSync />),
};

/** Figma's Streaming: following the newest line. */
export const Streaming: StoryObj = {
  render: () => box(<NightlySync start="streaming" />),
};

/** Figma's Errors only: one level, with a line open to its stack. */
export const ErrorsOnly: StoryObj = {
  render: () => box(<NightlySync start="errors" />),
};

/** Figma's Scrolled up: new lines wait below. */
export const ScrolledUp: StoryObj = {
  render: () => box(<NightlySync start="scrolled" />),
};

/** Figma's Search: the matches are marked; a line was just copied. */
export const Search: StoryObj = {
  render: () => box(<NightlySync start="search" />),
};

/** Figma's No match: how to get lines back. */
export const NoMatch: StoryObj = {
  render: () => box(<NightlySync start="empty" />),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ display: 'grid' }}>
      {(['light', 'dark'] as const).map((scheme) => (
        <div key={scheme} data-ds-brand="theme-1" data-ds-scheme={scheme} style={{ background: 'var(--ds-background)', padding: 24, display: 'grid', gridTemplateColumns: 'repeat(2, 640px)', gap: 40, alignItems: 'start' }}>
          <NightlySync start="errors" />
          <NightlySync start="search" />
        </div>
      ))}
    </div>
  ),
};
