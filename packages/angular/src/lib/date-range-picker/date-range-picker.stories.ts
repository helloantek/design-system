import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { DsDateRangePicker } from './date-range-picker';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6721-10783';

const meta = {
  title: 'Patterns/Date Range Picker',
  decorators: [moduleMetadata({ imports: [DsDateRangePicker] })],
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Date Range Picker** ([open in Figma](${FIGMA_URL})) for Angular: \`<ds-date-range-picker>\` with the same markup and \`ds-date-range-picker\` classes as the React DateRangePicker. \`[(value)]\` is the applied range (\`{ from, to }\`) and \`[(compare)]\` its comparison; \`[today]\` sets the day the presets count from, \`[(open)]\` the card, and \`[draft]\` / \`draftCompare\` what it starts with when it starts open.`,
      },
    },
  },
} satisfies Meta;

export default meta;

// Figma's sample (Date Range Picker, 6721:10783): today is Nov 21, 2026; the React stories' fixtures.
const TODAY = new Date(2026, 10, 21);
const LAST_30 = { from: new Date(2026, 9, 23), to: new Date(2026, 10, 21) };
const START_ONLY = { from: new Date(2026, 9, 23) };
const props = { TODAY, LAST_30, START_ONLY };

const box = (inner: string, height = 500) => `<div style="width: 680px; height: ${height}px;">${inner}</div>`;
const picker = (attrs = '') => `<ds-date-range-picker [value]="LAST_30" [today]="TODAY" ${attrs} />`;
const story = (template: string): StoryObj => ({ render: () => ({ props, template }) });

/** Pick a preset or two days, compare, Apply. */
export const Playground = story(box(picker()));

/** Figma's Closed: the trigger names the range (and the comparison). */
export const Closed = story(`<div style="display: grid; gap: 8px; justify-items: start;">${picker()}${picker(`compare="previous-period"`)}</div>`);

/** Figma's Open: a preset picked, its days selected. */
export const Open = story(box(picker(`[open]="true"`)));

/** Figma's Custom: the start picked, waiting for the end. */
export const Custom = story(box(picker(`[draft]="START_ONLY" [open]="true"`)));

/** Figma's Compare: the previous period is named too. */
export const Compare = story(box(picker(`draftCompare="previous-period" [open]="true"`)));

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    props,
    template: `<div style="display: grid;">
      @for (scheme of ['light', 'dark']; track scheme) {
        <div data-ds-brand="theme-1" [attr.data-ds-scheme]="scheme" style="background: var(--ds-background); padding: 24px;">
          ${box(picker(`draftCompare="previous-period" [open]="true"`), 480)}
        </div>
      }
    </div>`,
  }),
};
