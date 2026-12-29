import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';
import { LiveWorkflowCanvas, TicketReplies } from './WorkflowCanvas.fixtures';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=8302-17760';

const meta = {
  title: 'Patterns/Workflow Canvas',
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Workflow Canvas** ([open in Figma](${FIGMA_URL})): an automation drawn as \`steps\` linked left to right by \`links\`, a condition branching into Yes and No (a link's \`label\`).

Pass the \`status\` (\`live\`, \`running\`, \`stopped\`) and each step's state in \`states\`: the \`running\` step pulses and the link to it turns blue, \`done\` steps and their links turn green, a \`failed\` one red, and a \`skipped\` branch fades with dashed links. Steps are laid out in columns (\`workflowLayout\` from \`@helloantek/ds-core\`); they can be dragged, and Tidy up puts them back. Clicking a step selects it and the footer shows its \`detail\`; arrow keys move between steps, Escape clears the selection. The Plan B switch (\`planB\`) is yours to act on. Running it is yours: Run (\`onRun\`), Retry when stopped (\`onRetry\`, \`retryLabel\`).

**When to use:** showing an automation with steps that branch, how its run goes and where it broke.
**When not to use:** a straight When / Then automation (use Automation Card), or agents calling tools (use Agent Graph).`,
      },
    },
  },
} satisfies Meta;

export default meta;

const box = (node: ReactNode) => <div style={{ width: 792 }}>{node}</div>;

/** Run it: Sonnet 5.6 hits its rate limit at 7 tickets; Retry the other 5, or turn Plan B on first. Drag steps, Tidy up, click a step. */
export const Playground: StoryObj = {
  render: () => box(<LiveWorkflowCanvas />),
};

/** Figma's Finished: every step done, the No branch skipped. */
export const Finished: StoryObj = {
  render: () => box(<TicketReplies state="finished" />),
};

/** Figma's Running: the AI step pulses. */
export const Running: StoryObj = {
  render: () => box(<TicketReplies state="running" />),
};

/** Figma's Stopped: the AI step hit its rate limit; Retry. */
export const Stopped: StoryObj = {
  render: () => box(<TicketReplies state="stopped" />),
};

/** Figma's Plan B: the backup model answered the rest; it is selected and the footer says what it did. */
export const PlanB: StoryObj = {
  name: 'Plan B',
  render: () => box(<TicketReplies state="planb" />),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ display: 'grid' }}>
      {(['light', 'dark'] as const).map((scheme) => (
        <div key={scheme} data-ds-brand="theme-1" data-ds-scheme={scheme} style={{ background: 'var(--ds-background)', padding: 24, display: 'grid', gap: 40, width: 792 }}>
          <TicketReplies state="running" />
          <TicketReplies state="stopped" />
        </div>
      ))}
    </div>
  ),
};
