import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { DsExperimentCard, type ExperimentMetric, type ExperimentVariant } from './experiment-card';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6459-7725';

const meta = {
  title: 'Patterns/Experiment Card',
  decorators: [moduleMetadata({ imports: [DsExperimentCard] })],
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Experiment Card** ([open in Figma](${FIGMA_URL})) for Angular: \`<section dsExperimentCard>\` with the same markup and \`ds-experiment-card\` classes as the React ExperimentCard. Give it the \`name\`, \`phase\` and \`when\`, the \`leader\`, the \`[metrics]\` (\`[(metric)]\`), the \`[variants]\` and the \`winner\`, a \`note\` and an \`action\`, which emits \`(actionClick)\`.`,
      },
    },
  },
} satisfies Meta;

export default meta;

// The test drawn in Figma (Experiment Card, 6459:7725); the React stories' fixtures.
const METRICS: ExperimentMetric[] = [
  { value: 'conversion', label: 'Conversion' },
  { value: 'revenue', label: 'Revenue' },
  { value: 'bounce', label: 'Bounce' },
];
const variants = (a: [number, string], b: [number, string, string], c: [number, string, string]): ExperimentVariant[] => [
  { id: 'a', letter: 'A', label: 'Start free trial', value: a[0], rate: a[1], color: 'var(--ds-muted-foreground)' },
  { id: 'b', letter: 'B', label: 'Try it free', value: b[0], rate: b[1], lift: b[2], color: 'var(--ds-palette-violet-solid)' },
  { id: 'c', letter: 'C', label: 'Get started – $0', value: c[0], rate: c[1], lift: c[2], color: 'var(--ds-palette-teal-solid)' },
];
const RUNNING = variants([4.2, '4.2%'], [4.7, '4.7%', '+11.9%'], [4.0, '4.0%', '−4.8%']);
const WINNER = variants([4.2, '4.2%'], [4.72, '4.72%', '+12.4%'], [3.98, '3.98%', '−5.2%']);
const EARLY = variants([3.9, '3.9%'], [4.1, '4.1%', '+5%'], [3.7, '3.7%', '−5%']);
const SHIPPED_NOTE = '"Try it free" is live for everyone since Mar 24.';

const base = { METRICS, RUNNING, WINNER, EARLY, SHIPPED_NOTE };
const BASE = `name="Signup button copy" [metrics]="METRICS"`;
const story = (attrs: string): StoryObj => ({
  render: () => ({ props: base, template: `<div style="width: 380px;"><section dsExperimentCard ${BASE} ${attrs}></section></div>` }),
});
const DONE = `phase="done" when="14 of 14 days" leader="B +12.4%" [variants]="WINNER" winner="b" note="B wins with 97% confidence." action="Ship B"`;
const SHIPPED = `phase="shipped" when="Mar 24" leader="B +12.4%" [variants]="WINNER" winner="b" [note]="SHIPPED_NOTE" action="Undo"`;
const RUN = `phase="running" when="Day 9 of 14" leader="B +11.9%" [variants]="RUNNING" note="B leads with 88% confidence. 5 days to go." action="Stop test"`;

/** Ship the winner, then undo it. */
export const Playground: StoryObj = {
  render: () => ({
    props: { ...base, shipped: false },
    template: `<div style="width: 380px;">
      @if (shipped) {
        <section dsExperimentCard ${BASE} ${SHIPPED} (actionClick)="shipped = false"></section>
      } @else {
        <section dsExperimentCard ${BASE} ${DONE} (actionClick)="shipped = true"></section>
      }
    </div>`,
  }),
};

/** Figma's Running. */
export const Running = story(RUN);

/** Figma's A clear winner. */
export const AClearWinner = story(DONE);

/** Figma's Too early to tell. */
export const TooEarlyToTell = story(`phase="early" when="Day 2 of 14" [variants]="EARLY" note="Too early to tell: 412 of 3,000 visitors needed."`);

/** Figma's Shipped. */
export const Shipped = story(SHIPPED);

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    props: base,
    template: `<div style="display: grid;">
      @for (scheme of ['light', 'dark']; track scheme) {
        <div data-ds-brand="theme-1" [attr.data-ds-scheme]="scheme" style="background: var(--ds-background); padding: 24px; display: grid; grid-template-columns: repeat(2, 380px); gap: 40px; align-items: start;">
          <section dsExperimentCard [name]="'Signup button copy (' + scheme + ')'" [metrics]="METRICS" ${RUN}></section>
          <section dsExperimentCard [name]="'Signup button copy (' + scheme + ', done)'" [metrics]="METRICS" ${DONE}></section>
        </div>
      }
    </div>`,
  }),
};
