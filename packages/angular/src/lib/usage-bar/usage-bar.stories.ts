import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { DsCard, DsCardAction, DsCardContent, DsCardHeader } from '../card/card';
import { DsItem, DsItemActions, DsItemEntry, DsItemGroup } from '../item/item';
import { DsSeparator } from '../separator/separator';
import { DsSlider } from '../slider/slider';
import { DsSwitch } from '../switch/switch';
import { DsTooltip } from '../tooltip/tooltip';
import { DsUsageBar, DsUsageBarCell, DsUsageBarLegend, DsUsageBarLegendItem, DsUsageBarLegendValue, DsUsageBarSegment, DsUsageBarTick, type UsageBarVariant } from './usage-bar';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=1741-1112';

const meta = {
  title: 'Components/Usage Bar',
  decorators: [
    moduleMetadata({
      imports: [
        DsUsageBar,
        DsUsageBarCell,
        DsUsageBarSegment,
        DsUsageBarTick,
        DsUsageBarLegend,
        DsUsageBarLegendItem,
        DsUsageBarLegendValue,
        DsCard,
        DsCardHeader,
        DsCardAction,
        DsCardContent,
        DsItem,
        DsItemActions,
        DsItemEntry,
        DsItemGroup,
        DsSeparator,
        DsSlider,
        DsSwitch,
        DsTooltip,
      ],
    }),
  ],
  parameters: {
    docs: {
      description: {
        component: `Implements the Sort UI 2.0 **Usage Bar**, **Usage Bar Segment**, **Usage Bar Legend Item** and **Usage Bar Tick** ([open in Figma](${FIGMA_URL})) for Angular: how a whole splits into parts. \`<div dsUsageBar>\` holds \`<span dsUsageBarSegment>\`s, which share the bar in proportion to their \`value\`; \`axis\` adds evenly spread tick values under it. A segment takes a \`variant\` (\`default\` · \`muted\` · \`primary\` · \`dashed\` · \`striped\`), a \`color\` for Default (the chart colours), \`active\` (Figma State=Active, also on hover and focus of a focusable segment) and a \`label\` read by screen readers; for a tooltip, wrap it in \`<span dsUsageBarCell [value]>\` and a \`ds-tooltip\`. \`<ul dsUsageBarLegend>\` lists \`<li dsUsageBarLegendItem>\`s with the same variants and colours, in a row or in \`columns\`, with an optional \`value\`. Name the bar with \`aria-label\`.`,
      },
    },
  },
} satisfies Meta;

export default meta;

// Inline styles as the browser writes them (React's style objects), so the markup matches ds-react's stories.
const text = 'font-family: var(--ds-font-sans); font-size: 14px; line-height: 20px; letter-spacing: -0.005em; margin: 0px;';
const muted = `${text} color: var(--ds-muted-foreground);`;
const title = `${text} color: var(--ds-foreground); font-weight: 500;`;
const header = 'display: flex; justify-content: space-between; gap: 12px;';
const width = (px: number) => `width: min(${px}px, -32px + 100vw);`;
const chart = (n: number) => `var(--ds-chart-${n})`;

type PlaygroundArgs = { used: number; variant: UsageBarVariant; active: boolean; axis: boolean; legend: boolean };

export const Playground: StoryObj<PlaygroundArgs> = {
  args: { used: 72, variant: 'primary', active: false, axis: true, legend: true },
  argTypes: {
    used: { name: 'Used (GB)', control: { type: 'range', min: 0, max: 100 } },
    variant: { name: 'Variant (free part)', control: 'inline-radio', options: ['default', 'muted', 'primary', 'dashed', 'striped'] },
    active: { name: 'State=Active (used part)', control: 'boolean' },
    axis: { name: 'Axis', control: 'boolean' },
    legend: { name: 'Legend', control: 'boolean' },
  },
  render: (args) => ({
    props: { ...args, ticks: ['0', '25', '50', '75', '100 GB'] },
    template: `<div style="display: grid; gap: 12px; ${width(480)}">
      <div dsUsageBar aria-label="Disk" [axis]="axis ? ticks : undefined">
        <span dsUsageBarSegment [value]="used" [active]="active" [label]="'Used, ' + used + ' GB'"></span>
        <span dsUsageBarSegment [value]="100 - used" [variant]="variant" [label]="'Free, ' + (100 - used) + ' GB'"></span>
      </div>
      @if (legend) {
        <ul dsUsageBarLegend>
          <li dsUsageBarLegendItem>Used</li>
          <li dsUsageBarLegendItem [variant]="variant">Free</li>
        </ul>
      }
    </div>`,
  }),
};

