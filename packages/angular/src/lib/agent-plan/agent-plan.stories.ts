import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { computed, signal } from '@angular/core';
import { DsAgentPlan, type AgentPlanStatus, type AgentPlanStep } from './agent-plan';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6150-3487';

const meta = {
  title: 'Patterns/Agent Plan',
  decorators: [moduleMetadata({ imports: [DsAgentPlan] })],
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Agent Plan** ([open in Figma](${FIGMA_URL})) for Angular: \`<section dsAgentPlan>\` with the same markup and \`ds-agent-plan\` classes as the React AgentPlan. What it is for (\`title\`), where it stands (\`summary\`, \`status\`), the steps (\`[(steps)]\`). In review a double-click (or Enter) on a name renames the step, its grip moves it (drag, or ArrowUp / ArrowDown), Remove and Add step change the list; Run plan (⌘↵) emits \`(run)\`. Failed: \`(retry)\` and \`stepAction\` (\`(stepActionClick)\`) with the step's id; the footer emits \`(cancel)\`, \`(pause)\`, \`(edit)\` and \`(runAgain)\`.`,
      },
    },
  },
} satisfies Meta;

export default meta;

// min(420px, calc(100vw - 32px)), written as the CSSOM serialises React's inline style.
const WIDTH = 'style="width: min(420px, -32px + 100vw);"';
const TITLE = 'Move the help center to the new domain';

const EXPORT: AgentPlanStep = {
  id: 'export',
  label: 'Export every article',
  description: '312 articles with their images',
  tool: 'drive.export',
};
const REWRITE: AgentPlanStep = {
  id: 'rewrite',
  label: 'Rewrite the internal links',
  description: 'help.old.io → support.acme.com',
  tool: 'links.rewrite',
};
const IMPORT: AgentPlanStep = {
  id: 'import',
  label: 'Import into the new help center',
  description: 'Keeps categories and authors',
  tool: 'cms.import',
};
const CHECK: AgentPlanStep = {
  id: 'check',
  label: 'Check for broken links',
  description: 'Every page, both languages',
  tool: 'links.check',
};
const TELL: AgentPlanStep = {
  id: 'tell',
  label: 'Tell the support team',
  description: 'A short note in #support',
  tool: 'slack.post',
};
const PLAN = [EXPORT, REWRITE, IMPORT, CHECK, TELL];
const RUNNING_PLAN: AgentPlanStep[] = [
  { ...EXPORT, status: 'done', time: '48s' },
  { ...REWRITE, status: 'done', time: '12s' },
  { ...IMPORT, status: 'running', activity: 'Importing', time: '1:02' },
  CHECK,
  TELL,
];
const FAILED_PLAN: AgentPlanStep[] = [
  { ...EXPORT, status: 'done', time: '48s' },
  { ...REWRITE, status: 'done', time: '12s' },
  { ...IMPORT, status: 'done', time: '2:40' },
  {
    ...CHECK,
    status: 'failed',
    time: '0:18',
    error: '14 links still point to help.old.io.',
  },
  TELL,
];
const DONE_PLAN: AgentPlanStep[] = [
  { ...EXPORT, status: 'done', time: '48s' },
  { ...REWRITE, status: 'done', time: '12s' },
  { ...IMPORT, status: 'done', time: '2:40' },
  { ...CHECK, status: 'done', time: '1:31' },
  { ...TELL, status: 'done', time: '2s' },
];

