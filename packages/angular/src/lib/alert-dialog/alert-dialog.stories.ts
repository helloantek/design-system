import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { signal } from '@angular/core';
import { DsAlertDialog, DsAlertDialogAction, DsAlertDialogCancel, DsAlertDialogMedia, DsAlertDialogTrigger } from './alert-dialog';
import { DsButton } from '../button/button';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=187-2';

const meta = {
  title: 'Components/Alert Dialog',
  decorators: [moduleMetadata({ imports: [DsAlertDialog, DsAlertDialogTrigger, DsAlertDialogMedia, DsAlertDialogCancel, DsAlertDialogAction, DsButton] })],
  parameters: {
    docs: {
      description: {
        component: `Implements the Sort UI 2.0 **Alert Dialog** ([open in Figma](${FIGMA_URL})) for Angular: \`<ds-alert-dialog>\` with the same markup and \`ds-alert-dialog\` classes as the React AlertDialog. \`size\` (\`default\` · \`sm\`), \`variant\` (\`destructive\` tints the media), an icon marked \`dsAlertDialogMedia\`, \`title\`, \`description\` and the footer: \`<button dsButton dsAlertDialogCancel variant="outline">\` and \`<button dsButton dsAlertDialogAction>\` (it closes after its own \`(click)\` unless that calls \`event.preventDefault()\`). \`dsAlertDialogTrigger\` marks the element that opens it, or use \`[(open)]\`. A native modal \`<dialog>\` with \`role="alertdialog"\`: focus starts on Cancel and stays inside, the page behind is inert and does not scroll, Escape closes it and focus goes back to the trigger. A click on the backdrop does not close it.`,
      },
    },
  },
} satisfies Meta;

export default meta;

