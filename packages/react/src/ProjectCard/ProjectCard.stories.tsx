import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';
import { ProjectCard } from './ProjectCard';
import { PEOPLE, SUBTASKS } from './ProjectCard.fixtures';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6464-7762';

const meta = {
  title: 'Patterns/Project Card',
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Project Card** ([open in Figma](${FIGMA_URL})): a project in two lines that quietly unfolds. A ring with one segment per subtask, coloured by its \`status\`, and the number still open in the middle; the \`name\`, a \`status\` that opens a short picker (\`onStatusChange\`) and the \`due\` date (red when \`overdue\`); the \`people\` on it. Hovering, or pressing the name, unfolds the \`subtasks\` with their owner and filters them by status; pointing at a person lights their subtasks; a finished project closes its ring in green with a check.

**When to use:** a project or epic in a list or on a board, where the subtasks matter only on a closer look.
**When not to use:** the subtasks are the work itself (use a task list or Agent Plan), or there is a single task.`,
      },
    },
  },
} satisfies Meta;

export default meta;

const box = (node: ReactNode, height?: number) => <div style={{ width: 380, minHeight: height }}>{node}</div>;
const base = { name: 'Onboarding flow', defaultStatus: 'progress' as const, due: 'Due Oct 24', people: PEOPLE, subtasks: SUBTASKS };

/** Hover to unfold, point at a person, change the status. */
export const Playground: StoryObj = {
  render: () => box(<ProjectCard {...base} />, 260),
};

/** Figma's Folded. */
export const Folded: StoryObj = {
  render: () => box(<ProjectCard {...base} />),
};

/** Figma's Unfolded on hover. */
export const UnfoldedOnHover: StoryObj = {
  render: () => box(<ProjectCard {...base} defaultOpen />),
};

/** Figma's Pointing at a person. */
export const PointingAtAPerson: StoryObj = {
  render: () => box(<ProjectCard {...base} defaultOpen defaultPerson="maya" />),
};

/** Figma's Status picker open. */
export const StatusPickerOpen: StoryObj = {
  render: () => box(<ProjectCard {...base} defaultStatusOpen />, 200),
};

/** Figma's Overdue. */
export const Overdue: StoryObj = {
  render: () => box(<ProjectCard {...base} due="2 days late" overdue />),
};

/** Figma's Done. */
export const Done: StoryObj = {
  render: () => box(<ProjectCard {...base} defaultStatus="done" due="Done Oct 22" subtasks={SUBTASKS.map((s) => ({ ...s, status: 'done' as const }))} />),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ display: 'grid' }}>
      {(['light', 'dark'] as const).map((scheme) => (
        <div key={scheme} data-ds-brand="theme-1" data-ds-scheme={scheme} style={{ background: 'var(--ds-background)', padding: 24, display: 'grid', gridTemplateColumns: 'repeat(2, 380px)', gap: 40, alignItems: 'start' }}>
          <ProjectCard {...base} name={`Onboarding flow (${scheme})`} defaultOpen defaultPerson="maya" />
          <ProjectCard {...base} name={`Onboarding flow (${scheme}, late)`} due="2 days late" overdue />
        </div>
      ))}
    </div>
  ),
};
