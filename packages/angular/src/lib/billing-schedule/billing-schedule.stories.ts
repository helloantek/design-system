import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { DsBillingSchedule, type BillingDuration, type BillingLine } from './billing-schedule';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6463-7672';

const meta = {
  title: 'Patterns/Billing Schedule',
  decorators: [moduleMetadata({ imports: [DsBillingSchedule] })],
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Billing Schedule** ([open in Figma](${FIGMA_URL})) for Angular: \`<section dsBillingSchedule>\` with the same markup and \`ds-billing-schedule\` classes as the React BillingSchedule. Give it the \`phase\`, the \`[(start)]\` date, the \`[durations]\` and the \`[(duration)]\` chosen, and the \`[(lines)]\`: products, a discount and a minimum.`,
      },
    },
  },
} satisfies Meta;

export default meta;

// The phases drawn in Figma (Billing Schedule, 6463:7672); the React stories' fixtures.
const DURATIONS: BillingDuration[] = [
  { value: 'milestone', label: 'Milestone', months: null },
  { value: '3', label: '3 months', months: 3 },
  { value: '6', label: '6 months', months: 6 },
  { value: '12', label: '12 months', months: 12, per: 'year' },
  { value: '24', label: '24 months', months: 24 },
];
const START = new Date(2026, 0, 1);
const setUp: BillingLine = { id: 'setup', kind: 'product', name: 'Set-up fee', price: 4999, repeat: 'once', timing: 'advance' };
const platform: BillingLine = { id: 'platform', kind: 'product', name: 'Platform', note: '25 seats', price: 1250, repeat: 'month', timing: 'advance' };
const ONE_OFF: BillingLine[] = [setUp];
const DISCOUNTED: BillingLine[] = [setUp, platform, { id: 'discount', kind: 'discount', name: 'Discount', percent: 10, target: 'platform', months: 6 }];
const MINIMUM: BillingLine[] = [
  platform,
  { id: 'api', kind: 'product', name: 'API usage', note: '$0.002 per call', metered: true, repeat: 'month', timing: 'arrears' },
  { id: 'minimum', kind: 'minimum', name: 'Minimum', note: 'Top-up billed at the end of the phase', price: 20000, repeat: 'phase' },
];
const MISSING: BillingLine[] = [setUp, { ...platform, price: null }];

const props = { DURATIONS, START, ONE_OFF, DISCOUNTED, MINIMUM, MISSING };
const BASE = `[start]="START" [durations]="DURATIONS"`;
const story = (attrs: string): StoryObj => ({
  render: () => ({ props, template: `<div style="width: 600px;"><section dsBillingSchedule ${BASE} ${attrs}></section></div>` }),
});

/** Change the length, the repeats and the timing; add lines; type the missing price. */
export const Playground = story(`phase="Year one" duration="12" [lines]="MISSING"`);

/** Figma's One-off set-up. */
export const OneOffSetUp = story(`phase="Build-out phase" duration="milestone" [lines]="ONE_OFF"`);

/** Figma's Monthly with a discount. */
export const MonthlyWithADiscount = story(`phase="Year one" duration="12" [lines]="DISCOUNTED"`);

/** Figma's With a minimum. */
export const WithAMinimum = story(`phase="Year one" duration="12" [lines]="MINIMUM"`);

/** Figma's A price is missing. */
export const APriceIsMissing = story(`phase="Year one" duration="12" [lines]="MISSING"`);

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    props,
    template: `<div style="display: grid;">
      @for (scheme of ['light', 'dark']; track scheme) {
        <div data-ds-brand="theme-1" [attr.data-ds-scheme]="scheme" style="background: var(--ds-background); padding: 24px; display: grid; grid-template-columns: repeat(2, 600px); gap: 40px; align-items: start;">
          <section dsBillingSchedule ${BASE} [phase]="'Year one (' + scheme + ')'" duration="12" [lines]="DISCOUNTED"></section>
          <section dsBillingSchedule ${BASE} [phase]="'Year one (' + scheme + ', missing)'" duration="12" [lines]="MISSING"></section>
        </div>
      }
    </div>`,
  }),
};
