import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';
import { PricingPageWarning } from './InjectionWarning.fixtures';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=8095-15295';

const meta = {
  title: 'Patterns/Injection Warning',
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Injection Warning** ([open in Figma](${FIGMA_URL})): something the agent read – a web page, an email, a file – holds instructions aimed at the agent. The agent stops; the card names the \`source\`, shows the \`excerpt\` with the \`instruction\` tinted, says whether it was \`hidden\` from people and what it \`asks\` for. Skip it (\`onSkip\`) or read it with its orders ignored (\`onRead\`); both fold to one line with Undo (\`onUndo\`, \`status\`; \`injectionWarningNext\` from \`@helloantek/ds-core\`). When an admin rule blocks such sources (\`status="blocked"\`) the line says so and offers Details, no choice. Focus follows the card as it folds.

**When to use:** an agent reads content from outside – the web, inboxes, shared files – and that content may try to steer it.
**When not to use:** a filter caught something a person typed to the model (use Guardrail Hits), or a written rule stopped an action (use Policy Block).`,
      },
    },
  },
} satisfies Meta;

export default meta;

const box = (node: ReactNode) => <div style={{ width: 460 }}>{node}</div>;

/** Skip the page or read it; Undo brings the choice back. */
export const Playground: StoryObj = {
  render: () => box(<PricingPageWarning />),
};

/** Figma's In chat: the agent stops before acting on the page. */
export const NeedsYou: StoryObj = {
  render: () => box(<PricingPageWarning start="needs-you" />),
};

/** Figma's Skipped: one line, the agent goes on without it. */
export const Skipped: StoryObj = {
  render: () => box(<PricingPageWarning start="skipped" />),
};

/** Figma's Read anyway: its orders are ignored, and it says so. */
export const ReadAnyway: StoryObj = {
  render: () => box(<PricingPageWarning start="read" />),
};

/** Figma's Blocked by your admin: no choice, only why. */
export const Blocked: StoryObj = {
  render: () => box(<PricingPageWarning start="blocked" />),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ display: 'grid' }}>
      {(['light', 'dark'] as const).map((scheme) => (
        <div key={scheme} data-ds-brand="theme-1" data-ds-scheme={scheme} style={{ background: 'var(--ds-background)', padding: 24, display: 'grid', gridTemplateColumns: 'repeat(2, 460px)', gap: 40, alignItems: 'start' }}>
          <PricingPageWarning start="needs-you" />
          <PricingPageWarning start="read" />
        </div>
      ))}
    </div>
  ),
};
