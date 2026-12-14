import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { DsUsageMeter, type UsageFeature, type UsageLimit, type UsagePeriod } from './usage-meter';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6479-7853';

const meta = {
  title: 'Patterns/Usage Meter',
  decorators: [moduleMetadata({ imports: [DsUsageMeter] })],
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Usage Meter** ([open in Figma](${FIGMA_URL})) for Angular: \`<section dsUsageMeter>\` with the same markup and \`ds-usage-meter\` classes as the React UsageMeter. Give it the \`name\`, \`plan\` and \`resets\`, the \`[periods]\` (\`[(period)]\`), what is \`[used]\` of the \`[limit]\` in \`unit\`s, the \`[features]\`, the \`[days]\` (\`null\` for days to come), the other \`[limits]\`, a \`note\` and an \`action\`, which emits \`(actionClick)\`.`,
      },
    },
  },
} satisfies Meta;

export default meta;

// The month drawn in Figma (Usage Meter, 6479:7853); the React stories' fixtures.
const PERIODS: UsagePeriod[] = [
  { value: 'month', label: 'This month' },
  { value: 'last', label: 'Last month' },
  { value: 'week', label: '7 days' },
];
const ahead = (days: number[]) => [...days, ...Array<null>(30 - days.length).fill(null)];
const features = (chat: number, search: number, image: number, api: number): UsageFeature[] => [
  { id: 'chat', label: 'Chat', value: chat },
  { id: 'search', label: 'Search', value: search },
  { id: 'image', label: 'Image', value: image },
  { id: 'api', label: 'API', value: api },
];
const MONTH = { used: 7420, features: features(3980, 1640, 1120, 680), days: ahead([252, 445, 240, 348, 256, 358, 383, 384, 416, 271, 355, 181, 403, 256, 461, 307, 373, 275, 307, 355, 347, 447]) };
const NEAR = { used: 9610, features: features(5120, 2140, 1530, 820), days: ahead([326, 576, 311, 451, 332, 464, 496, 498, 539, 350, 460, 235, 522, 332, 596, 397, 483, 356, 397, 460, 449, 580]) };
const OVER = { used: 11240, features: features(5980, 2540, 1730, 990), days: ahead([381, 674, 364, 528, 388, 543, 580, 582, 630, 410, 538, 275, 610, 388, 698, 464, 565, 416, 464, 538, 525, 679]) };
const NEW = { used: 0, features: features(0, 0, 0, 0), days: ahead([0]) };
const LIMITS: UsageLimit[] = [
  { id: 'seats', label: 'Seats', used: 8, limit: 10 },
  { id: 'storage', label: 'Storage', used: 3.2, limit: 5, limitText: '5 GB' },
  { id: 'projects', label: 'Projects', used: 12, limit: null },
];
const OVER_LIMITS: UsageLimit[] = [
  { id: 'seats', label: 'Seats', used: 10, limit: 10 },
  { id: 'storage', label: 'Storage', used: 4.7, limit: 5, limitText: '5 GB' },
  { id: 'projects', label: 'Projects', used: 12, limit: null },
];
const NEW_LIMITS: UsageLimit[] = [
  { id: 'seats', label: 'Seats', used: 1, limit: 3 },
  { id: 'storage', label: 'Storage', used: 0, limit: 1, limitText: '1 GB' },
  { id: 'projects', label: 'Projects', used: 0, limit: 3 },
];

const BASE = `name="Acme AI" [periods]="PERIODS" unit="credits" action="Upgrade"`;
const PRO = `plan="Pro plan" resets="Resets in 9 days" [limit]="10000"`;
const of = (state: string) => `[used]="${state}.used" [features]="${state}.features" [days]="${state}.days"`;
const base = { PERIODS, MONTH, NEAR, OVER, NEW, LIMITS, OVER_LIMITS, NEW_LIMITS };
const story = (attrs: string): StoryObj => ({
  render: () => ({ props: base, template: `<div style="width: 520px;"><section dsUsageMeter ${BASE} ${attrs}></section></div>` }),
});

/** Switch the period; the numbers are this month's. */
export const Playground = story(`${PRO} ${of('MONTH')} [limits]="LIMITS" note="2,580 credits left"`);

/** Figma's This month. */
export const ThisMonth = story(`${PRO} ${of('MONTH')} [limits]="LIMITS" note="2,580 credits left"`);

/** Figma's Near the limit. */
export const NearTheLimit = story(`${PRO} ${of('NEAR')} [limits]="LIMITS" note="390 credits left. At this pace you run out tomorrow."`);

/** Figma's Over the limit. */
export const OverTheLimit = story(`${PRO} ${of('OVER')} [limits]="OVER_LIMITS" note="1,240 credits over: billed at $0.002 each."`);

/** Figma's New account. */
export const NewAccount = story(`plan="Free plan" resets="Resets in 30 days" [limit]="1000" ${of('NEW')} [limits]="NEW_LIMITS" none="No use yet this period" note="1,000 credits to start with"`);

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    props: base,
    template: `<div style="display: grid;">
      @for (scheme of ['light', 'dark']; track scheme) {
        <div data-ds-brand="theme-1" [attr.data-ds-scheme]="scheme" style="background: var(--ds-background); padding: 24px; display: grid; grid-template-columns: repeat(2, 520px); gap: 40px; align-items: start;">
          <section dsUsageMeter [periods]="PERIODS" unit="credits" action="Upgrade" [name]="'Acme AI (' + scheme + ')'" ${PRO} ${of('NEAR')} [limits]="LIMITS" note="390 credits left. At this pace you run out tomorrow."></section>
          <section dsUsageMeter [periods]="PERIODS" unit="credits" action="Upgrade" [name]="'Acme AI (' + scheme + ', over)'" ${PRO} ${of('OVER')} [limits]="OVER_LIMITS" note="1,240 credits over: billed at $0.002 each."></section>
        </div>
      }
    </div>`,
  }),
};
