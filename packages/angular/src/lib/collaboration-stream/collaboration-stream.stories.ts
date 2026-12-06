import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { streamTarget } from '@helloantek/ds-core';
import { DsAIChatComposer, DsComposerLeading, DsComposerModel } from '../ai-chat-composer/ai-chat-composer';
import { DsButton } from '../button/button';
import { DsIcon, DsTrailingIcon } from '../slots/slots';
import { riAddLineIcon, riArrowDownSLineTrail, riClaudeFill, riGitForkLine, riOpenaiFill } from '../internal/remix';
import { DsCollaborationStream, DsCollaborationStreamComposer, DsCollaborationStreamIcon, type StreamAgent, type StreamItem, type StreamMessage, type StreamMessageEvent } from './collaboration-stream';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6362-4986';

const meta = {
  title: 'Patterns/Collaboration Stream',
  decorators: [moduleMetadata({ imports: [DsCollaborationStream, DsCollaborationStreamIcon, DsCollaborationStreamComposer, DsAIChatComposer, DsComposerLeading, DsComposerModel, DsButton, DsIcon, DsTrailingIcon] })],
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Collaboration Stream** ([open in Figma](${FIGMA_URL})) for Angular: \`<section dsCollaborationStream>\` with the same markup and \`ds-collaboration-stream\` classes as the React CollaborationStream. Give it the \`[agents]\` and the \`[items]\` (messages \`from\` and \`to\` an agent, \`you\` or \`everyone\`, and events); icons and logos are named \`<ng-template dsCollaborationStreamIcon="…">\`s and the composer is marked \`dsCollaborationStreamComposer\`. \`[(filter)]\` is whose messages show, \`[(openDetails)]\` the messages whose Details are open and \`[(answering)]\` the question Reply answers in the composer; a question's answers emit \`(answer)\` and a file chip \`(openFile)\`, each with \`{ message, value }\`.`,
      },
    },
  },
} satisfies Meta;

export default meta;

// The conversation drawn in Figma (Collaboration Stream, 6362:4986); the React stories' fixtures, with icons by name.
const ICONS = `<ng-template dsCollaborationStreamIcon="claude">${riClaudeFill}</ng-template><ng-template dsCollaborationStreamIcon="openai">${riOpenaiFill}</ng-template><ng-template dsCollaborationStreamIcon="fork">${riGitForkLine}</ng-template>`;

const AGENTS: StreamAgent[] = [
  { id: 'orchestrator', name: 'Orchestrator', icon: 'claude' },
  { id: 'researcher', name: 'Researcher', icon: 'claude' },
  { id: 'writer', name: 'Writer', icon: 'claude' },
  { id: 'coder', name: 'Coder', icon: 'openai' },
];

const details = (model: string, tokens: string, cost: string, tools: string, took: string) => [
  { label: 'Model', value: model },
  { label: 'Tokens', value: tokens },
  { label: 'Cost', value: cost },
  { label: 'Tools', value: tools },
  { label: 'Took', value: took },
];

const BRIEF: StreamMessage = {
  id: 'brief',
  from: 'you',
  to: 'orchestrator',
  time: '14:02',
  text: 'Launch the new pricing page by Friday: per-seat plans, keep a free tier.',
  details: [{ label: 'Sent from', value: 'Pricing page launch' }],
};
const STARTED: StreamItem = { id: 'started', kind: 'event', text: 'Orchestrator started Researcher and Writer', icon: 'fork' };
const COPY: StreamMessage = {
  id: 'copy',
  from: 'orchestrator',
  to: 'writer',
  time: '14:03',
  text: 'Write the copy for the three plans. Researcher sends prices in a few minutes.',
  details: details('Opus 5.5', '3,210 in · 412 out', '$0.02', 'None', '6s'),
};
const PRICES: StreamMessage = {
  id: 'prices',
  from: 'researcher',
  to: 'orchestrator',
  time: '14:06',
  handoff: true,
  text: 'Linear, Notion and Figma all charge per seat. Notes and the price table are attached.',
  files: ['competitor-prices.csv', 'notes.md'],
  details: details('Sonnet 5.5', '12,480 in · 1,906 out', '$0.06', 'Web search 4×, Notion 1×', '41s'),
};
const TOO_LONG: StreamMessage = {
  id: 'too-long',
  from: 'coder',
  to: 'writer',
  time: '14:09',
  text: 'The Team line is two lines too long for its card. Can you cut it?',
  details: details('GPT-6 Sol', '8,902 in · 120 out', '$0.03', 'Browser 1×', '9s'),
};
const CUT: StreamMessage = {
  id: 'cut',
  from: 'writer',
  to: 'coder',
  time: '14:09',
  text: '"Everything, together. For teams of 3 and more."',
  details: details('Sonnet 5.5', '2,044 in · 38 out', '$0.01', 'None', '4s'),
};
const WHICH_PRICE: StreamMessage = {
  id: 'which-price',
  from: 'coder',
  to: 'you',
  time: '14:11',
  text: 'The brief says Team is $12, the table suggests $15. Which one do I ship? Both prices are ready in Stripe.',
  question: { answers: ['$12', '$15'], quote: 'Which one do I ship?' },
  details: details('GPT-6 Sol', '9,310 in · 64 out', '$0.03', 'Stripe 2×', '7s'),
};
const WRITING: StreamMessage = { id: 'writing', from: 'orchestrator', to: 'everyone', time: '14:12', writing: true };

