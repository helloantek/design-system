import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { DsTipsPanel, type TipsPanelTip } from './tips-panel';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6721-10510';

const meta = {
  title: 'Patterns/Tips Panel',
  decorators: [moduleMetadata({ imports: [DsTipsPanel] })],
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Tips Panel** ([open in Figma](${FIGMA_URL})) for Angular: \`<section dsTipsPanel>\` with the same markup and \`ds-tips-panel\` classes as the React TipsPanel. \`[tips]\` are the tips, \`[(taken)]\` the ones taken and \`[limit]\` how many the grid shows; \`(action)\` and \`(close)\` report the buttons.`,
      },
    },
  },
} satisfies Meta;

export default meta;

// Figma's sample (Tips Panel, 6721:10510); the React stories' fixtures.
const TIPS: TipsPanelTip[] = [
  { id: 'invite', title: 'Invite your team', description: 'Work on projects together and keep feedback in one place.', action: 'Invite', doneText: '3 people invited' },
  { id: 'search', title: 'Quick search', description: 'Press ⌘K to jump to any page, project or setting.', action: 'Try it', doneText: 'You found it' },
  { id: 'digest', title: 'Weekly digest', description: 'Get a short summary of what changed every Monday morning.', action: 'Turn on', doneText: 'Every Monday at 9:00' },
  { id: 'slack', title: 'Connect Slack', description: 'Post an update to a channel when something needs your attention.', action: 'Connect', doneText: 'Posting to #general' },
  { id: 'mobile', title: 'Mobile app', description: 'Check activity and approve requests while you are on the go.', action: 'Get the app', doneText: 'Link sent to your phone' },
  { id: 'pro', title: 'Ready for Pro?', description: 'Unlimited projects, priority support and advanced analytics.', action: 'See plans', primary: true, doneText: 'You are on Pro' },
  { id: 'templates', title: 'Templates', description: 'Start a project from a ready-made template.', action: 'Browse', doneText: 'Template added' },
  { id: 'shortcuts', title: 'Shortcuts', description: 'Learn the keys that save the most time.', action: 'Show keys', doneText: 'Shortcuts learned' },
  { id: 'calendar', title: 'Calendar', description: 'See due dates next to your meetings.', action: 'Connect', doneText: 'Calendar connected' },
];
const SOME_TAKEN = ['invite', 'digest'];
const ALL_TAKEN = TIPS.map((t) => t.id);
const props = { TIPS, SOME_TAKEN, ALL_TAKEN };

const panel = (attrs: string) => `<div style="width: 640px;"><section dsTipsPanel title="Tips" [tips]="TIPS" ${attrs}></section></div>`;
const story = (template: string): StoryObj => ({ render: () => ({ props, template }) });

/** Take tips and undo them. */
export const Playground = story(panel(''));

/** Figma's Fresh: every tip with its one action. */
export const Fresh = story(panel(''));

/** Figma's Some taken: they quiet down and say what happened. */
export const SomeTaken = story(panel(`[taken]="SOME_TAKEN"`));

/** Figma's All taken: it says so, then closes. */
export const AllTaken = story(panel(`[taken]="ALL_TAKEN"`));

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    props,
    template: `<div style="display: grid;">
      @for (scheme of ['light', 'dark']; track scheme) {
        <div data-ds-brand="theme-1" [attr.data-ds-scheme]="scheme" style="background: var(--ds-background); padding: 24px;">
          <div style="width: 640px;"><section dsTipsPanel [title]="'Tips (' + scheme + ')'" [tips]="TIPS" [taken]="SOME_TAKEN"></section></div>
        </div>
      }
    </div>`,
  }),
};
