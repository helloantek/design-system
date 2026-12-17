import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { DsProjectCard, type ProjectPerson, type ProjectSubtask } from './project-card';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6464-7762';

const meta = {
  title: 'Patterns/Project Card',
  decorators: [moduleMetadata({ imports: [DsProjectCard] })],
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Project Card** ([open in Figma](${FIGMA_URL})) for Angular: \`<section dsProjectCard>\` with the same markup and \`ds-project-card\` classes as the React ProjectCard. Give it the \`name\`, the \`[(status)]\`, the \`due\` text (\`overdue\` turns it red), the \`[people]\` and the \`[subtasks]\`; \`[(open)]\`, \`[(filter)]\`, \`[(person)]\` and \`[(statusOpen)]\` are the unfolded card, the status shown, the person pointed at and the picker.`,
      },
    },
  },
} satisfies Meta;

export default meta;

// The project drawn in Figma (Project Card, 6464:7762); the React stories' fixtures.
const PEOPLE: ProjectPerson[] = [
  { id: 'maya', name: 'Maya' },
  { id: 'jon', name: 'Jon' },
  { id: 'priya', name: 'Priya' },
];
const SUBTASKS: ProjectSubtask[] = [
  { id: 'welcome', title: 'Welcome screen', status: 'done', owner: 'maya' },
  { id: 'plan', title: 'Pick a plan step', status: 'done', owner: 'jon' },
  { id: 'invite', title: 'Invite teammates', status: 'progress', owner: 'priya' },
  { id: 'calendar', title: 'Connect a calendar', status: 'review', owner: 'maya' },
  { id: 'empty', title: 'Empty states', status: 'todo', owner: 'jon' },
];
const DONE = SUBTASKS.map((s) => ({ ...s, status: 'done' as const }));

const BASE = `name="Onboarding flow" [people]="PEOPLE" [subtasks]="SUBTASKS"`;
const props = { PEOPLE, SUBTASKS, DONE };
const story = (attrs: string, height?: number): StoryObj => ({
  render: () => ({ props, template: `<div style="width: 380px;${height ? ` min-height: ${height}px;` : ''}"><section dsProjectCard ${attrs}></section></div>` }),
});

/** Hover to unfold, point at a person, change the status. */
export const Playground = story(`${BASE} status="progress" due="Due Oct 24"`, 260);

/** Figma's Folded. */
export const Folded = story(`${BASE} status="progress" due="Due Oct 24"`);

/** Figma's Unfolded on hover. */
export const UnfoldedOnHover = story(`${BASE} status="progress" due="Due Oct 24" [open]="true"`);

/** Figma's Pointing at a person. */
export const PointingAtAPerson = story(`${BASE} status="progress" due="Due Oct 24" [open]="true" person="maya"`);

/** Figma's Status picker open. */
export const StatusPickerOpen = story(`${BASE} status="progress" due="Due Oct 24" [statusOpen]="true"`, 200);

/** Figma's Overdue. */
export const Overdue = story(`${BASE} status="progress" due="2 days late" overdue`);

/** Figma's Done. */
export const Done = story(`name="Onboarding flow" [people]="PEOPLE" [subtasks]="DONE" status="done" due="Done Oct 22"`);

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    props,
    template: `<div style="display: grid;">
      @for (scheme of ['light', 'dark']; track scheme) {
        <div data-ds-brand="theme-1" [attr.data-ds-scheme]="scheme" style="background: var(--ds-background); padding: 24px; display: grid; grid-template-columns: repeat(2, 380px); gap: 40px; align-items: start;">
          <section dsProjectCard [name]="'Onboarding flow (' + scheme + ')'" [people]="PEOPLE" [subtasks]="SUBTASKS" status="progress" due="Due Oct 24" [open]="true" person="maya"></section>
          <section dsProjectCard [name]="'Onboarding flow (' + scheme + ', late)'" [people]="PEOPLE" [subtasks]="SUBTASKS" status="progress" due="2 days late" overdue></section>
        </div>
      }
    </div>`,
  }),
};