const CONVERSATION: StreamItem[] = [BRIEF, STARTED, COPY, PRICES, TOO_LONG, CUT, WHICH_PRICE, WRITING];
const LIVE: StreamItem[] = [BRIEF, STARTED, PRICES, TOO_LONG, CUT, WRITING];
const QUESTION: StreamItem[] = [TOO_LONG, CUT, WHICH_PRICE, WRITING];
const DETAILS: StreamItem[] = [BRIEF, PRICES, TOO_LONG];

const plus = `<button dsButton dsComposerLeading variant="ghost" size="sm" aria-label="Add files or tools">${riAddLineIcon}</button>`;
const model = `<button dsButton dsComposerModel variant="ghost" size="sm">Opus 5.5 High${riArrowDownSLineTrail}</button>`;
const PLACEHOLDER = 'Message the agents, @ to name one';
const composer = (attrs = '') => `<div dsAIChatComposer dsCollaborationStreamComposer layout="row" placeholder="${PLACEHOLDER}" ${attrs}>${plus}${model}</div>`;

const box = (content: string) => `<div style="width: 600px;">${content}</div>`;

/** Filter by agent, open a message's details, answer the question or Reply and write in the composer. */
export const Playground: StoryObj = {
  render: () => {
    const props = {
      agents: AGENTS,
      items: CONVERSATION,
      filter: 'everyone',
      answering: null as string | null,
      draft: '',
      asker(this: { items: StreamItem[] }, id: string | null) {
        return this.items.find((x): x is StreamMessage => x.id === id && !('kind' in x))?.from;
      },
      send(this: { items: StreamItem[]; filter: string; answering: string | null; draft: string; asker: (id: string | null) => string | undefined }, text: string, to?: string) {
        this.items = [...this.items, { id: `sent-${this.items.length}`, from: 'you', to: to ?? streamTarget(this.filter, this.asker(this.answering)), time: '14:13', text }];
        this.draft = '';
        this.answering = null;
      },
      answer(this: { send: (text: string, to?: string) => void; asker: (id: string | null) => string | undefined }, event: StreamMessageEvent) {
        this.send(event.value, this.asker(event.message));
      },
    };
    return {
      props,
      template: box(
        `<section dsCollaborationStream [agents]="agents" [items]="items" live [(filter)]="filter" [(answering)]="answering" (answer)="answer($event)">${ICONS}${composer('[(value)]="draft" (submit)="send($event)"')}</section>`,
      ),
    };
  },
};

/** Figma's Live. */
export const LiveConversation: StoryObj = {
  render: () => ({ props: { agents: AGENTS, items: LIVE }, template: box(`<section dsCollaborationStream [agents]="agents" [items]="items" live>${ICONS}${composer()}</section>`) }),
};

/** Figma's A question for you: Reply answers it in the composer. */
export const AQuestionForYou: StoryObj = {
  render: () => ({
    props: { agents: AGENTS, items: QUESTION },
    template: box(`<section dsCollaborationStream [agents]="agents" [items]="items" live answering="which-price">${ICONS}${composer('value="Ship $12, keep $15 for annual billing."')}</section>`),
  }),
};

/** Figma's Filtered to Writer: what Writer sent or got; the composer writes to Writer. */
export const FilteredToWriter: StoryObj = {
  render: () => ({
    props: { agents: AGENTS, items: CONVERSATION },
    template: box(`<section dsCollaborationStream [agents]="agents" [items]="items" live filter="writer">${ICONS}${composer('value="@Writer"')}</section>`),
  }),
};

/** Figma's Message details open: the model, tokens, cost, tools and time of Researcher's message. */
export const MessageDetailsOpen: StoryObj = {
  render: () => ({
    props: { agents: AGENTS, items: DETAILS },
    template: box(`<section dsCollaborationStream [agents]="agents" [items]="items" live [openDetails]="['prices']">${ICONS}${composer()}</section>`),
  }),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    props: { schemes: ['light', 'dark'], agents: AGENTS, live: LIVE, question: QUESTION },
    template: `<div style="display: grid;">
      @for (scheme of schemes; track scheme) {
        <div data-ds-brand="theme-1" [attr.data-ds-scheme]="scheme" style="background: var(--ds-background); padding: 24px; display: grid; grid-template-columns: repeat(2, 600px); gap: 32px; align-items: start;">
          <section dsCollaborationStream [agents]="agents" [items]="live" live [labels]="{ title: 'Agent conversation (' + scheme + ')' }">${ICONS}${composer(`[inputLabel]="'Message (' + scheme + ')'"`)}</section>
          <section dsCollaborationStream [agents]="agents" [items]="question" live answering="which-price" [openDetails]="['cut']" [labels]="{ title: 'Agent conversation (' + scheme + ', question)' }">${ICONS}${composer(`value="Ship $12, keep $15 for annual billing." [inputLabel]="'Message (' + scheme + ', question)'"`)}</section>
        </div>
      }
    </div>`,
  }),
};
