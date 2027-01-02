import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';
import { LiveMentions, Mentions } from './MentionMenu.fixtures';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=8473-19581';

const meta = {
  title: 'Patterns/Mention Menu',
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Mention Menu** ([open in Figma](${FIGMA_URL})): a composer where @ lists people, agents and files, and / lists commands.

Pass the \`items\`, each with its \`kind\` (\`person\`, \`agent\`, \`file\` or \`command\`), \`name\` and \`hint\`. Typing filters by the start of any word; Arrow keys move, Enter or Tab picks, Escape closes the list until another @ or /. A pick becomes a chip in the text (people neutral, agents violet, files outlined, commands teal), and Backspace right after it removes it whole. The value stays plain text: a name from \`items\` that stands in it is a chip, and \`onSubmit\` gets the message and the \`items\` it mentions. The composer is the AI Chat Composer with \`variant="docked"\`.

**When to use:** a composer where a message can bring in a teammate, hand work to an agent, attach a file or run a command.
**When not to use:** picking from a fixed list outside the text (use Select), or @ mentions in comments (Comment Thread has its own).`,
      },
    },
  },
} satisfies Meta;

export default meta;

const box = (node: ReactNode, width = 520) => <div style={{ width: `min(${width}px, calc(100vw - 32px))` }}>{node}</div>;

/** Type @ or /, move with the arrows, pick with Enter or Tab, then send. */
export const Playground: StoryObj = {
  render: () => box(<LiveMentions />),
};

/** Figma's At rest: the placeholder says what @ and / do. */
export const AtRest: StoryObj = {
  render: () => box(<Mentions moment="rest" />),
};

/** Figma's @ typed: people, agents and files, the first is lit. */
export const Mention: StoryObj = {
  render: () => box(<Mentions moment="mention" />),
};

/** Figma's Filtering: @ma keeps what matches. */
export const Filtering: StoryObj = {
  render: () => box(<Mentions moment="filtering" />),
};

/** Figma's / typed: commands with what each does. */
export const Commands: StoryObj = {
  render: () => box(<Mentions moment="commands" />),
};

/** Figma's No match: the list says so, Escape closes it. */
export const NoMatch: StoryObj = {
  render: () => box(<Mentions moment="empty" />),
};

/** Figma's Picked: each pick is a chip in the text. */
export const Picked: StoryObj = {
  render: () => box(<Mentions moment="picked" />),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ display: 'grid' }}>
      {(['light', 'dark'] as const).map((scheme) => (
        <div key={scheme} data-ds-brand="theme-1" data-ds-scheme={scheme} style={{ background: 'var(--ds-background)', padding: 24, display: 'grid', gridTemplateColumns: '520px 520px', gap: 40, alignItems: 'start' }}>
          <Mentions moment="mention" />
          <Mentions moment="picked" />
        </div>
      ))}
    </div>
  ),
};
