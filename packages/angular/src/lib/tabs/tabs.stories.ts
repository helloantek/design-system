import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { signal } from '@angular/core';
import { DsButton } from '../button/button';
import { DsCard, DsCardContent, DsCardFooter, DsCardHeader } from '../card/card';
import { DsField } from '../field/field';
import { DsInput } from '../input/input';
import { DsSwitch } from '../switch/switch';
import { DsTabs, DsTabsContent, DsTabsIcon, DsTabsList, DsTabsTrigger, type TabsSize, type TabsVariant } from './tabs';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=197-2';

const meta = {
  title: 'Components/Tabs',
  decorators: [moduleMetadata({ imports: [DsTabs, DsTabsList, DsTabsTrigger, DsTabsIcon, DsTabsContent, DsCard, DsCardHeader, DsCardContent, DsCardFooter, DsButton, DsField, DsInput, DsSwitch] })],
  parameters: {
    docs: {
      description: {
        component: `Implements the Sort UI 2.0 **Tabs Trigger** and **Tabs List** ([open in Figma](${FIGMA_URL})) for Angular: \`<div dsTabs>\` holds the selected \`[(value)]\`, Figma Variant (\`default\` · \`secondary\` · \`line\` · \`primary\`, the selected tab filled with primary; \`line\` with \`orientation="vertical"\` is Figma "Line Vertical"), \`size\` (\`default\` · \`lg\`) and \`orientation\`. \`<div dsTabsList>\` is the \`role="tablist"\` (\`fullWidth\` stretches it); each \`<button dsTabsTrigger>\` takes a \`value\`, its label as content, an icon marked \`dsTabsIcon\` and an optional \`count\`, plus \`eyebrow\` (Figma Layout=Eyebrow) or \`description\` (Layout=Icon top). \`<div dsTabsContent>\` is the \`role="tabpanel"\` with the same \`value\`. The list is one Tab stop: arrow keys (Left/Right, or Up/Down when vertical), Home and End move between tabs and select them; disabled tabs are skipped.`,
      },
    },
  },
} satisfies Meta;

export default meta;

