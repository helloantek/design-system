import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';
import { OutboundEmailBlock } from './PolicyBlock.fixtures';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=8092-15038';

const meta = {
  title: 'Patterns/Policy Block',
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Policy Block** ([open in Figma](${FIGMA_URL})): a rule stopped what the agent was about to do. The card names the \`action\`, quotes the \`rule\` with its \`source\`, and offers a way on: ask for an exception (\`onAsk\`) or keep the work as a draft (\`onKeepDraft\`). While the ask waits (\`status="asked"\`) it says who has it and since when (\`approver\`, \`time\`), with Cancel request; \`approved\` holds for this run only and \`declined\` gives the \`reason\`; both go on with \`proceedLabel\` (\`onProceed\`).

**When to use:** an agent's action breaks a written rule of the team or the company – a limit, a list of who may be contacted, a spending cap – and a person can make an exception.
**When not to use:** a person approves each action anyway (use Approval Card), a safety filter caught what someone wrote (use Guardrail Hits or Injection Warning), or the action failed for a technical reason (use Tool Call Card).`,
      },
    },
  },
} satisfies Meta;

export default meta;

const box = (node: ReactNode) => <div style={{ width: 460 }}>{node}</div>;

/** Ask for an exception, then cancel the request. */
export const Playground: StoryObj = {
  render: () => box(<OutboundEmailBlock />),
};

/** Figma's In chat: the agent's next step was stopped by a rule. */
export const Blocked: StoryObj = {
  render: () => box(<OutboundEmailBlock start="blocked" />),
};

/** Figma's Asked: who has the request, and since when. */
export const Asked: StoryObj = {
  render: () => box(<OutboundEmailBlock start="asked" />),
};

/** Figma's Approved: for this run only. */
export const Approved: StoryObj = {
  render: () => box(<OutboundEmailBlock start="approved" />),
};

/** Figma's Declined: the reason, and what the agent does instead. */
export const Declined: StoryObj = {
  render: () => box(<OutboundEmailBlock start="declined" />),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ display: 'grid' }}>
      {(['light', 'dark'] as const).map((scheme) => (
        <div key={scheme} data-ds-brand="theme-1" data-ds-scheme={scheme} style={{ background: 'var(--ds-background)', padding: 24, display: 'grid', gridTemplateColumns: 'repeat(2, 460px)', gap: 40, alignItems: 'start' }}>
          <OutboundEmailBlock start="blocked" />
          <OutboundEmailBlock start="declined" />
        </div>
      ))}
    </div>
  ),
};
