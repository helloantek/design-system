import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { DsAvatar } from '../avatar/avatar';
import { riCalendarLine, riCalendarLineHidden } from '../internal/remix';
import { DsAgentDock, DsLivePill, type AgentDockAgent, type LivePillState } from './agent-dock';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=8377-18749';

// Figma's Agent Dock frames (copied from ds-react's AgentDock.fixtures.tsx).
const AGENTS: AgentDockAgent[] = [
  { id: 'invoice', name: 'Invoice agent', status: 'waiting', step: 'Pay £555.00 to Northwind Trade today?', time: 'now' },
  { id: 'research', name: 'Research agent', status: 'running', step: 'Reading 21 of 34 sources', progress: 0.62, shimmer: true },
  { id: 'inbox', name: 'Inbox triage', status: 'running', step: 'Sorting 40 new emails', progress: 0.2 },
  { id: 'release', name: 'Release notes', status: 'done', step: 'Draft ready for v2.80', time: '2 min ago' },
  { id: 'crm', name: 'CRM sync', status: 'failed', step: 'HubSpot sign-in expired', time: '5 min ago' },
];
const FOLDED: AgentDockAgent[] = [AGENTS[0], AGENTS[1], AGENTS[2], { id: 'release', name: 'Release notes', status: 'running', step: 'Writing the draft', progress: 0.74 }];
const APPROVED: AgentDockAgent[] = [
  { id: 'invoice', name: 'Invoice agent', status: 'running', step: 'Paying Northwind Trade', progress: 0.8, shimmer: true },
  { id: 'research', name: 'Research agent', status: 'running', step: 'Reading 25 of 34 sources', progress: 0.74 },
  { id: 'inbox', name: 'Inbox triage', status: 'done', step: '40 emails sorted into 5 folders', time: 'now' },
];
const TASK = "Move Thursday's visits to Friday";
const STEPS = ['Find the 3 visits on Thursday', 'Ask patients for a Friday slot', 'Book the new times and send texts'];

const CORNER = 'align-items: flex-end; background: var(--ds-muted); border-radius: var(--ds-radius-xl); box-sizing: border-box; display: flex; height: 160px; justify-content: flex-end; padding: 16px; width: 400px;';
const HEADER = 'align-items: center; background: var(--ds-card); border-radius: var(--ds-radius-xl); box-shadow: inset 0 0 0 1px var(--ds-border); box-sizing: border-box; color: var(--ds-foreground); display: flex; gap: 12px; padding: 9px 17px; width: 600px;';
const TITLE = 'font-family: var(--ds-font-sans); font-size: var(--ds-text-sm); font-weight: var(--ds-font-weight-medium); letter-spacing: -0.005em; line-height: var(--ds-text-sm--line-height);';
const header = (pill: string) =>
  `<div style="${HEADER}">${riCalendarLineHidden.replace('<svg ', '<svg style="flex: 0 0 auto; height: 20px; width: 20px;" ')}<span style="${TITLE}">Clinic schedule</span><span style="flex: 1 1 0px;"></span>${pill}<span style="flex: 1 1 0px;"></span><span dsAvatar initials="RP" name="Riley Park"></span></div>`;
const pill = (moment: 'running' | 'open' | 'done') =>
  `<div style="${moment === 'open' ? 'height: 315px; ' : ''}width: 600px;">${header(
    `<div dsLivePill agent="Front Desk" activity="Moving 3 visits" [task]="task" [steps]="steps" [current]="1" started="Front Desk · started 10:42" state="${moment === 'done' ? 'done' : 'running'}" result="3 visits moved"${moment === 'open' ? ' [expanded]="true"' : ''}>${riCalendarLine}</div>`,
  )}</div>`;
const dock = (moment: 'folded' | 'open' | 'approved') =>
  moment === 'folded' ? `<div style="${CORNER}"><div dsAgentDock [agents]="folded"></div></div>` : `<div dsAgentDock [agents]="${moment === 'open' ? 'agents' : 'approved'}" [open]="true"></div>`;
const props = { agents: AGENTS, folded: FOLDED, approved: APPROVED, steps: STEPS, task: TASK };

/** The dock live: agents move along; Approve lets the invoice agent pay, Retry runs CRM sync again, Clear done clears. */
@Component({
  selector: 'ds-live-agent-dock',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsAgentDock],
  styles: ':host { display: contents; }',
  template: `<div style="${CORNER}"><div dsAgentDock [agents]="agents()" (approve)="set($event, approved)" (deny)="set($event, denied)" (retry)="set($event, retried)" (clearDone)="clear()"></div></div>`,
})
class LiveAgentDock {
  protected readonly agents = signal<AgentDockAgent[]>(AGENTS);
  protected readonly approved: Partial<AgentDockAgent> = { status: 'running', step: 'Paying Northwind Trade', progress: 0.7, shimmer: true };
  protected readonly denied: Partial<AgentDockAgent> = { status: 'done', step: 'Payment skipped', time: 'now' };
  protected readonly retried: Partial<AgentDockAgent> = { status: 'running', step: 'Signing in to HubSpot', progress: 0.1, shimmer: true };

  constructor() {
    const timer = setInterval(
      () =>
        this.agents.update((list) =>
          list.map((a): AgentDockAgent => {
            if (a.status !== 'running') return { ...a, shimmer: false };
            const progress = Math.min(1, (a.progress ?? 0) + 0.06);
            if (progress >= 1) return { ...a, status: 'done', progress: undefined, shimmer: false, time: 'now', step: a.id === 'invoice' ? 'Paid £555.00 to Northwind Trade' : a.id === 'crm' ? 'HubSpot synced' : 'Finished' };
            return { ...a, progress, shimmer: a.id === 'research' || a.id === 'invoice' };
          }),
        ),
      1000,
    );
    inject(DestroyRef).onDestroy(() => clearInterval(timer));
  }

