import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { looksLikeEmail } from '@helloantek/ds-core';
import { riMailLine } from '../internal/remix';
import { DsTagInput, DsTagInputIcon } from './tag-input';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6729-11887';

const meta = {
  title: 'Patterns/Tag Input',
  decorators: [moduleMetadata({ imports: [DsTagInput, DsTagInputIcon] })],
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Tag Input** ([open in Figma](${FIGMA_URL})) for Angular: \`<div dsTagInput>\` with the same markup and \`ds-tag-input\` classes as the React TagInput. \`[(values)]\` holds the values, \`[validate]\` says why one is wrong, \`[max]\` counts them; \`[(text)]\` is the text being typed and \`[(duplicate)]\` the value typed again. The chips' icon is an \`<ng-template dsTagInputIcon>\`.`,
      },
    },
  },
} satisfies Meta;

export default meta;

// Figma's samples (Tag Input, 6729:11887); the React stories' fixtures.
const emailError = (value: string) => (looksLikeEmail(value) ? null : `${value} is not a full email address.`);
const PEOPLE = ['maya@acme.com', 'jonas@acme.com'];
const WRONG = ['maya@acme.com', 'jonas@acme'];
const LABEL_VALUES = ['Onboarding', 'Q4 launch'];
const TEN = ['maya@acme.com', 'jonas@acme.com', 'ana@acme.com', 'lea@acme.com', 'omar@acme.com', 'kim@acme.com', 'sam@acme.com', 'eva@acme.com', 'tom@acme.com', 'ida@acme.com'];
const props = { emailError, PEOPLE, WRONG, LABEL_VALUES, TEN };

const ICON = `<ng-template dsTagInputIcon>${riMailLine}</ng-template>`;
const invite = (attrs: string, label = `label="Invite people"`) =>
  `<div dsTagInput ${label} [max]="10" description="Paste a whole list – commas, spaces or new lines." limitText="That is the most you can invite at once." placeholder="Add more…" [validate]="emailError" ${attrs}>${ICON}</div>`;
const labelsField = `<div dsTagInput label="Labels" helper="(Optional)" description="Press Enter or a comma after each one." placeholder="Add more…" [values]="LABEL_VALUES"></div>`;
const card = (inner: string) =>
  `<div style="box-sizing: border-box; width: 420px; padding: 16px; display: flex; flex-direction: column; gap: 20px; border-radius: var(--ds-radius-xl); background: var(--ds-card); box-shadow: inset 0 0 0 1px var(--ds-border);">${inner}</div>`;
const story = (template: string): StoryObj => ({ render: () => ({ props, template }) });

/** Add, paste, fix and remove values. */
export const Playground = story(card(invite(`[values]="PEOPLE"`) + labelsField));

/** Figma's Values as chips, typing the next one. */
export const ValuesAsChips = story(card(invite(`[values]="PEOPLE" text="ana@ac"`) + labelsField));

/** Figma's A wrong value: the chip turns red and says why. */
export const AWrongValue = story(card(invite(`[values]="WRONG"`)));

/** Figma's A duplicate: the value stays in the field in red and says so. */
export const ADuplicate = story(card(invite(`[values]="PEOPLE" text="jonas@acme.com" duplicate="jonas@acme.com"`)));

/** Figma's At the limit: the field stops taking more. */
export const AtTheLimit = story(card(invite(`[values]="TEN"`)));

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    props,
    template: `<div style="display: grid;">
      @for (scheme of ['light', 'dark']; track scheme) {
        <div data-ds-brand="theme-1" [attr.data-ds-scheme]="scheme" style="background: var(--ds-background); padding: 24px; display: grid; grid-template-columns: repeat(2, 420px); gap: 40px; align-items: start;">
          ${card(invite(`[values]="WRONG"`, `[label]="'Invite people (' + scheme + ')'"`))}
          ${card(invite(`[values]="PEOPLE" text="jonas@acme.com" duplicate="jonas@acme.com"`, `[label]="'Invite people (' + scheme + ', duplicate)'"`))}
        </div>
      }
    </div>`,
  }),
};
