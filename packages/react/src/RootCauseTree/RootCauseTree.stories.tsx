import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState, type ReactNode } from 'react';
import { RootCauseTree } from './RootCauseTree';
import { FOUND, INVESTIGATING, NEEDS, STUCK } from './RootCauseTree.fixtures';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6397-6135';

const meta = {
  title: 'Patterns/Root Cause Tree',
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Root Cause Tree** ([open in Figma](${FIGMA_URL})): an agent working out why something failed. The \`failure\` sits on top; the hypotheses that could explain it (\`children\`) hang under AND / OR \`gate\`s, each with the \`files\` it points at and where its check stands (\`status\`, \`time\`). The way down to the hypotheses still in play is lit, blue while checking and red once the cause is found; ruled-out ones fade. Click a node to open its \`evidence\` below the tree with its \`actions\` (\`open\`, \`onOpenChange\`, \`onAction\`); when every hypothesis is ruled out, the agent says what it \`needs\`.

**When to use:** an agent investigates a failure by testing hypotheses, and people need to see what it ruled out and why.
**When not to use:** the steps run in a fixed order (use Agent Plan), or there is one obvious cause to report (use an alert).`,
      },
    },
  },
} satisfies Meta;

export default meta;

const box = (node: ReactNode) => <div style={{ width: 640 }}>{node}</div>;

function Live() {
  const [failure, setFailure] = useState(STUCK);
  return <RootCauseTree failure={failure} needs={NEEDS} onAction={(node, action) => node === null && action === NEEDS.actions![0] && setFailure(INVESTIGATING)} />;
}

/** Every hypothesis is ruled out: give the agent the CI logs and it goes on; click any node to open it. */
export const Playground: StoryObj = {
  render: () => box(<Live />),
};

/** Figma's Investigating. */
export const Investigating: StoryObj = {
  render: () => box(<RootCauseTree failure={INVESTIGATING} defaultOpen="coupon" />),
};

/** Figma's Root cause found. */
export const RootCauseFound: StoryObj = {
  render: () => box(<RootCauseTree failure={FOUND} />),
};

/** Figma's Hypothesis opened: Stripe errors, ruled out. */
export const HypothesisOpened: StoryObj = {
  render: () => box(<RootCauseTree failure={INVESTIGATING} defaultOpen="stripe" />),
};

/** Figma's Stuck, needs you. */
export const Stuck: StoryObj = {
  render: () => box(<RootCauseTree failure={STUCK} needs={NEEDS} />),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ display: 'grid' }}>
      {(['light', 'dark'] as const).map((scheme) => (
        <div key={scheme} data-ds-brand="theme-1" data-ds-scheme={scheme} style={{ background: 'var(--ds-background)', padding: 24, display: 'grid', gridTemplateColumns: 'repeat(2, 640px)', gap: 40, alignItems: 'start' }}>
          <RootCauseTree failure={{ ...INVESTIGATING, title: `${INVESTIGATING.title} (${scheme})` }} />
          <RootCauseTree failure={{ ...FOUND, title: `${FOUND.title} (${scheme}, found)` }} />
        </div>
      ))}
    </div>
  ),
};
