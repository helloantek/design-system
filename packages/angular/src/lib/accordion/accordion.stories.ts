import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { signal } from '@angular/core';
import { DsButton } from '../button/button';
import { DsField } from '../field/field';
import { DsInput } from '../input/input';
import { DsSwitch } from '../switch/switch';
import { DsAccordion, DsAccordionContent, DsAccordionItem, DsAccordionTrigger, type AccordionVariant } from './accordion';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=200-27';

const meta = {
  title: 'Components/Accordion',
  decorators: [moduleMetadata({ imports: [DsAccordion, DsAccordionItem, DsAccordionTrigger, DsAccordionContent, DsButton, DsField, DsInput, DsSwitch] })],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: `Implements the Sort UI 2.0 **Accordion** and **Accordion Item** ([open in Figma](${FIGMA_URL})) for Angular: \`<div dsAccordion>\` holds the open item's \`[(value)]\` (a list with \`type="multiple"\`; \`collapsible="false"\` keeps one open), \`variant\` (\`card\` · \`flush\` · \`separated\`) and \`headingLevel\`; \`<div dsAccordionItem>\` takes \`value\`, \`disabled\` and \`divider\`; the **trigger** slot is \`<ds-accordion-trigger>\` and the **content** slot \`<ds-accordion-content>\`. Each trigger is a button with \`aria-expanded\` inside a heading; each panel is a region labelled by it. Up / Down, Home and End move between the triggers.`,
      },
    },
  },
} satisfies Meta;

export default meta;

const box = 'width: 448px; max-width: 100%;';
const icon = (body: string) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;

type Item = { value: string; title: string; body: string; disabled?: boolean; icon?: string };
const sample: Item[] = [
  { value: 'accessible', title: 'Is it accessible?', body: 'Yes. It adheres to the WAI-ARIA design pattern: the trigger is a button, the panel is a region, and the keyboard moves between items.' },
  { value: 'styled', title: 'Is it styled?', body: 'Yes. It comes with styles that match the other components, built only on design tokens.' },
  { value: 'library', title: 'Why did a song disappear from my library?', body: 'The artist or label removed it from the catalogue. Songs you downloaded stay until your next sync.' },
];

const items = (list: Item[] = sample) =>
  list
    .map(
      (item) => `<div dsAccordionItem value="${item.value}"${item.disabled ? ' disabled' : ''}>
        <ds-accordion-trigger>${item.icon ?? ''}${item.title}</ds-accordion-trigger>
        <ds-accordion-content><p>${item.body}</p></ds-accordion-content>
      </div>`,
    )
    .join('');

export const Playground: StoryObj<{ variant: AccordionVariant; type: 'single' | 'multiple'; collapsible: boolean }> = {
  args: { variant: 'card', type: 'single', collapsible: true },
  argTypes: { variant: { control: 'inline-radio', options: ['card', 'flush', 'separated'] }, type: { control: 'inline-radio', options: ['single', 'multiple'] } },
  render: (args) => ({
    props: { ...args, multipleValue: ['accessible'], singleValue: 'accessible' },
    template: `@if (type === 'multiple') {
      <div dsAccordion type="multiple" [variant]="variant" [(value)]="multipleValue" style="${box}">${items()}</div>
    } @else {
      <div dsAccordion [variant]="variant" [collapsible]="collapsible" [(value)]="singleValue" style="${box}">${items()}</div>
    }`,
  }),
};

/** Figma Accordion Item State=Closed, Open and Disabled. */
export const States: StoryObj = {
  render: () => ({
    props: { open: ['open'] },
    template: `<div dsAccordion type="multiple" [(value)]="open" variant="flush" style="${box}">${items([
      { value: 'closed', title: 'Closed', body: sample[0].body },
      { value: 'open', title: 'Open', body: sample[0].body },
      { value: 'disabled', title: 'Disabled', body: sample[0].body, disabled: true },
    ])}</div>`,
  }),
};

/** Figma demo "Accordion": `variant="flush"`, no surface. */
export const Flush: StoryObj = {
  render: () => ({
    template: `<div dsAccordion variant="flush" value="free" style="${box}">${items([
      { value: 'free', title: 'What’s included in the free plan?', body: 'Unlimited notes on two devices, 5 GB of cloud storage and full-text search. Upgrade to Pro whenever you need more devices or version history.' },
      { value: 'cancel', title: 'Can I cancel anytime?', body: 'Yes. Your plan stays active until the end of the billing period, then your account moves to the free plan.' },
      { value: 'export', title: 'How do I export my notes?', body: 'Open Settings › Data and choose Export. You get a ZIP of Markdown files with their attachments.' },
    ])}</div>`,
  }),
};

/** Figma demo "Card": the Accordion component itself. */
export const Card: StoryObj = {
  render: () => ({
    template: `<div dsAccordion value="arrive" style="${box}">${items([
      { value: 'arrive', title: 'When will my order arrive?', body: 'Most orders ship within 24 hours and arrive in 2–4 business days. You’ll get a tracking link by email as soon as the parcel leaves our warehouse.' },
      { value: 'address', title: 'Can I change my delivery address?', body: 'You can change it until the order ships, from the order page or by replying to the confirmation email.' },
      { value: 'returns', title: 'How do returns work?', body: 'Start a return within 30 days from your order page. Print the label, drop the parcel off, and we refund you once it arrives.' },
    ])}</div>`,
  }),
};

