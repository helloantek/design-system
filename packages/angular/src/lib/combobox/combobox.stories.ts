import type { Meta, StoryObj } from '@storybook/angular';
import { componentWrapperDecorator, moduleMetadata } from '@storybook/angular';
import { DsAvatar } from '../avatar/avatar';
import { DsButton } from '../button/button';
import type { SelectItem } from '../select/select';
import { DsLeadingIcon } from '../slots/slots';
import { DsCombobox, DsComboboxMedia, type ComboboxSize, type ComboboxVariant } from './combobox';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=111-2';

const meta = {
  title: 'Components/Combobox',
  decorators: [moduleMetadata({ imports: [DsCombobox, DsComboboxMedia, DsAvatar, DsButton, DsLeadingIcon] }), componentWrapperDecorator((story) => `<div style="min-height: 320px;">${story}</div>`)],
  parameters: {
    docs: {
      description: {
        component: `Implements the Sort UI 2.0 **Combobox** ([open in Figma](${FIGMA_URL})) for Angular: \`<ds-combobox>\` with the Select's \`[options]\` (options, groups and separators), \`[(value)]\`, \`size\` (\`default\` · \`lg\` · \`xl\`), \`placeholder\`, a leading icon marked \`dsLeadingIcon\`, a leading picture marked \`dsComboboxMedia\`, \`multiple\` (Figma Chips), \`error\`, \`disabled\` and \`emptyMessage\` (Figma Combobox Empty). Typing filters the list; arrows move, Enter picks, Escape closes; with \`multiple\`, Backspace removes the last chip. It works with Signal Forms, Reactive Forms and \`ngModel\`.`,
      },
    },
  },
} satisfies Meta;

export default meta;

const frameworks: SelectItem[] = ['Astro', 'SvelteKit', 'Nuxt.js', 'Next.js', 'React', 'Remix'].map((label) => ({ value: label.toLowerCase().replace(/\W/g, ''), label }));

const timezones: SelectItem[] = [
  {
    label: 'Americas',
    options: [
      ['ny', '(GMT-5) New York'],
      ['la', '(GMT-8) Los Angeles'],
      ['chi', '(GMT-6) Chicago'],
      ['tor', '(GMT-5) Toronto'],
      ['sp', '(GMT-3) São Paulo'],
    ].map(([value, label]) => ({ value, label })),
  },
  { type: 'separator' },
  {
    label: 'Europe',
    options: [
      ['lon', '(GMT+0) London'],
      ['par', '(GMT+1) Paris'],
      ['ber', '(GMT+1) Berlin'],
    ].map(([value, label]) => ({ value, label })),
  },
];

const cities: SelectItem[] = [
  {
    label: 'Americas',
    options: [
      ['ny', 'New York', 'GMT-5 United States'],
      ['la', 'Los Angeles', 'GMT-8 United States'],
      ['chi', 'Chicago', 'GMT-6 United States'],
      ['tor', 'Toronto', 'GMT-5 United States'],
      ['sp', 'São Paulo', 'GMT-3 Brazil'],
    ].map(([value, label, description]) => ({ value, label, description })),
  },
  { type: 'separator' },
  {
    label: 'Europe',
    options: [
      ['lon', 'London', 'GMT+0 United Kingdom'],
      ['par', 'Paris', 'GMT+1 France'],
      ['ber', 'Berlin', 'GMT+1 Germany'],
    ].map(([value, label, description]) => ({ value, label, description })),
  },
];

const people = ['Mira Okafor', 'Jonas Lindqvist', 'Priya Raman', 'Tomás Herrera', 'Aiko Tanaka'].map((label) => ({ value: label.split(' ')[0].toLowerCase(), label }));

const searchIcon = `<svg dsLeadingIcon viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.875" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m21 21-4.34-4.34" /><circle cx="11" cy="11" r="8" /></svg>`;

type PlaygroundArgs = { variant: ComboboxVariant; size: ComboboxSize; multiple: boolean; leadIcon: boolean; invalid: boolean; disabled: boolean; placeholder: string };

