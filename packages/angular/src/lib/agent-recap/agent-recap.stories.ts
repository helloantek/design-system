import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { riDatabase2Line, riGithubFill, riListUnordered, riSlackFill } from '../internal/remix';
import { DsAgentRecap, DsAgentRecapIcon, type RecapItem } from './agent-recap';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6402-6436';

const meta = {
  title: 'Patterns/Agent Recap',
  decorators: [moduleMetadata({ imports: [DsAgentRecap, DsAgentRecapIcon] })],
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Agent Recap** ([open in Figma](${FIGMA_URL})) for Angular: \`<section dsAgentRecap>\` with the same markup and \`ds-agent-recap\` classes as the React AgentRecap. Give it \`[since]\`, the \`[span]\` in minutes, the \`[axis]\` labels and the \`[items]\` (tool icons as named \`<ng-template dsAgentRecapIcon="…">\`s), and \`[quiet]\` for a night with nothing to do. \`[(peak)]\` is the peak pointed at; a card's buttons emit \`(action)\`.`,
      },
    },
  },
} satisfies Meta;

export default meta;

// The night drawn in Figma (Agent Recap, 6402:6436); the React stories' fixtures, with icons by name.
const ICONS = `<ng-template dsAgentRecapIcon="slack">${riSlackFill}</ng-template><ng-template dsAgentRecapIcon="github">${riGithubFill}</ng-template><ng-template dsAgentRecapIcon="database">${riDatabase2Line}</ng-template><ng-template dsAgentRecapIcon="list">${riListUnordered}</ng-template>`;

const SINCE = '6:40 PM';
const SPAN = 810;
const AXIS = ['6:40 PM', '12:00 AM', '8:10 AM'];

const REFUND: RecapItem = {
  id: 'refund',
  title: 'Refund $240 to Acme Corp',
  icon: 'slack',
  detail: 'Over the $200 auto-approve limit',
  time: '2:14 AM',
  at: 454,
  size: 0.63,
  status: 'needs',
  summary: 'A refund of $240 to Acme Corp waits for you: it is over the $200 auto-approve limit.',
  actions: ['Review', 'Approve'],
};

const DONE: RecapItem[] = [
  { id: 'tickets', title: 'Answered 38 tickets', icon: 'slack', detail: 'First reply in 2 min', time: '7:05 PM', at: 25, size: 0.93, status: 'done', actions: ['Undo'] },
  { id: 'prs', title: 'Closed 6 stale PRs', icon: 'github', detail: 'No activity for 90 days', time: '8:10 PM', at: 90, size: 0.68, status: 'done', actions: ['Undo'] },
  { id: 'issues', title: 'Triaged 17 new issues', icon: 'list', detail: '4 marked urgent', time: '10:30 PM', at: 230, size: 0.78, status: 'done', actions: ['Undo'] },
];

const OTHERS: RecapItem[] = [
  {
    id: 'merge',
    title: 'Merge the checkout fix',
    icon: 'github',
    detail: 'All 212 tests green, needs a reviewer',
    time: '4:37 AM',
    at: 597,
    size: 0.58,
    status: 'needs',
    summary: 'The checkout fix passes all 212 tests and needs a reviewer.',
    actions: ['Review', 'Merge'],
  },
  {
    id: 'sync',
    title: 'Contact sync to the CRM',
    icon: 'database',
    detail: 'Token expired after 1,204 contacts',
    time: '3:02 AM',
    at: 502,
    size: 0.7,
    status: 'failed',
    summary: 'Contact sync to the CRM stopped: the token expired after 1,204 of 3,310 contacts.',
    actions: ['Retry'],
  },
];

const NIGHT: RecapItem[] = [REFUND, ...OTHERS, ...DONE];
const ACTED: RecapItem[] = [...OTHERS, { ...REFUND, status: 'done', acted: 'Approved', actions: ['Undo'] }, ...DONE];
const QUIET_NIGHT: RecapItem[] = [
  { id: 'backup', title: 'Nightly backup', time: '9:00 PM', at: 140, size: 0.39, status: 'done' },
  { id: 'report', title: 'Morning report', time: '5:00 AM', at: 620, size: 0.34, status: 'done' },
];
const QUIET = 'A quiet night: 2 scheduled runs, both done. Nothing needs you.';

const story = (props: Record<string, unknown>, attrs = ''): StoryObj => ({
  render: () => ({
    props: { SINCE, SPAN, AXIS, ...props },
    template: `<div style="width: 640px;"><section dsAgentRecap [since]="SINCE" [span]="SPAN" [axis]="AXIS" [items]="items" ${attrs}>${ICONS}</section></div>`,
  }),
});

/** Approve, merge or retry a card and it moves to done; point at a peak to see that moment. */
export const Playground: StoryObj = {
  render: () => ({
    props: {
      SINCE,
      SPAN,
      AXIS,
      items: NIGHT,
      act(this: { items: RecapItem[] }, event: { item: string; action: string }) {
        if (!['Approve', 'Merge', 'Retry'].includes(event.action)) return;
        const acted = event.action === 'Retry' ? 'Ran again' : event.action === 'Merge' ? 'Merged' : 'Approved';
        const now = this.items;
        this.items = [
          ...now.filter((i) => i.id !== event.item && i.status !== 'done'),
          ...now.filter((i) => i.id === event.item).map((i) => ({ ...i, status: 'done' as const, acted, actions: ['Undo'] })),
          ...now.filter((i) => i.id !== event.item && i.status === 'done'),
        ];
      },
    },
    template: `<div style="width: 640px;"><section dsAgentRecap [since]="SINCE" [span]="SPAN" [axis]="AXIS" [items]="items" (action)="act($event)">${ICONS}</section></div>`,
  }),
};

/** Figma's Recap. */
export const Recap = story({ items: NIGHT });

/** Figma's Hovering a peak. */
export const HoveringAPeak = story({ items: NIGHT }, 'peak="sync"');

/** Figma's Acted on a card. */
export const ActedOnACard = story({ items: ACTED });

/** Figma's Quiet night. */
export const QuietNight = story({ items: QUIET_NIGHT, QUIET }, '[quiet]="QUIET"');

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    props: {
      SINCE,
      SPAN,
      AXIS,
      NIGHT,
      QUIET_NIGHT,
      QUIET,
      TITLES: Object.fromEntries(['light', 'dark'].map((scheme) => [scheme, [{ title: `While you were away (${scheme})` }, { title: `While you were away (${scheme}, quiet)` }]])),
    },
    template: `<div style="display: grid;">
      @for (scheme of ['light', 'dark']; track scheme) {
        <div data-ds-brand="theme-1" [attr.data-ds-scheme]="scheme" style="background: var(--ds-background); padding: 24px; display: grid; grid-template-columns: repeat(2, 640px); gap: 40px; align-items: start;">
          <section dsAgentRecap [since]="SINCE" [span]="SPAN" [axis]="AXIS" [items]="NIGHT" peak="sync" [labels]="TITLES[scheme][0]">${ICONS}</section>
          <section dsAgentRecap [since]="SINCE" [span]="SPAN" [axis]="AXIS" [items]="QUIET_NIGHT" [quiet]="QUIET" [labels]="TITLES[scheme][1]">${ICONS}</section>
        </div>
      }
    </div>`,
  }),
};
