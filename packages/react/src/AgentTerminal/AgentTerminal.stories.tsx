import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';
import { BillingMigration, ReleaseQueue } from './AgentTerminal.fixtures';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=8097-15404';

const meta = {
  title: 'Patterns/Agent Terminal',
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Agent Terminal** ([open in Figma](${FIGMA_URL})): the shell an agent works in, where every command waits behind Run or Deny. Give it the \`cwd\` and the \`commands\` – each with its \`status\`, \`time\` and \`output\` (\`error\` lines are red). The waiting one stands in a well with the agent's \`reason\`, Run (\`onRun\`, Enter), Deny (\`onDeny\`, Esc) and a box to stop asking for that exact command (\`allowAlways\`, \`onAllowAlwaysChange\`). A running command has Stop (\`onStop\`); a denied one is struck through, a failed one shows its \`exitCode\`, and the agent's \`reply\` follows. \`agentTerminalState\` from \`@helloantek/ds-core\` gives the header's state. Focus follows the decision.

**When to use:** an agent runs commands on a real machine or repository – builds, migrations, deploys – and a person decides about each one.
**When not to use:** read-only tools whose calls need no decision (use Tool Call Card or Agent Trail), or code changes to review (use Changeset Review).`,
      },
    },
  },
} satisfies Meta;

export default meta;

const box = (node: ReactNode) => <div style={{ width: 500 }}>{node}</div>;

/** Run the migration, deny it, or stop it while it runs. */
export const Playground: StoryObj = {
  render: () => box(<BillingMigration />),
};

/** Figma's Waiting: the next command stands behind Run and Deny. */
export const Waiting: StoryObj = {
  render: () => box(<BillingMigration start="waiting" />),
};

/** Figma's Running: the output streams in, with Stop. */
export const Running: StoryObj = {
  render: () => box(<BillingMigration start="running" />),
};

/** Figma's Denied: struck through, the agent asks how to go on. */
export const Denied: StoryObj = {
  render: () => box(<BillingMigration start="denied" />),
};

/** Figma's Failed: the exit code and the error, in red. */
export const Failed: StoryObj = {
  render: () => box(<BillingMigration start="failed" />),
};

/** Two commands wait at once: each well answers for its own command. */
export const TwoWaiting: StoryObj = {
  render: () => box(<ReleaseQueue />),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ display: 'grid' }}>
      {(['light', 'dark'] as const).map((scheme) => (
        <div key={scheme} data-ds-brand="theme-1" data-ds-scheme={scheme} style={{ background: 'var(--ds-background)', padding: 24, display: 'grid', gridTemplateColumns: 'repeat(2, 500px)', gap: 40, alignItems: 'start' }}>
          <BillingMigration start="waiting" />
          <BillingMigration start="failed" />
        </div>
      ))}
    </div>
  ),
};
