import { ChangeDetectionStrategy, Component, computed, effect, signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { DsAvatar } from '../avatar/avatar';
import { DsButton } from '../button/button';
import { DsHoverCard, DsHoverCardTrigger } from '../hover-card/hover-card';
import { riCalendarLine, riMailLine, riNotionFill, riSlackFill } from '../internal/remix';
import { DsAgentCard, DsAgentCardIcon, type AgentCardFigure, type AgentCardTool, type AgentStatus } from './agent-card';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=8294-16718';

// Figma's Agent Card sample (8294:16718): Front Desk, the agent of a clinic that books visits.
const TOOLS: AgentCardTool[] = [
  { id: 'calendar', name: 'Calendar' },
  { id: 'gmail', name: 'Gmail' },
  { id: 'slack', name: 'Slack' },
  { id: 'notion', name: 'Notion' },
];
const ICONS = `<ng-template dsAgentCardIcon="calendar">${riCalendarLine}</ng-template><ng-template dsAgentCardIcon="gmail">${riMailLine}</ng-template><ng-template dsAgentCardIcon="slack">${riSlackFill}</ng-template><ng-template dsAgentCardIcon="notion">${riNotionFill}</ng-template>`;

const figures = (runs: number): AgentCardFigure[] => [
  { label: 'Runs, 30 days', value: runs.toLocaleString('en-US') },
  { label: 'Approved', value: '96%' },
  { label: 'Average run', value: '42 s' },
];

type FrontDeskState = 'ready' | 'working' | 'paused' | 'offline';
interface CardState {
  status: AgentStatus;
  tasks?: number;
  pausedBy?: string;
  statusText?: string;
  note?: string;
}

const STATES: Record<FrontDeskState, CardState> = {
  ready: { status: 'ready', note: 'Last run 12 min ago' },
  working: { status: 'working', tasks: 3, note: 'Since 09:14' },
  paused: { status: 'paused', pausedBy: 'Priya Raman', note: 'Since 11:20' },
  offline: { status: 'offline', statusText: 'Offline since 6:00 PM', note: 'Back at 8:00 AM' },
};

const FRONT_DESK = `name="Front Desk" role="Books visits and answers patient questions" [tools]="tools" asksFirst="Asks a person before it cancels a visit"`;
const frontDesk = (s: string) =>
  `<section dsAgentCard ${FRONT_DESK} [status]="${s}.status" [tasks]="${s}.tasks ?? 1" [pausedBy]="${s}.pausedBy" [statusText]="${s}.statusText" [note]="${s}.note" [figures]="figures" viewActivityButton assignButton>${ICONS}</section>`;

/** Figma's Hover card: a message that @mentions the agent; the mention opens its small card. */
const mentionThread = (open: string) => `
  <div style="display: grid; gap: 4px;">
    <div style="display: flex; gap: 12px; padding: 12px 16px; border-radius: 12px; background: var(--ds-card); box-shadow: inset 0 0 0 1px var(--ds-border);">
      <span dsAvatar size="sm" initials="PR"></span>
      <div style="display: grid; gap: 2px; font-size: 14px; line-height: 20px;">
        <div style="display: flex; gap: 8px;">
          <strong style="font-weight: 500;">Priya Raman</strong>
          <span style="color: var(--ds-muted-foreground); font-size: 13px;">10:42</span>
        </div>
        <p style="margin: 0px;">
          Can <span dsHoverCard side="bottom" align="start" contentClass="ds-agent-card__popover" [open]="${open}"><a href="#front-desk" class="ds-agent-card__mention" dsHoverCardTrigger (click)="$event.preventDefault()">&#64;Front Desk</a><section dsAgentCard ${FRONT_DESK} size="sm">${ICONS}</section></span> move Mrs. Novak to Thursday?
        </p>
      </div>
    </div>
  </div>`;

/** The card live: Assign task gives it work, which it finishes a few seconds later (the runs count up); pause it or take it offline and Assign task waits. */
@Component({
  selector: 'ds-live-agent-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsAgentCard, DsAgentCardIcon, DsButton],
  styles: ':host { display: contents; }',
  template: `
    <div style="display: grid; gap: 16px;">
      <section dsAgentCard ${FRONT_DESK} [status]="state().status" [tasks]="state().tasks ?? 1" [pausedBy]="state().pausedBy" [statusText]="state().statusText" [note]="state().note" [figures]="figures()" viewActivityButton assignButton (assign)="tasks.set(tasks() + 1)">${ICONS}</section>
      <div style="display: flex; gap: 8px;">
        <button dsButton variant="outline" size="sm" [disabled]="offline()" (click)="paused.set(!paused())">{{ paused() ? 'Resume' : 'Pause' }}</button>
        <button dsButton variant="ghost" size="sm" (click)="offline.set(!offline())">{{ offline() ? 'Bring online' : 'Take offline' }}</button>
      </div>
    </div>
  `,
})
class LiveAgentCard {
  protected readonly tools = TOOLS;
  protected readonly tasks = signal(0);
  protected readonly runs = signal(1284);
  protected readonly paused = signal(false);
  protected readonly offline = signal(false);
  protected readonly figures = computed(() => figures(this.runs()));
  protected readonly state = computed<CardState>(() =>
    this.offline()
      ? STATES.offline
      : this.paused()
        ? { status: 'paused', pausedBy: 'you', note: 'Since just now' }
        : this.tasks() > 0
          ? { status: 'working', tasks: this.tasks(), note: 'Since just now' }
          : { status: 'ready', note: this.runs() > 1284 ? 'Last run just now' : 'Last run 12 min ago' },
  );

  constructor() {
    effect((onCleanup) => {
      if (this.tasks() === 0 || this.paused() || this.offline()) return;
      const timer = setTimeout(() => {
        this.tasks.update((n) => n - 1);
        this.runs.update((n) => n + 1);
      }, 3000);
      onCleanup(() => clearTimeout(timer));
    });
  }
}

const meta = {
  title: 'Patterns/Agent Card',
  decorators: [moduleMetadata({ imports: [DsAgentCard, DsAgentCardIcon, DsAvatar, DsHoverCard, DsHoverCardTrigger, LiveAgentCard] })],
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Agent Card** ([open in Figma](${FIGMA_URL})) for Angular: \`<section dsAgentCard>\` with the same markup and \`ds-agent-card\` classes as the React AgentCard. \`name\`, \`role\`, \`[status]\` (with \`[tasks]\`, \`pausedBy\`, \`statusText\` and \`note\`), \`[tools]\` with their logos in \`<ng-template dsAgentCardIcon="calendar">\` (\`agent\` for the tile), \`[figures]\` and \`asksFirst\`. \`viewActivityButton\` and \`assignButton\` show the buttons behind \`(viewActivity)\` and \`(assign)\`; Assign task waits while the agent is paused or offline. \`size="sm"\` is the hover card of an @mention: put it in \`<span dsHoverCard contentClass="ds-agent-card__popover">\`.`,
      },
    },
  },
} satisfies Meta;

