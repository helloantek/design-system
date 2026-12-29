import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import {
  riBillLine,
  riBugLine,
  riCustomerService2Line,
  riDriveFill,
  riFileList3Line,
  riGithubFill,
  riGoogleFill,
  riMailLine,
  riNotionFill,
  riSearchLine,
  riSlackFill,
  riWallet3Line,
} from '../internal/remix';
import { DsAgentGallery, DsAgentGalleryIcon, type GalleryAgent, type GalleryApp, type GalleryCategory } from './agent-gallery';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=8296-16887';

// Figma's Agent Gallery sample (8296:16887): six ready-made agents; Inbox Triage opens with a sample run.
const app = {
  gmail: (access?: string): GalleryApp => ({ id: 'gmail', name: 'Gmail', access }),
  slack: (access?: string): GalleryApp => ({ id: 'slack', name: 'Slack', access }),
  notion: (access?: string): GalleryApp => ({ id: 'notion', name: 'Notion', access }),
  drive: (access?: string): GalleryApp => ({ id: 'drive', name: 'Google Drive', access }),
  google: (access?: string): GalleryApp => ({ id: 'google', name: 'Google Search', access }),
  github: (access?: string): GalleryApp => ({ id: 'github', name: 'GitHub', access }),
};

const CATEGORIES: GalleryCategory[] = [
  { id: 'support', label: 'Support' },
  { id: 'sales', label: 'Sales' },
  { id: 'engineering', label: 'Engineering' },
  { id: 'finance', label: 'Finance' },
];

const AGENTS: GalleryAgent[] = [
  {
    id: 'inbox-triage',
    name: 'Inbox Triage',
    category: 'support',
    description: 'Tags new tickets, drafts a first reply and hands the hard ones to a person',
    runs: 18_200,
    apps: [app.gmail('read, draft'), app.slack('post'), app.notion('read')],
    steps: ['Reads each new ticket', 'Tags it and sets the priority', 'Drafts a reply, or hands it to a person'],
    sample: {
      input: '“My order #4471 hasn’t arrived.”',
      steps: ['Read the ticket', 'Tagged Shipping, high', 'Drafting a reply'],
      output: 'Sorry for the wait. Your parcel left our warehouse on Monday and arrives tomorrow; here is the tracking link.',
    },
  },
  {
    id: 'refund-helper',
    name: 'Refund Helper',
    category: 'support',
    description: 'Checks the order against the refund policy and drafts the answer',
    runs: 6_400,
    apps: [app.gmail('read, draft'), app.drive('read')],
    steps: ['Finds the order', 'Checks it against the refund policy', 'Drafts the answer for a person to send'],
    sample: { input: '“Can I return the jacket I bought in May?”', steps: ['Found order #3920', 'Checked the 60-day policy', 'Drafted the answer'], output: 'Yes: the jacket is within 60 days. The draft offers a refund to the card it was paid with.' },
  },
  {
    id: 'lead-researcher',
    name: 'Lead Researcher',
    category: 'sales',
    description: 'Looks up a company, its size and recent news before the first call',
    runs: 9_100,
    apps: [app.google('search'), app.notion('write')],
    steps: ['Searches the company', 'Notes its size and recent news', 'Writes a page before the call'],
    sample: { input: '“Northwind Traders, call on Friday”', steps: ['Searched Northwind Traders', 'Found 3 news items', 'Wrote the page'], output: 'Northwind has 240 people and opened a warehouse in Lyon last month.' },
  },
  {
    id: 'bug-reproducer',
    name: 'Bug Reproducer',
    category: 'engineering',
    description: 'Reads a bug report, reproduces it and opens an issue with the steps',
    runs: 3_700,
    apps: [app.github('read, open issues'), app.slack('post')],
    steps: ['Reads the bug report', 'Reproduces it on the latest build', 'Opens an issue with the steps'],
    sample: { input: '“Export to CSV is empty on Safari”', steps: ['Read the report', 'Reproduced it on Safari 19', 'Opened issue #812'], output: 'Reproduced: the export is empty when the table is filtered. Issue #812 has the steps.' },
  },
  {
    id: 'release-notes',
    name: 'Release Notes',
    category: 'engineering',
    description: 'Turns the merged pull requests of a week into notes for customers',
    runs: 2_100,
    apps: [app.github('read'), app.notion('write')],
    steps: ['Reads the merged pull requests', 'Groups them by feature', 'Writes the notes in Notion'],
  },
  {
    id: 'invoice-chaser',
    name: 'Invoice Chaser',
    category: 'finance',
    description: 'Reminds customers of unpaid invoices, politely and on time',
    runs: 4_800,
    apps: [app.gmail('send'), app.drive('read')],
    steps: ['Finds invoices past their date', 'Writes a reminder', 'Sends it, and a second one a week later'],
  },
];