const budget = [
  { name: 'Rent', value: 1200, color: chart(4) },
  { name: 'Groceries', value: 520, color: chart(1) },
  { name: 'Eating out', value: 360, color: chart(5) },
  { name: 'Transport', value: 260, color: chart(3) },
  { name: 'Subscriptions', value: 140, color: chart(7) },
];
const usd = (n: number) => `$${n.toLocaleString('en-US')}`;

/** Figma demo "Usage Bar": a month's budget in the chart colours, the rest muted, with the amounts in a two-column legend. */
export const Demo: StoryObj = {
  render: () => ({
    template: `<div style="display: grid; gap: 16px; ${width(448)}">
      <div style="display: grid; gap: 4px;">
        <p id="budget-label" style="${muted}">Spent in October</p>
        <p style="${text} display: flex; align-items: baseline; gap: 6px;">
          <span style="font-size: 24px; line-height: 32px; font-weight: 600; color: var(--ds-foreground);">$2,480</span>
          <span style="font-family: var(--ds-font-sans); font-size: 16px; line-height: 24px; letter-spacing: -0.005em; margin: 0px; color: var(--ds-muted-foreground);">of $3,200</span>
        </p>
      </div>
      <div dsUsageBar aria-labelledby="budget-label">
        ${budget.map((b) => `<span dsUsageBarSegment value="${b.value}" color="${b.color}" label="${b.name}, ${usd(b.value)}"></span>`).join('')}
        <span dsUsageBarSegment value="720" variant="muted" label="Left, $720"></span>
      </div>
      <ul dsUsageBarLegend columns="2" aria-label="Spending">
        ${budget.map((b) => `<li dsUsageBarLegendItem color="${b.color}" value="${usd(b.value)}">${b.name}</li>`).join('')}
        <li dsUsageBarLegendItem variant="muted" value="$720">Left</li>
      </ul>
    </div>`,
  }),
};

const apps = [
  { name: 'Streaming', description: 'Video and music, mostly on the go', gb: 6.2 },
  { name: 'Social', description: 'Feeds, stories and short video', gb: 3.8 },
  { name: 'App updates', description: 'Downloaded over cellular', gb: 2.4 },
  { name: 'Maps', description: 'Navigation and offline areas', gb: 1.1 },
  { name: 'Messaging', description: 'Photos and voice notes', gb: 0.9 },
];

/** Figma demo "With a list": a data plan whose segments match the rows under it; hovering a row highlights its segment and back. */
export const WithAList: StoryObj = {
  render: () => ({
    props: { apps, hovered: 'Social' as string | null },
    template: `<div style="display: grid; gap: 12px; ${width(448)} padding: 20px 10px 10px; box-sizing: border-box; background: var(--ds-card); border: 1px solid var(--ds-border); border-radius: 14px;">
      <div style="display: grid; gap: 12px; padding: 0px 12px;">
        <div style="${header}">
          <ul dsUsageBarLegend>
            <li dsUsageBarLegendItem>Used</li>
            <li dsUsageBarLegendItem variant="primary">Left</li>
          </ul>
          <span style="${text} color: var(--ds-foreground);">5.6 GB left of 20 GB</span>
        </div>
        <div dsUsageBar aria-label="Data plan">
          @for (a of apps; track a.name) {
            <span dsUsageBarSegment [value]="a.gb" [active]="hovered === a.name" [label]="a.name + ', ' + a.gb + ' GB'" tabindex="0" (pointerenter)="hovered = a.name" (pointerleave)="hovered = null" (focus)="hovered = a.name" (blur)="hovered = null"></span>
          }
          <span dsUsageBarSegment value="5.6" variant="primary" label="Left, 5.6 GB"></span>
        </div>
      </div>
      <ul dsItemGroup aria-label="Data by app" style="gap: 0px;">
        @for (a of apps; track a.name) {
          <li dsItemEntry>
            <div dsItem size="xs" [variant]="hovered === a.name ? 'muted' : 'default'" [title]="a.name" [description]="a.description" (pointerenter)="hovered = a.name" (pointerleave)="hovered = null">
              <span dsItemActions style="${muted}">{{ a.gb }} GB</span>
            </div>
          </li>
        }
      </ul>
    </div>`,
  }),
};

const storage = [
  { name: 'Tables', gb: 18, variant: 'default' },
  { name: 'Indexes', gb: 7, variant: 'default' },
  { name: 'Logs', gb: 9, variant: 'muted' },
  { name: 'Free', gb: 11, variant: 'primary' },
  { name: 'Restore point', gb: 5, variant: 'dashed' },
] as const;

