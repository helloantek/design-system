import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { signal } from '@angular/core';
import { DsButton } from '../button/button';
import { DsAlert, DsAlertAction, DsAlertDescription, DsAlertIcon } from './alert';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=219-2';

const meta = {
  title: 'Components/Alert',
  decorators: [moduleMetadata({ imports: [DsAlert, DsAlertIcon, DsAlertAction, DsAlertDescription, DsButton] })],
  parameters: {
    docs: {
      description: {
        component: `Implements the Sort UI 2.0 **Alert** ([open in Figma](${FIGMA_URL})) for Angular: \`<div dsAlert>\` with \`variant\` (\`default\` · \`destructive\`), \`title\` and \`description\`; an icon marked \`dsAlertIcon\`, buttons marked \`dsAlertAction\`, and a richer description (\`<p>\`s and a \`<ul>\`) marked \`dsAlertDescription\`. It is a live region — \`status\` by default, \`alert\` when destructive — so an alert added while the page is open is read out; \`[role]="null"\` turns that off.`,
      },
    },
  },
} satisfies Meta;

export default meta;

// Icons of the Figma demos (Sort UI 2.0 / Lucide, 17.3 px with a 1.25 px stroke), as React's stories draw them.
const icon = (body: string) =>
  `<svg dsAlertIcon viewBox="0 0 24 24" width="17.3" height="17.3" fill="none" stroke="currentColor" stroke-width="${(1.25 * 24) / 17.3}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
const icons = {
  circleCheck: icon('<circle cx="12" cy="12" r="10" /><path d="m9 12 2 2 4-4" />'),
  circleAlert: icon('<circle cx="12" cy="12" r="10" /><path d="M12 8v4M12 16h.01" />'),
  info: icon('<circle cx="12" cy="12" r="10" /><path d="M12 16v-4M12 8h.01" />'),
  wifiOff: icon('<path d="M12 20h.01M8.5 16.43a5 5 0 0 1 7 0M2 8.82a15 15 0 0 1 4.18-2.64M19 12.86a10 10 0 0 0-2-1.52M22 8.82a15 15 0 0 0-11.29-3.76M5 12.86a10 10 0 0 1 5.17-2.69M2 2l20 20" />'),
};

type PlaygroundArgs = { variant: 'default' | 'destructive'; title: string; description: string; icon: boolean; action: boolean };

export const Playground: StoryObj<PlaygroundArgs> = {
  args: { variant: 'default', title: 'Booking confirmed', description: 'Your stay at Casa is booked for Sep 18 – 21.', icon: true, action: true },
  argTypes: {
    variant: { name: 'Variant', control: 'inline-radio', options: ['default', 'destructive'] },
    title: { name: 'Title' },
    description: { name: 'Description' },
    icon: { name: 'Icon' },
    action: { name: 'Action' },
  },
  render: (args) => ({
    props: args,
    template: `<div dsAlert [variant]="variant" style="width: 448px;" [title]="title" [description]="description || undefined">
      @if (icon && variant === 'destructive') { ${icons.circleAlert} }
      @if (icon && variant !== 'destructive') { ${icons.circleCheck} }
      @if (action) {
        <button dsButton dsAlertAction [variant]="variant === 'destructive' ? 'ghost' : 'outline'" size="sm">{{ variant === 'destructive' ? 'Retry' : 'View' }}</button>
      }
    </div>`,
  }),
};

/** Figma "Alert": Variant Default and Destructive, as in the component set. */
export const Variants: StoryObj = {
  render: () => ({
    template: `<div style="display: grid; gap: 40px;">
      <div dsAlert style="width: 448px;" title="Booking confirmed" description="Your stay at Casa is booked for Sep 18 – 21.">${icons.circleAlert}<button dsButton dsAlertAction variant="outline" size="sm">View</button></div>
      <div dsAlert variant="destructive" style="width: 448px;" title="Booking confirmed" description="Your stay at Casa is booked for Sep 18 – 21.">${icons.circleAlert}<button dsButton dsAlertAction variant="ghost" size="sm">Retry</button></div>
    </div>`,
  }),
};

/** Figma demo "Alert". */
export const Basic: StoryObj = {
  render: () => ({
    template: `<div dsAlert style="width: 448px;" title="Booking confirmed" description="Your stay at Casa Azul is booked for Sep 18 – 21. We've sent the details to maya@example.com.">${icons.circleCheck}</div>`,
  }),
};

/** Figma demo "Destructive": with a ghost action. */
export const Destructive: StoryObj = {
  render: () => ({
    template: `<div dsAlert variant="destructive" style="width: 448px;" title="Payment failed" description="Your card ending in 4242 was declined. Update your payment method to keep Premium.">
      ${icons.circleAlert}<button dsButton dsAlertAction variant="outline" size="sm">Retry</button>
    </div>`,
  }),
};

/** Figma demo "With action": a primary small button. */
export const WithAction: StoryObj = {
  render: () => ({
    template: `<div dsAlert style="width: 448px;" title="Your free trial ends in 3 days" description="Upgrade to keep offline downloads and ad-free listening.">${icons.info}<button dsButton dsAlertAction size="sm">Upgrade</button></div>`,
  }),
};

/** Figma demo "Title only": 48 px tall, stacked 12 px apart. */
export const TitleOnly: StoryObj = {
  render: () => ({
    template: `<div style="display: grid; gap: 12px; width: 448px;">
      <div dsAlert title="Your changes have been saved.">${icons.circleCheck}</div>
      <div dsAlert title="You're offline. We'll sync when you reconnect.">${icons.wifiOff}</div>
    </div>`,
  }),
};

/** Figma demo "With list": a list in the description. */
export const WithList: StoryObj = {
  render: () => ({
    template: `<div dsAlert variant="destructive" style="width: 448px;" title="Unable to process your payment">
      ${icons.circleAlert}
      <ng-container dsAlertDescription>
        <p>Please check the following and try again:</p>
        <ul>
          <li>Your card details are correct</li>
          <li>Your card has enough funds</li>
          <li>Your billing address matches</li>
        </ul>
      </ng-container>
    </div>`,
  }),
};

/** A live region: the alert appears after an action and screen readers read it out (role `status`). */
export const Live: StoryObj = {
  render: () => ({
    props: { saved: signal(false) },
    template: `<div style="display: grid; gap: 16px; width: 448px; justify-items: start;">
      <button dsButton (click)="saved.set(true)" [disabled]="saved()">Save changes</button>
      @if (saved()) {
        <div dsAlert style="width: 100%;" title="Your changes have been saved.">
          ${icons.circleCheck}<button dsButton dsAlertAction variant="ghost" size="sm" (click)="saved.set(false)">Dismiss</button>
        </div>
      }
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
          <div dsAlert style="width: 400px;" [title]="scheme === 'light' ? 'Light' : 'Dark'" description="Your stay at Casa is booked for Sep 18 – 21.">${icons.circleCheck}<button dsButton dsAlertAction variant="outline" size="sm">View</button></div>
          <div dsAlert variant="destructive" style="width: 400px;" title="Payment failed" description="Your card ending in 4242 was declined.">${icons.circleAlert}<button dsButton dsAlertAction variant="ghost" size="sm">Retry</button></div>
        </div>
      }
    </div>`,
  }),
};