  protected set(id: string, patch: Partial<AgentDockAgent>) {
    this.agents.update((list) => list.map((a) => (a.id === id ? { ...a, ...patch } : a)));
  }

  protected clear() {
    this.agents.update((list) => list.filter((a) => a.status !== 'done' && a.status !== 'failed'));
  }
}

/** The Live Pill live: the agent works through the steps; Stop ends it, Undo starts it again. */
@Component({
  selector: 'ds-live-live-pill',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsAvatar, DsLivePill],
  styles: ':host { display: contents; }',
  template: `<div style="height: 315px; width: 600px;">${header(
    `<div dsLivePill agent="Front Desk" activity="Moving 3 visits" [task]="task" [steps]="steps" [current]="current()" started="Front Desk · started 10:42" [state]="state()" [result]="result()" (stop)="halt()" (undo)="restart()">${riCalendarLine}</div>`,
  )}</div>`,
})
class LiveLivePill {
  protected readonly steps = STEPS;
  protected readonly task = TASK;
  protected readonly current = signal(0);
  protected readonly state = signal<LivePillState>('running');
  protected readonly result = computed(() => (this.state() === 'done' ? '3 visits moved' : `Stopped after ${this.current()} of ${STEPS.length}`));
  private timer?: ReturnType<typeof setTimeout>;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
    this.next();
  }

  private next() {
    this.timer = setTimeout(() => {
      if (this.state() !== 'running') return;
      if (this.current() + 1 >= STEPS.length) this.state.set('done');
      else {
        this.current.update((n) => n + 1);
        this.next();
      }
    }, 2500);
  }

  protected halt() {
    clearTimeout(this.timer);
    this.state.set('stopped');
  }

  protected restart() {
    this.current.set(0);
    this.state.set('running');
    this.next();
  }
}

const meta: Meta = {
  title: 'Patterns/Agent Dock',
  decorators: [moduleMetadata({ imports: [DsAgentDock, DsLivePill, DsAvatar, LiveAgentDock, LiveLivePill] })],
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Agent Dock** ([open in Figma](${FIGMA_URL})): background agents gathered in a corner, on a native \`<div dsAgentDock>\`, and the **Live Pill** for one agent's run in an app header, on \`<div dsLivePill>\`.

**dsAgentDock** takes the \`agents\` (\`id\`, \`name\`, \`status\`: \`running\`, \`waiting\`, \`done\` or \`failed\`, its \`step\`, \`progress\` while it runs, \`time\` otherwise, \`shimmer\` when the step just changed). Folded it is a pill with a ring per agent that needs you or runs and a count; the pill opens the list (\`[(open)]\`) and focus moves to Collapse; Escape folds it. What needs you comes first (\`agentDockOrder\`): Approve and Deny (\`(approve)\`, \`(deny)\`), Open (\`(openAgent)\`), Retry (\`(retry)\`) and Clear done (\`(clearDone)\`).

**dsLivePill** shows the \`agent\`, its \`activity\` and how far it got (\`steps\`, \`current\`); its content is the glyph. It opens a card (\`[(expanded)]\`) with the \`task\`, the steps, a progress bar, Stop (\`(stop)\`), Hide and Open run (\`(openRun)\`); Escape, Hide or a press outside closes it. When the run ends (\`state\` \`done\` or \`stopped\`) it shows the \`result\` with Undo (\`(undo)\`).

**When to use:** agents that keep working while people do other things, and that sometimes need an answer.
**When not to use:** a full run history or a fleet of agents (use Agent Monitor or Agent Fleet), or a single run the person is watching (use Agent Plan).`,
      },
    },
  },
};

export default meta;

/** Agents move along; the pill opens the list; Approve, Deny, Retry and Clear done work. */
export const Playground: StoryObj = {
  render: () => ({ template: '<ds-live-agent-dock />' }),
};

/** Figma's Folded: rings and a count in a corner. */
export const Folded: StoryObj = {
  render: () => ({ props, template: dock('folded') }),
};

/** Figma's Open: each agent with its step; what needs you first. */
export const Open: StoryObj = {
  render: () => ({ props, template: dock('open') }),
};

/** Figma's Approved: the rows re-sort, a finished ring turns into a check. */
export const Approved: StoryObj = {
  render: () => ({ props, template: dock('approved') }),
};

/** The Live Pill live: the agent works through its steps; the pill opens the card; Stop ends it, Undo starts again. */
export const LivePillPlayground: StoryObj = {
  name: 'Live Pill · Playground',
  render: () => ({ template: '<ds-live-live-pill />' }),
};

/** Figma's Live Pill · Running: the agent and what it does, at a fixed width. */
export const LivePillRunning: StoryObj = {
  name: 'Live Pill · Running',
  render: () => ({ props, template: pill('running') }),
};

/** Figma's Live Pill · Open: steps, progress, Stop, Hide, Open run. */
export const LivePillOpen: StoryObj = {
  name: 'Live Pill · Open',
  render: () => ({ props, template: pill('open') }),
};

/** Figma's Live Pill · Done: the result with Undo. */
export const LivePillDone: StoryObj = {
  name: 'Live Pill · Done',
  render: () => ({ props, template: pill('done') }),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => {
    const scheme = (name: string) =>
      `<div data-ds-brand="theme-1" data-ds-scheme="${name}" style="background: var(--ds-background); padding: 24px; display: grid; grid-template-columns: 400px 600px; gap: 40px; align-items: start;">${dock('open')}${pill('open')}</div>`;
    return { props, template: `<div style="display: grid;">${scheme('light')}${scheme('dark')}</div>` };
  },
};
