import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { DsCheckboxGroup } from '../checkbox/checkbox';
import { DsSwitch } from './switch';

const meta = {
  title: 'Components/Switch',
  decorators: [moduleMetadata({ imports: [DsSwitch, DsCheckboxGroup] })],
  parameters: {
    docs: {
      description: {
        component: `Sort UI 2.0 **Switch** for Angular: \`<ds-switch>\` renders the same markup and \`ds-switch\` classes as the React Switch – a native checkbox with \`role="switch"\`, in a horizontal Field when it has a \`label\` (\`caption\`, \`error\`, \`control\`, \`card\`). \`[(checked)]\`, Reactive Forms, ngModel and Signal Forms. Without \`label\`, give \`aria-label\` or \`aria-labelledby\`.`,
      },
    },
  },
} satisfies Meta;

export default meta;

type PlaygroundArgs = { size: 'default' | 'sm'; state: 'Default' | 'Invalid' | 'Disabled'; control: 'start' | 'end'; card: boolean; label: string; caption: string; error: string };

export const Playground: StoryObj<PlaygroundArgs> = {
  args: { size: 'default', state: 'Default', control: 'end', card: false, label: 'Download over Wi-Fi only', caption: 'Cellular data is never used for downloads.', error: 'Turn it on to keep the role.' },
  argTypes: {
    size: { name: 'Size', control: 'inline-radio', options: ['default', 'sm'] },
    state: { name: 'State', control: 'inline-radio', options: ['Default', 'Invalid', 'Disabled'], description: 'Focus: press Tab' },
    control: { name: 'Control', control: 'inline-radio', options: ['start', 'end'] },
    card: { name: 'Choice Card' },
    label: { name: 'Field Label' },
    caption: { name: 'Description' },
    error: { name: 'Error', if: { arg: 'state', eq: 'Invalid' } },
  },
  render: (args) => ({
    props: args,
    template: `<div style="width: 400px;"><ds-switch [size]="size" [label]="label" [caption]="caption" [control]="control" [card]="card" [error]="state === 'Invalid' ? error : undefined" [disabled]="state === 'Disabled'" [checked]="true" /></div>`,
  }),
};

const caption = 'font-family: var(--ds-font-sans); font-size: 12px; color: var(--ds-muted-foreground);';

/** Figma "Switch": Size × Checked × State. State=Focus is keyboard focus: press Tab to see it. */
export const Variants: StoryObj = {
  render: () => ({
    props: { states: ['Default', 'Focus', 'Disabled', 'Invalid'], sizes: ['default', 'sm'], checks: ['False', 'True'] },
    template: `<div style="display: grid; grid-template-columns: 160px repeat(4, 64px); gap: 16px; place-items: center;">
      <span></span>
      @for (s of states; track s) { <span style="${caption}">{{ s }}</span> }
      @for (size of sizes; track size) {
        @for (checked of checks; track checked) {
          <div style="display: contents;">
            <span style="${caption} justify-self: start;">Size={{ size }}, Checked={{ checked }}</span>
            @for (s of states; track s) {
              <ds-switch [size]="size" [aria-label]="'Size=' + size + ', Checked=' + checked + ', ' + s" [checked]="checked === 'True'" [disabled]="s === 'Disabled'" [invalid]="s === 'Invalid'" />
            }
          </div>
        }
      }
    </div>`,
  }),
};

const panel = 'box-sizing: border-box; display: grid; gap: 20px; width: 448px; padding: 20px; border-radius: 14px; background: var(--ds-card, var(--ds-background)); box-shadow: 0 0 0 1px var(--ds-border); font-family: var(--ds-font-sans);';
const title = 'margin: 0px; color: var(--ds-foreground); font-size: 16px; line-height: 24px; font-weight: 500;';
const text = 'margin: 0px; color: var(--ds-muted-foreground); font-size: 14px; line-height: 20px;';

/** Figma demo "Switch": a settings panel with a group of small switches (labels with a Helper). */
export const Downloads: StoryObj = {
  render: () => ({
    template: `<section style="${panel}" aria-labelledby="downloads-title">
      <div style="display: grid; gap: 6px;">
        <h2 id="downloads-title" style="${title}">Downloads</h2>
        <p style="${text}">Keep music on this device for offline listening.</p>
      </div>
      <ds-switch label="Download over Wi-Fi only" caption="Cellular data is never used for downloads." [checked]="true" />
      <fieldset dsCheckboxGroup label="Collections">
        <ds-switch size="sm" label="Liked songs" helper="1,204 tracks" [checked]="true" />
        <ds-switch size="sm" label="Late night focus" helper="48 tracks" [checked]="true" />
        <ds-switch size="sm" label="Road trip" helper="112 tracks" />
        <ds-switch size="sm" label="Podcasts" helper="3 shows" />
      </fieldset>
      <p style="${text}">Downloads use 6.2 GB of the 64 GB on this phone.</p>
    </section>`,
  }),
};

