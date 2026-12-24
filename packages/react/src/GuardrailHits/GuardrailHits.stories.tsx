import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';
import { SupportBotHits } from './GuardrailHits.fixtures';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=8093-15104';

const meta = {
  title: 'Patterns/Guardrail Hits',
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Guardrail Hits** ([open in Figma](${FIGMA_URL})): the log of what an AI feature's safety filters caught. Each of the \`hits\` names the guardrail, what it did (\`action\`: blocked the message or redacted a part of it), \`where\` and \`time\`. The switch filters by what was done (\`filter\`, \`onFilterChange\`) and shows the \`counts\` of the whole \`period\`. A hit opens to the words that set it off (\`input\`, with \`<GuardrailMatch>\`) next to what the model was \`shown\`, and can be marked "Not a hit" (\`onNotHit\`, then \`onUndo\`): it steps back and stops counting. With no hits the card says how many messages were \`checked\`.

**When to use:** reviewing what a live AI feature's guardrails stopped or hid, to catch false alarms and patterns of misuse.
**When not to use:** one message is being stopped right now (use Injection Warning or Policy Block), or a person approves each action (use Approval Card).`,
      },
    },
  },
} satisfies Meta;

export default meta;

const box = (node: ReactNode) => <div style={{ width: 500 }}>{node}</div>;

/** Filter the log, open a hit, mark it "Not a hit" and undo that. */
export const Playground: StoryObj = {
  render: () => box(<SupportBotHits />),
};

/** Figma's The log: the newest hits, filtered by what was done. */
export const Log: StoryObj = {
  render: () => box(<SupportBotHits start="list" />),
};

/** Figma's Open: the words that set it off, and what the model was shown. */
export const Open: StoryObj = {
  render: () => box(<SupportBotHits start="open" />),
};

/** Figma's Not a hit: the row steps back, with Undo. */
export const NotAHit: StoryObj = {
  render: () => box(<SupportBotHits start="not-hit" />),
};

/** Figma's No hits: how many messages were checked. */
export const NoHits: StoryObj = {
  render: () => box(<SupportBotHits start="empty" />),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ display: 'grid' }}>
      {(['light', 'dark'] as const).map((scheme) => (
        <div key={scheme} data-ds-brand="theme-1" data-ds-scheme={scheme} style={{ background: 'var(--ds-background)', padding: 24, display: 'grid', gridTemplateColumns: 'repeat(2, 500px)', gap: 40, alignItems: 'start' }}>
          <SupportBotHits start="open" />
          <SupportBotHits start="not-hit" />
        </div>
      ))}
    </div>
  ),
};