// Icons of the Figma demos (Sort UI 2.0 / Lucide, 20 px with a 1.5 px stroke).
const icon = (body: string, slot = 'dsAlertDialogMedia') =>
  `<svg ${slot} viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
const paths = {
  trash: '<path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M10 11v6M14 11v6"></path>',
  mapPin: '<path d="M20 10c0 4.99-5.54 10.19-7.4 11.8a1 1 0 0 1-1.2 0C9.54 20.19 4 14.99 4 10a8 8 0 0 1 16 0"></path><circle cx="12" cy="10" r="3"></circle>',
  scanFace: '<path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2M8 14s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01"></path>',
};

type PlaygroundArgs = { size: 'default' | 'sm'; destructive: boolean; media: boolean; title: string; description: string };

export const Playground: StoryObj<PlaygroundArgs> = {
  args: { size: 'default', destructive: true, media: true, title: 'Delete your account?', description: "This permanently deletes your profile, playlists and listening history. You can't undo this." },
  argTypes: {
    size: { name: 'Size', control: 'inline-radio', options: ['default', 'sm'] },
    destructive: { name: 'Destructive' },
    media: { name: 'Media' },
    title: { name: 'Title' },
    description: { name: 'Description' },
  },
  render: (args) => ({
    props: args,
    template: `<ds-alert-dialog [size]="size" [variant]="destructive ? 'destructive' : 'default'" [title]="title" [description]="description || undefined">
      <button dsButton dsAlertDialogTrigger variant="outline">Open dialog</button>
      @if (media) {
        ${icon(paths.trash)}
      }
      <button dsButton dsAlertDialogCancel variant="outline">Cancel</button>
      <button dsButton dsAlertDialogAction [variant]="destructive ? 'destructive' : 'default'">{{ destructive ? 'Delete account' : 'Continue' }}</button>
    </ds-alert-dialog>`,
  }),
};

/** The Figma demos: each button opens one. The action says what it did below. */
export const Demos: StoryObj = {
  render: () => ({
    props: { result: '' },
    template: `<div style="display: grid; gap: 16px; justify-items: start;">
      <div style="display: flex; flex-wrap: wrap; gap: 8px;">
        <ds-alert-dialog title="Log out of all devices?" description="You'll need to sign in again on your phone, tablet and TV.">
          <button dsButton dsAlertDialogTrigger variant="outline">Log out</button>
          <button dsButton dsAlertDialogCancel variant="outline">Cancel</button>
          <button dsButton dsAlertDialogAction (click)="result = 'Logged out'">Log out</button>
        </ds-alert-dialog>
        <ds-alert-dialog size="sm" title="Allow notifications?" description="Get notified when your order ships or your driver arrives.">
          <button dsButton dsAlertDialogTrigger variant="outline">Small</button>
          <button dsButton dsAlertDialogCancel variant="outline">Don't allow</button>
          <button dsButton dsAlertDialogAction (click)="result = 'Notifications allowed'">Allow</button>
        </ds-alert-dialog>
        <ds-alert-dialog title="Share your location?" description="Couriers use it to find you faster. You can turn this off anytime in Settings.">
          <button dsButton dsAlertDialogTrigger variant="outline">Media</button>
          ${icon(paths.mapPin)}
          <button dsButton dsAlertDialogCancel variant="outline">Not now</button>
          <button dsButton dsAlertDialogAction (click)="result = 'Location shared'">Share location</button>
        </ds-alert-dialog>
        <ds-alert-dialog size="sm" title="Turn on Face ID?" description="Sign in and pay with just a glance.">
          <button dsButton dsAlertDialogTrigger variant="outline">Small with media</button>
          ${icon(paths.scanFace)}
          <button dsButton dsAlertDialogCancel variant="outline">Not now</button>
          <button dsButton dsAlertDialogAction (click)="result = 'Face ID on'">Turn on</button>
        </ds-alert-dialog>
        <ds-alert-dialog variant="destructive" title="Delete your account?" description="This permanently deletes your profile, playlists and listening history. You can't undo this.">
          <button dsButton dsAlertDialogTrigger variant="destructive">Delete account</button>
          ${icon(paths.trash)}
          <button dsButton dsAlertDialogCancel variant="outline">Cancel</button>
          <button dsButton dsAlertDialogAction variant="destructive" (click)="result = 'Account deleted'">Delete account</button>
        </ds-alert-dialog>
      </div>
      <p role="status" style="margin: 0px; color: var(--ds-muted-foreground);">{{ result }}</p>
    </div>`,
  }),
};

/** The action keeps the dialog open while it works (`event.preventDefault()`), then closes it. */
export const Async: StoryObj = {
  render: () => {
    const open = signal(false);
    const busy = signal(false);
    const archive = (event: Event) => {
      event.preventDefault();
      busy.set(true);
      setTimeout(() => {
        busy.set(false);
        open.set(false);
      }, 1000);
    };
    return {
      props: { open, busy, archive },
      template: `<ds-alert-dialog [(open)]="open" title="Archive Porto weekend?" description="Everyone loses access until you restore it.">
        <button dsButton dsAlertDialogTrigger variant="outline">Archive project</button>
        <button dsButton dsAlertDialogCancel variant="outline" [disabled]="busy()">Cancel</button>
        <button dsButton dsAlertDialogAction [disabled]="busy()" (click)="archive($event)">{{ busy() ? 'Archiving…' : 'Archive' }}</button>
      </ds-alert-dialog>`,
    };
  },
};

// The open dialog's markup, drawn in the page for comparison (a modal one covers everything).
const panel = (o: { sm?: boolean; destructive?: boolean; media: string; title: string; description: string; cancel: string; action: string }) =>
  `<div class="ds-alert-dialog${o.sm ? ' ds-alert-dialog--sm' : ''}${o.destructive ? ' ds-alert-dialog--destructive' : ''}">
    <div class="ds-alert-dialog__header">
      <span class="ds-alert-dialog__media">${o.media}</span>
      <div class="ds-alert-dialog__heading">
        <p class="ds-alert-dialog__title">${o.title}</p>
        <p class="ds-alert-dialog__description">${o.description}</p>
      </div>
    </div>
    <div class="ds-alert-dialog__footer"><button dsButton variant="outline">${o.cancel}</button>${o.action}</div>
  </div>`;

/** Figma "Alert Dialog": Size default and sm, as open dialogs, with Light and Dark. */
export const Sizes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    props: { schemes: ['light', 'dark'] },
    template: `<div style="display: grid; grid-template-columns: repeat(2, 1fr);">
      @for (scheme of schemes; track scheme) {
        <div data-ds-brand="theme-1" [attr.data-ds-scheme]="scheme" style="background: var(--ds-background); padding: 32px; display: grid; gap: 32px; justify-items: start;">
          ${panel({ destructive: true, media: icon(paths.trash, ''), title: 'Delete your account?', description: "This permanently deletes your profile, playlists and listening history. You can't undo this.", cancel: 'Cancel', action: '<button dsButton variant="destructive">Delete account</button>' })}
          ${panel({ sm: true, media: icon(paths.scanFace, ''), title: 'Turn on Face ID?', description: 'Sign in and pay with just a glance.', cancel: 'Not now', action: '<button dsButton>Turn on</button>' })}
        </div>
      }
    </div>`,
  }),
};