const icon = (body: string) => `<svg dsTabsIcon viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
const icons = {
  square: icon('<path d="M5 3a2 2 0 0 0-2 2M19 3a2 2 0 0 1 2 2M21 19a2 2 0 0 1-2 2M5 21a2 2 0 0 1-2-2M9 3h1M9 21h1M14 3h1M14 21h1M3 9v1M21 9v1M3 14v1M21 14v1" />'),
  eye: icon('<path d="M2.06 12.35a1 1 0 0 1 0-.7 10.75 10.75 0 0 1 19.88 0 1 1 0 0 1 0 .7 10.75 10.75 0 0 1-19.88 0" /><circle cx="12" cy="12" r="3" />'),
  code: icon('<path d="m16 18 6-6-6-6M8 6l-6 6 6 6" />'),
  history: icon('<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" /><path d="M3 3v5h5M12 7v5l4 2" />'),
  dollar: icon('<path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />'),
  bag: icon('<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" /><path d="M3 6h18M16 10a4 4 0 0 1-8 0" />'),
  undo: icon('<path d="M9 14 4 9l5-5M4 9h10.5a5.5 5.5 0 0 1 0 11H11" />'),
};

// As React's stories' style objects serialise.
const text = 'font-family: var(--ds-font-sans); font-size: 14px; line-height: 20px; color: var(--ds-foreground);';
const muted = 'font-family: var(--ds-font-sans); font-size: 14px; line-height: 20px; color: var(--ds-muted-foreground); margin: 0px;';
const row = 'display: flex; justify-content: space-between; gap: 12px;';

type PlaygroundArgs = { variant: TabsVariant; size: TabsSize; orientation: 'horizontal' | 'vertical'; icon: boolean; count: boolean; fullWidth: boolean };

export const Playground: StoryObj<PlaygroundArgs> = {
  args: { variant: 'default', size: 'default', orientation: 'horizontal', icon: false, count: false, fullWidth: false },
  argTypes: {
    variant: { name: 'Variant', control: 'inline-radio', options: ['default', 'secondary', 'line', 'primary'] },
    size: { name: 'Size', control: 'inline-radio', options: ['default', 'lg'] },
    orientation: { name: 'Orientation', control: 'inline-radio', options: ['horizontal', 'vertical'] },
    icon: { name: 'Icon' },
    count: { name: 'Count' },
  },
  render: (args) => ({
    props: { ...args, tabs: ['Overview', 'Activity', 'Settings'], counts: [12, 4, undefined], value: 'overview' },
    template: `<div dsTabs [(value)]="value" [variant]="variant" [size]="size" [orientation]="orientation" style="width: min(480px, 100%);">
      <div dsTabsList aria-label="Project" [fullWidth]="fullWidth">
        @for (label of tabs; track label; let i = $index) {
          <button dsTabsTrigger [value]="label.toLowerCase()" [count]="count ? counts[i] : undefined">@if (icon) {${icons.square}}{{ label }}</button>
        }
      </div>
      @for (v of ['overview', 'activity', 'settings']; track v) {
        <div dsTabsContent [value]="v"><p style="${muted}">The {{ v }} panel.</p></div>
      }
    </div>`,
  }),
};

/** Figma demo "Tabs": an order with Overview, Tracking, Invoice and Address panels. */
export const Order: StoryObj = {
  render: () => ({
    template: `<div dsTabs value="overview" style="width: min(420px, 100%);">
      <div dsTabsList aria-label="Order">
        <button dsTabsTrigger value="overview">Overview</button>
        <button dsTabsTrigger value="tracking">Tracking</button>
        <button dsTabsTrigger value="invoice">Invoice</button>
        <button dsTabsTrigger value="address">Address</button>
      </div>
      <div dsTabsContent value="overview">
        <div dsCard>
          <div dsCardHeader title="Order #4821" description="Placed on 12 March · 3 items"></div>
          <div dsCardContent style="${text} display: grid; gap: 8px;">
            <div style="${row}"><span style="${muted}">Subtotal</span><span>$182.00</span></div>
            <div style="${row}"><span style="${muted}">Shipping</span><span>$8.00</span></div>
            <div style="${row} font-weight: 500;"><span>Total</span><span>$190.00</span></div>
          </div>
        </div>
      </div>
      <div dsTabsContent value="tracking">
        <div dsCard>
          <div dsCardHeader title="In transit" description="Arrives Friday, 15 March"></div>
          <div dsCardContent><p style="${muted}">Left the Lisbon depot this morning.</p></div>
        </div>
      </div>
      <div dsTabsContent value="invoice">
        <div dsCard>
          <div dsCardHeader title="Invoice INV-4821" description="Paid with Visa •••• 4242"></div>
          <div dsCardFooter justify="start"><button dsButton size="sm" variant="outline">Download PDF</button></div>
        </div>
      </div>
      <div dsTabsContent value="address">
        <div dsCard>
          <div dsCardHeader title="Shipping address"></div>
          <div dsCardContent><p style="${text} margin: 0px;">Rua Augusta 120<br />1100-053 Lisbon, Portugal</p></div>
        </div>
      </div>
    </div>`,
  }),
};

/** Figma demos "Secondary" and "Line": the other two Variants. */
export const Variants: StoryObj = {
  render: () => ({
    template: `<div style="display: grid; gap: 24px;">
      ${['default', 'secondary', 'line', 'primary']
        .map(
          (variant) => `<div dsTabs value="all" variant="${variant}">
        <div dsTabsList aria-label="Filter (${variant})">
          <button dsTabsTrigger value="all">All</button>
          <button dsTabsTrigger value="open">Open</button>
          <button dsTabsTrigger value="closed">Closed</button>
        </div>
      </div>`,
        )
        .join('')}
    </div>`,
  }),
};

/** Figma demo "Metric tabs": Layout=Eyebrow, the metric's name above its value. */
export const MetricTabs: StoryObj = {
  render: () => ({
    template: `<div dsTabs value="revenue" variant="secondary">
      <div dsTabsList aria-label="Metric">
        <button dsTabsTrigger value="revenue" eyebrow="Revenue">${icons.dollar}$12,480</button>
        <button dsTabsTrigger value="orders" eyebrow="Orders">${icons.bag}342</button>
        <button dsTabsTrigger value="refunds" eyebrow="Refunds">${icons.undo}$310</button>
      </div>
      ${['revenue', 'orders', 'refunds'].map((v) => `<div dsTabsContent value="${v}"><p style="${muted}">Last 30 days of ${v}, by day.</p></div>`).join('')}
    </div>`,
  }),
};

/** Figma demo "Stacked": a pipeline, each stage's name above its tab with a count. */
export const Stacked: StoryObj = {
  render: () => ({
    template: `<div dsTabs value="leads" variant="line">
      <div dsTabsList aria-label="Pipeline stage">
        ${[
          ['leads', 'Leads', 48],
          ['qualified', 'Qualified', 21],
          ['proposal', 'Proposal', 9],
          ['won', 'Won', 4],
        ]
          .map(([v, label, n], i) => `<button dsTabsTrigger value="${v}" eyebrow="Stage ${i + 1}" [count]="${n}">${label}</button>`)
          .join('')}
      </div>
    </div>`,
  }),
};

const settings = ['Profile', 'Account', 'Appearance', 'Notifications', 'Billing', 'Security'];

/** Figma demo "Vertical": settings sections in a vertical list beside the panel. */
export const Vertical: StoryObj = {
  render: () => ({
    template: `<div dsTabs value="notifications" orientation="vertical" variant="line" style="width: min(560px, 100%);">
      <div dsTabsList aria-label="Settings" style="width: 160px;">
        ${settings.map((s) => `<button dsTabsTrigger value="${s.toLowerCase()}">${s}</button>`).join('')}
      </div>
      ${settings
        .map(
          (s) => `<div dsTabsContent value="${s.toLowerCase()}" style="display: grid; gap: 12px;">
        <span style="${text} font-weight: 500;">${s}</span>
        ${
          s === 'Notifications'
            ? `<ds-switch label="Email digests" caption="A summary every Monday." [checked]="true" /><ds-switch label="Mentions" caption="When someone mentions you." [checked]="true" />`
            : `<p style="${muted}">Manage your ${s.toLowerCase()} settings.</p>`
        }
      </div>`,
        )
        .join('')}
    </div>`,
  }),
};

/** Figma demo "Sizes": Size=Default and lg. */
export const Sizes: StoryObj = {
  render: () => ({
    template: `<div style="display: grid; gap: 16px; justify-items: start;">
      ${['default', 'lg']
        .map(
          (size) => `<div dsTabs value="week" size="${size}">
        <div dsTabsList aria-label="Range (${size})">
          ${['Day', 'Week', 'Month', 'Year'].map((r) => `<button dsTabsTrigger value="${r.toLowerCase()}">${r}</button>`).join('')}
        </div>
      </div>`,
        )
        .join('')}
    </div>`,
  }),
};

/** Figma demo "With counts": Figma "Count" after the label. */
export const WithCounts: StoryObj = {
  render: () => ({
    template: `<div dsTabs value="inbox">
      <div dsTabsList aria-label="Mailbox">
        <button dsTabsTrigger value="inbox" [count]="12">Inbox</button>
        <button dsTabsTrigger value="assigned" [count]="4">Assigned</button>
        <button dsTabsTrigger value="mentions" [count]="2">Mentions</button>
        <button dsTabsTrigger value="done">Done</button>
      </div>
    </div>`,
  }),
};

/** Figma demo "With icons": Figma "Icon" before the label. */
export const WithIcons: StoryObj = {
  render: () => ({
    template: `<div dsTabs value="preview" variant="secondary">
      <div dsTabsList aria-label="View">
        <button dsTabsTrigger value="preview">${icons.eye}Preview</button>
        <button dsTabsTrigger value="code">${icons.code}Code</button>
        <button dsTabsTrigger value="history">${icons.history}History</button>
      </div>
    </div>`,
  }),
};

/** Figma Layout=Icon top: the icon above the label and a description. */
export const IconTop: StoryObj = {
  render: () => ({
    template: `<div dsTabs value="preview" variant="secondary">
      <div dsTabsList aria-label="View">
        <button dsTabsTrigger value="preview" description="See the page">${icons.eye}Preview</button>
        <button dsTabsTrigger value="code" description="Edit the source">${icons.code}Code</button>
        <button dsTabsTrigger value="history" description="Past versions">${icons.history}History</button>
      </div>
    </div>`,
  }),
};

/** Figma demo "Disabled": a tab that cannot be chosen yet; the arrow keys skip it. */
export const Disabled: StoryObj = {
  render: () => ({
    template: `<div dsTabs value="overview">
      <div dsTabsList aria-label="Report">
        <button dsTabsTrigger value="overview">Overview</button>
        <button dsTabsTrigger value="activity">Activity</button>
        <button dsTabsTrigger value="analytics" disabled>Analytics</button>
        <button dsTabsTrigger value="settings">Settings</button>
      </div>
    </div>`,
  }),
};

/** Figma demo "Full width": a sign-in form whose tabs share the card's width. */
export const FullWidth: StoryObj = {
  render: () => ({
    props: { mode: signal('sign-in') },
    template: `<div dsCard style="width: 380px; max-width: 100%;">
      <div dsCardContent>
        <div dsTabs [(value)]="mode" style="width: 100%;">
          <div dsTabsList aria-label="Account" fullWidth>
            <button dsTabsTrigger value="sign-in">Sign in</button>
            <button dsTabsTrigger value="create">Create account</button>
          </div>
          <div dsTabsContent value="sign-in" style="display: grid; gap: 12px; padding-top: 8px;">
            <div dsField label="Email"><ds-input type="email" name="email" placeholder="you@example.com" /></div>
            <div dsField label="Password"><ds-input type="password" name="password" /></div>
            <button dsButton>Sign in</button>
          </div>
          <div dsTabsContent value="create" style="display: grid; gap: 12px; padding-top: 8px;">
            <div dsField label="Name"><ds-input name="name" /></div>
            <div dsField label="Work email"><ds-input type="email" name="new-email" placeholder="you@example.com" /></div>
            <button dsButton>Create account</button>
          </div>
        </div>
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
          (scheme) => `<div data-ds-brand="theme-1" data-ds-scheme="${scheme}" style="background: var(--ds-background); padding: 24px; display: grid; gap: 16px; justify-items: start;">
        ${['default', 'secondary', 'line', 'primary']
          .map(
            (variant) => `<div dsTabs value="a" variant="${variant}">
          <div dsTabsList aria-label="${variant} (${scheme})">
            <button dsTabsTrigger value="a" [count]="3">Active</button>
            <button dsTabsTrigger value="b">Other</button>
            <button dsTabsTrigger value="c" disabled>Disabled</button>
          </div>
        </div>`,
          )
          .join('')}
      </div>`,
        )
        .join('')}
    </div>`,
  }),
};
