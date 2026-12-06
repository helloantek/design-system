import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { DsParallelAttempts, type ParallelAttempt } from './parallel-attempts';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6157-3552';

const meta = {
  title: 'Patterns/Parallel Attempts',
  decorators: [moduleMetadata({ imports: [DsParallelAttempts] })],
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Parallel Attempts** ([open in Figma](${FIGMA_URL})) for Angular: \`<section dsParallelAttempts>\` with the same markup and \`ds-parallel-attempts\` classes as the React ParallelAttempts. Give it \`[attempts]\` (each with its \`status\`, \`progress\` while running and \`score\` once done); once all have finished the best is picked, and \`[(picked)]\` is the one picked with **Use this one**. **Open the change** emits \`(open)\` with its id (\`[openable]="false"\` hides it).`,
      },
    },
  },
} satisfies Meta;

export default meta;

// min(640px, calc(100vw - 32px)), written as the CSSOM serialises React's inline style.
const WIDTH = 'style="width: min(640px, -32px + 100vw);"';

// The race drawn in Figma (Parallel Attempts, 6157:3552); the React stories' fixtures.
const TASK = 'Speed up the search page';
const SUMMARY = 'the fastest page with every test passing';
const A = { id: 'a', mark: 'A', model: 'Sonnet', approach: 'Add a search index' } as const;
const B = { id: 'b', mark: 'B', model: 'Opus', approach: 'Cache the results' } as const;
const C = { id: 'c', mark: 'C', model: 'Haiku', approach: 'Load results in pages' } as const;
const RACING: ParallelAttempt[] = [
  { ...A, status: 'running', detail: 'Writing the migration', progress: 32, cost: '$0.10' },
  { ...B, status: 'running', detail: 'Measuring the cache hits', progress: 41, cost: '$0.14' },
  { ...C, status: 'running', detail: 'Changing the API', progress: 28, cost: '$0.05' },
];
const MIXED: ParallelAttempt[] = [
  { ...A, status: 'done', detail: 'Done · page loads in 0.4 s', score: 92, time: '3:10', cost: '$0.21' },
  { ...B, status: 'failed', detail: 'Failed: 3 tests broke', progress: 64, time: '2:41', cost: '$0.24' },
  { ...C, status: 'running', detail: 'Running the tests', progress: 71, cost: '$0.08' },
];
const FINISHED: ParallelAttempt[] = [
  { ...A, status: 'done', detail: 'Page loads in 0.4 s · all tests pass', score: 92, time: '3:10', cost: '$0.21' },
  { ...B, status: 'failed', detail: 'Failed: 3 tests broke', progress: 64, time: '2:41', cost: '$0.24' },
  { ...C, status: 'done', detail: 'Page loads in 0.9 s · all tests pass', score: 78, time: '3:52', cost: '$0.09' },
];
const props = { task: TASK, summary: SUMMARY, racing: RACING, mixed: MIXED, finished: FINISHED };

export const Playground: StoryObj = {
  render: () => ({ props, template: `<section dsParallelAttempts ${WIDTH} [task]="task" [attempts]="finished" cost="$0.54" [summary]="summary"></section>` }),
};

export const Racing: StoryObj = {
  render: () => ({ props, template: `<section dsParallelAttempts ${WIDTH} [task]="task" [attempts]="racing" cost="$0.29"></section>` }),
};

export const Mixed: StoryObj = {
  render: () => ({ props, template: `<section dsParallelAttempts ${WIDTH} [task]="task" [attempts]="mixed" cost="$0.53"></section>` }),
};

export const Finished: StoryObj = {
  render: () => ({ props, template: `<section dsParallelAttempts ${WIDTH} [task]="task" [attempts]="finished" cost="$0.54" [summary]="summary"></section>` }),
};

export const Switched: StoryObj = {
  render: () => ({ props, template: `<section dsParallelAttempts ${WIDTH} [task]="task" [attempts]="finished" cost="$0.54" [summary]="summary" picked="c"></section>` }),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    props: { ...props, schemes: ['light', 'dark'] },
    template: `<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(680px, 1fr));">
      @for (scheme of schemes; track scheme) {
        <div data-ds-brand="theme-1" [attr.data-ds-scheme]="scheme" style="background: var(--ds-background); padding: 24px; display: grid; gap: 16px; justify-items: start;">
          <section dsParallelAttempts ${WIDTH} task="{{ task }} ({{ scheme }})" [attempts]="mixed" cost="$0.53"></section>
          <section dsParallelAttempts ${WIDTH} task="{{ task }} ({{ scheme }}, finished)" [attempts]="finished" cost="$0.54" [summary]="summary"></section>
          <section dsParallelAttempts ${WIDTH} task="{{ task }} ({{ scheme }}, switched)" [attempts]="finished" cost="$0.54" [summary]="summary" picked="c"></section>
        </div>
      }
    </div>`,
  }),
};
