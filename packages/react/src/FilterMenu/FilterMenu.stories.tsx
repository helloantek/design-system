import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';
import { FilterMenu } from './FilterMenu';
import { DEAL_EMPTY, DEAL_FILTERS, FILTERS_ON, FILTERS_SEVERAL } from './FilterMenu.fixtures';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6731-12018';

const meta = {
  title: 'Patterns/Filter Menu',
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Filter Menu** ([open in Figma](${FIGMA_URL})): filters for a list, table or board, grouped (\`groups\`: stage, deal size, region) in a card under an Outline **Filters** button that counts them. Every active filter (\`value\` / \`defaultValue\` / \`onValueChange\`) is a chip on top with its own ×, **Clear all** drops them, and each group opens to its options with checkboxes (one group at a time, \`openGroup\`) and says how many of its filters are on. The groups are a tree with one Tab stop: Up and Down move, Right and Left open and close a group, Enter or Space opens a group or switches an option; the footer says so.

**When to use:** filtering a list, table or board by a few groups of options (stage, owner, region), where people pick several and want to see them all at once.
**When not to use:** one group with a few options (a Select or a Toggle Group is lighter), or a search with free text (use a search field).`,
      },
    },
  },
} satisfies Meta;

export default meta;

const box = (node: ReactNode, height = 480) => <div style={{ width: 400, height }}>{node}</div>;
const base = { groups: DEAL_FILTERS, labels: { empty: DEAL_EMPTY } };

/** Open and close groups, tick filters, remove chips, Clear all. */
export const Playground: StoryObj = {
  render: () => box(<FilterMenu {...base} defaultValue={FILTERS_ON} defaultOpenGroup="stage" />),
};

/** Figma's Filters on: chips on top, one group open. */
export const FiltersOn: StoryObj = {
  render: () => box(<FilterMenu {...base} defaultValue={FILTERS_ON} defaultOpenGroup="stage" defaultActive="stage:proposal" defaultOpen />),
};

/** Figma's Nothing on: Clear all is off, the groups wait. */
export const NothingOn: StoryObj = {
  render: () => box(<FilterMenu {...base} defaultOpen />, 320),
};

/** Figma's Several in one group, another group open. */
export const SeveralInOneGroup: StoryObj = {
  render: () => box(<FilterMenu {...base} defaultValue={FILTERS_SEVERAL} defaultOpenGroup="region" defaultOpen />, 500),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ display: 'grid' }}>
      {(['light', 'dark'] as const).map((scheme) => (
        <div key={scheme} data-ds-brand="theme-1" data-ds-scheme={scheme} style={{ background: 'var(--ds-background)', padding: 24, display: 'grid', gridTemplateColumns: 'repeat(2, 400px)', gap: 40, alignItems: 'start' }}>
          {box(<FilterMenu {...base} defaultValue={FILTERS_ON} defaultOpenGroup="stage" defaultActive="stage:proposal" defaultOpen />)}
          {box(<FilterMenu {...base} defaultOpen />, 320)}
        </div>
      ))}
    </div>
  ),
};
