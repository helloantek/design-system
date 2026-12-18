import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';
import { SetupGuide } from './SetupGuide';
import { ALL_TASKS, GROUP_DONE, GROUPS, GUIDE_LABELS, ONE_DONE } from './SetupGuide.fixtures';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6711-10320';

const meta = {
  title: 'Patterns/Setup Guide',
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Setup Guide** ([open in Figma](${FIGMA_URL})): an onboarding panel for a corner of the dashboard. A bar with how many tasks are done, then \`groups\` of tasks that open one at a time (\`openGroup\`; by default the first one not done). Each task unlocks the next (a locked one has a dashed ring); pressing a ready task marks it done (\`done\`, \`onTask\`), a finished task and a finished group strike through and the next group opens. **Edit** hides groups you do not need (\`hidden\`, \`editing\`), the panel folds into a small bar and back (\`folded\`), × closes it (\`onClose\`), and when everything is done it says so (\`onDismiss\`).

**When to use:** onboarding with a few areas, each made of steps that build on each other, shown as a guide people can fold away and come back to.
**When not to use:** a single short list of steps (use Progress Tracker), or steps that can be done in any order.`,
      },
    },
  },
} satisfies Meta;

export default meta;

const box = (node: ReactNode) => <div style={{ width: 320 }}>{node}</div>;
const base = { title: 'Setup guide', groups: GROUPS, labels: GUIDE_LABELS };

/** Do the tasks, open other groups, Edit, fold. */
export const Playground: StoryObj = {
  render: () => box(<SetupGuide {...base} />),
};

/** Figma's Start: the first group open, its first task ready. */
export const Start: StoryObj = {
  render: () => box(<SetupGuide {...base} />),
};

/** Figma's A group done: struck through, the next one opens. */
export const AGroupDone: StoryObj = {
  render: () => box(<SetupGuide {...base} defaultDone={GROUP_DONE} />),
};

/** Figma's Edit: choose the groups you need. */
export const Edit: StoryObj = {
  render: () => box(<SetupGuide {...base} defaultDone={ONE_DONE} defaultHidden={['account']} defaultEditing />),
};

/** Figma's Folded: a small bar that opens again. */
export const Folded: StoryObj = {
  render: () => box(<SetupGuide {...base} defaultDone={GROUP_DONE} defaultFolded />),
};

/** Figma's All done: it says so, then goes. */
export const AllDone: StoryObj = {
  render: () => box(<SetupGuide {...base} defaultDone={ALL_TASKS} />),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ display: 'grid' }}>
      {(['light', 'dark'] as const).map((scheme) => (
        <div key={scheme} data-ds-brand="theme-1" data-ds-scheme={scheme} style={{ background: 'var(--ds-background)', padding: 24, display: 'grid', gridTemplateColumns: 'repeat(2, 320px)', gap: 40, alignItems: 'start' }}>
          <SetupGuide {...base} title={`Setup guide (${scheme})`} />
          <SetupGuide {...base} title={`Setup guide (${scheme}, a group done)`} defaultDone={GROUP_DONE} />
        </div>
      ))}
    </div>
  ),
};
