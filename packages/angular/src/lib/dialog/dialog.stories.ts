import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { DsDialog, DsDialogClose, DsDialogFooter, DsDialogTrigger } from './dialog';
import { signal } from '@angular/core';
import { DsButton } from '../button/button';
import { DsField, DsFieldGroup } from '../field/field';
import { DsInput, DsInputAction } from '../input/input';
import { DsSelect } from '../select/select';
import { DsSeparator } from '../separator/separator';
import { DsIcon } from '../slots/slots';
import { DsSwitch } from '../switch/switch';
import { DsDrawer } from '../drawer/drawer';
import { DsSheet } from '../sheet/sheet';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=182-2';

const meta = {
  title: 'Components/Dialog',
  decorators: [moduleMetadata({ imports: [DsDialog, DsDialogTrigger, DsDialogFooter, DsDialogClose, DsButton] })],
  parameters: {
    docs: {
      description: {
        component: `Implements the Sort UI 2.0 **Dialog** ([open in Figma](${FIGMA_URL})) for Angular: \`<ds-dialog>\` with the same markup and \`ds-dialog\` classes as the React Dialog. The header (\`title\`, \`description\`, Figma "Close button" → \`closeButton\`), any content, and the footer in \`<ng-container dsDialogFooter>\`. \`dsDialogTrigger\` marks the element that opens it (or use \`[(open)]\`); \`dsDialogClose\` makes a footer button close it. A native modal \`<dialog>\`: focus moves inside and stays there, the page behind is inert and does not scroll, Escape, the Close button or a click on the backdrop closes it, and focus goes back to the trigger. 448 px wide (\`width\` changes it); \`footerVariant="muted"\` gives the "Sticky footer" demo's fill.`,
      },
    },
  },
} satisfies Meta;

export default meta;

type PlaygroundArgs = { title: string; description: string; closeButton: boolean; footer: boolean; footerVariant: 'default' | 'muted'; width: string };

export const Playground: StoryObj<PlaygroundArgs> = {
  args: { title: 'Dialog title', description: 'Dialog description — what this dialog does and what happens next.', closeButton: true, footer: true, footerVariant: 'default', width: '448px' },
  argTypes: {
    closeButton: { name: 'Close button' },
    footer: { name: 'Footer' },
    footerVariant: { control: 'inline-radio', options: ['default', 'muted'] },
  },
  render: (args) => ({
    props: args,
    template: `<ds-dialog [title]="title || undefined" [description]="description || undefined" [aria-label]="title ? undefined : 'Dialog'" [closeButton]="closeButton" [footerVariant]="footerVariant" [width]="width">
      <button dsButton dsDialogTrigger variant="outline">Open dialog</button>
      <p style="margin: 0px;">Dialog content — fields, a list, a preview; the popup grows with it and scrolls past the viewport.</p>
      @if (footer) {
        <ng-container dsDialogFooter>
          <button dsButton dsDialogClose variant="outline">Cancel</button>
          <button dsButton dsDialogClose>Continue</button>
        </ng-container>
      }
    </ds-dialog>`,
  }),
};

