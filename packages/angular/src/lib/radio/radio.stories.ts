import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { DsRadio, DsRadioGroup } from './radio';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=121-3';
const caption = 'font-family: var(--ds-font-sans); font-size: 12px; color: var(--ds-muted-foreground)';
const qualities = ['Automatic', 'Low · 96 kbps', 'Normal · 160 kbps', 'High · 320 kbps'];
const plans = [
  { value: 'monthly', label: 'Monthly', caption: '$12 a month, cancel any time.' },
  { value: 'yearly', label: 'Yearly', caption: '$120 a year — two months free.' },
  { value: 'lifetime', label: 'Lifetime', caption: '$299 once, updates included.' },
];

const meta = {
  title: 'Components/Radio',
  decorators: [moduleMetadata({ imports: [DsRadio, DsRadioGroup] })],
  parameters: {
    docs: {
      description: {
        component: `Implements the Sort UI 2.0 **Radio** and **Radio Group** ([open in Figma](${FIGMA_URL})) for Angular: \`<ds-radio>\` renders the React Radio's markup on a native \`<input type="radio">\`, with **Field** Orientation=Horizontal for \`label\` and \`caption\` (\`control\`: \`start\` · \`end\`) and **Choice Card** for \`card\`. \`<fieldset dsRadioGroup>\` shares a name, the value and Invalid with its radios; the arrow keys move between them. Figma Checked = the group's \`[(value)]\` (Signal Forms, Reactive Forms and \`ngModel\` too); State: Focus = keyboard focus, Disabled = \`disabled\`, Invalid = the group's \`invalid\` or \`error\`.`,
      },
    },
  },
} satisfies Meta;

export default meta;

type PlaygroundArgs = { state: 'Default' | 'Invalid' | 'Disabled'; control: 'start' | 'end'; card: boolean; error: string };

export const Playground: StoryObj<PlaygroundArgs> = {
  args: { state: 'Default', control: 'start', card: false, error: 'Pick one to continue.' },
  argTypes: {
    state: { name: 'State', control: 'inline-radio', options: ['Default', 'Invalid', 'Disabled'], description: 'Focus: press Tab' },
    control: { name: 'Control', control: 'inline-radio', options: ['start', 'end'] },
    card: { name: 'Choice Card' },
    error: { name: 'Error', if: { arg: 'state', eq: 'Invalid' } },
  },
  render: (args) => ({
    props: { ...args, qualities, value: 'Normal · 160 kbps' },
    template: `<div style="width: 360px">
      <fieldset dsRadioGroup label="Streaming quality" caption="Higher quality uses more data." [(value)]="value" [error]="state === 'Invalid' ? error : undefined" [disabled]="state === 'Disabled'">
        @for (q of qualities; track q) {
          <ds-radio [value]="q" [label]="q" [control]="control" [card]="card" />
        }
      </fieldset>
    </div>`,
  }),
};

/** Figma "Radio": Checked × State. State=Focus is keyboard focus: press Tab to see it. */
export const Variants: StoryObj = {
  render: () => ({
    props: { states: ['Default', 'Focus', 'Disabled', 'Invalid'], rows: ['False', 'True'] },
    template: `<div style="display: grid; grid-template-columns: 120px repeat(4, 64px); gap: 16px; place-items: center">
      <span></span>
      @for (s of states; track s) { <span style="${caption}">{{ s }}</span> }
      @for (checked of rows; track checked) {
        <div style="display: contents">
          <span style="${caption}; justify-self: start">Checked={{ checked }}</span>
          @for (s of states; track s) {
            <ds-radio [name]="checked + '-' + s" value="x" [aria-label]="'Checked=' + checked + ', ' + s" [checked]="checked === 'True'" [disabled]="s === 'Disabled'" [invalid]="s === 'Invalid'" />
          }
        </div>
      }
    </div>`,
  }),
};

/** Figma "Field" Orientation=Horizontal with a Radio: Control (start, end) × State. */
export const Field: StoryObj = {
  render: () => ({
    props: { controls: ['start', 'end'] },
    template: `<div style="display: grid; grid-template-columns: repeat(2, 320px); gap: 32px">
      @for (control of controls; track control) {
        <div style="display: grid; gap: 24px; align-content: start">
          <span style="${caption}">Control={{ control === 'start' ? 'Start' : 'End' }}</span>
          <ds-radio [name]="'field-' + control + '-1'" value="a" [control]="control" label="Label" caption="Description" />
          <ds-radio [name]="'field-' + control + '-2'" value="a" [control]="control" label="Label" caption="Description" invalid />
          <ds-radio [name]="'field-' + control + '-3'" value="a" [control]="control" label="Label" caption="Description" disabled />
        </div>
      }
    </div>`,
  }),
};

