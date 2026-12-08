import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState, type ReactNode } from 'react';
import { ConflictRadar } from './ConflictRadar';
import { AGENTS, CLEAN, PICKED, SETTLED, TWO } from './ConflictRadar.fixtures';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6366-5290';

const meta = {
  title: 'Patterns/Conflict Radar',
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Conflict Radar** ([open in Figma](${FIGMA_URL})): agents working on their own branches at once, and where they get in each other's way. A row per file (\`files\`) and a column per agent (\`agents\`): a violet mark where the agent changed the file, amber marks joined by a line where agents changed the same lines (\`conflict\`). The panel opens the first conflict still to settle (\`open\`) with each agent's way in one sentence (\`ways\`); picking one (\`onPick\`) marks it, and once the app has applied it, it sets the file's \`kept\` and the row turns green. Merge (\`onMerge\`) unlocks once every conflict is settled.

**When to use:** several agents change the same codebase on their own branches and people must settle where they overlap.
**When not to use:** only one agent changes files, or agents never touch the same files.`,
      },
    },
  },
} satisfies Meta;

export default meta;

const box = (node: ReactNode) => <div style={{ width: 640 }}>{node}</div>;

function Live() {
  const [files, setFiles] = useState(TWO);
  const apply = (file: string, agent: string) => setFiles((all) => all.map((f) => (f.id === file ? { ...f, kept: agent } : f)));
  return <ConflictRadar agents={AGENTS} files={files} onPick={apply} />;
}

/** Pick a way for each conflict, then Merge. */
export const Playground: StoryObj = {
  render: () => box(<Live />),
};

/** Figma's Two conflicts, one opened. */
export const TwoConflicts: StoryObj = {
  render: () => box(<ConflictRadar agents={AGENTS} files={TWO} />),
};

/** Figma's A way picked: payment.ts is kept, Checkout's way is picked for the tests. */
export const WayPicked: StoryObj = {
  render: () => box(<ConflictRadar agents={AGENTS} files={PICKED} defaultPicked={{ spec: 'checkout' }} />),
};

/** Figma's All settled: Merge is ready. */
export const AllSettled: StoryObj = {
  render: () => box(<ConflictRadar agents={AGENTS} files={SETTLED} />),
};

/** Figma's No conflicts. */
export const NoConflicts: StoryObj = {
  render: () => box(<ConflictRadar agents={AGENTS} files={CLEAN} />),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ display: 'grid' }}>
      {(['light', 'dark'] as const).map((scheme) => (
        <div key={scheme} data-ds-brand="theme-1" data-ds-scheme={scheme} style={{ background: 'var(--ds-background)', padding: 24, display: 'grid', gridTemplateColumns: 'repeat(2, 640px)', gap: 40, alignItems: 'start' }}>
          <ConflictRadar agents={AGENTS} files={PICKED} defaultPicked={{ spec: 'checkout' }} labels={{ title: `Parallel work (${scheme})`, files: `Files (${scheme})` }} />
          <ConflictRadar agents={AGENTS} files={SETTLED} labels={{ title: `Parallel work (${scheme}, settled)`, files: `Files (${scheme}, settled)` }} />
        </div>
      ))}
    </div>
  ),
};
