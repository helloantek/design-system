import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';
import { LiveWelcome, Welcome } from './WelcomeScreen.fixtures';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=8472-19465';

const meta = {
  title: 'Patterns/Welcome Screen',
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Welcome Screen** ([open in Figma](${FIGMA_URL})): the empty chat before the first message, with a greeting, the composer and starter cards.

The greeting follows the time of day (\`now\`) and the \`name\`. Picking a starter marks its card and types its \`prompt\` into the composer letter by letter (\`typeMs\`); typing yourself stops it, Enter completes it, and with reduced motion the prompt lands whole. \`paused\` says why nothing can be sent and turns the composer and the cards off (disable your \`leading\` and \`model\` buttons too). In a container narrower than 480 px the cards stack.

**When to use:** the first screen of a chat, or a new chat, where people may not know what to ask.
**When not to use:** a chat that already has messages (use the composer alone), or onboarding across a whole product (use Setup Guide).`,
      },
    },
  },
} satisfies Meta;

export default meta;

const box = (node: ReactNode, width = 640) => <div style={{ width: `min(${width}px, calc(100vw - 32px))` }}>{node}</div>;

/** Pick a card and watch its prompt type in; type to stop it, Enter to complete and send. */
export const Playground: StoryObj = {
  render: () => box(<LiveWelcome />),
};

/** Figma's Empty: greeting, composer, four starter cards. */
export const Empty: StoryObj = {
  render: () => box(<Welcome moment="empty" />),
};

/** Figma's Picked: the card stays marked while its prompt types in. */
export const Picked: StoryObj = {
  render: () => box(<Welcome moment="picked" />),
};

/** Figma's Ready: the full prompt is in the composer, Enter sends. */
export const Ready: StoryObj = {
  render: () => box(<Welcome moment="ready" />),
};

/** Figma's Paused: the daily limit is reached, the composer and the cards are off. */
export const Paused: StoryObj = {
  render: () => box(<Welcome moment="paused" />),
};

/** In 380 px the cards stack. */
export const Narrow: StoryObj = {
  render: () => box(<Welcome moment="empty" />, 380),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ display: 'grid' }}>
      {(['light', 'dark'] as const).map((scheme) => (
        <div key={scheme} data-ds-brand="theme-1" data-ds-scheme={scheme} style={{ background: 'var(--ds-background)', padding: 24, display: 'grid', gridTemplateColumns: '640px 640px', gap: 40, alignItems: 'start' }}>
          <Welcome moment="picked" />
          <Welcome moment="paused" />
        </div>
      ))}
    </div>
  ),
};
