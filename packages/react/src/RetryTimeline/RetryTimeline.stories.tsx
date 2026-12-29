import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';
import { LiveInvoice, SendInvoice, SlowStartInvoice } from './RetryTimeline.fixtures';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=8135-16471';

const meta = {
  title: 'Patterns/Retry Timeline',
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Retry Timeline** ([open in Figma](${FIGMA_URL})): the tries of one failing step. Give it the \`attempts\` so far; the waits between them double from \`baseDelay\` up to \`maxDelay\`, and the next try counts down on its own, then calls \`onRetry\`. Hold stops the countdown, Retry now skips it. Pick a try to read its error. When one works the line settles on it; after \`maxAttempts\` it gives up and offers a fallback.

The tries are a radio group: the arrow keys, Home and End move between them. Screen readers hear when a try starts, fails or works, not every second. Pass \`remaining\` when your own scheduler keeps the clock.

**When to use:** a step calls a service that can fail for a moment, and a person may want to wait, step in or give up.
**When not to use:** the failure needs a decision or a fix (use Decision Card), or other models take over in turn (use Fallback Chain).`,
      },
    },
  },
} satisfies Meta;

export default meta;

const box = (node: ReactNode) => <div style={{ width: 560 }}>{node}</div>;

/** Resume starts the countdown; hold it, retry now, and see the step recover or give up. */
export const Playground: StoryObj = {
  render: () => box(<LiveInvoice />),
};

/** Figma's Counting down: the next try starts on its own. */
export const CountingDown: StoryObj = {
  render: () => box(<SendInvoice start="counting" />),
};

/** Figma's Held: no try starts until Resume or Retry now. */
export const Held: StoryObj = {
  render: () => box(<SendInvoice start="held" />),
};

/** Figma's Trying: a try runs while an earlier error is open. */
export const Trying: StoryObj = {
  render: () => box(<SendInvoice start="trying" />),
};

/** Figma's Recovered: the fourth try worked. */
export const Recovered: StoryObj = {
  render: () => box(<SendInvoice start="recovered" />),
};

/** Figma's Gave up: the tries ran out. */
export const GaveUp: StoryObj = {
  render: () => box(<SendInvoice start="gave-up" />),
};

/** The countdown ends before the app starts the try: the line waits at 0 s and asks for the try once. */
export const SlowStart: StoryObj = {
  render: () => box(<SlowStartInvoice />),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ display: 'grid' }}>
      {(['light', 'dark'] as const).map((scheme) => (
        <div key={scheme} data-ds-brand="theme-1" data-ds-scheme={scheme} style={{ background: 'var(--ds-background)', padding: 24, display: 'grid', gridTemplateColumns: 'repeat(2, 560px)', gap: 40, alignItems: 'start' }}>
          <SendInvoice start="counting" />
          <SendInvoice start="recovered" />
        </div>
      ))}
    </div>
  ),
};
