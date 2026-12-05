import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { DsPlanVsActual, type PlanVsActualStep } from './plan-vs-actual';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6155-3862';

const meta = {
  title: 'Patterns/Plan vs Actual',
  decorators: [moduleMetadata({ imports: [DsPlanVsActual] })],
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Plan vs Actual** ([open in Figma](${FIGMA_URL})) for Angular: \`<section dsPlanVsActual>\` with the same markup and \`ds-plan-vs-actual\` classes as the React PlanVsActual. Give it the \`steps\` (seconds \`planned\` and, done, \`actual\`), \`now\` and \`cost\`; the layout comes from \`planTimeline\` in \`@helloantek/ds-core\`.`,
      },
    },
  },
} satisfies Meta;

export default meta;

// min(760px, calc(100vw - 32px)), written as the CSSOM serialises React's inline style.
const WIDTH = 'style="width: min(760px, -32px + 100vw);"';

// The run drawn in Figma (Plan vs Actual, 6155:3862); the React stories' fixtures.
const TASK = 'Migrate the billing tables';
const PLAN = [
  { id: 'schema', label: 'Read the schema', planned: 20 },
  { id: 'copy', label: 'Copy the invoices', planned: 60 },
  { id: 'count', label: 'Check the row counts', planned: 20 },
  { id: 'switch', label: 'Switch reads', planned: 40 },
  { id: 'drop', label: 'Drop the old table', planned: 30 },
  { id: 'docs', label: 'Update the docs', planned: 30 },
];
const run = (took: number[]): PlanVsActualStep[] =>
  PLAN.map((step, index) => ({ ...step, status: index < took.length ? 'done' : index === took.length ? 'running' : 'pending', actual: took[index] }));
const BEHIND = run([16, 78]);
const AHEAD = run([14, 48]);
const FINISHED = run([16, 78, 18, 48, 26, 27]);

export const Behind: StoryObj = {
  render: () => ({
    props: { task: TASK, steps: BEHIND, cost: { spent: '$0.21', budget: '$0.60' } },
    template: `<section dsPlanVsActual ${WIDTH} [task]="task" [steps]="steps" [now]="108" [cost]="cost"></section>`,
  }),
};

export const Ahead: StoryObj = {
  render: () => ({
    props: { task: TASK, steps: AHEAD, cost: { spent: '$0.12', budget: '$0.60' } },
    template: `<section dsPlanVsActual ${WIDTH} [task]="task" [steps]="steps" [now]="70" [cost]="cost"></section>`,
  }),
};

export const Finished: StoryObj = {
  render: () => ({
    props: { task: TASK, steps: FINISHED, cost: { spent: '$0.58', budget: '$0.60' } },
    template: `<section dsPlanVsActual ${WIDTH} [task]="task" [steps]="steps" [cost]="cost"></section>`,
  }),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    props: { schemes: ['light', 'dark'], task: TASK, behind: BEHIND, ahead: AHEAD, finished: FINISHED, c1: { spent: '$0.21', budget: '$0.60' }, c2: { spent: '$0.12', budget: '$0.60' }, c3: { spent: '$0.58', budget: '$0.60' } },
    template: `<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(800px, 1fr));">
      @for (scheme of schemes; track scheme) {
        <div data-ds-brand="theme-1" [attr.data-ds-scheme]="scheme" style="background: var(--ds-background); padding: 24px; display: grid; gap: 16px; justify-items: start;">
          <section dsPlanVsActual ${WIDTH} task="{{ task }} ({{ scheme }})" [steps]="behind" [now]="108" [cost]="c1"></section>
          <section dsPlanVsActual ${WIDTH} task="{{ task }} ({{ scheme }}, ahead)" [steps]="ahead" [now]="70" [cost]="c2"></section>
          <section dsPlanVsActual ${WIDTH} task="{{ task }} ({{ scheme }}, finished)" [steps]="finished" [cost]="c3"></section>
        </div>
      }
    </div>`,
  }),
};
