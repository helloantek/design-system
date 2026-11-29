import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { DsButton } from '../button/button';
import { DsInput } from '../input/input';
import { DsIcon } from '../slots/slots';
import { DsSwitch } from '../switch/switch';
import { DsCard, DsCardAction, DsCardContent, DsCardFooter, DsCardHeader, DsCardIcon, DsCardMedia, DsCardTitle } from './card';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=180-2';

const meta = {
  title: 'Components/Card',
  decorators: [moduleMetadata({ imports: [DsCard, DsCardMedia, DsCardHeader, DsCardIcon, DsCardAction, DsCardTitle, DsCardContent, DsCardFooter, DsButton, DsIcon, DsInput, DsSwitch] })],
  parameters: {
    docs: {
      description: {
        component: `Implements the Sort UI 2.0 **Card** ([open in Figma](${FIGMA_URL})) for Angular: \`dsCard\` on a \`div\`, \`article\`, \`section\` or \`li\` (\`size\`: \`default\` 20 px · \`sm\` 16 px) and its slots as parts: \`<div dsCardMedia>\`, \`<div dsCardHeader>\` (\`title\`, \`titleAs\`, \`description\`; \`dsCardIcon\`, \`dsCardAction\` and \`dsCardTitle\` mark projected content), \`<div dsCardContent>\` and \`<div dsCardFooter>\` (\`justify\`, \`muted\`). Every part is optional.`,
      },
    },
  },
} satisfies Meta;

export default meta;