// Icons of the Figma demos (Sort UI 2.0 / Lucide, 16 px).
const icon = (body: string, size = 16) => (slot = '') =>
  `<svg ${slot} viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
const icons = {
  copy: icon('<rect width="14" height="14" x="8" y="8" rx="2" /><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />'),
  check: icon('<path d="M20 6 9 17l-5-5" />'),
  x: icon('<path d="M18 6 6 18M6 6l12 12" />'),
  activity: icon('<path d="M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2" />', 32),
};

const muted = 'margin: 0px; color: var(--ds-muted-foreground);';
const strong = 'margin: 0px; font-weight: 500;';
const status = 'margin: 0px; min-height: 20px; font-family: var(--ds-font-sans); font-size: 14px; color: var(--ds-muted-foreground);';

const terms = `@for (t of terms; track t[0]) {
  <div style="display: grid; gap: 4px;"><p style="${strong}">{{ t[0] }}</p><p style="${muted}">{{ t[1] }}</p></div>
}`;

/** The Figma demos: each button opens one. What a dialog did shows below. */
export const Demos: StoryObj = {
  render: () => {
    const result = signal('');
    const copied = signal(false);
    const section = signal('General');
    const cardError = signal<string | undefined>(undefined);
    const cardOpen = signal(false);
    return {
      moduleMetadata: { imports: [DsField, DsFieldGroup, DsInput, DsInputAction, DsSelect, DsSeparator, DsSwitch, DsIcon] },
      props: {
        result,
        copied,
        section,
        cardError,
        cardOpen,
        settingsNav: ['General', 'Notifications', 'Personalization', 'Data controls', 'Connected apps', 'Security', 'Subscription'],
        themes: ['System', 'Light', 'Dark'].map((label) => ({ value: label.toLowerCase(), label })),
        languages: ['Auto-detect', 'English', 'Polski', 'Español'].map((label) => ({ value: label.toLowerCase(), label })),
        terms: [
          ['1. Your account', "You're responsible for keeping your password safe and for everything that happens under your account."],
          ['2. Bookings and payments', "Prices include taxes unless stated otherwise. You'll always see the total before you confirm a booking."],
          ['3. Cancellations', 'Free cancellation applies up to 48 hours before check-in. After that, the first night is non-refundable.'],
          ['4. Reviews', 'Reviews must describe a real stay. We may remove content that is abusive, fake or off-topic.'],
          ['5. Changes to these terms', "We'll email you at least 30 days before any change takes effect."],
        ],
        cookies: [
          ['Essential', 'Keep you signed in and remember your cart.', true],
          ['Analytics', 'Help us improve by sharing anonymous usage data.', false],
          ['Personalized offers', 'Show deals based on the trips you browse.', false],
        ],
        cardOpenChange: (open: boolean) => {
          cardOpen.set(open);
          if (!open) cardError.set(undefined);
        },
        addCard: (event: SubmitEvent) => {
          event.preventDefault();
          const number = String(new FormData(event.target as HTMLFormElement).get('card') ?? '').replace(/\s/g, '');
          if (!/^\d{16}$/.test(number)) return cardError.set('Enter the 16 digits on the front of the card.');
          cardError.set(undefined);
          cardOpen.set(false);
          result.set(`Card ending ${number.slice(-4)} added`);
        },
      },
      template: `<div style="display: grid; gap: 16px; justify-items: start;">
        <div style="display: flex; flex-wrap: wrap; gap: 8px;">
          <ds-dialog title="Edit profile" description="Make changes to your profile here. Click save when you're done.">
            <button dsButton dsDialogTrigger variant="outline">Edit profile</button>
            <div dsFieldGroup>
              <div dsField label="Name"><ds-input value="Maya Chen" /></div>
              <div dsField label="Username"><ds-input value="@maya.travels" /></div>
            </div>
            <ng-container dsDialogFooter>
              <button dsButton dsDialogClose variant="outline">Cancel</button>
              <button dsButton dsDialogClose (click)="result.set('Profile saved')">Save changes</button>
            </ng-container>
          </ds-dialog>

          <ds-dialog title="Share link" description="Anyone who has this link will be able to view this album.">
            <button dsButton dsDialogTrigger variant="outline">Share link</button>
            <ds-input aria-label="Album link" readonly value="photos.app/a/porto-weekend">
              <button dsInputAction [attr.aria-label]="copied() ? 'Copied' : 'Copy link'" (click)="copied.set(true)">@if (copied()) { ${icons.check()} } @else { ${icons.copy()} }</button>
            </ds-input>
          </ds-dialog>

          <ds-dialog title="Settings" width="600px" bodyPadding="flush">
            <button dsButton dsDialogTrigger variant="outline">Settings</button>
            <div style="display: grid; grid-template-columns: 176px 1fr; min-height: 360px;">
              <nav aria-label="Settings sections" style="display: grid; align-content: start; gap: 2px; padding: 0px 12px 24px 24px;">
                @for (item of settingsNav; track item) {
                  <button dsButton [variant]="item === section() ? 'secondary' : 'ghost'" size="sm" [attr.aria-current]="item === section() ? 'page' : null" (click)="section.set(item)" style="justify-content: flex-start;">{{ item }}</button>
                }
              </nav>
              <div style="display: grid; align-content: start; gap: 16px; padding: 0px 24px 24px 12px;">
                <p style="${strong}">{{ section() }}</p>
                <div dsField label="Theme" orientation="horizontal"><ds-select [options]="themes" value="system" /></div>
                <div dsSeparator></div>
                <ds-switch label="Show word count" [checked]="true" />
                <ds-switch label="Spell check" [checked]="true" />
                <div dsSeparator></div>
                <div dsField label="Language" orientation="horizontal"><ds-select [options]="languages" value="auto-detect" /></div>
              </div>
            </div>
          </ds-dialog>

          <ds-dialog aria-label="Welcome to Beacon" [closeButton]="false" bodyPadding="flush">
            <button dsButton dsDialogTrigger variant="outline">Welcome</button>
            <div style="display: grid; place-items: center; height: 160px; background: var(--ds-muted); color: var(--ds-foreground);">${icons.activity()}</div>
            <div style="display: grid; gap: 12px; padding: 24px 24px 0px;">
              <h2 style="margin: 0px; font-size: 20px; line-height: 28px; font-weight: 600;">Welcome to Beacon</h2>
              <p style="${muted}">Get notified about your sites with calmer, smarter monitoring.</p>
              <ul style="display: grid; gap: 8px; margin: 0px; padding-left: 20px;">
                <li>Uptime checks every 30 seconds</li>
                <li>Incident alerts and on-call schedules</li>
                <li>A public status page</li>
              </ul>
            </div>
            <ng-container dsDialogFooter>
              <button dsButton dsDialogClose variant="outline">Learn more</button>
              <button dsButton dsDialogClose (click)="result.set('Onboarding started')">Get started</button>
            </ng-container>
          </ds-dialog>

          <ds-dialog title="Terms of service" description="Please read and accept to continue booking." footerVariant="muted" panelStyle="max-height: 420px;">
            <button dsButton dsDialogTrigger variant="outline">Sticky footer</button>
            ${terms}
            <ng-container dsDialogFooter>
              <button dsButton dsDialogClose variant="outline" (click)="result.set('Terms declined')">Decline</button>
              <button dsButton dsDialogClose (click)="result.set('Terms accepted')">Accept</button>
            </ng-container>
          </ds-dialog>

          <ds-dialog title="Terms of service" description="Please read these before you continue booking." panelStyle="max-height: 340px;">
            <button dsButton dsDialogTrigger variant="outline">Scrollable content</button>
            ${terms}
          </ds-dialog>

          <ds-dialog [open]="cardOpen()" (openChange)="cardOpenChange($event)" title="Add a payment card" description="Your card details are encrypted and stored securely.">
            <button dsButton dsDialogTrigger variant="outline">In a form</button>
            <form id="add-card" (submit)="addCard($event)" novalidate>
              <div dsFieldGroup>
                <div dsField label="Name on card"><ds-input name="name" value="Maya Chen" autocomplete="cc-name" /></div>
                <div dsField label="Card number" [error]="cardError()"><ds-input name="card" placeholder="4242 4242 4242 4242" inputmode="numeric" autocomplete="cc-number" /></div>
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px;">
                  <div dsField label="Expiry date"><ds-input name="expiry" placeholder="MM / YY" autocomplete="cc-exp" /></div>
                  <div dsField label="CVC"><ds-input name="cvc" placeholder="123" inputmode="numeric" autocomplete="cc-csc" /></div>
                </div>
              </div>
            </form>
            <ng-container dsDialogFooter>
              <button dsButton dsDialogClose variant="outline">Cancel</button>
              <button dsButton type="submit" form="add-card">Add card</button>
            </ng-container>
          </ds-dialog>

          <ds-dialog title="We value your privacy" description="Choose which cookies we can use. You can change this anytime in Settings." [closeButton]="false">
            <button dsButton dsDialogTrigger variant="outline">No close button</button>
            @for (c of cookies; track c[0]) {
              <ds-switch [label]="$any(c[0])" [caption]="$any(c[1])" [checked]="$any(c[2])" [disabled]="$any(c[2])" />
            }
            <ng-container dsDialogFooter>
              <button dsButton dsDialogClose variant="outline" (click)="result.set('Cookie choices saved')">Save choices</button>
              <button dsButton dsDialogClose (click)="result.set('All cookies accepted')">Accept all</button>
            </ng-container>
          </ds-dialog>
        </div>
        <p role="status" style="${status}">{{ result() }}</p>
      </div>`,
    };
  },
};

// The dialog's markup drawn in the page, without opening a modal, for comparing the parts.
const still = ({ closeButton = true, mutedFooter = false } = {}) => `<div class="ds-dialog" role="dialog" aria-label="Dialog title" style="display: flex;">
  <div class="ds-dialog__header">
    <div class="ds-dialog__heading">
      <h2 class="ds-dialog__title">Dialog title</h2>
      <p class="ds-dialog__description">Dialog description — what this dialog does and what happens next.</p>
    </div>
    ${closeButton ? `<button dsButton variant="ghost" size="sm" aria-label="Close" class="ds-dialog__close">${icons.x('dsIcon')}</button>` : ''}
  </div>
  <div class="ds-dialog__body">
    <p style="margin: 0px;">Dialog content — fields, a list, a preview; the popup grows with it and scrolls past the viewport.</p>
  </div>
  <div class="${mutedFooter ? 'ds-dialog__footer ds-dialog__footer--muted' : 'ds-dialog__footer'}">
    <button dsButton variant="outline">Cancel</button>
    <button dsButton>Continue</button>
  </div>
