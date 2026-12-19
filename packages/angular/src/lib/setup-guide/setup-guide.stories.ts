import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { DsSetupGuide, type SetupGuideGroup } from './setup-guide';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6711-10320';

const meta = {
  title: 'Patterns/Setup Guide',
  decorators: [moduleMetadata({ imports: [DsSetupGuide] })],
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Setup Guide** ([open in Figma](${FIGMA_URL})) for Angular: \`<ds-setup-guide>\` with the same markup and \`ds-setup-guide\` classes as the React SetupGuide. \`[groups]\` are the groups and their tasks; \`[(done)]\`, \`[(hidden)]\`, \`[(openGroup)]\`, \`[(editing)]\` and \`[(folded)]\` its state; \`(task)\`, \`(close)\` and \`(dismiss)\` report the buttons.`,
      },
    },
  },
} satisfies Meta;

export default meta;

// Figma's sample (Setup Guide, 6711:10320); the React stories' fixtures.
const GROUPS: SetupGuideGroup[] = [
  {
    id: 'workspace',
    title: 'Set up your workspace',
    tasks: [
      { id: 'name', label: 'Choose a workspace name' },
      { id: 'invite', label: 'Invite your teammates to collaborate' },
      { id: 'calendar', label: 'Connect your calendar' },
    ],
  },
  {
    id: 'billing',
    title: 'Set up billing',
    tasks: [
      { id: 'payment', label: 'Add a payment method' },
      { id: 'plan', label: 'Choose a plan' },
    ],
  },
  { id: 'account', title: 'Verify your account', tasks: [{ id: 'verify', label: 'Verify your email address' }] },
];
const LABELS = { doneText: 'Your workspace, billing and account are ready.' };
const GROUP_DONE = ['name', 'invite', 'calendar', 'payment'];
const ONE_DONE = ['name'];
const HIDDEN = ['account'];
const ALL_TASKS = GROUPS.flatMap((g) => g.tasks.map((t) => t.id));
const props = { GROUPS, LABELS, GROUP_DONE, ONE_DONE, HIDDEN, ALL_TASKS };

const guide = (attrs: string) => `<div style="width: 320px;"><ds-setup-guide title="Setup guide" [groups]="GROUPS" [labels]="LABELS" ${attrs} /></div>`;
const story = (template: string): StoryObj => ({ render: () => ({ props, template }) });

/** Do the tasks, open other groups, Edit, fold. */
export const Playground = story(guide(''));

/** Figma's Start: the first group open, its first task ready. */
export const Start = story(guide(''));

/** Figma's A group done: struck through, the next one opens. */
export const AGroupDone = story(guide(`[done]="GROUP_DONE"`));

/** Figma's Edit: choose the groups you need. */
export const Edit = story(guide(`[done]="ONE_DONE" [hidden]="HIDDEN" [editing]="true"`));

/** Figma's Folded: a small bar that opens again. */
export const Folded = story(guide(`[done]="GROUP_DONE" [folded]="true"`));

/** Figma's All done: it says so, then goes. */
export const AllDone = story(guide(`[done]="ALL_TASKS"`));

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    props,
    template: `<div style="display: grid;">
      @for (scheme of ['light', 'dark']; track scheme) {
        <div data-ds-brand="theme-1" [attr.data-ds-scheme]="scheme" style="background: var(--ds-background); padding: 24px; display: grid; grid-template-columns: repeat(2, 320px); gap: 40px; align-items: start;">
          <ds-setup-guide [title]="'Setup guide (' + scheme + ')'" [groups]="GROUPS" [labels]="LABELS" />
          <ds-setup-guide [title]="'Setup guide (' + scheme + ', a group done)'" [groups]="GROUPS" [labels]="LABELS" [done]="GROUP_DONE" />
        </div>
      }
    </div>`,
  }),
};
