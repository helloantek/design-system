import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';
import { DealDesk, LiveAgentBuilder } from './AgentBuilder.fixtures';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=8297-17047';

const meta = {
  title: 'Patterns/Agent Builder',
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Agent Builder** ([open in Figma](${FIGMA_URL})): make an agent and try it in one place. A name and an avatar, its instructions with a count (red past \`instructionsLimit\`), the tools it may use (\`tools\`, each with a switch; \`toolsOn\` are the ones on) and the files it knows (\`files\`, ready or uploading). The test chat beside it says what is on; your composer (\`composer\`) asks a question, and you send the run back in \`test\`: its steps spin and check off, then the answer. Switching a tool off changes the next answer.

Create agent waits for a name and for instructions within the limit. The chat is a log, so new steps and the answer are read out.

**When to use:** setting up a custom agent when people want to see how it behaves before they save it.
**When not to use:** picking a ready-made agent (use Agent Gallery), or only choosing which tools an agent may use (use Tool Catalog).`,
      },
    },
  },
} satisfies Meta;

export default meta;

const box = (node: ReactNode) => <div style={{ width: 792 }}>{node}</div>;

/** The second file uploads; send the question (or your own) to watch the steps, then switch Gmail off and ask again. */
export const Playground: StoryObj = {
  render: () => box(<LiveAgentBuilder />),
};

/** Figma's Setting up: a file uploads, the chat waits for a question. */
export const SettingUp: StoryObj = {
  render: () => box(<DealDesk state="setup" />),
};

/** Figma's Testing: each step spins, then checks off. */
export const Testing: StoryObj = {
  render: () => box(<DealDesk state="testing" />),
};

/** Figma's Answered: the steps, then the answer. */
export const Answered: StoryObj = {
  render: () => box(<DealDesk state="answered" />),
};

/** Figma's A tool off: the chat says so in its next answer. */
export const ToolOff: StoryObj = {
  render: () => box(<DealDesk state="tool-off" />),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ display: 'grid' }}>
      {(['light', 'dark'] as const).map((scheme) => (
        <div key={scheme} data-ds-brand="theme-1" data-ds-scheme={scheme} style={{ background: 'var(--ds-background)', padding: 24, display: 'grid', gridTemplateColumns: '792px', gap: 40 }}>
          <DealDesk state="answered" />
        </div>
      ))}
    </div>
  ),
};
