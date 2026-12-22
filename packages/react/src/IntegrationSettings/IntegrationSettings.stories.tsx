import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';
import { SlackSettings } from './IntegrationSettings.fixtures';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6736-12241';

const meta = {
  title: 'Patterns/Integration Settings',
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Integration Settings** ([open in Figma](${FIGMA_URL})): the settings card of one connected service. Its logo (\`icon\`), name (\`title\`, \`badge\`) and when it was connected (\`status\`), with a switch that pauses it (\`paused\`, \`onPausedChange\`), and an \`IntegrationSettingsSection\` per setting: a Field with an Input, a Select, or a key with Regenerate (\`IntegrationSettingsKey\`). A change (\`changed\`) brings up a save bar with **Discard** and **Save**; a wrong value (\`problem\`) says why and holds Save back; a paused service keeps its settings, greyed out (\`disabled\` on the Fields). \`settingsChanged\`, \`addressProblem\`, \`suggestAddress\` and \`maskKey\` come from \`@helloantek/ds-core\`.

**When to use:** the settings of one connected service – a workspace, an ad account, a data source – where changes save only when someone confirms and can be discarded.
**When not to use:** picking which services to connect (use Integration Picker), or long settings with many sections (split them into separate cards or pages).`,
      },
    },
  },
} satisfies Meta;

export default meta;

const box = (node: ReactNode) => <div style={{ width: 520 }}>{node}</div>;

/** Change a setting, save or discard it, make a new key, pause the service. */
export const Playground: StoryObj = {
  render: () => box(<SlackSettings />),
};

/** Figma's Saved: everything as it is. */
export const Saved: StoryObj = {
  render: () => box(<SlackSettings />),
};

/** Figma's Changed: a save bar with Discard and Save. */
export const Changed: StoryObj = {
  render: () => box(<SlackSettings start="changed" />),
};

/** Figma's Wrong value: why, and Save holds back. */
export const WrongValue: StoryObj = {
  render: () => box(<SlackSettings start="invalid" />),
};

/** Figma's Paused: the settings stay, greyed out. */
export const Paused: StoryObj = {
  render: () => box(<SlackSettings start="paused" />),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ display: 'grid' }}>
      {(['light', 'dark'] as const).map((scheme) => (
        <div key={scheme} data-ds-brand="theme-1" data-ds-scheme={scheme} style={{ background: 'var(--ds-background)', padding: 24, display: 'grid', gridTemplateColumns: 'repeat(2, 520px)', gap: 40, alignItems: 'start' }}>
          <SlackSettings start="changed" />
          <SlackSettings start="paused" />
        </div>
      ))}
    </div>
  ),
};
