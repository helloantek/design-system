import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { giveHandoff } from '@helloantek/ds-core';
import { DsAgentHandoff, DsAgentHandoffIcon, type Handoff, type HandoffAgent } from './agent-handoff';
import { riClaudeFill, riGeminiFill, riGithubFill, riNotionFill, riSlackFill } from '../internal/remix';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6157-3856';

const meta = {
  title: 'Patterns/Agent Handoff',
  decorators: [moduleMetadata({ imports: [DsAgentHandoff, DsAgentHandoffIcon] })],
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Agent Handoff** ([open in Figma](${FIGMA_URL})) for Angular: \`<section dsAgentHandoff>\` with the same markup and \`ds-agent-handoff\` classes as the React AgentHandoff. Give it \`[agents]\` in relay order and \`[handoffs]\` (each with the agent it goes \`to\`); logos and icons are named \`<ng-template dsAgentHandoffIcon="…">\`s. \`[(opened)]\` is the handoff opened. Dropping a handoff on an agent further down the relay (or Alt+→) emits \`(give)\`, Add back emits \`(addBack)\`; \`[movable]="false"\` turns both off. \`narrow\` puts an agent, its handoffs and the next agent one under the other.`,
      },
    },
  },
} satisfies Meta;

export default meta;

// The relay drawn in Figma (Agent Handoff, 6157:3856); the React stories' fixtures, with logos by name.
const AGENTS: HandoffAgent[] = [
  { id: 'researcher', name: 'Researcher', model: 'Claude Sonnet', icon: 'claude', cost: '$1.12', status: 'idle', description: 'Finds the sources, pulls the facts and decides the angle.', task: { label: 'Release notes v4.2', icon: 'github', more: 1 } },
  { id: 'writer', name: 'Writer', model: 'Claude Opus', icon: 'claude', cost: '$0.71', status: 'working', description: 'Turns the brief into a first draft in the team’s voice.', task: { label: 'Pricing page copy', detail: 'Drafting' } },
  { id: 'checker', name: 'Checker', model: 'Gemini Pro', icon: 'gemini', cost: '$0.28', status: 'idle', description: 'Checks every claim against its source before it ships.' },
];
const HANDOFFS: Handoff[] = [
  { id: 'pricing', to: 'writer', task: 'Pricing page copy', icon: 'notion', summary: 'pricing-brief.md, 9 sources, 2026 price list', status: 'handing', note: 'Handing on' },
  {
    id: 'refund',
    to: 'writer',
    task: 'Refund reply macro',
    icon: 'slack',
    summary: '50 good replies, refund-policy.md',
    status: 'warning',
    note: '1 item lost',
    items: [
      { id: 'policy', label: 'refund-policy.md' },
      { id: 'replies', label: '50 good replies from #support', icon: 'slack' },
      { id: 'tone', label: 'Tone notes', lost: 'Over the writer’s context budget' },
    ],
  },
  { id: 'changelog-brief', to: 'writer', task: 'Changelog v4.1', icon: 'github', summary: 'merged PRs, 3 examples', status: 'good', note: 'Looks good', past: true },
  { id: 'macro', to: 'checker', task: 'Refund reply macro', icon: 'slack', summary: 'Macro draft v1, tone: warm', status: 'warning', note: '2 claims unchecked' },
  { id: 'changelog', to: 'checker', task: 'Changelog v4.1', icon: 'github', summary: 'Draft v2, 3 examples', status: 'good', note: 'Looks good' },
];
const NARROW_AGENTS = AGENTS.slice(0, 2);
const NARROW_HANDOFFS: Handoff[] = [{ ...HANDOFFS[0]!, summary: 'pricing-brief.md, 9 sources' }, HANDOFFS[1]!];

const ICONS = `<ng-template dsAgentHandoffIcon="claude">${riClaudeFill}</ng-template><ng-template dsAgentHandoffIcon="gemini">${riGeminiFill}</ng-template><ng-template dsAgentHandoffIcon="github">${riGithubFill}</ng-template><ng-template dsAgentHandoffIcon="notion">${riNotionFill}</ng-template><ng-template dsAgentHandoffIcon="slack">${riSlackFill}</ng-template>`;

const addBack = (list: Handoff[], id: string, item: string): Handoff[] =>
  list.map((h) => (h.id !== id ? h : { ...h, status: 'good', note: 'Looks good', items: h.items?.map((i) => (i.id === item ? { ...i, lost: undefined } : i)) }));

const live = (narrow: boolean) => ({
  props: {
    agents: narrow ? NARROW_AGENTS : AGENTS,
    handoffs: narrow ? NARROW_HANDOFFS : HANDOFFS,
    give: giveHandoff,
    addBack,
  },
  template: `<section dsAgentHandoff [agents]="agents" [handoffs]="handoffs" ${narrow ? 'narrow ' : ''}(give)="handoffs = give(handoffs, $event.handoff, $event.agent)" (addBack)="handoffs = addBack(handoffs, $event.handoff, $event.item)">${ICONS}</section>`,
});

export const Playground: StoryObj = {
  render: () => live(false),
};

export const Overview: StoryObj = {
  render: () => ({ props: { agents: AGENTS, handoffs: HANDOFFS }, template: `<section dsAgentHandoff [agents]="agents" [handoffs]="handoffs">${ICONS}</section>` }),
};

export const Opened: StoryObj = {
  render: () => ({ props: { agents: AGENTS, handoffs: HANDOFFS }, template: `<section dsAgentHandoff [agents]="agents" [handoffs]="handoffs" opened="refund">${ICONS}</section>` }),
};

export const Narrow: StoryObj = {
  render: () => live(true),
};

// Each copy names its regions apart.
const named = (copy: string) => ({ title: `Agent handoff (${copy})`, route: (from: string, to: string) => `${from} to ${to} (${copy})` });

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    props: { schemes: ['light', 'dark'], agents: AGENTS, handoffs: HANDOFFS, narrowAgents: NARROW_AGENTS, narrowHandoffs: NARROW_HANDOFFS, named },
    template: `<div style="display: grid;">
      @for (scheme of schemes; track scheme) {
        <div data-ds-brand="theme-1" [attr.data-ds-scheme]="scheme" style="background: var(--ds-background); padding: 24px; display: flex; flex-wrap: wrap; gap: 32px; align-items: start;">
          <section dsAgentHandoff [agents]="agents" [handoffs]="handoffs" opened="refund" [labels]="named(scheme)">${ICONS}</section>
          <section dsAgentHandoff [agents]="narrowAgents" [handoffs]="narrowHandoffs" narrow [movable]="false" [labels]="named(scheme + ', narrow')">${ICONS}</section>
        </div>
      }
    </div>`,
  }),
};
