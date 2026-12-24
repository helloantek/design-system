import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';
import { DeployPreflight } from './PreflightChecks.fixtures';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=8091-14974';

const meta = {
  title: 'Patterns/Preflight Checks',
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Preflight Checks** ([open in Figma](${FIGMA_URL})): the checks that run before an agent starts something that is hard to undo (a deploy, a payment run, a bulk send). Each check shows its status (\`waiting\`, \`running\`, \`passed\`, \`warning\`, \`failed\`) and what it found (\`result\`); the header counts the finished ones. Run waits until every check is done (\`aria-busy\` meanwhile), a warning turns it into Run anyway with the reason in \`details\`, and a failure holds it back, lists what failed (\`detailsAs="code"\`) and offers Check again (\`onRecheck\`).

**When to use:** before a run that touches production, money or many people, so the agent proves the ground is safe before it starts.
**When not to use:** a single yes or no from a person (use Approval Card), or a step that is already running (use Agent Plan or Running Now).`,
      },
    },
  },
} satisfies Meta;

export default meta;

const box = (node: ReactNode) => <div style={{ width: 500 }}>{node}</div>;

/** A failure: Check again runs the checks again. */
export const Playground: StoryObj = {
  render: () => box(<DeployPreflight start="failed" />),
};

/** Figma's Checking: Run waits until every check is done. */
export const Checking: StoryObj = {
  render: () => box(<DeployPreflight start="checking" />),
};

/** Figma's All clear: Run is ready. */
export const AllClear: StoryObj = {
  render: () => box(<DeployPreflight start="passed" />),
};

/** Figma's A warning: run anyway, with the reason in view. */
export const Warning: StoryObj = {
  render: () => box(<DeployPreflight start="warning" />),
};

/** Figma's Failed: Run is held back, the details open, check again. */
export const Failed: StoryObj = {
  render: () => box(<DeployPreflight start="failed" />),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ display: 'grid' }}>
      {(['light', 'dark'] as const).map((scheme) => (
        <div key={scheme} data-ds-brand="theme-1" data-ds-scheme={scheme} style={{ background: 'var(--ds-background)', padding: 24, display: 'grid', gridTemplateColumns: 'repeat(2, 500px)', gap: 40, alignItems: 'start' }}>
          <DeployPreflight start="checking" />
          <DeployPreflight start="failed" />
        </div>
      ))}
    </div>
  ),
};
