import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { signal } from '@angular/core';
import { DsButton } from '../button/button';
import { DsTextarea, type TextareaVariant } from './textarea';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=99-2';
const caption = 'font-family: var(--ds-font-sans); font-size: 12px; color: var(--ds-muted-foreground)';
const filled = 'Adds a vertical orientation and keeps focus when the active tab is removed.';

const meta = {
  title: 'Components/Textarea',
  decorators: [moduleMetadata({ imports: [DsTextarea, DsButton] })],
  parameters: {
    docs: {
      description: {
        component: `Implements the Sort UI 2.0 **Textarea** ([open in Figma](${FIGMA_URL})) for Angular: \`<ds-textarea>\` renders the React Textarea's markup on a native \`<textarea>\`, in a **Field** for \`label\`, \`caption\` and \`error\`. The box is at least 64 px tall and grows with its text. \`showCount\` with \`maxlength\` (or a soft \`limit\`) adds the "Character limit" demo's count and Progress circle to the label. The text is \`[(value)]\`; it works with Signal Forms (\`[formField]\`), Reactive Forms and \`ngModel\`, and inside a \`div[dsField]\`. State: Focus = focus, Disabled = \`disabled\`, Invalid = \`error\` or \`invalid\`.`,
      },
    },
  },
} satisfies Meta;

export default meta;

type PlaygroundArgs = { variant: TextareaVariant; state: 'Default' | 'Invalid' | 'Disabled'; label: string; caption: string; error: string; placeholder: string; showCount: boolean; maxLength: number };

export const Playground: StoryObj<PlaygroundArgs> = {
  args: {
    variant: 'default',
    state: 'Default',
    label: 'Summary',
    caption: 'Shown at the top of the release notes and in the changelog feed.',
    error: 'Write a short summary before publishing.',
    placeholder: 'What changed in this release and why?',
    showCount: false,
    maxLength: 280,
  },
  argTypes: {
    variant: { name: 'Style', control: 'inline-radio', options: ['default', 'shadow', 'soft'], description: 'As Input and Select' },
    state: { name: 'State', control: 'inline-radio', options: ['Default', 'Invalid', 'Disabled'], description: 'Focus: click or press Tab' },
    label: { name: 'Field Label' },
    caption: { name: 'Description' },
    error: { name: 'Error', if: { arg: 'state', eq: 'Invalid' } },
    placeholder: { name: 'Placeholder' },
    showCount: { name: 'Character limit' },
    maxLength: { name: 'Max length', if: { arg: 'showCount' } },
  },
  render: (args) => ({
    props: args,
    template: `<div style="width: 360px">
      <ds-textarea [variant]="variant" [label]="label" [caption]="caption" [error]="state === 'Invalid' ? error : undefined" [disabled]="state === 'Disabled'" [placeholder]="placeholder" [showCount]="showCount" [maxlength]="showCount ? maxLength : undefined" />
    </div>`,
  }),
};

/** Figma "Textarea": Value × State. State=Focus is focus: click or press Tab to see it. */
export const Variants: StoryObj = {
  render: () => ({
    props: { states: ['Default', 'Focus', 'Disabled', 'Invalid'], values: ['Placeholder', 'Filled'], filled },
    template: `<div style="display: grid; grid-template-columns: 120px repeat(4, 280px); gap: 24px; align-items: start">
      <span></span>
      @for (s of states; track s) { <span style="${caption}">{{ s }}</span> }
      @for (v of values; track v) {
        <div style="display: contents">
          <span style="${caption}">Value={{ v }}</span>
          @for (s of states; track s) {
            <ds-textarea [aria-label]="v + ', ' + s" placeholder="Placeholder" [value]="v === 'Filled' ? filled : ''" [disabled]="s === 'Disabled'" [invalid]="s === 'Invalid'" />
          }
        </div>
      }
    </div>`,
  }),
};

/** Figma demo "Textarea": a Field with a label and a description. */
export const Field: StoryObj = {
  render: () => ({
    template: `<div style="width: 360px">
      <ds-textarea label="Summary" placeholder="What changed in this release and why?" caption="Shown at the top of the release notes and in the changelog feed." />
    </div>`,
  }),
};

