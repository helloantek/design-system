import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';
import { LiveMcpServers, TeamServers } from './McpServers.fixtures';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=8299-17522';

const meta = {
  title: 'Patterns/MCP Servers',
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **MCP Servers** ([open in Figma](${FIGMA_URL})): the servers an agent can reach and what it may do with them. A row per server with its logo and state: connected (a tool count and a switch), needs sign-in (Sign in) or couldn’t connect (why, and Retry). A connected row opens its tools, each with a checkbox; Read only marks the ones that only read.

Add server opens a form above the list. \`onAdd\` connects: while its promise runs the form says Connecting…; if it throws, the message goes under the URL field and the button says Try again. Connecting, signing in and retrying are yours (\`onAdd\`, \`onSignIn\`, \`onRetry\`): pass the servers back with their new status.

**When to use:** settings where people connect MCP servers to an agent and narrow down which of their tools it may call.
**When not to use:** a product’s own integrations (use Integration Picker), or choosing tools by what they do rather than by server (use Tool Catalog).`,
      },
    },
  },
} satisfies Meta;

export default meta;

const box = (node: ReactNode) => <div style={{ width: 500 }}>{node}</div>;

/** Open a server and pick its tools, switch servers, Sign in, Retry, and Add server (its first try fails, as in Figma). */
export const Playground: StoryObj = {
  render: () => box(<LiveMcpServers />),
};

/** Figma's list: connected, needs sign-in, couldn’t connect. */
export const Servers: StoryObj = {
  render: () => box(<TeamServers state="list" />),
};

/** Figma's open server: its tools, each with a checkbox. */
export const OpenServer: StoryObj = {
  render: () => box(<TeamServers state="open" />),
};

/** Figma's Add server while it connects. */
export const Connecting: StoryObj = {
  render: () => box(<TeamServers state="add" />),
};

/** Figma's Couldn’t add: why, under the field. */
export const CouldNotAdd: StoryObj = {
  render: () => box(<TeamServers state="error" />),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ display: 'grid' }}>
      {(['light', 'dark'] as const).map((scheme) => (
        <div key={scheme} data-ds-brand="theme-1" data-ds-scheme={scheme} style={{ background: 'var(--ds-background)', padding: 24, display: 'grid', gridTemplateColumns: 'repeat(2, 500px)', gap: 40, alignItems: 'start' }}>
          <TeamServers state="open" />
          <TeamServers state="error" />
        </div>
      ))}
    </div>
  ),
};