const icon = (name: string, svg: string) => `<ng-template dsAgentGalleryIcon="${name}">${svg}</ng-template>`;
const ICONS = [
  icon('inbox-triage', riCustomerService2Line),
  icon('refund-helper', riWallet3Line),
  icon('lead-researcher', riSearchLine),
  icon('bug-reproducer', riBugLine),
  icon('release-notes', riFileList3Line),
  icon('invoice-chaser', riBillLine),
  icon('gmail', riMailLine),
  icon('slack', riSlackFill),
  icon('notion', riNotionFill),
  icon('drive', riDriveFill),
  icon('google', riGoogleFill),
  icon('github', riGithubFill),
].join('');

/** The gallery live: filter by category, open an agent to watch its sample run, add it. */
@Component({
  selector: 'ds-live-agent-gallery',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsAgentGallery, DsAgentGalleryIcon],
  styles: ':host { display: contents; }',
  template: `<section dsAgentGallery [agents]="agents" [categories]="categories" [added]="added()" (add)="added.set([...added(), $event])">${ICONS}</section>`,
})
class LiveAgentGallery {
  protected readonly agents = AGENTS;
  protected readonly categories = CATEGORIES;
  protected readonly added = signal<string[]>([]);
}

const meta = {
  title: 'Patterns/Agent Gallery',
  decorators: [moduleMetadata({ imports: [DsAgentGallery, DsAgentGalleryIcon, LiveAgentGallery] })],
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Agent Gallery** ([open in Figma](${FIGMA_URL})) for Angular: \`<section dsAgentGallery>\` with the same markup and \`ds-agent-gallery\` classes as the React AgentGallery. \`[agents]\` and \`[categories]\`, with the tiles and app logos in \`<ng-template dsAgentGalleryIcon="inbox-triage">\` (an agent's id or an app's); \`[(category)]\` is the filter and \`[(open)]\` the agent whose sheet is open. Add to workspace emits \`(add)\` with the agent's id; the agents in \`[added]\` say Added. The sample run plays by itself, or follows \`[sampleProgress]\`.`,
      },
    },
  },
} satisfies Meta;

export default meta;

type AgentGalleryState = 'all' | 'category' | 'preview' | 'added';

/** Figma's states of the gallery. */
const states = (state: AgentGalleryState) => ({
  category: state === 'category' ? 'support' : 'all',
  added: state === 'all' || state === 'added' ? ['inbox-triage'] : [],
  open: state === 'preview' || state === 'added' ? 'inbox-triage' : null,
  progress: state === 'added' ? 3 : 2,
});
const gallery = (s: string) =>
  `<section dsAgentGallery [agents]="agents" [categories]="categories" [category]="${s}.category" [added]="${s}.added" [open]="${s}.open" [sampleProgress]="${s}.progress">${ICONS}</section>`;
const story = (state: AgentGalleryState): StoryObj => ({
  render: () => ({ props: { agents: AGENTS, categories: CATEGORIES, a: states(state) }, template: `<div style="width: 640px;">${gallery('a')}</div>` }),
});

/** Filter by category, open an agent to watch its sample run, then add it. */
export const Playground: StoryObj = {
  render: () => ({ template: `<div style="width: 640px;"><ds-live-agent-gallery /></div>` }),
};

/** Figma's All agents: one is already added. */
export const AllAgents = story('all');

/** Figma's A category: only the cards that fit. */
export const Category = story('category');

/** Figma's Preview: steps, tools, and a sample run playing. */
export const Preview = story('preview');

/** Figma's Added: the sheet and the card say so. */
export const Added = story('added');

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => {
    const scheme = (name: string) => `
      <div data-ds-brand="theme-1" data-ds-scheme="${name}" style="background: var(--ds-background); padding: 24px; display: grid; grid-template-columns: repeat(2, 640px); gap: 40px; align-items: start;">${gallery('a')}${gallery('b')}</div>`;
    return { props: { agents: AGENTS, categories: CATEGORIES, a: states('all'), b: states('added') }, template: `<div style="display: grid;">${scheme('light')}${scheme('dark')}</div>` };
  },
};