</div>`;

/** Figma "Close button" on and off, and the muted footer, drawn in the page. */
export const Anatomy: StoryObj = {
  render: () => ({
    moduleMetadata: { imports: [DsIcon] },
    template: `<div style="display: grid; gap: 24px; justify-items: start;">${still()}${still({ closeButton: false })}${still({ mutedFooter: true })}</div>`,
  }),
};

/** Light and Dark, driven only by tokens. */
export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    moduleMetadata: { imports: [DsIcon] },
    template: `<div style="display: grid; grid-template-columns: repeat(2, 1fr);">
      <div data-ds-brand="theme-1" data-ds-scheme="light" style="background: var(--ds-background); padding: 24px;">${still({ mutedFooter: true })}</div>
      <div data-ds-brand="theme-1" data-ds-scheme="dark" style="background: var(--ds-background); padding: 24px;">${still({ mutedFooter: true })}</div>
    </div>`,
  }),
};

/**
 * Angular only: Dialog, Sheet and Drawer opened through `[(open)]` from a button outside them (no `dsDialogTrigger`).
 * The React Storybook has a stand-in with this id; both are tagged "angular-only", so the parity check renders this one
 * without comparing it and tests the binding instead (a reopen right after Escape stays open).
 */
export const ControlledAngular: StoryObj = {
  name: 'Controlled (Angular)',
  tags: ['angular-only', '!autodocs'],
  render: () => ({
    moduleMetadata: { imports: [DsSheet, DsDrawer] },
    props: { dialog: signal(false), sheet: signal(false), drawer: signal(false) },
    template: `<div style="display: flex; gap: 8px;">
      <button dsButton variant="outline" data-opens="dialog" (click)="dialog.set(true)">Open dialog</button>
      <button dsButton variant="outline" data-opens="sheet" (click)="sheet.set(true)">Open sheet</button>
      <button dsButton variant="outline" data-opens="drawer" (click)="drawer.set(true)">Open drawer</button>
    </div>
    <ds-dialog [(open)]="dialog" title="Controlled dialog"><p style="margin: 0px;">Opened through [(open)].</p></ds-dialog>
    <ds-sheet [(open)]="sheet" title="Controlled sheet"><p style="margin: 0px;">Opened through [(open)].</p></ds-sheet>
    <ds-drawer [(open)]="drawer" title="Controlled drawer"><p style="margin: 0px;">Opened through [(open)].</p></ds-drawer>`,
  }),
};
