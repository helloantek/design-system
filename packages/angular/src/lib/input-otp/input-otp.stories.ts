import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { DsButton } from '../button/button';
import { DsCard, DsCardContent, DsCardFooter, DsCardHeader } from '../card/card';
import { DsField } from '../field/field';
import { DsInputOTP, type InputOTPLayout } from './input-otp';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=113-2';

const meta = {
  title: 'Components/Input OTP',
  decorators: [moduleMetadata({ imports: [DsInputOTP, DsButton, DsCard, DsCardHeader, DsCardContent, DsCardFooter, DsField] })],
  parameters: {
    docs: {
      description: {
        component: `Implements the Sort UI 2.0 **Input OTP** and **OTP Slot** ([open in Figma](${FIGMA_URL})) for Angular: \`<ds-input-otp>\`, a one-time code of \`length\` characters (6 by default) with \`[(value)]\` (or Signal Forms' \`[formField]\`, \`formControlName\`, \`ngModel\`) and \`(complete)\` once every slot is filled. Figma Layout → \`layout\` (\`groups\` with \`groups\` 1–3, or \`cells\`), Separator → \`separator\`, State=Invalid → \`invalid\` (or a Field's error), Disabled → \`disabled\`. \`pattern\` keeps digits (default), letters and digits, or a RegExp. One real \`<input autocomplete="one-time-code">\` lies invisible over the slots, so typing, Backspace, paste and the phone's code autofill all work and screen readers meet one text field; name it with a Field label or \`aria-label\`.`,
      },
    },
  },
} satisfies Meta;

export default meta;

// Inline styles as the browser writes them (React's style objects), so the markup matches ds-react's stories.
const muted = 'font-family: var(--ds-font-sans); font-size: 14px; line-height: 20px; color: var(--ds-muted-foreground); margin: 0px;';
const heading = 'font-family: var(--ds-font-sans); font-size: 16px; line-height: 24px; color: var(--ds-foreground); margin: 0px; font-weight: 500;';
const identity = (children: string) => `<div style="display: grid; justify-items: center; gap: 16px; text-align: center;">
  <div>
    <p style="${heading}">Verify your identity</p>
    <p style="${muted}">We’ve sent an email with your code to<br />hey&#64;example.com</p>
  </div>
  ${children}
</div>`;

type PlaygroundArgs = { layout: InputOTPLayout; groups: number; separator: boolean; length: number; invalid: boolean; disabled: boolean };

export const Playground: StoryObj<PlaygroundArgs> = {
  args: { layout: 'groups', groups: 1, separator: true, length: 6, invalid: false, disabled: false },
  argTypes: {
    layout: { name: 'Layout', control: 'inline-radio', options: ['groups', 'cells'] },
    groups: { control: { type: 'number', min: 1, max: 3 } },
    separator: { name: 'Separator' },
    invalid: { name: 'State: Invalid' },
    disabled: { name: 'State: Disabled' },
  },
  render: (args) => ({
    props: args,
    template: `<ds-input-otp aria-label="Verification code" [layout]="layout" [groups]="groups" [separator]="separator" [length]="length" [invalid]="invalid" [disabled]="disabled" />`,
  }),
};

/** Figma demo "Input OTP": wide cells in a card; Verify waits for all six digits. */
export const VerifyEmail: StoryObj = {
  render: () => ({
    props: { code: '', verified: false },
    template: `<div dsCard style="width: 360px; max-width: 100%;">
      <div dsCardHeader title="Verify your email" description="Enter the 6-digit code we sent to your inbox."></div>
      <div dsCardContent>
        <ds-input-otp aria-label="Verification code" layout="cells" fullWidth [(value)]="code" otpStyle="--otp-slot-height: 48px;" />
      </div>
      <div dsCardFooter>
        <button dsButton style="width: 100%;" [disabled]="code.length < 6" (click)="verified = true">{{ verified ? 'Verified' : 'Verify' }}</button>
      </div>
    </div>`,
  }),
};

