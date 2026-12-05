import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { DsSmartRecommendation, type SmartRecommendationOption } from './smart-recommendation';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6157-3968';

const meta = {
  title: 'Patterns/Smart Recommendation',
  decorators: [moduleMetadata({ imports: [DsSmartRecommendation] })],
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Smart Recommendation** ([open in Figma](${FIGMA_URL})) for Angular: \`<section dsSmartRecommendation>\` with the same markup and \`ds-smart-recommendation\` classes as the React SmartRecommendation. Give it \`[options]\` (each with a \`reason\` that names its \`label\`, and a \`signal\`); \`[(value)]\` is the option shown, \`[(accepted)]\` whether it was accepted, \`[(open)]\` whether the card is unfolded. Accept and Undo emit \`(accept)\` and \`(undo)\` with the option's value.`,
      },
    },
  },
} satisfies Meta;

export default meta;

// min(440px, calc(100vw - 32px)), written as the CSSOM serialises React's inline style.
const WIDTH = 'style="width: min(440px, -32px + 100vw);"';

// The plan change drawn in Figma (Smart Recommendation, 6157:3968); the React stories' fixtures.
const PLANS: SmartRecommendationOption[] = [
  { value: 'team', label: 'Team plan', reason: 'Acme used 9 to 11 seats every month this year – moving to Team plan saves about €96 a year.', signal: 'strong' },
  { value: 'team-yearly', label: 'Team, billed yearly', reason: 'Paying for the year up front – Team, billed yearly saves about €140, but locks in 10 seats.', signal: 'fair' },
  { value: 'business', label: 'Stay on Business', reason: 'Stay on Business keeps room for 25 seats, but costs about €96 more a year than Team.', signal: 'weak' },
];

const room = (inner: string) => `<div style="min-height: 260px;">${inner}</div>`;

export const Playground: StoryObj = {
  render: () => ({ props: { plans: PLANS }, template: room(`<section dsSmartRecommendation ${WIDTH} [options]="plans"></section>`) }),
};

export const Alternatives: StoryObj = {
  render: () => ({ props: { plans: PLANS }, template: room(`<section dsSmartRecommendation ${WIDTH} [options]="plans" [menuOpen]="true"></section>`) }),
};

export const AlternativePicked: StoryObj = {
  name: 'Alternative picked',
  render: () => ({ props: { plans: PLANS }, template: `<section dsSmartRecommendation ${WIDTH} [options]="plans" value="team-yearly"></section>` }),
};

export const Accepted: StoryObj = {
  render: () => ({ props: { plans: PLANS }, template: `<section dsSmartRecommendation ${WIDTH} [options]="plans" [accepted]="true"></section>` }),
};

export const Folded: StoryObj = {
  render: () => ({ props: { plans: PLANS }, template: `<section dsSmartRecommendation ${WIDTH} [options]="plans" [open]="false"></section>` }),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    props: { schemes: ['light', 'dark'], plans: PLANS },
    template: `<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(480px, 1fr));">
      @for (scheme of schemes; track scheme) {
        <div data-ds-brand="theme-1" [attr.data-ds-scheme]="scheme" style="background: var(--ds-background); padding: 24px; display: grid; gap: 16px; justify-items: start;">
          <section dsSmartRecommendation ${WIDTH} [options]="plans" title="Smart recommendation ({{ scheme }})"></section>
          <section dsSmartRecommendation ${WIDTH} [options]="plans" title="Picked ({{ scheme }})" value="business"></section>
          <section dsSmartRecommendation ${WIDTH} [options]="plans" title="Accepted ({{ scheme }})" [accepted]="true"></section>
          ${room(`<section dsSmartRecommendation ${WIDTH} [options]="plans" title="Alternatives ({{ scheme }})" [menuOpen]="true"></section>`)}
        </div>
      }
    </div>`,
  }),
};
