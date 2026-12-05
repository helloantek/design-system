import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { computed, signal } from '@angular/core';
import { DsAgentMonitor, DsAgentMonitorIcon, type AgentMonitorAsk, type AgentMonitorNow, type AgentMonitorStatus, type AgentMonitorStep } from './agent-monitor';
import { riDriveFill, riGithubFill, riSlackFill, riTerminalBoxLine, riTrelloFill } from '../internal/remix';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6150-3218';

const meta = {
  title: 'Patterns/Agent Monitor',
  decorators: [moduleMetadata({ imports: [DsAgentMonitor, DsAgentMonitorIcon] })],
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Agent Monitor** ([open in Figma](${FIGMA_URL})) for Angular: \`<section dsAgentMonitor>\` with the same markup and \`ds-agent-monitor\` classes as the React AgentMonitor. Who it is (\`name\`, \`description\`), the bill (\`cost\`), the \`status\`; the well (\`[now]\`), the time strip and the last \`shownSteps\` of \`[steps]\`, each opening its details; \`[ask]\` with Decline (Esc, \`(decline)\`) and Allow (Enter, \`(allow)\`). The footer emits \`(pause)\`, \`(resume)\`, \`(cancel)\`, \`(retry)\`, \`(runAgain)\` and \`(log)\`; \`[(open)]\` folds it into a bar. Tool logos: \`<ng-template dsAgentMonitorIcon="GitHub">\`.`,
      },
    },
  },
} satisfies Meta;

export default meta;

// min(380px, calc(100vw - 32px)), written as the CSSOM serialises React's inline style.
const WIDTH = 'style="width: min(380px, -32px + 100vw);"';

const ICONS = `
  <ng-template dsAgentMonitorIcon="GitHub">${riGithubFill}</ng-template>
  <ng-template dsAgentMonitorIcon="Trello">${riTrelloFill}</ng-template>
  <ng-template dsAgentMonitorIcon="Terminal">${riTerminalBoxLine}</ng-template>
  <ng-template dsAgentMonitorIcon="Google Drive">${riDriveFill}</ng-template>
  <ng-template dsAgentMonitorIcon="Slack">${riSlackFill}</ng-template>`;
const AGENT = 'name="Release agent" description="Sonnet · design-system"';

const COLLECTED: AgentMonitorStep = { label: 'Collected 14 merged pull requests', tool: 'GitHub', time: '1.9s', seconds: 1.9, description: 'Listed the pull requests merged into main since v4.1.0.', detail: 'repo: helloantek/design-system · 14 PRs' };
const MATCHED: AgentMonitorStep = { label: 'Matched them to 6 cards', tool: 'Trello', time: '3.2s', seconds: 3.2, description: 'Linked each pull request to its card on the Design system board.', detail: 'board: Design system · 6 cards' };
const RAN: AgentMonitorStep = { label: 'Ran the changelog script', tool: 'Terminal', time: '12s', seconds: 12, description: 'Built the changelog from the changesets.', detail: 'npm run changeset version' };
const DRAFTED: AgentMonitorStep = { label: 'Drafted the release notes', tool: 'Google Drive', time: '58s', seconds: 58, description: 'Wrote the notes in the Releases folder.', detail: 'Releases/v4.2.0.gdoc' };
const PUBLISHED: AgentMonitorStep = { label: 'Published the release', tool: 'GitHub', time: '4.1s', seconds: 4.1, detail: 'v4.2.0 · latest' };
const POSTED: AgentMonitorStep = { label: 'Posted to #releases', tool: 'Slack', time: '0.8s', seconds: 0.8, detail: '#releases' };

const RUNNING_NOW: AgentMonitorNow = { label: 'Drafting the release notes', tool: 'Google Drive', clock: '0:42', seconds: 42 };
const RUNNING_STEPS = [COLLECTED, MATCHED, RAN];
const ASK: AgentMonitorAsk = { title: 'Ready to publish v4.2.0', tool: 'GitHub', command: 'gh release create v4.2.0 --latest' };
const ASK_NOW: AgentMonitorNow = { label: 'Publishing the release', tool: 'GitHub', seconds: 30 };
const ASK_STEPS = [COLLECTED, MATCHED, RAN, DRAFTED];
const PAUSED_NOW: AgentMonitorNow = { label: 'Paused before “Publish the release”', clock: '2:10', seconds: 42 };
const FINISHED_NOW: AgentMonitorNow = { label: 'v4.2.0 is live · 14 changes', clock: '4:52' };
const FINISHED_STEPS = [COLLECTED, MATCHED, RAN, DRAFTED, PUBLISHED, POSTED];
const FAILED_NOW: AgentMonitorNow = { label: 'Could not reach GitHub: the token has expired.', seconds: 20 };

const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

/** The React Playground's run: the clock counts, then it asks to publish. */
class Run {
  readonly tick = signal(36);
  readonly status = signal<AgentMonitorStatus>('running');
  readonly now = computed<AgentMonitorNow>(() => {
    const status = this.status();
    const tick = this.tick();
    return status === 'finished'
      ? FINISHED_NOW
      : status === 'failed'
        ? { label: 'Cancelled: nothing was published.', seconds: tick }
        : status === 'paused'
          ? { ...PAUSED_NOW, label: 'Paused while drafting the release notes', clock: clock(tick) }
          : { ...RUNNING_NOW, clock: clock(tick), seconds: tick };
  });
  readonly steps = computed(() => (this.status() === 'finished' ? FINISHED_STEPS : RUNNING_STEPS));
  readonly ask = ASK;

  constructor() {
    setInterval(() => {
      if (this.status() !== 'running') return;
      if (this.tick() >= 46) this.status.set('needs-you');
      else this.tick.update((n) => n + 1);
    }, 1000);
  }