/** Figma demo "Cells": each slot in its own box; Continue submits once the code is complete. */
export const Cells: StoryObj = {
  render: () => ({
    props: { code: '' },
    template: identity(`<ds-input-otp aria-label="Verification code" layout="cells" [(value)]="code" /><button dsButton [disabled]="code.length < 6">Continue</button>`),
  }),
};

/** Figma demo "Digits only": one joined group; letters are dropped as you type or paste. */
export const DigitsOnly: StoryObj = {
  render: () => ({
    props: { code: '' },
    template: identity(`<ds-input-otp aria-label="Verification code" [(value)]="code" /><button dsButton [disabled]="code.length < 6">Continue</button>`),
  }),
};

/** Figma demo "Separator": two groups of three with a minus between them. */
export const Separator: StoryObj = {
  render: () => ({
    props: { code: '' },
    template: identity(`<ds-input-otp aria-label="Verification code" groups="2" [(value)]="code" /><button dsButton [disabled]="code.length < 6">Continue</button>`),
  }),
};

/** Figma Layout: Single group, Two groups, Three groups and Cells. */
export const Layouts: StoryObj = {
  render: () => ({
    template: `<div style="display: grid; gap: 16px; justify-items: start;">
      <ds-input-otp aria-label="Single group" value="42" />
      <ds-input-otp aria-label="Two groups" groups="2" value="42" />
      <ds-input-otp aria-label="Three groups" groups="3" value="42" />
      <ds-input-otp aria-label="Cells" layout="cells" value="42" />
    </div>`,
  }),
};

/** In a Field: the label names it and a wrong code turns it invalid with the Field's error. */
export const WithField: StoryObj = {
  render: () => ({
    props: { code: '' },
    template: `<div style="width: 320px;">
      <div dsField label="Recovery code" description="Try 123456." [error]="code.length === 6 && code !== '123456' ? 'That code is not right. Check the email and try again.' : undefined">
        <ds-input-otp groups="2" [(value)]="code" name="code" />
      </div>
    </div>`,
  }),
};

/** pattern="alphanumeric": letters and digits, for codes such as backup keys. */
export const Alphanumeric: StoryObj = {
  render: () => ({
    template: `<ds-input-otp aria-label="Backup key" length="8" groups="2" pattern="alphanumeric" value="AB12" />`,
  }),
};

/** A RegExp pattern, here with the g flag: each character is still checked on its own. */
export const CustomPattern: StoryObj = {
  render: () => ({
    props: { digits: /[0-9]/g },
    template: `<ds-input-otp aria-label="Ticket code" [pattern]="digits" />`,
  }),
};

/** Figma State: Default, Invalid, Disabled. */
export const States: StoryObj = {
  render: () => ({
    template: `<div style="display: grid; gap: 16px; justify-items: start;">
      <ds-input-otp aria-label="Default" value="42" />
      <ds-input-otp aria-label="Invalid" value="429173" invalid />
      <ds-input-otp aria-label="Disabled" disabled />
    </div>`,
  }),
};

/** Light and Dark, driven only by tokens. */
export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    props: { schemes: ['light', 'dark'] },
    template: `<div style="display: grid; grid-template-columns: repeat(2, 1fr);">
      @for (scheme of schemes; track scheme) {
        <div data-ds-brand="theme-1" [attr.data-ds-scheme]="scheme" style="background: var(--ds-background); padding: 24px; display: grid; gap: 16px; justify-items: start;">
          <ds-input-otp [aria-label]="'Code (' + scheme + ')'" groups="2" value="42" />
          <ds-input-otp [aria-label]="'Cells (' + scheme + ')'" layout="cells" value="42" />
          <ds-input-otp [aria-label]="'Invalid (' + scheme + ')'" value="429173" invalid />
        </div>
      }
    </div>`,
  }),
};
