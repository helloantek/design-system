import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { signal } from '@angular/core';
import { DsBadge } from '../badge/badge';
import { DsButton } from '../button/button';
import { DsCard, DsCardContent, DsCardFooter, DsCardHeader } from '../card/card';
import { DsCheckbox } from '../checkbox/checkbox';
import { DsSelect, type SelectItem } from '../select/select';
import { DsInput } from '../input/input';
import { DsRadio, DsRadioGroup } from '../radio/radio';
import { DsSwitch } from '../switch/switch';
import { DsTextarea } from '../textarea/textarea';
import { FieldFormsDemo } from '../forms.demo';
import { DsField, DsFieldAddon, DsFieldControl, DsFieldGroup, DsFieldLabel, DsFieldSeparator, DsFieldSet } from './field';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=132-3';

const meta = {
  title: 'Components/Field',
  decorators: [
    moduleMetadata({
      imports: [DsField, DsFieldAddon, DsFieldControl, DsFieldGroup, DsFieldLabel, DsFieldSeparator, DsFieldSet, DsInput, DsTextarea, DsBadge, DsButton, DsCheckbox, DsSwitch, DsRadio, DsRadioGroup, DsSelect, DsCard, DsCardHeader, DsCardContent, DsCardFooter],
    }),
  ],
  parameters: {
    docs: {
      description: {
        component: `Implements the Sort UI 2.0 **Field** page ([open in Figma](${FIGMA_URL})) for Angular: \`<div dsField>\` (Orientation, Control, State, Field Label with Required, Helper and a \`dsFieldAddon\`, Description, Error), \`<div dsFieldGroup>\`, \`<fieldset dsFieldSet>\` (Field Label Variant=Legend) and \`<div dsFieldSeparator>\`. A Field wires its label, description and error to the control: \`<ds-input>\`, \`<ds-select>\` and \`<ds-textarea>\` take them from the Field (\`DS_FIELD\`), and a native element marked \`dsFieldControl\` gets them as attributes. Checkbox, Radio and Switch draw their own horizontal Field and Choice Card (\`label\`, \`caption\`, \`card\`).`,
      },
    },
  },
} satisfies Meta;

export default meta;

type PlaygroundArgs = { orientation: 'vertical' | 'horizontal' | 'responsive'; state: 'default' | 'invalid' | 'disabled'; description: boolean; required: boolean; helper: boolean; addon: boolean };

export const Playground: StoryObj<PlaygroundArgs> = {
  args: { orientation: 'vertical', state: 'default', description: true, required: false, helper: false, addon: false },
  argTypes: {
    orientation: { name: 'Orientation', control: 'inline-radio', options: ['vertical', 'horizontal', 'responsive'] },
    state: { name: 'State', control: 'inline-radio', options: ['default', 'invalid', 'disabled'] },
    description: { name: 'Show Description' },
    required: { name: 'Required' },
    helper: { name: 'Helper' },
    addon: { name: 'Trail addon' },
  },
  render: (args) => ({
    props: args,
    template: `<div style="width: 360px">
      <div dsField label="Label" [orientation]="orientation" [description]="description ? 'Description' : undefined" [error]="state === 'invalid' ? 'This field is required.' : undefined" [disabled]="state === 'disabled'" [required]="required" [helper]="helper ? '(Optional)' : undefined">
        @if (addon) {
          <span dsBadge dsFieldAddon variant="soft">Badge</span>
        }
        <ds-input placeholder="Placeholder" />
      </div>
    </div>`,
  }),
};

/** Figma Field State: Default, Invalid and Disabled (Orientation=Vertical, with an Input). */
export const States: StoryObj = {
  render: () => ({
    template: `<div style="display: grid; grid-template-columns: repeat(3, 240px); gap: 24px; align-items: start">
      <div dsField label="Label" description="Description"><ds-input placeholder="Placeholder" /></div>
      <div dsField label="Label" description="Description" error="This field is required."><ds-input placeholder="Placeholder" /></div>
      <div dsField label="Label" description="Description" disabled><ds-input placeholder="Placeholder" /></div>
    </div>`,
  }),
};