/** Figma demo "Variants and an axis": every variant on one bar over a 0–50 GB axis; hovering or focusing a segment names it. */
export const VariantsAndAnAxis: StoryObj = {
  render: () => ({
    props: { storage, hovered: null as (typeof storage)[number] | null, ticks: ['0 GB', '10 GB', '20 GB', '30 GB', '40 GB', '50 GB'] },
    template: `<div style="display: grid; gap: 12px; ${width(512)}">
      <div style="${header}">
        <span id="storage-label" style="${title}">Database storage</span>
        <span style="${muted}" aria-live="polite">{{ hovered ? hovered.name + ' · ' + hovered.gb + ' GB' : 'Hover a segment' }}</span>
      </div>
      <div dsUsageBar aria-labelledby="storage-label" [axis]="ticks">
        @for (s of storage; track s.name) {
          <span dsUsageBarSegment [value]="s.gb" [variant]="s.variant" [label]="s.name + ', ' + s.gb + ' GB'" tabindex="0" (pointerenter)="hovered = s" (pointerleave)="hovered = null" (focus)="hovered = s" (blur)="hovered = null"></span>
        }
      </div>
      <ul dsUsageBarLegend>
        <li dsUsageBarLegendItem>Data</li>
        <li dsUsageBarLegendItem variant="muted">Can be pruned</li>
        <li dsUsageBarLegendItem variant="primary">Free</li>
        <li dsUsageBarLegendItem variant="dashed">Reserved</li>
      </ul>
    </div>`,
  }),
};

/** Figma demo "Striped": a backup with the part still uploading striped. */
export const Striped: StoryObj = {
  render: () => ({
    template: `<div style="display: grid; gap: 12px; ${width(448)}">
      <div style="${header}">
        <span id="backup-label" style="${title}">Photo backup</span>
        <span style="${muted}">46 GB uploading · about 2 h left</span>
      </div>
      <div dsUsageBar aria-labelledby="backup-label">
        <span dsUsageBarSegment value="210" label="Backed up, 210 GB"></span>
        <span dsUsageBarSegment value="46" variant="striped" label="Uploading, 46 GB"></span>
        <span dsUsageBarSegment value="80" variant="muted" label="In queue, 80 GB"></span>
        <span dsUsageBarSegment value="164" variant="primary" label="Free, 164 GB"></span>
      </div>
      <ul dsUsageBarLegend>
        <li dsUsageBarLegendItem>Backed up</li>
        <li dsUsageBarLegendItem variant="striped">Uploading</li>
        <li dsUsageBarLegendItem variant="muted">In queue</li>
        <li dsUsageBarLegendItem variant="primary">Free</li>
      </ul>
    </div>`,
  }),
};

const phone = [
  { name: 'Photos', gb: 42, color: chart(2) },
  { name: 'Apps', gb: 31, color: chart(1) },
  { name: 'Messages', gb: 12, color: chart(3) },
  { name: 'System', gb: 18, color: undefined },
];

/** Figma demo "With tooltips": hover or Tab to a segment to see what it holds (Photos starts open, as in Figma). */
export const WithTooltips: StoryObj = {
  render: () => ({
    props: { phone },
    template: `<div style="display: grid; gap: 12px; ${width(448)} padding-top: 40px;">
      <div dsUsageBar aria-labelledby="phone-label">
        @for (p of phone; track p.name; let first = $first) {
          <span dsUsageBarCell [value]="p.gb">
            <ds-tooltip [content]="p.name + ' · ' + p.gb + ' GB'" [delay]="200" [open]="first">
              <span dsUsageBarSegment [value]="p.gb" [color]="p.color" [label]="p.name + ', ' + p.gb + ' GB'"></span>
            </ds-tooltip>
          </span>
        }
        <span dsUsageBarCell value="25">
          <ds-tooltip content="Free · 25 GB" [delay]="200"><span dsUsageBarSegment value="25" variant="muted" label="Free, 25 GB"></span></ds-tooltip>
        </span>
      </div>
      <div style="${header}">
        <span id="phone-label" style="${title}">Phone storage</span>
        <span style="${muted}">103 of 128 GB used</span>
      </div>
    </div>`,
  }),
};

const stages = { Light: chart(8), Deep: chart(2), REM: chart(4), Awake: chart(7) } as const;
type Stage = keyof typeof stages;
// The night as Figma draws it: each stage's share of the bar.
const night: [Stage, number][] = [
  ['Light', 8.8],
  ['Deep', 28.8],
  ['Light', 19.2],
  ['REM', 9.6],
  ['Awake', 2.7],
  ['Light', 24.7],
  ['Deep', 32.9],
  ['Light', 15.1],
  ['REM', 17.8],
  ['Light', 23.3],
  ['Deep', 19.2],
  ['Awake', 2.9],
  ['Light', 14.7],
  ['REM', 21.9],
  ['Light', 16.4],
  ['Deep', 11],
  ['REM', 26],
  ['Awake', 3.4],
  ['Light', 17.1],
];
const strong = 'font-weight: 500; color: var(--ds-card-foreground);';
const big = `${strong} font-size: 24px; line-height: 28px;`;

