import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { riClaudeFill, riFigmaFill, riGeminiFill, riOpenaiFill } from '../internal/remix';
import { DsAgentCursors, DsAgentCursorsIcon, type CursorAgent, type DocBlock, type DocComment, type DocCursor, type DocRun, type DocSuggestion } from './agent-cursors';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6365-5231';

const meta = {
  title: 'Patterns/Agent Cursors',
  decorators: [moduleMetadata({ imports: [DsAgentCursors, DsAgentCursorsIcon] })],
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Agent Cursors** ([open in Figma](${FIGMA_URL})) for Angular: \`<section dsAgentCursors>\` with the same markup and \`ds-agent-cursors\` classes as the React AgentCursors. Give it the \`[path]\`, the \`[agents]\` (each with a \`color\`), the \`[blocks]\` of the document with suggestions in their text, the agents' \`[cursors]\` (px on the page) and \`[comments]\`; logos are named \`<ng-template dsAgentCursorsIcon="…">\`s. \`[(openSuggestion)]\` is the suggestion whose card is open; its buttons emit \`(accept)\` and \`(reject)\` with its id, the bar's Accept all \`(acceptAll)\`, and a comment's answers \`(answer)\` with \`{ comment, value }\` and Reply \`(reply)\`. \`cost\` is what the work cost, \`done\` says the agents left.`,
      },
    },
  },
} satisfies Meta;

export default meta;

// The document drawn in Figma (Agent Cursors, 6365:5231); the React stories' fixtures, with icons by name.
const ICONS = `<ng-template dsAgentCursorsIcon="claude">${riClaudeFill}</ng-template><ng-template dsAgentCursorsIcon="gemini">${riGeminiFill}</ng-template><ng-template dsAgentCursorsIcon="openai">${riOpenaiFill}</ng-template><ng-template dsAgentCursorsIcon="figma">${riFigmaFill}</ng-template>`;

const PATH = ['Product', 'Launches'];
const AGENTS: CursorAgent[] = [
  { id: 'writer', name: 'Writer', icon: 'claude', color: 'violet' },
  { id: 'designer', name: 'Designer', icon: 'gemini', color: 'teal' },
  { id: 'coder', name: 'Coder', icon: 'openai', color: 'pink' },
];

const PLAN: DocSuggestion = {
  kind: 'suggestion',
  id: 'plan',
  agent: 'writer',
  remove: 'brief',
  add: 'plan',
  reason: '“plan” fits the page: it covers dates and owners, not only the pitch.',
  cost: '$0.02',
};
const DATE: DocSuggestion = { kind: 'suggestion', id: 'date', agent: 'coder', remove: 'second week of November', add: 'Nov 10', cost: '$0.01' };

const INTRO = 'Teams lose 38% of their week to status updates. Pulse turns that work into a short daily brief, so nobody has to write one.';
const HERO = 'The hero is the brief itself: one calm screen a team lead reads on Monday morning.';
const LAUNCH = 'Launch week: one short post, a demo video and an email to the waitlist.';

const doc = (title: DocRun[], date: DocRun[], image: Partial<Extract<DocBlock, { kind: 'image' }>> = {}): DocBlock[] => [
  { kind: 'title', id: 'title', text: title },
  { kind: 'paragraph', id: 'intro', text: [INTRO] },
  { kind: 'image', id: 'hero', alt: 'Hero image', icon: 'figma', width: 200, height: 110, text: [HERO], ...image },
  { kind: 'heading', id: 'rollout-heading', text: ['Rollout'] },
  { kind: 'code', id: 'rollout', lines: [['const rollout = {'], ['  waitlist: "Nov 3",'], ['  everyone: "', ...date, '",'], ['};']] },
  { kind: 'paragraph', id: 'launch', text: [LAUNCH] },
];

const AT_WORK = doc(['Pulse 2.0 launch ', { ...PLAN, add: 'pla', typing: true }], [DATE], { width: 220, resizing: 'designer' });
const CURSORS: DocCursor[] = [
  { agent: 'writer', x: 246, y: 24 },
  { agent: 'designer', x: 256, y: 224 },
  { agent: 'coder', x: 370, y: 318 },
];
const SUGGESTED = doc(['Pulse 2.0 launch ', PLAN], [DATE]);
const ACCEPTED = doc(['Pulse 2.0 launch plan'], ['second week of November']);
const COMMENTS: DocComment[] = [
  { id: 'holiday', agent: 'coder', block: 'rollout', text: 'Nov 10 is a Monday holiday in two regions. Ship Nov 11 instead?', needsYou: true, answers: ['Use Nov 11'] },
];

