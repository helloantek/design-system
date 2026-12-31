import type { Meta, StoryObj } from '@storybook/react-vite';
import { Dock, LiveAgentDock, LiveLivePill, Pill } from './AgentDock.fixtures';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=8377-18749';

const meta = {
  title: 'Patterns/Agent Dock',
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Agent Dock** ([open in Figma](${FIGMA_URL})): background agents gathered in a corner, and the **Live Pill** for one agent's run in an app header.

**AgentDock** takes the \`agents\` (\`id\`, \`name\`, \`status\`: \`running\`, \`waiting\`, \`done\` or \`failed\`, its \`step\`, \`progress\` while it runs, \`time\` otherwise, \`shimmer\` when the step just changed). Folded it is a pill with a ring per agent that needs you or runs and a count; the pill opens the list (\`open\`, \`defaultOpen\`, \`onOpenChange\`) and focus moves to Collapse; Escape folds it back to the pill. The rows put what needs you first (\`agentDockOrder\`): a waiting agent asks its question with Approve and Deny (\`onApprove\`, \`onDeny\`), a done one has Open (\`onOpen\`), a failed one Retry (\`onRetry\`); Clear done (\`onClearDone\`) clears the finished rows. A polite status says how many need you. It is not fixed in place: put it in your corner.

**LivePill** shows the \`agent\`, its \`activity\` and how far it got (\`steps\`, \`current\`). It opens a card (\`expanded\`, \`defaultExpanded\`, \`onExpandedChange\`) with the \`task\`, the steps, a progress bar, Stop (\`onStop\`), Hide and Open run (\`onOpen\`); Escape, Hide or a press outside closes it. When the run ends (\`state\` \`done\` or \`stopped\`) the pill shows the \`result\` with Undo (\`onUndo\`). The slot keeps its width, so the card opening moves nothing beside it.

**When to use:** agents that keep working while people do other things, and that sometimes need an answer (approve a payment, retry a sign-in).
**When not to use:** a full run history or a fleet of agents (use Agent Monitor or Agent Fleet), or a single run the person is watching (use Agent Plan).`,
      },
    },
  },
} satisfies Meta;

export default meta;

/** Agents move along; the pill opens the list; Approve, Deny, Retry and Clear done work. */
export const Playground: StoryObj = {
  render: () => <LiveAgentDock />,
};

/** Figma's Folded: rings and a count in a corner. */
export const Folded: StoryObj = {
  render: () => <Dock moment="folded" />,
};

/** Figma's Open: each agent with its step; what needs you first. */
export const Open: StoryObj = {
  render: () => <Dock moment="open" />,
};

/** Figma's Approved: the rows re-sort, a finished ring turns into a check. */
export const Approved: StoryObj = {
  render: () => <Dock moment="approved" />,
};

/** The Live Pill live: the agent works through its steps; the pill opens the card; Stop ends it, Undo starts again. */
export const LivePillPlayground: StoryObj = {
  name: 'Live Pill · Playground',
  render: () => <LiveLivePill />,
};

/** Figma's Live Pill · Running: the agent and what it does, at a fixed width. */
export const LivePillRunning: StoryObj = {
  name: 'Live Pill · Running',
  render: () => <Pill moment="running" />,
};

/** Figma's Live Pill · Open: steps, progress, Stop, Hide, Open run. */
export const LivePillOpen: StoryObj = {
  name: 'Live Pill · Open',
  render: () => <Pill moment="open" />,
};

/** Figma's Live Pill · Done: the result with Undo. */
export const LivePillDone: StoryObj = {
  name: 'Live Pill · Done',
  render: () => <Pill moment="done" />,
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ display: 'grid' }}>
      {(['light', 'dark'] as const).map((scheme) => (
        <div key={scheme} data-ds-brand="theme-1" data-ds-scheme={scheme} style={{ background: 'var(--ds-background)', padding: 24, display: 'grid', gridTemplateColumns: '400px 600px', gap: 40, alignItems: 'start' }}>
          <Dock moment="open" />
          <Pill moment="open" />
        </div>
      ))}
    </div>
  ),
};
