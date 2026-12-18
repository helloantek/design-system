import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { DsProgressTracker } from './progress-tracker';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6703-10216';

const meta = {
  title: 'Patterns/Progress Tracker',
  decorators: [moduleMetadata({ imports: [DsProgressTracker] })],
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Progress Tracker** ([open in Figma](${FIGMA_URL})) for Angular: \`<ds-progress-tracker>\` with the same markup and \`ds-progress-tracker\` classes as the React ProgressTracker. \`[steps]\` are the steps, \`[(done)]\` the ones done and \`[(folded)]\` the small bar; \`(start)\` and \`(dismiss)\` report the buttons.`,
      },
    },
  },
} satisfies Meta;

export default meta;

// Figma's sample (Progress Tracker, 6703:10216); the React stories' fixtures.
const STEPS = [
  { id: 'tools', label: 'Connect your tools' },
  { id: 'notifications', label: 'Turn on notifications' },
  { id: 'blockers', label: 'Catch up on blockers' },
  { id: 'priorities', label: 'Summarize priorities' },
  { id: 'project', label: 'Create a project' },
];
const TWO_DONE = ['tools', 'notifications'];
const ALL_DONE = STEPS.map((s) => s.id);
const props = { STEPS, TWO_DONE, ALL_DONE };

const tracker = (attrs: string) => `<div style="width: 360px;"><ds-progress-tracker title="Getting started" [steps]="STEPS" ${attrs} /></div>`;
const story = (template: string): StoryObj => ({ render: () => ({ props, template }) });

/** Start the next step, fold and open it again. */
export const Playground = story(tracker(`[done]="TWO_DONE"`));

/** Figma's In progress: 2 of 5, the next one offers Start. */
export const InProgress = story(tracker(`[done]="TWO_DONE"`));

/** Figma's Just started: nothing done yet. */
export const JustStarted = story(tracker(''));

/** Figma's All done: 5 of 5, then it can go. */
export const AllDone = story(tracker(`[done]="ALL_DONE"`));

/** Figma's Folded: a ring and the count, opens again. */
export const Folded = story(tracker(`[done]="TWO_DONE" [folded]="true"`));

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    props,
    template: `<div style="display: grid;">
      @for (scheme of ['light', 'dark']; track scheme) {
        <div data-ds-brand="theme-1" [attr.data-ds-scheme]="scheme" style="background: var(--ds-background); padding: 24px; display: grid; grid-template-columns: repeat(2, 360px); gap: 40px; align-items: start;">
          <ds-progress-tracker [title]="'Getting started (' + scheme + ')'" [steps]="STEPS" [done]="TWO_DONE" />
          <ds-progress-tracker [title]="'Getting started (' + scheme + ', folded)'" [steps]="STEPS" [done]="TWO_DONE" [folded]="true" />
        </div>
      }
    </div>`,
  }),
};
