import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState, type ReactNode } from 'react';
import { IntegrationPicker } from './IntegrationPicker';
import { APP, INTEGRATIONS } from './IntegrationPicker.fixtures';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6734-12138';

const meta = {
  title: 'Patterns/Integration Picker',
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Integration Picker** ([open in Figma](${FIGMA_URL})): the integrations page of a command menu. A search on top (\`query\`), connected services first and the rest under them, each with its logo and what it is for. The one in focus (\`active\`) opens on the right with what it does and its **switch**, or **Connect** when it is not connected yet: both call \`onConnectedChange\`, and the service moves once its \`connected\` changes. From the search, Up and Down move, Enter switches, and ⌘/ (Ctrl+/) goes back to it. A search with no match offers to ask for one (\`onRequest\`); \`onBack\` and \`onExplore\` show their buttons.

**When to use:** browsing and switching the services a product connects to, from a command menu or a settings page, where people want to see what each one does before they connect it.
**When not to use:** settings of one connected service (use Integration Settings), or a list of two or three services (simple rows with a switch are enough).`,
      },
    },
  },
} satisfies Meta;

export default meta;

const box = (node: ReactNode) => <div style={{ width: 680 }}>{node}</div>;
const noop = () => {};
const actions = { onBack: noop, onExplore: noop, onRequest: noop };

/** Connect and the switch work at once; Request an integration clears the search. */
function Demo() {
  const [integrations, setIntegrations] = useState(INTEGRATIONS);
  const [query, setQuery] = useState('');
  return (
    <IntegrationPicker
      {...APP}
      {...actions}
      integrations={integrations}
      query={query}
      onQueryChange={setQuery}
      onRequest={() => setQuery('')}
      onConnectedChange={(id, connected) => setIntegrations((all) => all.map((i) => (i.id === id ? { ...i, connected } : i)))}
    />
  );
}

/** Search, move with the arrows, switch with Enter. */
export const Playground: StoryObj = {
  render: () => box(<Demo />),
};

/** Figma's A connected service in focus: what it does, its switch. */
export const ConnectedService: StoryObj = {
  render: () => box(<IntegrationPicker {...APP} {...actions} integrations={INTEGRATIONS} />),
};

/** Figma's One not connected yet: Connect. */
export const NotConnectedYet: StoryObj = {
  render: () => box(<IntegrationPicker {...APP} {...actions} integrations={INTEGRATIONS} defaultActive="figma" />),
};

/** Figma's No match: ask for one. */
export const NoMatch: StoryObj = {
  render: () => box(<IntegrationPicker {...APP} {...actions} integrations={INTEGRATIONS} defaultQuery="zap" />),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ display: 'grid' }}>
      {(['light', 'dark'] as const).map((scheme) => (
        <div key={scheme} data-ds-brand="theme-1" data-ds-scheme={scheme} style={{ background: 'var(--ds-background)', padding: 24, display: 'grid', gridTemplateColumns: 'repeat(2, 680px)', gap: 40, alignItems: 'start' }}>
          <IntegrationPicker {...APP} {...actions} integrations={INTEGRATIONS} />
          <IntegrationPicker {...APP} {...actions} integrations={INTEGRATIONS} defaultActive="figma" />
        </div>
      ))}
    </div>
  ),
};
