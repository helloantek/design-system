import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';
import { ChangeSummary } from './ChangeSummary';
import { NOT_ENOUGH, QUIET, WEEK } from './ChangeSummary.fixtures';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6457-7402';

const meta = {
  title: 'Patterns/Change Summary',
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Change Summary** ([open in Figma](${FIGMA_URL})): what moved this \`period\`, in plain words. A row per metric (\`changes\`) with an arrow in a small tile (\`direction\`) and one sentence: green when the change is good (even when the number goes down, like churn), red when it is bad, grey when it barely moved (\`tone\`). A row with reasons (\`why\`) is a button that opens to them, with one \`action\` (\`open\`, \`onAction\`); with no changes it says \`empty\`.

**When to use:** telling people in plain words which metrics moved and whether that is good, for a weekly digest.
**When not to use:** people need the trend or exact values (use KPI Chart), or nothing changed meaningfully.`,
      },
    },
  },
} satisfies Meta;

export default meta;

const box = (node: ReactNode) => <div style={{ width: 500 }}>{node}</div>;

/** Open a row to see why it changed. */
export const Playground: StoryObj = {
  render: () => box(<ChangeSummary period="This week" changes={WEEK} />),
};

/** Figma's This week. */
export const ThisWeek: StoryObj = {
  render: () => box(<ChangeSummary period="This week" changes={WEEK} />),
};

/** Figma's A row opened. */
export const ARowOpened: StoryObj = {
  render: () => box(<ChangeSummary period="This week" changes={WEEK} defaultOpen="tickets" />),
};

/** Figma's A quiet week. */
export const AQuietWeek: StoryObj = {
  render: () => box(<ChangeSummary period="Last week" changes={QUIET} />),
};

/** Figma's Not enough data. */
export const NotEnoughData: StoryObj = {
  render: () => box(<ChangeSummary period="This week" changes={[]} empty={NOT_ENOUGH} />),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ display: 'grid' }}>
      {(['light', 'dark'] as const).map((scheme) => (
        <div key={scheme} data-ds-brand="theme-1" data-ds-scheme={scheme} style={{ background: 'var(--ds-background)', padding: 24, display: 'grid', gridTemplateColumns: 'repeat(2, 500px)', gap: 40, alignItems: 'start' }}>
          <ChangeSummary period="This week" changes={WEEK} defaultOpen="tickets" labels={{ title: `What's changed (${scheme})` }} />
          <ChangeSummary period="Last week" changes={QUIET} labels={{ title: `What's changed (${scheme}, quiet)` }} />
        </div>
      ))}
    </div>
  ),
};