/** Figma demo "Sleep": a night's sleep stages as many segments over a time axis, in a card with a switch and a slider. */
export const Sleep: StoryObj = {
  render: () => ({
    props: { wake: 30, ticks: ['11 PM', '1 AM', '3 AM', '5 AM', '7 AM'], minutes: (v: number) => `${v} minutes` },
    template: `<div dsCard style="${width(384)}">
      <div dsCardHeader title="Sleep" description="Last night, 11:12 PM to 7:08 AM">
        <span dsCardAction style="${text} display: flex; align-items: baseline; gap: 2px; color: var(--ds-muted-foreground);"><span style="${big}">7</span>h<span style="${big}">41</span>m</span>
      </div>
      <div dsCardContent style="display: grid; gap: 16px;">
        <div dsUsageBar aria-label="Sleep stages, 11:12 PM to 7:08 AM" [axis]="ticks">
          ${night.map(([stage, share]) => `<span dsUsageBarSegment value="${share}" color="${stages[stage]}"></span>`).join('')}
        </div>
        <ul dsUsageBarLegend columns="2" style="column-gap: 24px;" aria-label="Time in each stage">
          <li dsUsageBarLegendItem color="${stages.Deep}">Deep<span dsUsageBarLegendValue style="${strong}">2h 14m</span></li>
          <li dsUsageBarLegendItem color="${stages.REM}">REM<span dsUsageBarLegendValue style="${strong}">1h 50m</span></li>
          <li dsUsageBarLegendItem color="${stages.Light}">Light<span dsUsageBarLegendValue style="${strong}">3h 37m</span></li>
          <li dsUsageBarLegendItem color="${stages.Awake}">Awake<span dsUsageBarLegendValue style="${strong}">15m</span></li>
        </ul>
        <div dsSeparator></div>
        <ds-switch label="Smart alarm" caption="Wakes you in a light stage before 7:30 AM" />
        <ds-slider variant="scrubber" label="Wake window" [valueText]="wake + ' min'" [(value)]="wake" min="10" max="50" step="5" [getAriaValueText]="minutes" />
      </div>
    </div>`,
  }),
};

const variants = ['default', 'muted', 'primary', 'dashed', 'striped'] as const;

/** Every part as in the Figma component sets: segments in each variant and state, legend items and ticks. */
export const Parts: StoryObj = {
  render: () => ({
    template: `<div style="display: grid; gap: 24px;">
      ${[false, true]
        .map(
          (active) => `<div style="display: flex; gap: 16px;" role="group" aria-label="${active ? 'Active segments' : 'Segments'}">
        ${variants.map((variant) => `<div style="display: flex; width: 80px; height: 28px;"><span dsUsageBarSegment value="1" variant="${variant}"${active ? ' active' : ''} label="${variant}${active ? ', active' : ''}"></span></div>`).join('')}
      </div>`,
        )
        .join('')}
      <ul dsUsageBarLegend aria-label="Legend items">
        ${variants.map((variant) => `<li dsUsageBarLegendItem variant="${variant}">${variant[0].toUpperCase() + variant.slice(1)}</li>`).join('')}
      </ul>
      <div style="display: flex; gap: 48px; padding-inline: 24px;" aria-label="Ticks" role="group">
        <span dsUsageBarTick align="start">0</span>
        <span dsUsageBarTick>50</span>
        <span dsUsageBarTick align="end">100</span>
      </div>
    </div>`,
  }),
};

/** Light and Dark, driven only by tokens. */
export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    props: { schemes: ['light', 'dark'], ticks: ['0 GB', '25 GB', '50 GB'] },
    template: `<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));">
      @for (scheme of schemes; track scheme) {
        <div data-ds-brand="theme-1" [attr.data-ds-scheme]="scheme" style="background: var(--ds-background); padding: 24px; display: grid; gap: 12px;">
          <div dsUsageBar [attr.aria-label]="'Database storage (' + scheme + ')'" [axis]="ticks">
            ${storage.map((s) => `<span dsUsageBarSegment value="${s.gb}" variant="${s.variant}" label="${s.name}, ${s.gb} GB"></span>`).join('')}
            <span dsUsageBarSegment value="6" variant="striped" label="Uploading, 6 GB"></span>
          </div>
          <ul dsUsageBarLegend [attr.aria-label]="'Legend (' + scheme + ')'">
            <li dsUsageBarLegendItem>Data</li>
            <li dsUsageBarLegendItem variant="muted">Can be pruned</li>
            <li dsUsageBarLegendItem variant="primary">Free</li>
            <li dsUsageBarLegendItem variant="dashed">Reserved</li>
            <li dsUsageBarLegendItem variant="striped">Uploading</li>
          </ul>
        </div>
      }
    </div>`,
  }),
};