export const Playground: StoryObj<PlaygroundArgs> = {
  args: { variant: 'default', size: 'default', multiple: false, leadIcon: false, invalid: false, disabled: false, placeholder: 'Select a framework' },
  argTypes: {
    variant: { name: 'Style', control: 'inline-radio', options: ['default', 'shadow', 'soft'], description: 'As Input and Select' },
    size: { name: 'Size', control: 'inline-radio', options: ['default', 'lg', 'xl'] },
    multiple: { name: 'Chips (multiple)' },
    leadIcon: { name: 'Leading icon' },
    invalid: { name: 'Invalid' },
    disabled: { name: 'Disabled' },
    placeholder: { name: 'Placeholder' },
  },
  render: (args) => ({
    props: { ...args, frameworks },
    template: `<div style="width: 280px;">
      @if (multiple) {
        <ds-combobox multiple label="Frameworks" [options]="frameworks" [variant]="variant" [size]="size" [error]="invalid ? 'Pick at least one framework.' : undefined" [disabled]="disabled" [placeholder]="placeholder">@if (leadIcon) { ${searchIcon} }</ds-combobox>
      } @else {
        <ds-combobox label="Framework" [options]="frameworks" [variant]="variant" [size]="size" [error]="invalid ? 'Pick a framework.' : undefined" [disabled]="disabled" [placeholder]="placeholder">@if (leadIcon) { ${searchIcon} }</ds-combobox>
      }
    </div>`,
  }),
};

/** Figma demo "Combobox": in a form, with a label and a caption. */
export const InAForm: StoryObj = {
  render: () => ({
    props: { people },
    template: `<form style="display: grid; gap: 16px; width: 360px;" (submit)="$event.preventDefault()">
      <div style="display: grid; gap: 4px;">
        <strong style="font-weight: 500; font-size: 16px;">Transfer ownership</strong>
        <span style="color: var(--ds-muted-foreground); font-size: 14px;">The new owner can manage billing and members.</span>
      </div>
      <ds-combobox label="New owner" name="owner" [options]="people" placeholder="Search teammates" caption="You keep editor access after the transfer.">${searchIcon}</ds-combobox>
      <div style="display: flex; justify-content: flex-end; gap: 8px;">
        <button dsButton variant="outline">Cancel</button>
        <button dsButton type="submit">Transfer</button>
      </div>
    </form>`,
  }),
};

const showSubmitted = (event: SubmitEvent) => {
  event.preventDefault();
  const form = event.target as HTMLFormElement;
  const output = form.querySelector('output');
  if (output) output.textContent = JSON.stringify(Object.fromEntries(new FormData(form)));
};

/** A required Combobox in a form: an empty field or text that matches no option stops the submit. */
export const RequiredInAForm: StoryObj = {
  render: () => ({
    props: { frameworks, showSubmitted },
    template: `<form style="display: grid; gap: 16px; width: 320px;" (submit)="showSubmitted($event)">
      <ds-combobox label="Framework" name="framework" required [options]="frameworks" placeholder="Search frameworks" />
      <div style="display: flex; justify-content: flex-end; gap: 8px;">
        <button dsButton type="submit">Save</button>
      </div>
      <output data-testid="submitted"></output>
    </form>`,
  }),
};

/** Figma demo "Sizes": default, lg and xl. */
export const Sizes: StoryObj = {
  render: () => ({
    props: { people, sizes: ['default', 'lg', 'xl'] },
    template: `<div style="display: grid; gap: 12px; width: 280px;">
      @for (size of sizes; track size; let i = $index) {
        <ds-combobox [aria-label]="'Teammate (' + size + ')'" [size]="size" [options]="people" [value]="people[i].value" />
      }
    </div>`,
  }),
};

/** Figma demo "Single selection": the list opens on click, typing or ↓; the selected option has a check mark. */
export const SingleSelection: StoryObj = {
  render: () => ({
    props: { frameworks },
    template: `<div style="width: 280px;"><ds-combobox aria-label="Framework" [options]="frameworks" value="nextjs" placeholder="Select a framework" /></div>`,
  }),
};