/** Figma demo "With description", with a disabled switch. */
export const WithDescription: StoryObj = {
  render: () => ({
    template: `<div style="display: grid; gap: 24px; width: 400px;">
      <ds-switch label="User onboarding emails" caption="Welcome new users with a guide to getting started" [checked]="true" />
      <ds-switch label="Subscription renewal emails" caption="Send customers email receipts for subscription payments" />
      <ds-switch label="Product update notifications" caption="Inform users about the latest features and improvements" disabled />
    </div>`,
  }),
};

/** Figma demo "Sizes": default and sm. */
export const Sizes: StoryObj = {
  render: () => ({
    template: `<div style="display: grid; gap: 24px; width: 400px;">
      <ds-switch label="Autoplay" caption="Keep playing similar tracks when your queue ends." [checked]="true" />
      <ds-switch size="sm" label="Crossfade" caption="Blend the end of one track into the start of the next." [checked]="true" />
    </div>`,
  }),
};

/** Figma demo "Invalid": \`error\` replaces the description and marks the switch. */
export const Invalid: StoryObj = {
  render: () => ({
    template: `<div style="width: 400px;"><ds-switch label="Two-factor authentication" error="Required for admins — turn it on to keep the role." /></div>`,
  }),
};

/** Figma demo "Choice cards": a click anywhere on the card toggles it. */
export const ChoiceCards: StoryObj = {
  render: () => ({
    template: `<div style="display: grid; gap: 8px; width: 400px;">
      <ds-switch card label="Smart shuffle" caption="Mixes in songs you might like." />
      <ds-switch card label="Sleep timer" caption="Stops playback after 30 minutes." [checked]="true" />
    </div>`,
  }),
};

// Icons of the "Card controls" demo (Sort UI 2.0 / Lucide, 16 px with a 1.25 px stroke).
const icon = (body: string) =>
  `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.875" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
const controls = [
  { label: 'Online payments', caption: 'Pay for goods and services on the internet.', on: true, icon: icon('<circle cx="12" cy="12" r="10" /><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20M2 12h20" />') },
  { label: 'Mobile wallet', caption: 'Pay with your phone or watch in shops.', on: true, icon: icon('<rect width="14" height="20" x="5" y="2" rx="2" /><path d="M12 18h.01" />') },
  { label: 'Cash withdrawals', caption: 'Take out cash at ATMs.', on: false, icon: icon('<rect width="20" height="12" x="2" y="6" rx="2" /><circle cx="12" cy="12" r="2" /><path d="M6 12h.01M18 12h.01" />') },
  { label: 'Payments without 3D Secure', caption: 'Allow online payments that skip the extra check.', on: false, icon: icon('<rect width="18" height="11" x="3" y="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" />') },
  { label: 'Overseas payments', caption: 'Pay in shops outside your home country.', on: true, icon: icon('<path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z" />') },
];

/** Figma demo "Card controls": an icon tile before each field. */
export const CardControls: StoryObj = {
  render: () => ({
    template: `<div style="display: grid; gap: 20px; width: 400px; font-family: var(--ds-font-sans);">
      <div style="display: grid; gap: 6px;">
        <h2 style="${title}">Card controls</h2>
        <p style="${text}">Choose where your card can be used.</p>
      </div>
      ${controls
        .map(
          (c) => `<div style="display: flex; gap: 12px; align-items: flex-start;">
        <span style="display: grid; place-items: center; flex-shrink: 0; width: 32px; height: 32px; border-radius: 8px; background: var(--ds-fill-2); color: var(--ds-muted-foreground);">${c.icon}</span>
        <ds-switch fieldClass="story-flex" label="${c.label}" caption="${c.caption}" [checked]="${c.on}" />
      </div>`,
        )
        .join('')}
      <style>.story-flex { flex: 1; }</style>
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
        <div data-ds-brand="theme-1" [attr.data-ds-scheme]="scheme" style="background: var(--ds-background); padding: 24px; display: grid; gap: 16px; align-content: start;">
          <div style="${caption}">{{ scheme === 'light' ? 'Light' : 'Dark' }}</div>
          <div style="display: flex; gap: 16px; align-items: center;">
            <ds-switch [aria-label]="'Off (' + scheme + ')'" />
            <ds-switch [aria-label]="'On (' + scheme + ')'" [checked]="true" />
            <ds-switch [aria-label]="'Invalid (' + scheme + ')'" invalid />
            <ds-switch [aria-label]="'Disabled (' + scheme + ')'" [checked]="true" disabled />
            <ds-switch size="sm" [aria-label]="'Small off (' + scheme + ')'" />
            <ds-switch size="sm" [aria-label]="'Small on (' + scheme + ')'" [checked]="true" />
          </div>
          <ds-switch label="Download over Wi-Fi only" caption="Cellular data is never used for downloads." [checked]="true" />
          <ds-switch card label="Sleep timer" caption="Stops playback after 30 minutes." [checked]="true" />
        </div>
      }
    </div>`,
  }),
};