const box = (content: string) => `<div style="width: 600px; padding-right: 60px;">${content}</div>`;

/** Accepting keeps a suggestion's new words, rejecting its old ones. */
const settle = (blocks: DocBlock[], id: string | null, accept: boolean): DocBlock[] => {
  const runs = (text: DocRun[]): DocRun[] =>
    text.map((run) => (typeof run === 'string' || (id !== null && run.id !== id) ? run : ((accept ? run.add : run.remove) ?? '')));
  return blocks.map((b) => (b.kind === 'code' ? { ...b, lines: b.lines.map(runs) } : b.kind === 'image' ? { ...b, text: b.text && runs(b.text) } : { ...b, text: runs(b.text) }));
};

/** Open a suggestion, Accept or Reject it, or Accept all; answer Coder's comment. */
export const Playground: StoryObj = {
  render: () => {
    const props = {
      path: PATH,
      agents: AGENTS,
      blocks: SUGGESTED,
      comments: COMMENTS,
      settle(this: { blocks: DocBlock[] }, id: string | null, accept: boolean) {
        this.blocks = settle(this.blocks, id, accept);
      },
      clear(this: { comments: DocComment[] }) {
        this.comments = [];
      },
    };
    return {
      props,
      template: box(
        `<section dsAgentCursors [path]="path" [agents]="agents" [blocks]="blocks" [comments]="comments" cost="$1.00" (accept)="settle($event, true)" (reject)="settle($event, false)" (acceptAll)="settle(null, true)" (answer)="clear()" (reply)="clear()">${ICONS}</section>`,
      ),
    };
  },
};

/** Figma's Agents at work. */
export const AgentsAtWork: StoryObj = {
  render: () => ({
    props: { path: PATH, agents: AGENTS, blocks: AT_WORK, cursors: CURSORS },
    template: box(`<section dsAgentCursors [path]="path" [agents]="agents" [blocks]="blocks" [cursors]="cursors" cost="$1.00">${ICONS}</section>`),
  }),
};

/** Figma's Suggestion opened: why Writer chose “plan”, what it cost, Accept or Reject. */
export const SuggestionOpened: StoryObj = {
  render: () => ({
    props: { path: PATH, agents: AGENTS, blocks: SUGGESTED },
    template: box(`<section dsAgentCursors [path]="path" [agents]="agents" [blocks]="blocks" cost="$1.00" openSuggestion="plan">${ICONS}</section>`),
  }),
};

/** Figma's Comment beside the page: Coder asks about the date, and the code is outlined until you answer. */
export const CommentBesideThePage: StoryObj = {
  render: () => ({
    props: { path: PATH, agents: AGENTS, blocks: ACCEPTED, comments: COMMENTS },
    template: box(`<section dsAgentCursors [path]="path" [agents]="agents" [blocks]="blocks" [comments]="comments" cost="$0.40">${ICONS}</section>`),
  }),
};

/** Figma's All accepted: the agents left. */
export const AllAccepted: StoryObj = {
  render: () => ({
    props: { path: PATH, agents: AGENTS, blocks: ACCEPTED },
    template: box(`<section dsAgentCursors [path]="path" [agents]="agents" [blocks]="blocks" done>${ICONS}</section>`),
  }),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    props: { schemes: ['light', 'dark'], path: PATH, agents: AGENTS, atWork: AT_WORK, suggested: SUGGESTED, cursors: CURSORS, comments: COMMENTS },
    template: `<div style="display: grid;">
      @for (scheme of schemes; track scheme) {
        <div data-ds-brand="theme-1" [attr.data-ds-scheme]="scheme" style="background: var(--ds-background); padding: 24px; display: grid; grid-template-columns: repeat(2, 600px); gap: 96px; align-items: start;">
          <section dsAgentCursors [path]="path" [agents]="agents" [blocks]="atWork" [cursors]="cursors" cost="$1.00" [labels]="{ title: 'Shared document (' + scheme + ')', path: 'Document (' + scheme + ')' }">${ICONS}</section>
          <section dsAgentCursors [path]="path" [agents]="agents" [blocks]="suggested" [comments]="comments" cost="$1.00" openSuggestion="plan" [labels]="{ title: 'Shared document (' + scheme + ', open)', path: 'Document (' + scheme + ', open)' }">${ICONS}</section>
        </div>
      }
    </div>`,
  }),
};