  restart() {
    this.tick.set(36);
    this.status.set('running');
  }
}

/** A run that plays itself: the clock counts, then it asks to publish. Pause, Resume, Cancel, Allow or Decline. */
export const Playground: StoryObj = {
  render: () => ({
    props: { run: new Run() },
    template: `<section dsAgentMonitor ${WIDTH} ${AGENT} [cost]="run.status() === 'finished' ? '$0.06' : '$0.04'" [status]="run.status()" [now]="run.now()" [ask]="run.ask" allowLabel="Publish" [steps]="run.steps()" [progress]="run.status() === 'finished' ? '6 / 6' : '4 / 6'" (pause)="run.status.set('paused')" (resume)="run.status.set('running')" (cancel)="run.status.set('failed')" (decline)="run.status.set('failed')" (allow)="run.status.set('finished')" (retry)="run.restart()" (runAgain)="run.restart()">${ICONS}</section>`,
  }),
};

/** Figma "Running": the step it is on, its clock, where the time went. */
export const Running: StoryObj = {
  render: () => ({ props: { now: RUNNING_NOW, steps: RUNNING_STEPS }, template: `<section dsAgentMonitor ${WIDTH} ${AGENT} cost="$0.04" [now]="now" [steps]="steps" progress="4 / 6">${ICONS}</section>` }),
};

/** Figma "Needs you": the exact command; Esc or Decline declines, Enter or Allow allows. */
export const NeedsYou: StoryObj = {
  render: () => {
    const answer = signal<'allowed' | 'declined' | null>(null);
    const status = computed<AgentMonitorStatus>(() => (answer() === null ? 'needs-you' : answer() === 'allowed' ? 'running' : 'failed'));
    const now = computed<AgentMonitorNow>(() => (answer() === 'declined' ? { label: 'You declined: nothing was published.', seconds: 30 } : { ...ASK_NOW, clock: '0:01' }));
    return {
      props: { answer, status, now, ask: ASK, steps: ASK_STEPS },
      template: `<section dsAgentMonitor ${WIDTH} ${AGENT} cost="$0.05" [status]="status()" [now]="now()" [ask]="ask" [steps]="steps" progress="5 / 6" (allow)="answer.set('allowed')" (decline)="answer.set('declined')">${ICONS}</section>`,
    };
  },
};

/** Figma "Paused": the clock shows how long it has waited. */
export const Paused: StoryObj = {
  render: () => ({ props: { now: PAUSED_NOW, steps: RUNNING_STEPS }, template: `<section dsAgentMonitor ${WIDTH} ${AGENT} cost="$0.04" status="paused" [now]="now" [steps]="steps" progress="4 / 6">${ICONS}</section>` }),
};

/** Figma "Finished": the outcome in one line and the total time. */
export const Finished: StoryObj = {
  render: () => ({ props: { now: FINISHED_NOW, steps: FINISHED_STEPS }, template: `<section dsAgentMonitor ${WIDTH} ${AGENT} cost="$0.06" status="finished" [now]="now" [steps]="steps" progress="6 / 6">${ICONS}</section>` }),
};

/** Figma "Failed": why, in words, and Retry. */
export const Failed: StoryObj = {
  render: () => ({ props: { now: FAILED_NOW, steps: RUNNING_STEPS }, template: `<section dsAgentMonitor ${WIDTH} ${AGENT} cost="$0.05" status="failed" [now]="now" [steps]="steps" progress="5 / 6">${ICONS}</section>` }),
};

/** Figma "Step details": a click on a step (or its segment of the strip) opens what it did. */
export const StepDetails: StoryObj = {
  render: () => ({ props: { now: RUNNING_NOW, steps: RUNNING_STEPS }, template: `<section dsAgentMonitor ${WIDTH} ${AGENT} cost="$0.04" [now]="now" [steps]="steps" progress="4 / 6" [openStep]="1">${ICONS}</section>` }),
};

/** Figma "Folded": a bar with the step, the tools it has used, its clock and the bill; the chevron opens it. */
export const Folded: StoryObj = {
  render: () => ({ props: { now: RUNNING_NOW, steps: RUNNING_STEPS }, template: `<section dsAgentMonitor ${WIDTH} ${AGENT} cost="$0.04" [now]="now" [steps]="steps" progress="4 / 6" [open]="false">${ICONS}</section>` }),
};

/** Light and Dark, driven only by tokens. */
export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    props: { schemes: ['light', 'dark'], ask: ASK, askSteps: ASK_STEPS, finishedNow: FINISHED_NOW, finishedSteps: FINISHED_STEPS, failedNow: FAILED_NOW, steps: RUNNING_STEPS },
    template: `<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(360px, 1fr));">
      @for (scheme of schemes; track scheme) {
        <div data-ds-brand="theme-1" [attr.data-ds-scheme]="scheme" style="background: var(--ds-background); padding: 24px; display: grid; gap: 16px; justify-items: start;">
          <section dsAgentMonitor ${WIDTH} name="Release agent ({{ scheme }})" description="Sonnet · design-system" cost="$0.05" status="needs-you" [ask]="ask" [steps]="askSteps" progress="5 / 6">${ICONS}</section>
          <section dsAgentMonitor ${WIDTH} name="Release agent ({{ scheme }}, finished)" description="Sonnet · design-system" cost="$0.06" status="finished" [now]="finishedNow" [steps]="finishedSteps" progress="6 / 6">${ICONS}</section>
          <section dsAgentMonitor ${WIDTH} name="Release agent ({{ scheme }}, failed)" description="Sonnet · design-system" cost="$0.05" status="failed" [now]="failedNow" [steps]="steps" progress="5 / 6">${ICONS}</section>
        </div>
      }
    </div>`,
  }),
};