export default meta;

const props = (state: FrontDeskState) => ({ tools: TOOLS, figures: figures(1284), a: STATES[state] });
const story = (state: FrontDeskState): StoryObj => ({
  render: () => ({ props: props(state), template: `<div style="width: 380px;">${frontDesk('a')}</div>` }),
});

/** Assign task gives it work, which it finishes a few seconds later; pause it or take it offline and Assign task waits. */
export const Playground: StoryObj = {
  render: () => ({ template: `<div style="width: 380px;"><ds-live-agent-card /></div>` }),
};

/** Figma's Ready: what it does, what it can use, how it has done. */
export const Ready = story('ready');

/** Figma's Working: a spinner and how many tasks. */
export const Working = story('working');

/** Figma's Paused: who paused it; Assign task waits. */
export const Paused = story('paused');

/** Figma's Offline: since when; its tools dim. */
export const Offline = story('offline');

/** Figma's Hover card: rest the pointer on the @mention, or tab to it, for the small card. */
export const HoverCard: StoryObj = {
  render: () => ({ props: { tools: TOOLS }, template: `<div style="width: 380px; padding-bottom: 160px;">${mentionThread('false')}</div>` }),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => {
    const scheme = (name: string) => `
      <div data-ds-brand="theme-1" data-ds-scheme="${name}" style="background: var(--ds-background); padding: 24px; display: grid; grid-template-columns: repeat(2, 380px); gap: 40px; align-items: start;">
        ${frontDesk('a')}
        <div style="padding-bottom: 160px;">${mentionThread('true')}</div>
      </div>`;
    return { props: props('working'), template: `<div style="display: grid;">${scheme('light')}${scheme('dark')}</div>` };
  },
};
