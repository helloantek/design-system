import type { Meta, StoryObj } from '@storybook/angular';
import { componentWrapperDecorator, moduleMetadata } from '@storybook/angular';
import { DsButton } from '../button/button';
import { DsToast, DsToastActions, DsToaster, toast, type ToasterPosition, type ToastType } from './sonner';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=325-2';

const meta = {
  title: 'Components/Sonner',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component: `Implements the Sort UI 2.0 **Sonner** ([open in Figma](${FIGMA_URL})) for Angular, with the same markup and \`ds-toaster\` / \`ds-toast\` classes as the React Sonner: toasts, short notifications that close on their own. Mount \`<ds-toaster />\` once and call \`toast('Title', { description, action, cancel })\`, \`toast.success\` · \`info\` · \`warning\` · \`error\` · \`loading\`, \`toast.promise\` or \`toast.dismiss\`. Toasts are read out by screen readers (a polite live region), wait while the pointer is over them or focus is inside, and Alt+T moves focus to them. \`<div dsToast>\` draws one toast on its own (Figma Type, Title, Description, \`<div dsToastActions>\`, \`closeButton\` with \`(close)\`).`,
      },
    },
  },
  decorators: [
    moduleMetadata({ imports: [DsToast, DsToastActions, DsToaster, DsButton] }),
    componentWrapperDecorator((story) => `<div style="min-height: 100vh; padding: 24px; box-sizing: border-box; background: var(--ds-background);">${story}</div>`),
  ],
} satisfies Meta;

export default meta;

type PlaygroundArgs = { type: ToastType; title: string; description: string; action: boolean; cancel: boolean; closeButton: boolean; stacked: boolean; position: ToasterPosition; duration: number };

/** Press the button to show a toast with these settings. */
export const Playground: StoryObj<PlaygroundArgs> = {
  args: { type: 'default', title: 'Table booked for 4', description: 'Friday, Oct 3 at 7:30 PM · Café Lumière', action: true, cancel: false, closeButton: false, stacked: false, position: 'bottom-right', duration: 4000 },
  argTypes: {
    type: { name: 'Type', control: 'select', options: ['default', 'success', 'info', 'warning', 'error', 'loading'] },
    title: { name: 'Title' },
    description: { name: 'Description' },
    action: { name: 'Action' },
    cancel: { name: 'Cancel' },
    closeButton: { name: 'Close' },
    stacked: { name: 'Stacked (not in Figma)' },
    position: { control: 'select', options: ['top-left', 'top-center', 'top-right', 'bottom-left', 'bottom-center', 'bottom-right'] },
    duration: { control: { type: 'number', step: 1000 } },
  },
  render: (args) => ({
    props: {
      ...args,
      show: () =>
        toast(args.title, {
          type: args.type,
          description: args.description || undefined,
          action: args.action ? { label: 'Undo' } : undefined,
          cancel: args.cancel ? { label: 'Decline' } : undefined,
        }),
    },
    template: `<button dsButton variant="outline" (click)="show()">Show toast</button>
      <ds-toaster [position]="position" [duration]="duration" [closeButton]="closeButton" [stacked]="stacked" />`,
  }),
};

const types = ['success', 'info', 'warning', 'error', 'loading'] as const;

/** Figma "Sonner": every Type, drawn with `dsToast` (no timing). */
export const Types: StoryObj = {
  render: () => ({
    template: `<div style="display: grid; gap: 24px; justify-items: start;">
      <div dsToast title="Draft saved to core/semantic 2.4" description="Consumers on 2.x pick it up on their next sync."></div>
      ${types.map((type) => `<div dsToast type="${type}" title="Draft saved to core/semantic 2.4" description="Consumers on 2.x pick it up on their next sync."></div>`).join('\n      ')}
    </div>`,
  }),
};

