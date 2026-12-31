import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';
import { LiveBrowserFrame, Order } from './BrowserFrame.fixtures';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=8375-18524';

const meta = {
  title: 'Patterns/Browser Frame',
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Browser Frame** ([open in Figma](${FIGMA_URL})): a small browser window showing a page an agent works in, so people can watch and step in.

Give it the page's \`url\` and the page as \`children\`. Its \`status\` says who has the page: \`live\` (the agent drives: blue rings pulse round the frame, Live sits in the address bar, the page takes no input and the agent pointer moves to \`pointerTarget\`, a selector inside the page, or to \`pointer\` in px), \`loading\` (a \`progress\` line over a skeleton), \`paused\` (you have it: a tab, Back, Forward and Reload, an amber bar with the agent's \`control\` note and Hand back, \`onHandBack\`) or \`failed\` (the page says why, \`error\`, with Take over and Retry, \`onRetry\`). The footer says what the agent does (\`statusText\`) and offers Take over (\`onTakeOver\`). Driving the page is yours; \`pointerAt\` and \`browserFrameBadge\` (ds-core) work out the pointer and the badge.

**When to use:** showing an agent that uses a website for the user (filling a form, placing an order, checking a dashboard), live or as a replay, with a way to take control.
**When not to use:** a website the user browses themselves, or a static screenshot with no agent (use an image in a card).`,
      },
    },
  },
} satisfies Meta;

export default meta;

const box = (node: ReactNode) => <div style={{ width: 560, padding: 6 }}>{node}</div>;

/** The agent opens the order, checks each line and places it, then stops at payment for you; Take over stops it anywhere. */
export const Playground: StoryObj = {
  render: () => box(<LiveBrowserFrame />),
};

/** Figma's Live: the agent drives, the page is inert, the pointer is on Place order. */
export const Live: StoryObj = {
  render: () => box(<Order moment="live" />),
};

/** Figma's Loading: the address and a progress line over a skeleton. */
export const Loading: StoryObj = {
  render: () => box(<Order moment="loading" />),
};

/** Figma's Paused: you're in control, Hand back returns the page to the agent. */
export const Paused: StoryObj = {
  render: () => box(<Order moment="paused" />),
};

/** Figma's Failed: the page didn't load, Retry or take over. */
export const Failed: StoryObj = {
  render: () => box(<Order moment="failed" />),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ display: 'grid' }}>
      {(['light', 'dark'] as const).map((scheme) => (
        <div key={scheme} data-ds-brand="theme-1" data-ds-scheme={scheme} style={{ background: 'var(--ds-background)', padding: 24, display: 'grid', gridTemplateColumns: 'repeat(2, 560px)', gap: 40, alignItems: 'start' }}>
          <Order moment="live" />
          <Order moment="paused" />
        </div>
      ))}
    </div>
  ),
};
