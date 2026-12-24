import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';
import { SupportTrustLevels } from './TrustLevels.fixtures';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=8090-14550';

const meta = {
  title: 'Patterns/Trust Levels',
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Trust Levels** ([open in Figma](${FIGMA_URL})): how far one agent may go, set per action. Give it the \`agent\`, its \`actions\` (each with an \`id\`, \`label\`, \`icon\`, \`risk\` and optionally \`locked\`) and the \`saved\` levels by id. Each action asks first, runs on its own unless risky, or just runs: a Primary Tabs List (\`ds-tabs-list--primary\`) working as a radio group, so the chosen level stands out; the arrow keys move between levels. An action with \`riskyWhen\` opens its rules from its name, or when If risky is picked (\`open\`, \`defaultOpen\`, \`onOpenChange\`). A locked action always asks, and \`note\` says why. A risky action newly set to Just do it shows its \`warning\`; changes (\`value\`, \`defaultValue\`, \`onValueChange\`) wait in a footer for Save (\`onSave\`) or Discard (\`onDiscard\`). \`trustLevelChanges\`, \`trustLevelWarns\` and \`trustLevelKeyTarget\` from \`@helloantek/ds-core\`.

**When to use:** deciding, action by action, which steps of one agent need a person – sending, paying, deleting – and which run alone.
**When not to use:** one setting for the whole agent is enough (use Autonomy Dial), or the agent asks for one right for a while (use Permission Request).`,
      },
    },
  },
} satisfies Meta;

export default meta;

const box = (node: ReactNode) => <div style={{ width: 560 }}>{node}</div>;

/** Pick levels, open Give refunds' rules, Save or Discard. */
export const Playground: StoryObj = {
  render: () => box(<SupportTrustLevels />),
};

/** Figma's Per action: each asks first, only when risky, or just runs. */
export const PerAction: StoryObj = {
  render: () => box(<SupportTrustLevels start="saved" />),
};

/** Figma's If risky, explained: what makes this action ask. */
export const IfRiskyExplained: StoryObj = {
  render: () => box(<SupportTrustLevels start="risky" />),
};

/** Figma's Changed: a risky action set to Just do it warns and waits for Save. */
export const Changed: StoryObj = {
  render: () => box(<SupportTrustLevels start="changed" />),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ display: 'grid' }}>
      {(['light', 'dark'] as const).map((scheme) => (
        <div key={scheme} data-ds-brand="theme-1" data-ds-scheme={scheme} style={{ background: 'var(--ds-background)', padding: 24, display: 'grid', gridTemplateColumns: 'repeat(2, 560px)', gap: 40, alignItems: 'start' }}>
          <SupportTrustLevels start="risky" />
          <SupportTrustLevels start="changed" />
        </div>
      ))}
    </div>
  ),
};
