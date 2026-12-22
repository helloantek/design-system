import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { DsFilterChip } from './filter-chip';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=7889-13377';

const meta = {
  title: 'Components/Filter Chip',
  decorators: [moduleMetadata({ imports: [DsFilterChip] })],
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 component **Filter Chip** ([open in Figma](${FIGMA_URL})) for Angular: \`<span dsFilterChip>\` with the same markup and \`ds-filter-chip\` classes as the React FilterChip. Figma "Field" → \`field\`, "Values" → \`values\`, "State" → \`state\` (\`applied\`, \`open\`, \`empty\`); \`removable\` shows the × (\`(remove)\`, named by \`removeLabel\`).`,
      },
    },
  },
} satisfies Meta;

export default meta;

const chip = (attrs: string) => `<span dsFilterChip ${attrs}></span>`;
const applied = chip(`field="Stage is" values="Qualified, Proposal sent" removable removeLabel="Remove Stage"`);
const open = chip(`field="Stage is" values="Qualified, Proposal sent" state="open" removable removeLabel="Remove Stage"`);
const empty = chip(`field="Owner" state="empty"`);

export const Playground: StoryObj = { render: () => ({ template: applied }) };

/** Figma's three states: Applied, Open, Empty. */
export const States: StoryObj = { render: () => ({ template: `<div style="display: flex; gap: 16px; align-items: center;">${applied}${open}${empty}</div>` }) };

/** A long value list ends in an ellipsis inside a narrow bar. */
export const LongValues: StoryObj = {
  render: () => ({ template: `<div style="width: 220px;">${chip(`field="Region is" values="DACH, Nordics, UK &amp; Ireland, North America, APAC" removable removeLabel="Remove Region"`)}</div>` }),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    template: `<div style="display: grid;">
      @for (scheme of ['light', 'dark']; track scheme) {
        <div data-ds-brand="theme-1" [attr.data-ds-scheme]="scheme" style="background: var(--ds-background); padding: 24px; display: flex; gap: 16px; align-items: center;">${applied}${open}${empty}</div>
      }
    </div>`,
  }),
};