/** Figma demo "Radio Group": Choice Cards (the radio at the end), 8 px apart. */
export const ChoiceCards: StoryObj = {
  render: () => ({
    props: { plans },
    template: `<div style="width: 408px">
      <fieldset dsRadioGroup label="Billing period" caption="Change how often the plan renews." value="yearly">
        @for (p of plans; track p.value) {
          <ds-radio card control="end" [value]="p.value" [label]="p.label" [caption]="p.caption" />
        }
      </fieldset>
    </div>`,
  }),
};

/** Figma demo "List", with a disabled option. */
export const List: StoryObj = {
  render: () => ({
    props: { qualities },
    template: `<div style="width: 440px">
      <fieldset dsRadioGroup label="Streaming quality" caption="Higher quality uses more data." value="Normal · 160 kbps">
        @for (q of qualities; track q) {
          <ds-radio [value]="q" [label]="q" />
        }
        <ds-radio value="Lossless" label="Lossless" disabled />
      </fieldset>
    </div>`,
  }),
};

/** Figma demo "Grid": `columns="2"`. */
export const Grid: StoryObj = {
  render: () => ({
    props: { pages: ['Home', 'Search', 'Library', 'Downloads', 'Podcasts', 'Settings'] },
    template: `<div style="width: 440px">
      <fieldset dsRadioGroup label="Default landing page" caption="Where the app opens after you sign in." value="search" columns="2">
        @for (page of pages; track page) {
          <ds-radio [value]="page.toLowerCase()" [label]="page" />
        }
      </fieldset>
    </div>`,
  }),
};

/** Figma demo "Invalid": `invalid` marks every radio; `error` also shows a message in place of the description. */
export const Invalid: StoryObj = {
  render: () => ({
    props: { options: ['Everyone', 'Followers only', 'Only me'] },
    template: `<div style="display: grid; gap: 32px; width: 440px">
      <fieldset dsRadioGroup label="Who can see your playlists" caption="Pick one to finish setting up your profile." invalid>
        @for (o of options; track o) {
          <ds-radio [value]="o" [label]="o" />
        }
      </fieldset>
      <fieldset dsRadioGroup label="Who can see your playlists" error="Pick one to finish setting up your profile." required>
        @for (o of options; track o) {
          <ds-radio [value]="o" [label]="o" />
        }
      </fieldset>
    </div>`,
  }),
};

/** Light and Dark, driven only by tokens. */
export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    props: { schemes: ['light', 'dark'], plans: plans.slice(0, 2) },
    template: `<div style="display: grid; grid-template-columns: repeat(2, 1fr)">
      @for (scheme of schemes; track scheme) {
        <div data-ds-brand="theme-1" [attr.data-ds-scheme]="scheme" style="background: var(--ds-background); padding: 24px; display: grid; gap: 16px; align-content: start">
          <div style="${caption}">{{ scheme === 'light' ? 'Light' : 'Dark' }}</div>
          <div style="display: flex; gap: 16px">
            <ds-radio [name]="'t-' + scheme + '-1'" value="a" [aria-label]="'Unchecked (' + scheme + ')'" />
            <ds-radio [name]="'t-' + scheme + '-2'" value="a" [aria-label]="'Checked (' + scheme + ')'" [checked]="true" />
            <ds-radio [name]="'t-' + scheme + '-3'" value="a" [aria-label]="'Invalid (' + scheme + ')'" invalid />
            <ds-radio [name]="'t-' + scheme + '-4'" value="a" [aria-label]="'Disabled (' + scheme + ')'" [checked]="true" disabled />
          </div>
          <fieldset dsRadioGroup label="Billing period" value="yearly">
            @for (p of plans; track p.value) {
              <ds-radio card control="end" [value]="p.value" [label]="p.label" [caption]="p.caption" />
            }
          </fieldset>
        </div>
      }
    </div>`,
  }),
};
