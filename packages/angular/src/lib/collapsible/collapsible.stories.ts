import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { DsCollapsible, DsCollapsibleContent, DsCollapsibleToggle, DsCollapsibleTrigger } from './collapsible';
import { DsAvatar } from '../avatar/avatar';
import { DsButton } from '../button/button';
import { DsCard, DsCardContent, DsCardHeader } from '../card/card';
import { DsInput } from '../input/input';
import { DsIcon } from '../slots/slots';
import { avatarImage } from '../fixtures';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=297-90';

const meta = {
  title: 'Components/Collapsible',
  decorators: [moduleMetadata({ imports: [DsCollapsible, DsCollapsibleTrigger, DsCollapsibleToggle, DsCollapsibleContent, DsAvatar, DsButton, DsCard, DsCardHeader, DsCardContent, DsInput, DsIcon] })],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: `Implements the Sort UI 2.0 **Collapsible** ([open in Figma](${FIGMA_URL})) for Angular: \`<div dsCollapsible>\` with the same markup and \`ds-collapsible\` classes as the React Collapsible. Figma State → \`[(open)]\`; the **trigger** slot → \`<button dsCollapsibleTrigger>\` (the Figma sample: a 14/20 Medium label with a chevron, \`showChevron\`), or \`dsCollapsibleToggle\` on any button (React's \`asChild\`); the **content** slot → \`<div dsCollapsibleContent>\` (\`contentStyle\`, \`keepMounted\`), 16 px below. The trigger is a button with \`aria-expanded\` and \`aria-controls\`; Enter or Space toggles it; closed content is hidden. \`disabled\` stops the trigger.`,
      },
    },
  },
} satisfies Meta;

export default meta;

