import { ledgerApplyUndo } from '@helloantek/ds-core';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState, type ReactNode } from 'react';
import { AgentLedger } from './AgentLedger';
import { AGENT, CHANGES, NOTICE, UNDONE } from './AgentLedger.fixtures';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6400-6355';

const meta = {
  title: 'Patterns/Agent Ledger',
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Agent Ledger** ([open in Figma](${FIGMA_URL})): everything an agent changed in your systems (\`changes\`), newest on top, each change with its undo. A row shows the action, what it touched and its \`before\` and \`after\`; pointing at a row shows Undo, and Undo asks first (\`confirming\`): what goes with it (\`also\`, blue) and what can't be taken back (\`cannot\`, amber). An undone change stays in the ledger, struck through, with Redo (\`onUndo\`, \`onRedo\`); a \`notice\` over the ledger says what happened.

**When to use:** an agent acts in other tools (CRM, billing, email) and people need to see and reverse what it did.
**When not to use:** the agent only proposes changes for review (use Inline Diff or Approval Card), or the actions can't be undone.`,
      },
    },
  },
} satisfies Meta;

export default meta;

const box = (node: ReactNode) => <div style={{ width: 600 }}>{node}</div>;

function Live() {
  const [changes, setChanges] = useState(CHANGES);
  const [undone, setUndone] = useState(false);
  return (
    <AgentLedger
      agent={AGENT}
      changes={changes}
      notice={undone ? NOTICE : undefined}
      onUndo={(id) => {
        setChanges((now) => ledgerApplyUndo(now, id));
        setUndone(true);
      }}
      onRedo={(id) => setChanges((now) => now.map((c) => (c.id === id ? { ...c, undone: false } : c)))}
    />
  );
}

/** Point at a row and Undo: it asks first, then strikes the change through with Redo. */
export const Playground: StoryObj = {
  render: () => box(<Live />),
};

/** Figma's Changes. */
export const Changes: StoryObj = {
  render: () => box(<AgentLedger agent={AGENT} changes={CHANGES} />),
};

/** Figma's Pointing at Undo. */
export const PointingAtUndo: StoryObj = {
  render: () => box(<AgentLedger agent={AGENT} changes={CHANGES} defaultConfirming="price" />),
};

/** Figma's Undone. */
export const Undone: StoryObj = {
  render: () => box(<AgentLedger agent={AGENT} changes={UNDONE} notice={NOTICE} />),
};

/** Figma's Empty. */
export const Empty: StoryObj = {
  render: () => box(<AgentLedger agent={AGENT} changes={[]} />),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ display: 'grid' }}>
      {(['light', 'dark'] as const).map((scheme) => (
        <div key={scheme} data-ds-brand="theme-1" data-ds-scheme={scheme} style={{ background: 'var(--ds-background)', padding: 24, display: 'grid', gridTemplateColumns: 'repeat(2, 600px)', gap: 40, alignItems: 'start' }}>
          <AgentLedger agent={`${AGENT} (${scheme})`} changes={CHANGES} defaultConfirming="price" />
          <AgentLedger agent={`${AGENT} (${scheme}, undone)`} changes={UNDONE} notice={NOTICE} />
        </div>
      ))}
    </div>
  ),
};