/** Figma "Field Label": Variant=Label with Required, Helper and a trail add-on; Variant=Legend is the Field Set's name. */
export const Labels: StoryObj = {
  render: () => ({
    template: `<div style="display: grid; gap: 24px; width: 320px">
      <ds-field-label for="labels-email" required helper="(Optional)">Email<span dsBadge dsFieldAddon variant="soft">Beta</span></ds-field-label>
      <div dsField label="Display name" required helper="(shown on your profile)"><ds-input placeholder="Ada" /></div>
      <div dsField label="Bio" description="A sentence or two.">
        <span dsBadge dsFieldAddon variant="soft">New</span>
        <ds-textarea placeholder="What do you do?" />
      </div>
    </div>`,
  }),
};

const regions: SelectItem[] = ['Frankfurt', 'London', 'Virginia', 'Tokyo'].map((label) => ({ value: label.toLowerCase(), label }));
const frameworks: SelectItem[] = ['Next.js', 'Remix', 'Astro', 'SvelteKit'].map((label) => ({ value: label.toLowerCase().replace(/\W/g, ''), label }));

/** Figma demo "Field": a form in a Card; two fields side by side; a Switch's own horizontal Field. */
export const NewProject: StoryObj = {
  render: () => ({
    props: { regions, frameworks },
    template: `<section dsCard aria-label="New project" style="width: 356px;">
      <div dsCardHeader title="New project" description="Deploy a repository from your Git provider."></div>
      <div dsCardContent>
        <div dsFieldGroup>
          <div dsField label="Project name" description="Lowercase letters, numbers and dashes."><ds-input value="launch-site" /></div>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px;">
            <div dsField label="Region"><ds-select [options]="regions" value="frankfurt" /></div>
            <div dsField label="Framework"><ds-select [options]="frameworks" value="nextjs" /></div>
          </div>
          <ds-switch label="Preview deployments" caption="Every pull request gets its own link to review." [checked]="true" />
        </div>
      </div>
      <div dsCardFooter><button dsButton variant="outline" size="sm">Cancel</button><button dsButton size="sm">Create project</button></div>
    </section>`,
  }),
};

/** Figma Orientation: Vertical (the default), Horizontal (Checkbox and Switch draw it) and Responsive. */
export const Orientation: StoryObj = {
  render: () => ({
    template: `<div style="display: grid; gap: 24px; width: 440px;">
      <fieldset dsFieldSet legend="Vertical">
        <div dsField label="Playlist name" description="Shown to anyone you share the link with."><ds-input value="Late night focus" /></div>
      </fieldset>
      <div dsFieldSeparator></div>
      <fieldset dsFieldSet legend="Horizontal">
        <ds-switch label="Autoplay similar tracks" caption="Keeps the music going when the playlist ends." [checked]="true" />
        <ds-checkbox label="Hide explicit tracks" />
      </fieldset>
      <div dsFieldSeparator></div>
      <fieldset dsFieldSet legend="Responsive">
        <div dsField label="Crossfade" description="Seconds of overlap between two tracks." orientation="responsive"><ds-input value="6 seconds" inputStyle="width: 128px;" /></div>
      </fieldset>
    </div>`,
  }),
};

/** Figma demo "Disabled": a disabled Field fades its label; the controls are disabled with it. */
export const Disabled: StoryObj = {
  render: () => ({
    template: `<div dsFieldGroup style="width: 360px">
      <div dsField label="Plan" description="Managed by the account owner; ask them to change it." disabled><ds-input value="Family · 6 accounts" /></div>
      <ds-switch label="Offline downloads" caption="Included with every Family plan." [checked]="true" disabled />
      <ds-checkbox label="Email me the monthly listening recap" disabled />
    </div>`,
  }),
};

/** Figma demo "Validation": the error goes under the description and turns the label and the control red. */
export const Validation: StoryObj = {
  render: () => {
    const value = signal('ada lovelace!');
    const error = () => (/\s/.test(value()) ? "Spaces aren't allowed." : /[^\w.]/.test(value()) ? 'Only letters, numbers, dots and underscores.' : undefined);
    return {
      props: { value, error },
      template: `<div style="width: 360px">
        <div dsField label="Username" [error]="error()" description="Use letters, numbers, dots and underscores only." required>
          <ds-input [value]="value()" (valueChange)="value.set($event)" />
        </div>
      </div>`,
    };
  },
};