const icon = (path: string) =>
  `<svg dsIcon viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
const text = 'font-family: var(--ds-font-sans); font-size: 14px; line-height: 20px; letter-spacing: -0.005em; margin: 0px;';
const muted = `${text} color: var(--ds-muted-foreground);`;
const strong = `${text} color: var(--ds-foreground); font-weight: 500;`;
const small = 'font-family: var(--ds-font-sans); font-size: 12px; line-height: 16px; letter-spacing: -0.005em; margin: 0px; color: var(--ds-muted-foreground);';

/** The Figma content sample: two comments, 16 px apart. */
const replies = `
  <div style="display: flex; gap: 12px;">
    <span dsAvatar size="sm" [src]="avatarImage" name="Hana Mizuno"></span>
    <div style="display: flex; flex-direction: column; gap: 4px; min-width: 0px;">
      <div style="display: flex; align-items: center; gap: 8px;"><span style="${strong}">Hana Mizuno</span><span style="${small}">Yesterday</span></div>
      <p style="${muted}">Booked the cabin with the hot tub. Check-in is after 4 PM, so let’s hike first.</p>
    </div>
  </div>
  <div style="display: flex; gap: 12px;">
    <span dsAvatar size="sm" initials="P" name="Pablo Reyes" style="background: var(--ds-palette-orange-solid); color: var(--ds-primary-foreground);"></span>
    <div style="display: flex; flex-direction: column; gap: 4px; min-width: 0px;">
      <div style="display: flex; align-items: center; gap: 8px;"><span style="${strong}">Pablo Reyes</span><span style="${small}">2 days ago</span></div>
      <p style="${muted}">I can drive four of us from Oakland. Leaving at 7 AM to beat traffic on I-80.</p>
    </div>
  </div>`;

export const Playground: StoryObj<{ defaultOpen: boolean; disabled: boolean }> = {
  args: { defaultOpen: false, disabled: false },
  render: (args) => ({
    props: { ...args, avatarImage },
    template: `<div style="width: 448px; max-width: 100%;">
      <div dsCollapsible [open]="defaultOpen" [disabled]="disabled">
        <button dsCollapsibleTrigger>Replies</button>
        <div dsCollapsibleContent>${replies}</div>
      </div>
    </div>`,
  }),
};

/** Figma State=Closed and State=Open, with the trigger's label following the state. */
export const States: StoryObj = {
  render: () => ({
    props: { avatarImage, states: [false, true] },
    template: `<div style="width: 448px; max-width: 100%; display: grid; gap: 40px;">
      @for (start of states; track $index) {
        <div dsCollapsible [open]="start" #c="dsCollapsible">
          <button dsCollapsibleTrigger>{{ c.open() ? 'Hide replies' : 'Show replies' }}</button>
          <div dsCollapsibleContent>${replies}</div>
        </div>
      }
    </div>`,
  }),
};

/** Figma demo "Collapsible": replies inside a Card. */
export const Default: StoryObj = {
  render: () => ({
    props: { avatarImage, open: true },
    template: `<div dsCard style="width: 448px; max-width: 100%;">
      <div dsCardHeader title="Weekend at Lake Tahoe" description="Cabin for six near Tahoe City, Friday to Sunday. Split four ways, it’s $310 each."></div>
      <div dsCardContent>
        <div dsCollapsible [(open)]="open">
          <button dsCollapsibleTrigger>{{ open ? 'Hide replies' : 'Show replies' }}</button>
          <div dsCollapsibleContent>${replies}</div>
        </div>
      </div>
    </div>`,
  }),
};

/** Figma demo "Settings panel": one radius for all corners, or an Outline icon button that opens one per corner. */
export const SettingsPanel: StoryObj = {
  render: () => ({
    props: { open: true, corners: ['Top left', 'Top right', 'Bottom left', 'Bottom right'] },
    template: `<div dsCard style="width: 448px; max-width: 100%;">
      <div dsCardHeader title="Radius" description="Set the corner radius of the element."></div>
      <div dsCardContent>
        <div dsCollapsible [(open)]="open" style="flex-direction: row; align-items: flex-start; gap: 8px;">
          <div style="flex: 1 1 0%; min-width: 0px;">
            @if (!open) {
              <ds-input aria-label="Radius, all corners" value="0" />
            }
            <div dsCollapsibleContent [contentStyle]="open ? 'display: grid; grid-template-columns: 1fr 1fr; gap: 8px;' : 'grid-template-columns: 1fr 1fr; gap: 8px;'">
              @for (c of corners; track c) {
                <ds-input [aria-label]="'Radius, ' + c.toLowerCase()" value="0" />
              }
            </div>
          </div>
          <button dsButton dsCollapsibleToggle variant="outline" [attr.aria-label]="open ? 'One radius for all corners' : 'A radius for each corner'">
            @if (open) {
              ${icon('<path d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3"></path>')}
            } @else {
              ${icon('<path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"></path>')}
            }
          </button>
        </div>
      </div>
    </div>`,
  }),
};

const list = 'list-style: none; margin: 0px; padding: 0px; display: flex; flex-direction: column; gap: 12px;';
const orderItem = (name: string, detail: string, price: string) =>
  `<li style="display: flex; align-items: center; gap: 12px; padding: 8px 12px; border-radius: var(--ds-radius-md); box-shadow: inset 0 0 0 1px var(--ds-border);">
    <div style="flex: 1 1 0%; min-width: 0px;"><div style="${strong}">${name}</div><div style="${small}">${detail}</div></div>
    <span style="${strong}">${price}</span>
  </li>`;

/** Figma demo "Order summary": a Ghost icon button in the header; the first item stays visible. */
export const OrderSummary: StoryObj = {
  render: () => ({
    props: { open: true },
    template: `<div dsCollapsible [(open)]="open" style="width: 448px; max-width: 100%; --collapsible-gap: 12px;">
      <div style="display: flex; align-items: flex-start; gap: 8px;">
        <div style="flex: 1 1 0%; display: flex; flex-direction: column; gap: 4px;">
          <h3 style="${strong}">Order #4821</h3>
          <p style="${small}">Placed Sep 28 · 3 items · $128.00</p>
        </div>
        <button dsButton dsCollapsibleToggle variant="ghost" [attr.aria-label]="open ? 'Show fewer items' : 'Show all items'">
          @if (open) {
            ${icon('<path d="m7 20 5-5 5 5M7 4l5 5 5-5"></path>')}
          } @else {
            ${icon('<path d="m7 15 5 5 5-5M7 9l5-5 5 5"></path>')}
          }
        </button>
      </div>
      <ul style="${list}">${orderItem('Linen overshirt', 'Sand · M', '$68.00')}</ul>
      <div dsCollapsibleContent contentStyle="gap: 12px;">
        <ul style="${list}">${orderItem('Merino crew socks', 'Charcoal · 2 pairs', '$24.00')}${orderItem('Canvas tote', 'Natural', '$36.00')}</ul>
      </div>
    </div>`,
  }),
};

const leg = (stops: { time: string; date: string; city: string; code: string; dot: string }[]) =>
  `<ol style="list-style: none; margin: 0px; padding: 0px; display: flex; flex-direction: column; gap: 12px;">
    ${stops
      .map(
        (s, i) => `<li style="display: flex; gap: 8px; position: relative;">
      <span aria-hidden="true" style="width: 20px; display: flex; justify-content: center; padding-top: 4px;">
        <span style="width: 8px; height: 8px; border-radius: 50%; box-shadow: 0 0 0 2px ${s.dot}; margin-top: 2px;"></span>${i === 0 ? '<span style="position: absolute; left: 9.5px; top: 18px; bottom: -12px; width: 1px; background: var(--ds-border);"></span>' : ''}
      </span>
      <div style="width: 80px;"><div style="${strong}">${s.time}</div><div style="${small}">${s.date}</div></div>
      <div><div style="${strong}">${s.city}</div><div style="${small}">${s.code}</div></div>
    </li>`,
      )
      .join('')}
  </ol>`;

/** Figma demo "Flight details": an Outline sm button that says what it does. */
export const FlightDetails: StoryObj = {
  render: () => ({
    props: { open: true },
    template: `<div dsCard style="width: 448px; max-width: 100%;">
      <div dsCardContent>
        <div dsCollapsible [(open)]="open">
          <div style="display: flex; align-items: flex-start; gap: 8px;">
            <div style="flex: 1 1 0%; display: flex; flex-direction: column; gap: 4px;">
              <h3 aria-label="SFO to ATH" style="${strong.replace('font-size: 14px; line-height: 20px;', 'font-size: 16px; line-height: 24px;')} display: flex; align-items: center; gap: 8px;">SFO ${icon('<path d="M5 12h14m-7-7 7 7-7 7"></path>').replace('dsIcon ', '')} ATH</h3>
              <p style="${muted}">Thu, Oct 15 · 1 stop · 15h 40m</p>
            </div>
            <button dsButton dsCollapsibleToggle variant="outline" size="sm">{{ open ? 'Hide details' : 'Show details' }}</button>
          </div>
          <div dsCollapsibleContent>
            ${leg([
              { time: '16:05', date: 'Thu, Oct 15', city: 'San Francisco', code: 'SFO', dot: 'var(--ds-palette-green-solid)' },
              { time: '11:55', date: 'Fri, Oct 16', city: 'Frankfurt', code: 'FRA', dot: 'var(--ds-palette-blue-solid)' },
            ])}
            <p style="${muted.replace('font-size: 14px; line-height: 20px;', 'font-size: 12px; line-height: 16px;')} text-align: center; padding: 10px; border-radius: var(--ds-radius-md); background: var(--ds-muted);">Layover in Frankfurt · 1h 45m</p>
            ${leg([
              { time: '13:40', date: 'Fri, Oct 16', city: 'Frankfurt', code: 'FRA', dot: 'var(--ds-palette-green-solid)' },
              { time: '17:45', date: 'Fri, Oct 16', city: 'Athens', code: 'ATH', dot: 'var(--ds-palette-blue-solid)' },
            ])}
          </div>
        </div>
      </div>
    </div>`,
  }),
};

/** `disabled`: the trigger does nothing. */
export const Disabled: StoryObj = {
  render: () => ({
    props: { avatarImage },
    template: `<div dsCollapsible disabled style="width: 448px; max-width: 100%;">
      <button dsCollapsibleTrigger>Show replies</button>
      <div dsCollapsibleContent>${replies}</div>
    </div>`,
  }),
};

/** Light and Dark, driven only by tokens. */
export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    props: { avatarImage, schemes: ['light', 'dark'] },
    template: `<div style="display: grid; grid-template-columns: repeat(2, 1fr);">
      @for (scheme of schemes; track scheme) {
        <div data-ds-brand="theme-1" [attr.data-ds-scheme]="scheme" style="background: var(--ds-background); padding: 24px;">
          <div dsCollapsible [open]="true">
            <button dsCollapsibleTrigger>Hide replies ({{ scheme }})</button>
            <div dsCollapsibleContent>${replies}</div>
          </div>
        </div>
      }
    </div>`,
  }),
};