const clock = (s: number) => (s < 60 ? `${s}s` : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`);

/** The React Playground's run: each step runs for a few seconds; "Check for broken links" fails the first time. */
class Run {
  readonly plan = signal<AgentPlanStep[]>(PLAN);
  readonly status = signal<AgentPlanStatus>('review');
  readonly current = signal(0);
  readonly tick = signal(0);
  readonly times = signal<number[]>([]);
  private failedOnce = false;
  readonly shown = computed<AgentPlanStep[]>(() => {
    const status = this.status();
    const current = this.current();
    const tick = this.tick();
    const times = this.times();
    if (status === 'review') return this.plan();
    return this.plan().map((step, index) =>
      index < current || status === 'done'
        ? { ...step, status: 'done', time: clock(times[index] ?? 0) }
        : index === current && status === 'running'
        ? { ...step, status: 'running', activity: 'Working', time: clock(tick) }
        : index === current && status === 'failed'
        ? {
            ...step,
            status: 'failed',
            time: clock(tick),
            error: '14 links still point to help.old.io.',
          }
        : step
    );
  });
  readonly summary = computed(() => {
    const status = this.status();
    const total = this.times().reduce((a, b) => a + b, 0) + (status === 'done' ? 0 : this.tick());
    return status === 'review'
      ? `~${this.plan().length} min`
      : status === 'running'
      ? `Running · ${clock(total)}`
      : status === 'failed'
      ? `Stopped at step ${this.current() + 1}`
      : `Done in ${clock(total)}`;
  });

  constructor() {
    setInterval(() => {
      if (this.status() !== 'running') return;
      const step = this.plan()[this.current()];
      if (step?.id === 'check' && !this.failedOnce && this.tick() >= 1) {
        this.failedOnce = true;
        this.status.set('failed');
        return;
      }
      if (this.tick() < 2) {
        this.tick.update((n) => n + 1);
        return;
      }
      this.times.update((times) => [...times, this.tick() + 1]);
      this.tick.set(0);
      if (this.current() + 1 >= this.plan().length) this.status.set('done');
      this.current.update((n) => n + 1);
    }, 1000);
  }

  /** Keeps the plan when it is edited in review. */
  setSteps(steps: AgentPlanStep[]) {
    if (this.status() === 'review') this.plan.set(steps);
  }

  start(from = 0) {
    this.current.set(from);
    this.times.update((times) => times.slice(0, from));
    this.tick.set(0);
    this.status.set('running');
  }

  again() {
    this.failedOnce = false;
    this.start();
  }
}

/** Review the plan, change it, then Run plan (⌘↵); Retry from here goes on from the failed step. */
export const Playground: StoryObj = {
  render: () => ({
    props: { run: new Run(), title: TITLE },
    template: `<section dsAgentPlan ${WIDTH} [title]="title" [status]="run.status()" [summary]="run.summary()" [steps]="run.shown()" (stepsChange)="run.setSteps($event)" (run)="run.start()" (cancel)="run.status.set('review')" (pause)="run.status.set('review')" (retry)="run.start(run.current())" (edit)="run.status.set('review')" stepAction="Show links" (runAgain)="run.again()"></section>`,
  }),
};

/** Figma "Review": the plan before it runs; hover a step for its grip and Remove. */
export const Review: StoryObj = {
  render: () => ({
    props: { title: TITLE, steps: PLAN },
    template: `<section dsAgentPlan ${WIDTH} [title]="title" summary="~6 min" [steps]="steps"></section>`,
  }),
};

/** Figma "Edit": a step's name in an Input; Enter saves, Esc cancels. */
export const Edit: StoryObj = {
  render: () => ({
    props: {
      title: TITLE,
      steps: PLAN.map((s) => (s === IMPORT ? { ...s, label: 'Import into support.acme.com' } : s)),
    },
    template: `<section dsAgentPlan ${WIDTH} [title]="title" summary="~6 min" [steps]="steps" renaming="import"></section>`,
  }),
};

/** Figma "Running": done, running with what it is doing, still to do; each with its time. */
export const Running: StoryObj = {
  render: () => ({
    props: { title: TITLE, steps: RUNNING_PLAN },
    template: `<section dsAgentPlan ${WIDTH} [title]="title" status="running" summary="Running · 2:02" [steps]="steps"></section>`,
  }),
};

/** Figma "Failed": the step that stopped it says why, with Retry from here. */
export const Failed: StoryObj = {
  render: () => ({
    props: { title: TITLE, steps: FAILED_PLAN },
    template: `<section dsAgentPlan ${WIDTH} [title]="title" status="failed" summary="Stopped at step 4" [steps]="steps" stepAction="Show links"></section>`,
  }),
};

/** Figma "Done": one line per step, with its time. */
export const Done: StoryObj = {
  render: () => ({
    props: { title: TITLE, steps: DONE_PLAN },
    template: `<section dsAgentPlan ${WIDTH} [title]="title" status="done" summary="Done in 5:13" [steps]="steps"></section>`,
  }),
};

/** Light and Dark, driven only by tokens. */
export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    props: {
      schemes: ['light', 'dark'],
      title: TITLE,
      plan: PLAN,
      running: RUNNING_PLAN,
      failed: FAILED_PLAN,
      done: DONE_PLAN,
    },
    template: `<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));">
      @for (scheme of schemes; track scheme) {
        <div data-ds-brand="theme-1" [attr.data-ds-scheme]="scheme" style="background: var(--ds-background); padding: 24px; display: grid; gap: 16px; justify-items: start;">
          <section dsAgentPlan ${WIDTH} title="{{ title }} ({{ scheme }})" summary="~6 min" [steps]="plan"></section>
          <section dsAgentPlan ${WIDTH} title="{{ title }} ({{ scheme }}, running)" status="running" summary="Running · 2:02" [steps]="running"></section>
          <section dsAgentPlan ${WIDTH} title="{{ title }} ({{ scheme }}, failed)" status="failed" summary="Stopped at step 4" [steps]="failed" stepAction="Show links"></section>
          <section dsAgentPlan ${WIDTH} title="{{ title }} ({{ scheme }}, done)" status="done" summary="Done in 5:13" [steps]="done"></section>
        </div>
      }
    </div>`,
  }),
};