/** Figma demo "Fieldset": a Field Set's 16 px legend and description over radios (`dsRadioGroup` with the Field Set look). */
export const Fieldset: StoryObj = {
  render: () => ({
    template: `<div style="width: 360px">
      <fieldset dsRadioGroup class="ds-fieldset--set" label="Backup frequency" caption="How often new photos are copied to the cloud." value="daily">
        <ds-radio value="hourly" label="Every hour" caption="Best for phones that are online all day." />
        <ds-radio value="daily" label="Once a day" caption="Runs overnight while the phone is charging." />
        <ds-radio value="wifi" label="Only on Wi-Fi" caption="Waits for Wi-Fi, then uploads everything at once." />
      </fieldset>
    </div>`,
  }),
};

/** Figma demo "Choice cards": the controls' `card` (Figma "Choice Card") in a Field Set. */
export const ChoiceCards: StoryObj = {
  render: () => ({
    template: `<div style="width: 360px">
      <fieldset dsRadioGroup class="ds-fieldset--set" label="Storage plan" caption="Change or cancel at any time; billed monthly." value="standard">
        <ds-radio card control="end" value="basic" label="Basic" caption="100 GB for photos and documents." />
        <ds-radio card control="end" value="standard" label="Standard" caption="2 TB with room for videos and a full phone backup." />
        <ds-radio card control="end" value="premium" label="Premium" caption="10 TB shared with up to five family members." />
      </fieldset>
    </div>`,
  }),
};

/** Figma "Field Separator": Content=None and Content=Text, e.g. between sign-in methods. */
export const Separator: StoryObj = {
  render: () => ({
    template: `<div dsFieldGroup style="width: 320px">
      <button dsButton variant="outline">Continue with Google</button>
      <div dsFieldSeparator text="or"></div>
      <div dsField label="Email"><ds-input type="email" placeholder="ada@example.com" /></div>
      <div dsFieldSeparator></div>
      <button dsButton>Continue</button>
    </div>`,
  }),
};

/** A date in a Field: the design system's Input with `type="date"` (the calendar icon and the date format come from the browser until Date Picker). */
export const DateInput: StoryObj = {
  render: () => ({
    template: `<div style="width: 320px">
      <div dsField label="Birthday" description="We send a song on the day."><ds-input type="date" /></div>
    </div>`,
  }),
};

/**
 * Any element works: a plain `<select dsFieldControl>` gets the id, the description and the state as attributes. The
 * Field styles only its label, description and error, so the element keeps the browser's own look; use Select for the
 * design system's.
 */
export const NativeElement: StoryObj = {
  render: () => ({
    template: `<div style="width: 320px">
      <div dsField label="Audio quality" description="A plain <select>, drawn by the browser.">
        <select dsFieldControl>
          <option value="normal">Normal</option>
          <option value="high" selected>High</option>
          <option value="lossless">Lossless</option>
        </select>
      </div>
    </div>`,
  }),
};

/** Light and Dark, driven only by tokens. */
export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    props: { schemes: ['light', 'dark'] },
    template: `<div style="display: grid; grid-template-columns: repeat(2, 1fr)">
      @for (scheme of schemes; track scheme) {
        <div data-ds-brand="theme-1" [attr.data-ds-scheme]="scheme" style="background: var(--ds-background); padding: 24px">
          <fieldset dsFieldSet legend="Profile" description="How others see you.">
            <div dsField label="Name" required><ds-input value="Ada Lovelace" /></div>
            <div dsFieldSeparator text="or"></div>
            <div dsField label="Handle" error="That handle is taken."><ds-input value="ada" /></div>
          </fieldset>
        </div>
      }
    </div>`,
  }),
};

/** Angular only: Textarea and a Radio Group with Signal Forms (`[formField]`), Reactive Forms and `ngModel`. */
export const FormsAngular: StoryObj = {
  name: 'Forms (Angular)',
  tags: ['angular-only', '!autodocs'],
  render: () => ({ moduleMetadata: { imports: [FieldFormsDemo] }, template: '<ds-field-forms-demo />' }),
};