/** Figma demo "With icons": an icon before each title. */
export const WithIcons: StoryObj = {
  render: () => ({
    template: `<div dsAccordion value="password" style="${box}">${items([
      {
        value: 'password',
        title: 'How do I reset my password?',
        body: 'Choose Forgot password on the sign-in screen and we’ll email you a reset link. It works once and expires after 30 minutes.',
        icon: icon('<path d="M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z" /><circle cx="16.5" cy="7.5" r=".5" fill="currentColor" />'),
      },
      {
        value: 'two-step',
        title: 'Should I turn on two-step sign-in?',
        body: 'Yes. A code from your phone keeps your account safe even if someone learns your password.',
        icon: icon('<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" /><path d="m9 12 2 2 4-4" />'),
      },
      {
        value: 'devices',
        title: 'Can I sign out of other devices?',
        body: 'Open Settings › Security and choose Sign out everywhere. This device stays signed in.',
        icon: icon('<path d="M18 8V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h8" /><path d="M10 19v-3.96 3.15M7 19h5" /><rect width="6" height="10" x="16" y="12" rx="2" />'),
      },
    ])}</div>`,
  }),
};

/** Figma demo "Separated items": `variant="separated"`, muted boxes 8 px apart. */
export const SeparatedItems: StoryObj = {
  render: () => ({
    template: `<div dsAccordion variant="separated" value="offline" style="${box}">${items([
      { value: 'offline', title: 'How do offline downloads work?', body: 'Tap the download arrow on any playlist or album. Tracks save over Wi-Fi by default and stay available for 30 days without a connection.' },
      { value: 'share', title: 'Can I share a playlist with friends?', body: 'Yes. Open the playlist, choose Share, and send the link. Friends can listen without an account.' },
      sample[2],
    ])}</div>`,
  }),
};

/** Figma demo "Controlled": `[(value)]`; a button in a panel opens the next step. */
export const Controlled: StoryObj = {
  render: () => ({
    props: { open: signal('trial') },
    template: `<div dsAccordion [(value)]="open" style="${box}">
      <div dsAccordionItem value="trial">
        <ds-accordion-trigger>Your trial ends in 3 days</ds-accordion-trigger>
        <ds-accordion-content>
          <p>Choose a plan before May 30 to keep sync and version history. Nothing is deleted if you decide to stay on the free plan.</p>
          <button dsButton variant="outline" size="sm" style="align-self: flex-start;" (click)="open.set('team')">Next: Invite your team</button>
        </ds-accordion-content>
      </div>
      <div dsAccordionItem value="team">
        <ds-accordion-trigger>Invite your team</ds-accordion-trigger>
        <ds-accordion-content>
          <p>Send invites by email or share a link. People join as Members; you can change roles later.</p>
          <button dsButton variant="outline" size="sm" style="align-self: flex-start;" (click)="open.set('calendar')">Next: Connect your calendar</button>
        </ds-accordion-content>
      </div>
      <div dsAccordionItem value="calendar">
        <ds-accordion-trigger>Connect your calendar</ds-accordion-trigger>
        <ds-accordion-content><p>Link Google or Outlook to see meetings next to your notes.</p></ds-accordion-content>
      </div>
    </div>`,
  }),
};

/** Figma demo "With form fields": settings groups, several open at once. */
export const WithFormFields: StoryObj = {
  render: () => ({
    props: { open: ['profile'] },
    template: `<div dsAccordion type="multiple" [(value)]="open" style="${box}">
      <div dsAccordionItem value="profile">
        <ds-accordion-trigger>Profile</ds-accordion-trigger>
        <ds-accordion-content>
          <div dsField label="Display name" description="Shown on your shared notes and comments."><ds-input value="Mira Okafor" /></div>
          <ds-switch label="Show my email to collaborators" />
        </ds-accordion-content>
      </div>
      <div dsAccordionItem value="notifications">
        <ds-accordion-trigger>Notifications</ds-accordion-trigger>
        <ds-accordion-content>
          <ds-switch label="Email me when someone comments" [checked]="true" />
          <ds-switch label="Weekly summary" />
        </ds-accordion-content>
      </div>
      <div dsAccordionItem value="privacy">
        <ds-accordion-trigger>Privacy</ds-accordion-trigger>
        <ds-accordion-content><ds-switch label="Let search engines find my public notes" /></ds-accordion-content>
      </div>
    </div>`,
  }),
};

/** Light and Dark, driven only by tokens. */
export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    template: `<div style="display: grid; grid-template-columns: repeat(2, 1fr);">
      ${(['light', 'dark'] as const)
        .map(
          (scheme) => `<div data-ds-brand="theme-1" data-ds-scheme="${scheme}" style="background: var(--ds-background); padding: 24px; display: grid; gap: 24px;">
        ${(['card', 'separated'] as const).map((variant) => `<div dsAccordion variant="${variant}" value="accessible">${items(sample.map((item) => ({ ...item, title: `${item.title} (${variant}, ${scheme})` })))}</div>`).join('')}
      </div>`,
        )
        .join('')}
    </div>`,
  }),
};
