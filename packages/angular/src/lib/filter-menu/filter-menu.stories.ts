import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { DsFilterMenu, type FilterMenuGroup } from './filter-menu';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6731-12018';

const meta = {
  title: 'Patterns/Filter Menu',
  decorators: [moduleMetadata({ imports: [DsFilterMenu] })],
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Filter Menu** ([open in Figma](${FIGMA_URL})) for Angular: \`<ds-filter-menu>\` with the same markup and \`ds-filter-menu\` classes as the React FilterMenu. \`[groups]\` are the groups and their options; \`[(value)]\` the filters that are on, \`[(openGroup)]\` the open group, \`[(open)]\` the card and \`[(active)]\` the highlighted row.`,
      },
    },
  },
} satisfies Meta;

export default meta;

// Figma's sample (Filter Menu, 6731:12018); the React stories' fixtures.
const GROUPS: FilterMenuGroup[] = [
  {
    id: 'stage',
    label: 'Stage',
    options: [
      { value: 'new', label: 'New lead' },
      { value: 'qualified', label: 'Qualified' },
      { value: 'proposal', label: 'Proposal sent' },
      { value: 'negotiation', label: 'Negotiation' },
    ],
  },
  {
    id: 'deal',
    label: 'Deal size',
    options: [
      { value: 'small', label: 'Under $5k', chip: 'Deal: under $5k' },
      { value: 'mid', label: '$5k–20k', chip: 'Deal: $5k–20k' },
      { value: 'large', label: '$20k–100k', chip: 'Deal: $20k–100k' },
      { value: 'enterprise', label: 'Over $100k', chip: 'Deal: over $100k' },
    ],
  },
  {
    id: 'region',
    label: 'Region',
    options: [
      { value: 'dach', label: 'DACH' },
      { value: 'nordics', label: 'Nordics' },
      { value: 'uki', label: 'UK & Ireland' },
      { value: 'na', label: 'North America' },
      { value: 'apac', label: 'APAC' },
    ],
  },
];
const LABELS = { empty: 'Nothing filtered – every deal is shown.' };
const ON = { stage: ['qualified'], deal: ['mid'], region: ['dach'] };
const SEVERAL = { stage: ['qualified', 'proposal'], region: ['nordics', 'uki'] };
const props = { GROUPS, LABELS, ON, SEVERAL };

const menu = (attrs: string, height = 480) => `<div style="width: 400px; height: ${height}px;"><ds-filter-menu [groups]="GROUPS" [labels]="LABELS" ${attrs} /></div>`;
const story = (template: string): StoryObj => ({ render: () => ({ props, template }) });

/** Open and close groups, tick filters, remove chips, Clear all. */
export const Playground = story(menu(`[value]="ON" openGroup="stage"`));

/** Figma's Filters on: chips on top, one group open. */
export const FiltersOn = story(menu(`[value]="ON" openGroup="stage" active="stage:proposal" [open]="true"`));

/** Figma's Nothing on: Clear all is off, the groups wait. */
export const NothingOn = story(menu(`[open]="true"`, 320));

/** Figma's Several in one group, another group open. */
export const SeveralInOneGroup = story(menu(`[value]="SEVERAL" openGroup="region" [open]="true"`, 500));

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    props,
    template: `<div style="display: grid;">
      @for (scheme of ['light', 'dark']; track scheme) {
        <div data-ds-brand="theme-1" [attr.data-ds-scheme]="scheme" style="background: var(--ds-background); padding: 24px; display: grid; grid-template-columns: repeat(2, 400px); gap: 40px; align-items: start;">
          ${menu(`[value]="ON" openGroup="stage" active="stage:proposal" [open]="true"`)}
          ${menu(`[open]="true"`, 320)}
        </div>
      }
    </div>`,
  }),
};