/** Figma demo "Multiple selection": values are chips; × or Backspace removes them. */
export const MultipleSelection: StoryObj = {
  render: () => ({
    props: { frameworks, picked: ['sveltekit', 'nextjs'] },
    template: `<div style="width: 280px;"><ds-combobox multiple aria-label="Frameworks" [options]="frameworks" [value]="picked" placeholder="Select frameworks" /></div>`,
  }),
};

/** Figma demo "Groups": Select Labels and a separator; empty groups go as you type. */
export const Groups: StoryObj = {
  render: () => ({
    props: { timezones },
    template: `<div style="width: 280px;"><ds-combobox aria-label="Timezone" [options]="timezones" placeholder="Select a timezone" /></div>`,
  }),
};

/** Figma demo "With description": options on two lines. */
export const WithDescription: StoryObj = {
  render: () => ({
    props: { cities },
    template: `<div style="width: 280px;"><ds-combobox aria-label="City" [options]="cities" placeholder="Select a city" /></div>`,
  }),
};

/** Figma "Leading slot": the selected person's avatar before the text. */
export const LeadingSlot: StoryObj = {
  render: () => ({
    props: { people },
    template: `<div style="width: 280px;"><ds-combobox aria-label="Assignee" [options]="people" value="mira"><span dsAvatar dsComboboxMedia size="xs" initials="MO"></span></ds-combobox></div>`,
  }),
};

/** Figma State: Default, Focus (click it), Disabled and Invalid, with Placeholder and Filled. */
export const States: StoryObj = {
  render: () => ({
    props: { frameworks },
    template: `<div style="display: grid; grid-template-columns: repeat(2, 280px); gap: 16px;">
      <ds-combobox aria-label="Placeholder" [options]="frameworks" placeholder="Select…" />
      <ds-combobox aria-label="Filled" [options]="frameworks" value="nextjs" />
      <ds-combobox aria-label="Disabled placeholder" [options]="frameworks" placeholder="Select…" disabled />
      <ds-combobox aria-label="Disabled filled" [options]="frameworks" value="nextjs" disabled />
      <ds-combobox aria-label="Invalid placeholder" [options]="frameworks" placeholder="Select…" error="Pick a framework." />
      <ds-combobox aria-label="Invalid filled" [options]="frameworks" value="nextjs" error="Next.js is not available on this plan." />
    </div>`,
  }),
};

/** Light and Dark, driven only by tokens. */
export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    props: { frameworks, timezones, schemes: ['light', 'dark'], picked: ['sveltekit', 'nextjs'] },
    template: `<div style="display: grid; grid-template-columns: repeat(2, 1fr);">
      @for (scheme of schemes; track scheme) {
        <div data-ds-brand="theme-1" [attr.data-ds-scheme]="scheme" style="background: var(--ds-background); padding: 24px; display: grid; gap: 12px; align-content: start; min-height: 360px;">
          <ds-combobox [aria-label]="'Framework ' + scheme" [options]="frameworks" value="nextjs" />
          <ds-combobox multiple [aria-label]="'Frameworks ' + scheme" [options]="frameworks" [value]="picked" />
          <ds-combobox [aria-label]="'Timezone ' + scheme" [options]="timezones" placeholder="Select a timezone" [open]="true">${searchIcon}</ds-combobox>
        </div>
      }
    </div>`,
  }),
};

/** Style, as Input and Select: default (the Sort UI 2.0 field), shadow (+ Shadow/xs) and soft (borderless, tinted). */
export const Styles: StoryObj = {
  render: () => ({
    props: { frameworks, variants: ['default', 'shadow', 'soft'] },
    template: `<div style="display: grid; grid-template-columns: repeat(3, 240px); gap: 16px;">
      @for (variant of variants; track variant) {
        <ds-combobox [variant]="variant" [label]="variant" caption="Caption text" [options]="frameworks" placeholder="Select a framework" />
      }
    </div>`,
  }),
};