/** Figma demo "Feedback form": a textarea named by the heading above it, with a button. */
export const FeedbackForm: StoryObj = {
  render: () => ({
    template: `<form style="display: grid; gap: 16px; width: 360px; justify-items: center; font-family: var(--ds-font-sans)" (submit)="$event.preventDefault()">
      <div style="display: grid; gap: 4px; text-align: center">
        <h2 id="feedback-title" style="margin: 0px; font-size: 16px; line-height: 24px; font-weight: 500; color: var(--ds-foreground)">Send feedback</h2>
        <p id="feedback-text" style="margin: 0px; font-size: 14px; line-height: 20px; color: var(--ds-muted-foreground)">Tell us what felt confusing or what is missing — every message is read by the team.</p>
      </div>
      <ds-textarea aria-labelledby="feedback-title" aria-describedby="feedback-text" placeholder="I expected the export to include my archived projects…" />
      <button dsButton type="submit">Send feedback</button>
    </form>`,
  }),
};

/** Figma demo "Invalid": `invalid` marks it; `error` also shows a message in place of the description. */
export const Invalid: StoryObj = {
  render: () => ({
    template: `<div style="display: grid; gap: 32px; width: 360px">
      <ds-textarea label="Bio" placeholder="A couple of lines teammates will see on your profile" invalid />
      <ds-textarea label="Bio" placeholder="A couple of lines teammates will see on your profile" error="Add a couple of lines about yourself." required />
    </div>`,
  }),
};

/** Figma demo "Disabled". */
export const Disabled: StoryObj = {
  render: () => ({
    template: `<div style="width: 360px">
      <ds-textarea label="Internal notes" placeholder="Only workspace admins can edit this field" disabled />
    </div>`,
  }),
};

/** Figma demo "Character limit": the characters left and a Progress circle in the label; `limit` lets typing go over. */
export const CharacterLimit: StoryObj = {
  render: () => ({
    props: { post: signal('Just booked 24 hours in Lisbon for the autumn — real trams, real tiles, real pastries') },
    template: `<div style="display: grid; gap: 32px; width: 360px">
      <ds-textarea label="Post" [(value)]="post" [maxlength]="280" showCount />
      <ds-textarea label="Tagline" value="Ship small, ship often, and keep the changelog honest." [limit]="48" showCount caption="Keep it under 48 characters." />
    </div>`,
  }),
};

/** The box grows with its text; `resizable` adds a drag handle. */
export const Growing: StoryObj = {
  render: () => ({
    props: { text: `${filled}\n\nA second paragraph makes the box taller, and so does a third.\n\nThird.` },
    template: `<div style="display: grid; gap: 32px; width: 360px">
      <ds-textarea label="Grows with its text" [value]="text" />
      <ds-textarea label="Resizable" placeholder="Drag the corner" resizable />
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
        <div data-ds-brand="theme-1" [attr.data-ds-scheme]="scheme" style="background: var(--ds-background); padding: 24px; display: grid; gap: 24px; align-content: start">
          <div style="${caption}">{{ scheme === 'light' ? 'Light' : 'Dark' }}</div>
          <ds-textarea label="Summary" placeholder="What changed in this release and why?" caption="Shown at the top of the release notes." />
          <ds-textarea label="Post" value="Just booked 24 hours in Lisbon for the autumn — real trams, real tiles, real pastries" [maxlength]="280" showCount />
          <ds-textarea label="Bio" placeholder="A couple of lines teammates will see on your profile" error="Add a couple of lines about yourself." />
          <ds-textarea label="Internal notes" placeholder="Only workspace admins can edit this field" disabled />
        </div>
      }
    </div>`,
  }),
};

/** Style, as Input and Select: default (the Sort UI 2.0 field), shadow (+ Shadow/xs) and soft (borderless, tinted). */
export const Styles: StoryObj = {
  render: () => ({
    props: { variants: ['default', 'shadow', 'soft'] },
    template: `<div style="display: grid; grid-template-columns: repeat(3, 280px); gap: 16px">
      @for (variant of variants; track variant) {
        <ds-textarea [variant]="variant" [label]="variant" caption="Caption text" placeholder="What changed in this release and why?" />
      }
    </div>`,
  }),
};