// Icons of the Figma demos (Sort UI 2.0 / Lucide, 16 px with a 1.25 px stroke), as React's stories draw them.
const icon = (body: string, size = 16, marker = '') =>
  `<svg ${marker} viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="${(1.25 * 24) / size}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
const paths = {
  heart: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />',
  zap: '<path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z" />',
  wifi: '<path d="M12 20h.01M2 8.82a15 15 0 0 1 20 0M5 12.86a10 10 0 0 1 14 0M8.5 16.43a5 5 0 0 1 7 0" />',
  music: '<path d="M9 18V5l12-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="18" cy="16" r="3" />',
  chevronLeft: '<path d="m15 18-6-6 6-6" />',
  chevronRight: '<path d="m9 18 6-6-6-6" />',
  more: '<circle cx="12" cy="5" r="1" /><circle cx="12" cy="12" r="1" /><circle cx="12" cy="19" r="1" />',
  trendingUp: '<path d="M22 7 13.5 15.5 8.5 10.5 2 17M16 7h6v6" />',
  trendingDown: '<path d="M22 17 13.5 8.5 8.5 13.5 2 7M16 17h6v-6" />',
};

// The "With image" demo's dusk sky, drawn so the story needs no image file.
const dusk =
  'data:image/svg+xml,' +
  encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 9" preserveAspectRatio="none"><defs><linearGradient id="g" x2="0" y2="1"><stop offset="0" stop-color="#9fb2c3"/><stop offset=".55" stop-color="#e7c9a3"/><stop offset="1" stop-color="#ffb347"/></linearGradient></defs><rect width="16" height="9" fill="url(#g)"/></svg>');

const muted = 'color: var(--ds-muted-foreground);';

type PlaygroundArgs = { size: 'default' | 'sm'; media: boolean; title: string; description: string; muted: boolean };

export const Playground: StoryObj<PlaygroundArgs> = {
  args: { size: 'default', media: false, title: 'Card title', description: 'Card description', muted: false },
  argTypes: {
    size: { name: 'Size', control: 'inline-radio', options: ['default', 'sm'] },
    media: { name: 'Media' },
    title: { name: 'Title' },
    description: { name: 'Description' },
    muted: { name: 'Muted footer' },
  },
  render: (args) => ({
    props: { ...args, dusk },
    template: `<div dsCard [size]="size" style="width: 448px;">
      @if (media) {
        <div dsCardMedia><img [src]="dusk" alt="" /></div>
      }
      <div dsCardHeader [title]="title" [description]="description"><button dsButton dsCardAction variant="outline" size="sm">Action</button></div>
      <div dsCardContent>Card content — put anything here: text, fields, lists, media</div>
      <div dsCardFooter [muted]="muted"><button dsButton variant="outline">Cancel</button><button dsButton>Save</button></div>
    </div>`,
  }),
};

/** Figma "Card": Size default and sm. */
export const Sizes: StoryObj = {
  render: () => ({
    props: { sizes: ['default', 'sm'] },
    template: `<div style="display: grid; gap: 32px;">
      @for (size of sizes; track size) {
        <div dsCard [size]="size" style="width: 448px;">
          <div dsCardHeader title="Card title" description="Card description"><button dsButton dsCardAction variant="outline" size="sm">Action</button></div>
          <div dsCardContent>Card content — put anything here: text, fields, lists, media</div>
          <div dsCardFooter><button dsButton variant="outline">Cancel</button><button dsButton>Save</button></div>
        </div>
      }
    </div>`,
  }),
};

/** Figma demo "Card": a sign-in form. */
export const SignIn: StoryObj = {
  render: () => ({
    template: `<section dsCard style="width: 384px;" aria-label="Sign in">
      <div dsCardHeader title="Sign in to your account" description="Enter your email below to continue."><button dsButton dsCardAction variant="ghost" size="sm">Sign up</button></div>
      <div dsCardContent>
        <div style="display: grid; gap: 16px;">
          <ds-input label="Email" type="email" placeholder="maya@example.com" />
          <ds-input label="Password" type="password" value="correct-horse" />
        </div>
      </div>
      <div dsCardFooter>
        <div style="display: grid; gap: 8px; width: 100%;"><button dsButton>Sign in</button><button dsButton variant="outline">Continue with Google</button></div>
      </div>
    </section>`,
  }),
};

/** Figma demo "With image": media over the header; the footer spreads price and actions. */
export const WithImage: StoryObj = {
  render: () => ({
    props: { dusk },
    template: `<article dsCard style="width: 384px;">
      <div dsCardMedia><img [src]="dusk" alt="Lake at dusk under an orange sky" /></div>
      <div dsCardHeader title="Lakeside cabin in Hallstatt" description="Entire cabin · 2 guests · 1 bedroom"><span dsCardAction>9.4/10</span></div>
      <div dsCardContent>
        <p style="margin: 0px; ${muted}">A timber cabin on the shore of the lake with a wood stove, a private jetty and mountain views from the deck. The village is a ten-minute walk away.</p>
      </div>
      <div dsCardFooter justify="between">
        <span><strong style="font-weight: 600;">$180</strong> <span style="${muted}">night</span></span>
        <span style="display: flex; gap: 8px;"><button dsButton>Reserve</button><button dsButton variant="outline" aria-label="Save to wishlist">${icon(paths.heart, 16, 'dsIcon')}</button></span>
      </div>
    </article>`,
  }),
};

const stats = [
  { label: 'Steps', value: '8,432', change: '+12%', up: true, foot: 'Goal: 10,000 steps' },
  { label: 'Calories', value: '1,920', change: '+4%', up: true, foot: 'Burned today' },
  { label: 'Sleep', value: '7h 20m', change: '−6%', up: false, foot: 'Last night' },
];

/** Figma demo "Stats": small cards with a value and a trend. */
export const Stats: StoryObj = {
  render: () => ({
    template: `<div style="display: grid; grid-template-columns: repeat(3, 192px); gap: 12px;">
      ${stats
        .map(
          (s) => `<div dsCard size="sm">
        <div dsCardHeader titleAs="p">
          <span dsCardTitle style="font-size: 14px; line-height: 20px; font-weight: 400; color: var(--ds-muted-foreground);">${s.label}</span>
          <span dsCardAction style="display: inline-flex; align-items: center; gap: 2px; font-size: 12px; line-height: 16px; color: var(--ds-${s.up ? 'foreground' : 'destructive-foreground'});">${icon(s.up ? paths.trendingUp : paths.trendingDown, 12)}${s.change}</span>
          <span style="font-size: 24px; line-height: 32px; font-weight: 600;">${s.value}</span>
        </div>
        <div dsCardFooter justify="start"><span style="${muted}">${s.foot}</span></div>
      </div>`,
        )
        .join('')}
    </div>`,
  }),
};

const bills = [
  { name: 'Electricity', due: 'Due Sep 28', amount: '$64.20', icon: paths.zap },
  { name: 'Home internet', due: 'Due Oct 1', amount: '$45.00', icon: paths.wifi },
  { name: 'Music Premium', due: 'Due Oct 5', amount: '$10.99', icon: paths.music },
];

/** Figma demo "With action": an action in the header and a muted footer with the total. */
export const WithAction: StoryObj = {
  render: () => ({
    template: `<div dsCard style="width: 448px;">
      <div dsCardHeader title="Upcoming bills" description="3 payments due in the next 14 days"><button dsButton dsCardAction variant="outline" size="sm">Pay all</button></div>
      <div dsCardContent>
        <ul style="display: grid; gap: 16px; margin: 0px; padding: 0px; list-style: none;">
          ${bills
            .map(
              (b) => `<li style="display: flex; align-items: center; gap: 12px;">
            <span style="display: grid; place-items: center; width: 36px; height: 36px; border-radius: 10px; background: var(--ds-fill-2);">${icon(b.icon)}</span>
            <span style="display: grid; flex: 1 1 0%;"><span style="font-weight: 500;">${b.name}</span><span style="${muted}">${b.due}</span></span>
            <span style="font-weight: 500;">${b.amount}</span>
          </li>`,
            )
            .join('')}
        </ul>
      </div>
      <div dsCardFooter justify="start" muted><span style="${muted}">Total due</span><strong style="font-weight: 600;">$120.19</strong></div>
    </div>`,
  }),
};

/** Figma demo "Settings": switches as the content. */
export const Settings: StoryObj = {
  render: () => ({
    template: `<div dsCard style="width: 448px;">
      <div dsCardHeader title="Email notifications" description="Choose what we send to your inbox."></div>
      <div dsCardContent style="gap: 16px; padding-bottom: 20px;">
        <ds-switch label="Order updates" caption="Shipping and delivery status." [checked]="true" />
        <ds-switch label="Price drops" caption="When items on your wishlist go on sale." [checked]="true" />
        <ds-switch label="Weekly picks" caption="A short list of new arrivals we love." />
      </div>
    </div>`,
  }),
};

const payments = [
  { date: 'Oct 2', name: 'Northwind Studio', amount: '+$1,200.00', income: true },
  { date: 'Oct 1', name: 'Lumen Labs', amount: '+$860.00', income: true },
  { date: 'Sep 30', name: 'Cloud hosting', amount: '$24.00', income: false },
  { date: 'Sep 29', name: 'Paperleaf', amount: '+$340.00', income: true },
];

/** Figma demo "Payments grid": tiles on fill-1 in the content, paging in the header, a full-width footer button. */
export const PaymentsGrid: StoryObj = {
  render: () => ({
    template: `<div dsCard style="width: 448px;">
      <div dsCardHeader title="Payments" description="Received and paid in the last 30 days">
        <button dsButton dsCardAction variant="ghost" size="sm" aria-label="Newer" disabled>${icon(paths.chevronLeft, 16, 'dsIcon')}</button>
        <button dsButton dsCardAction variant="ghost" size="sm" aria-label="Older">${icon(paths.chevronRight, 16, 'dsIcon')}</button>
      </div>
      <div dsCardContent>
        <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px;">
          ${payments
            .map(
              (p) => `<div style="display: grid; gap: 12px; padding: 12px; border-radius: 10px; background: var(--ds-fill-1);">
            <div style="display: flex; align-items: center; justify-content: space-between;"><span style="${muted}">${p.date}</span><button dsButton variant="ghost" size="xs" aria-label="More for ${p.name}">${icon(paths.more, 16, 'dsIcon')}</button></div>
            <div style="display: grid; gap: 2px;"><span style="font-weight: 500;">${p.name}</span><span style="font-size: 16px; line-height: 24px; font-weight: 600;${p.income ? ' color: var(--ds-palette-green-text);' : ''}">${p.amount}</span></div>
          </div>`,
            )
            .join('')}
        </div>
      </div>
      <div dsCardFooter><button dsButton variant="secondary" style="width: 100%;">See all payments</button></div>
    </div>`,
  }),
};

/** Light and Dark, driven only by tokens. */
export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    props: { schemes: ['light', 'dark'], dusk },
    template: `<div style="display: grid; grid-template-columns: repeat(2, 1fr);">
      @for (scheme of schemes; track scheme) {
        <div data-ds-brand="theme-1" [attr.data-ds-scheme]="scheme" style="background: var(--ds-background); padding: 24px; display: grid; gap: 24px; justify-items: start;">
          <div dsCard style="width: 360px;">
            <div dsCardMedia><img [src]="dusk" alt="" /></div>
            <div dsCardHeader [title]="scheme === 'light' ? 'Light' : 'Dark'" description="Card description"><button dsButton dsCardAction variant="outline" size="sm">Action</button></div>
            <div dsCardContent>Card content — put anything here.</div>
            <div dsCardFooter muted><button dsButton variant="outline">Cancel</button><button dsButton>Save</button></div>
          </div>
        </div>
      }
    </div>`,
  }),
};