/** Figma demos, drawn with `dsToast`: an action; types stacked 14 px apart; action and cancel; loading then success; Close. */
export const Demos: StoryObj = {
  render: () => ({
    template: `<div style="display: grid; gap: 48px; justify-items: start;">
      <div dsToast title="Table booked for 4" description="Friday, Oct 3 at 7:30 PM · Café Lumière"><div dsToastActions><button dsButton size="xs">Undo</button></div></div>
      <div style="display: grid; gap: 14px;">
        <div dsToast type="success" title="Your order is on its way"></div>
        <div dsToast type="info" title="Your driver is 3 minutes away"></div>
        <div dsToast type="warning" title="Your storage is almost full"></div>
        <div dsToast type="error" title="We couldn't send your message"></div>
      </div>
      <div dsToast title="Maya invited you to a trip" description="Weekend in Porto">
        <div dsToastActions><button dsButton size="xs" variant="secondary">Decline</button><button dsButton size="xs">Join</button></div>
      </div>
      <div style="display: grid; gap: 14px;">
        <div dsToast type="loading" title="Uploading 12 photos…" description="This will only take a moment."></div>
        <div dsToast type="success" title="12 photos uploaded" description="Added to your album Porto weekend."></div>
      </div>
      <div dsToast type="info" title="Your driver is 3 minutes away" closeButton></div>
    </div>`,
  }),
};

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** The Toaster at work: each button calls `toast` like an app would. */
export const Toasts: StoryObj = {
  render: () => ({
    props: {
      booked: () => toast('Table booked for 4', { description: 'Friday, Oct 3 at 7:30 PM · Café Lumière', action: { label: 'Undo', onClick: () => toast('Booking cancelled') } }),
      success: () => toast.success('Your order is on its way'),
      info: () => toast.info('Your driver is 3 minutes away'),
      warning: () => toast.warning('Your storage is almost full'),
      error: () => toast.error("We couldn't send your message", { action: { label: 'Retry' } }),
      invite: () => toast('Maya invited you to a trip', { description: 'Weekend in Porto', cancel: { label: 'Decline' }, action: { label: 'Join', onClick: () => toast.success("You've joined Weekend in Porto") } }),
      promise: () => toast.promise(wait(2000), { loading: 'Uploading 12 photos…', success: '12 photos uploaded', error: 'Upload failed' }),
      dismiss: () => toast.dismiss(),
    },
    template: `<div style="display: flex; flex-wrap: wrap; gap: 8px;">
        <button dsButton variant="outline" (click)="booked()">Default</button>
        <button dsButton variant="outline" (click)="success()">Success</button>
        <button dsButton variant="outline" (click)="info()">Info</button>
        <button dsButton variant="outline" (click)="warning()">Warning</button>
        <button dsButton variant="outline" (click)="error()">Error</button>
        <button dsButton variant="outline" (click)="invite()">Action and cancel</button>
        <button dsButton variant="outline" (click)="promise()">Promise</button>
        <button dsButton variant="ghost" (click)="dismiss()">Dismiss all</button>
      </div>
      <ds-toaster />`,
  }),
};

/**
 * Not in Figma: `stacked` piles the toasts up, the newest in front and the older ones peeking out behind it. Hover or
 * focus (Alt+T, Tab) spreads them into the list.
 */
export const Stacked: StoryObj = {
  render: () => ({
    props: {
      success: () => toast.success('Your order is on its way', { description: 'Arriving Friday between 9 and 11 AM.' }),
      info: () => toast.info('Your driver is 3 minutes away'),
      invite: () => toast('Maya invited you to a trip', { description: 'Weekend in Porto', cancel: { label: 'Decline' }, action: { label: 'Join' } }),
      three: () => {
        toast.success('Your order is on its way', { description: 'Arriving Friday between 9 and 11 AM.', duration: 20000 });
        toast.warning('Your storage is almost full', { duration: 20000 });
        toast('Maya invited you to a trip', { description: 'Weekend in Porto', cancel: { label: 'Decline' }, action: { label: 'Join' }, duration: 20000 });
      },
    },
    template: `<div style="display: flex; flex-wrap: wrap; gap: 8px;">
        <button dsButton variant="outline" (click)="success()">Success</button>
        <button dsButton variant="outline" (click)="info()">Info</button>
        <button dsButton variant="outline" (click)="invite()">Action and cancel</button>
        <button dsButton variant="outline" (click)="three()">Show three</button>
      </div>
      <ds-toaster stacked />`,
  }),
};

/** `closeButton` on the Toaster puts the Figma "Close" button on every toast. */
export const WithCloseButton: StoryObj = {
  render: () => ({
    props: { show: () => toast.info('Your driver is 3 minutes away', { description: 'Look for a blue Škoda Octavia.' }) },
    template: `<button dsButton variant="outline" (click)="show()">Show toast</button>
      <ds-toaster closeButton position="top-center" />`,
  }),
};

/** Light and Dark, driven only by tokens. */
export const Themes: StoryObj = {
  render: () => ({
    template: `<div style="display: grid; grid-template-columns: repeat(2, 1fr);">
      ${(['light', 'dark'] as const)
        .map(
          (scheme) => `<div data-ds-brand="theme-1" data-ds-scheme="${scheme}" style="background: var(--ds-background); padding: 24px; display: grid; gap: 14px; justify-items: start;">
        <div dsToast title="${scheme === 'light' ? 'Light' : 'Dark'}" description="Friday, Oct 3 at 7:30 PM · Café Lumière"><div dsToastActions><button dsButton size="xs">Undo</button></div></div>
        <div dsToast type="success" title="Your order is on its way" closeButton></div>
        <div dsToast type="warning" title="Your storage is almost full"></div>
        <div dsToast type="error" title="We couldn't send your message"></div>
        <div dsToast type="loading" title="Uploading 12 photos…" description="This will only take a moment."></div>
      </div>`,
        )
        .join('')}
    </div>`,
  }),
};
