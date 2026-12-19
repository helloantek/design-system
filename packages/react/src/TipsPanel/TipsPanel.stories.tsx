import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';
import { TipsPanel } from './TipsPanel';
import { ALL_TAKEN, SOME_TAKEN, TIPS } from './TipsPanel.fixtures';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6721-10510';

const meta = {
  title: 'Patterns/Tips Panel',
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Tips Panel** ([open in Figma](${FIGMA_URL})): a grid of short \`tips\` for features people have not tried yet, each with one action (\`primary\` for the one that matters most). A tip that is taken (\`taken\` / \`defaultTaken\` / \`onTakenChange\`, \`onAction\`) turns into a quiet done state that says what happened (\`doneText\`), with Undo. The header counts what is done, the footer what waits below (\`limit\`, six by default); when every tip is taken the panel says so and can be closed (\`onClose\`).

**When to use:** pointing new people to features they have not tried yet, in a getting-started or “What’s new” panel of a dashboard or a dialog.
**When not to use:** steps that build on each other (use Setup Guide), or a single announcement (a banner or a toast is lighter).`,
      },
    },
  },
} satisfies Meta;

export default meta;

const box = (node: ReactNode) => <div style={{ width: 640 }}>{node}</div>;
const base = { title: 'Tips', tips: TIPS };

/** Take tips and undo them. */
export const Playground: StoryObj = {
  render: () => box(<TipsPanel {...base} />),
};

/** Figma's Fresh: every tip with its one action. */
export const Fresh: StoryObj = {
  render: () => box(<TipsPanel {...base} />),
};

/** Figma's Some taken: they quiet down and say what happened. */
export const SomeTaken: StoryObj = {
  render: () => box(<TipsPanel {...base} defaultTaken={SOME_TAKEN} />),
};

/** Figma's All taken: it says so, then closes. */
export const AllTaken: StoryObj = {
  render: () => box(<TipsPanel {...base} defaultTaken={ALL_TAKEN} />),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ display: 'grid' }}>
      {(['light', 'dark'] as const).map((scheme) => (
        <div key={scheme} data-ds-brand="theme-1" data-ds-scheme={scheme} style={{ background: 'var(--ds-background)', padding: 24 }}>
          {box(<TipsPanel {...base} title={`Tips (${scheme})`} defaultTaken={SOME_TAKEN} />)}
        </div>
      ))}
    </div>
  ),
};
