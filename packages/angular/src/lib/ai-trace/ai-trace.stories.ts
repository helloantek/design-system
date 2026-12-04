import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { signal } from '@angular/core';
import { DsButton } from '../button/button';
import { DsFileIcon } from '../file-icon/file-icon';
import { DsIcon, DsLeadingIcon, DsTrailingIcon } from '../slots/slots';
import { remix } from '../fixtures';
import { DsTrace, DsTraceCode, DsTraceCollapsible, DsTraceLine, type TraceStatus } from './ai-trace';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=3030-2';

const meta = {
  title: 'Components/AI Trace',
  decorators: [moduleMetadata({ imports: [DsTrace, DsTraceLine, DsTraceCollapsible, DsTraceCode, DsIcon, DsTrailingIcon, DsLeadingIcon, DsButton, DsFileIcon] })],
  parameters: {
    docs: {
      description: {
        component: `Implements the Sort UI 2.0 **Trace Line**, **Trace Content** and **Trace** ([open in Figma](${FIGMA_URL})) for Angular, with the same markup and \`ds-trace\` classes as the React components. \`<div dsTraceLine>\` is a step (\`status\` \`done\` · \`running\` · \`error\` · \`pending\`, an icon marked \`dsIcon\`, a \`description\` and an icon marked \`dsTrailingIcon\`); on an \`<a>\` it is a link, on a \`<button>\` it acts. \`<div dsTraceCollapsible>\` is Type=Trigger: a button that opens its **Trace Content** (\`title\`, \`[(open)]\`). \`<div dsTrace>\` stacks them 8 px apart; \`<pre dsTraceCode>\` shows command output. Running, failed and pending steps say so to assistive technology (\`statusLabel\`).`,
      },
    },
  },
} satisfies Meta;

export default meta;

// min(480px, calc(100vw - 32px)), as the CSSOM serialises React's inline style.
const WIDTH = 'width: min(480px, -32px + 100vw);';
const icon = (name: Parameters<typeof remix>[0]) => remix(name, 'dsIcon');
const arrow = remix('arrowRightUp', 'dsTrailingIcon');

type PlaygroundArgs = { title: string; status: TraceStatus; type: 'line' | 'trigger' | 'link'; description: string; icon: boolean };

export const Playground: StoryObj<PlaygroundArgs> = {
  args: { title: 'Searched for minimumReleaseAge', status: 'done', type: 'line', description: '8 results', icon: true },
  argTypes: {
    title: { name: 'Title' },
    status: { name: 'Status', control: 'inline-radio', options: ['done', 'running', 'error', 'pending'] },
    type: { name: 'Type', control: 'inline-radio', options: ['line', 'trigger', 'link'] },
    description: { name: 'Description text', description: 'Empty hides it' },
    icon: { name: 'Icon' },
  },
  render: (args) => ({
    props: { ...args, desc: args.description || undefined },
    template: `<div style="${WIDTH}">
      @if (type === 'trigger') {
        <div dsTraceCollapsible [title]="title" [status]="status" [description]="desc" [open]="true">@if (icon) {${icon('search')}}<p>Found 2 matches in packages/web/package.json and pnpm-workspace.yaml.</p></div>
      } @else if (type === 'link') {
        <a dsTraceLine href="https://pnpm.io/settings" target="_blank" [status]="status" [description]="desc">@if (icon) {${icon('search')}}${arrow}{{ title }}</a>
      } @else {
        <div dsTraceLine [status]="status" [description]="desc">@if (icon) {${icon('search')}}{{ title }}</div>
      }
    </div>`,
  }),
};

/** Figma demo "Demo": three steps and an open command with its output. */
export const Demo: StoryObj = {
  render: () => ({
    template: `<div dsTrace style="${WIDTH}">
      <div dsTraceLine>${icon('brain')}Thought for 8s</div>
      <div dsTraceLine description="8 results">${icon('global')}Searched the web</div>
      <div dsTraceLine>${icon('file')}Read 3 pages</div>
      <div dsTraceCollapsible title="Ran pnpm test" description="14s" [open]="true">${icon('terminal')}<pre dsTraceCode>{{ output }}</pre></div>
    </div>`,
    props: { output: 'Packages: +412\nProgress: resolved 412, reused 398, downloaded 14\nDone in 8.7s' },
  }),
};

/** Figma demo "Line": one step. */
export const Line: StoryObj = {
  render: () => ({ template: `<div dsTraceLine>${icon('gitBranch')}Created branch fix/frozen-lockfile</div>` }),
};

const STATUS_LINES = `<div dsTraceLine>${icon('terminal')}Ran pnpm install</div>
      <div dsTraceLine status="error">${icon('errorWarning')}Failed to start the dev server</div>
      <div dsTraceLine status="running">${icon('terminal')}Running the test suite</div>
      <div dsTraceLine status="pending">${icon('checkboxBlankCircle')}Deploy a preview</div>`;

/** Figma demo "Status": done, failed, running and pending. */
export const Status: StoryObj = {
  render: () => ({ template: `<div dsTrace style="${WIDTH}">${STATUS_LINES}</div>` }),
};

/** Figma demo "Description": a diff count, a duration, a result count. */
export const Description: StoryObj = {
  render: () => ({
    template: `<div dsTrace style="${WIDTH}">
      <div dsTraceLine description="+48 −12">${icon('pencil')}Edited package.json</div>
      <div dsTraceLine description="14s">${icon('terminal')}Ran pnpm test</div>
      <div dsTraceLine description="8 results">${icon('global')}Searched the web</div>
    </div>`,
  }),
};

/** Figma demo "Collapsible": a command that opens to show its output. */
export const Collapsible: StoryObj = {
  render: () => ({
    template: `<div style="${WIDTH}"><div dsTraceCollapsible title="Ran node --version" [open]="true">${icon('terminal')}<pre dsTraceCode>v22.11.0</pre></div></div>`,
  }),
};

/** Figma demo "Link": a step that opens what it read. */
export const Link: StoryObj = {
  render: () => ({
    template: `<a dsTraceLine href="https://base-ui.com/react/overview/quick-start" target="_blank">${icon('bookOpen')}${arrow}Read the Base UI install guide</a>`,
  }),
};

/** Figma demo "Web search": a search, then the sources it read, each a link. */
export const WebSearch: StoryObj = {
  render: () => ({
    props: {
      sources: [
        ['Settings (.npmrc)', 'pnpm.io', 'https://pnpm.io/settings'],
        ['Previous releases', 'nodejs.org', 'https://nodejs.org/en/about/previous-releases'],
        ['Releases', 'github.com', 'https://github.com/pnpm/pnpm/releases'],
      ],
    },
    template: `<div dsTrace style="${WIDTH}">
      <div dsTraceLine>${icon('search')}Searched for pnpm minimumReleaseAge</div>
      <div dsTraceCollapsible title="Read 3 sources" [open]="true">${icon('global')}
        @for (s of sources; track s[2]) {
          <a dsTraceLine [description]="s[1]" [href]="s[2]" target="_blank">${arrow}{{ s[0] }}</a>
        }
      </div>
    </div>`,
  }),
};

/** Steps that appear over time, for the demos with a Replay button; they start after a second, as in React. */
function timeline(steps: number, interval: number) {
  const step = signal(0);
  let timer: ReturnType<typeof setInterval> | undefined;
  let delay: ReturnType<typeof setTimeout> | undefined;
  const start = () => {
    clearInterval(timer);
    clearTimeout(delay);
    step.set(0);
    delay = setTimeout(() => {
      timer = setInterval(() => (step() >= steps ? clearInterval(timer) : step.update((s) => s + 1)), interval);
    }, 1000);
  };
  start();
  return { step, replay: start };
}

const REASONING =
  'The bug only shows on a fresh install, so the lockfile is the first suspect. The CI log says the frozen lockfile no longer matches package.json. Someone bumped a dependency without running install, so the fix is to regenerate the lockfile and commit it with the bump.';

/** Figma demo "Streaming reasoning": the thought streams in while the title sweeps, then settles as "Thought for 6s". */
export const StreamingReasoning: StoryObj = {
  render: () => {
    const words = REASONING.split(' ');
    const { step, replay } = timeline(words.length, 60);
    return {
      props: { step, replay, total: words.length, text: () => words.slice(0, step()).join(' ') },
      template: `<div style="display: grid; gap: 24px; ${WIDTH}">
        <div dsTraceCollapsible [status]="step() >= total ? 'done' : 'running'" [title]="step() >= total ? 'Thought for 6s' : 'Thinking'" [open]="true">${icon('brain')}<p style="color: var(--ds-foreground);" aria-live="off">{{ text() }}</p></div>
        <button dsButton variant="outline" size="sm" style="justify-self: start;" (click)="replay()">Replay</button>
      </div>`,
    };
  },
};

const TOOL_CALLS = [
  { icon: 'file', running: 'Reading src/cart.ts', done: 'Read src/cart.ts', description: '214 lines' },
  { icon: 'pencil', running: 'Editing src/cart.ts', done: 'Edited src/cart.ts', description: '+12 −3' },
  { icon: 'terminal', running: 'Running pnpm test', done: 'Ran pnpm test', description: '38 passed · 11s' },
];

/** Figma demo "Tool calls": each call runs, then shows what it did. */
export const ToolCalls: StoryObj = {
  render: () => {
    const { step, replay } = timeline(TOOL_CALLS.length * 2, 700);
    return {
      props: { step, replay, calls: TOOL_CALLS, shown: () => TOOL_CALLS.slice(0, Math.ceil(step() / 2)) },
      template: `<div style="display: grid; gap: 24px; ${WIDTH}">
        <div dsTrace [attr.aria-busy]="step() < calls.length * 2">
          @for (c of shown(); track c.done; let i = $index) {
            <div dsTraceLine [status]="step() >= (i + 1) * 2 ? 'done' : 'running'" [description]="step() >= (i + 1) * 2 ? c.description : undefined">
              @switch (c.icon) {
                @case ('file') {${icon('file')}}
                @case ('pencil') {${icon('pencil')}}
                @default {${icon('terminal')}}
              }{{ step() >= (i + 1) * 2 ? c.done : c.running }}
            </div>
          }
        </div>
        <button dsButton variant="outline" size="sm" style="justify-self: start;" (click)="replay()">Replay</button>
      </div>`,
    };
  },
};

const PLAN = ['Find where the discount is applied', 'Round the total after the discount', 'Add a test for a 15% coupon', 'Run the test suite'];

/** Figma demo "Plan": a checklist that fills in as the agent works through it. */
export const Plan: StoryObj = {
  render: () => {
    const { step, replay } = timeline(PLAN.length + 1, 900);
    const doneCount = () => Math.max(0, Math.min(PLAN.length, step() - 1));
    const status = (i: number): TraceStatus => (i < doneCount() ? 'done' : i === doneCount() && step() > 0 ? 'running' : 'pending');
    return {
      props: { replay, plan: PLAN, doneCount, status },
      template: `<div style="display: grid; gap: 24px; ${WIDTH}">
        <div dsTraceCollapsible title="Plan" [description]="doneCount() + ' of ' + plan.length + ' done'" [open]="true">${icon('listCheck2')}
          @for (item of plan; track item; let i = $index) {
            <div dsTraceLine [status]="status(i)">@if (status(i) === 'done') {${icon('checkboxCircle')}} @else {${icon('checkboxBlankCircle')}}{{ item }}</div>
          }
        </div>
        <button dsButton variant="outline" size="sm" style="justify-self: start;" (click)="replay()">Replay</button>
      </div>`,
    };
  },
};

/** Figma demo "Deep research": planned, searching, then reading and writing, step by step. */
export const DeepResearch: StoryObj = {
  render: () => {
    const { step, replay } = timeline(4, 1200);
    const status = (i: number): TraceStatus => (i < step() ? 'done' : i === step() ? 'running' : 'pending');
    return {
      props: { step, replay, status },
      template: `<div style="display: grid; gap: 24px; ${WIDTH}">
        <div dsTrace>
          <div dsTraceLine [status]="status(0)">${icon('searchEye')}Planned 5 questions</div>
          <div dsTraceLine [status]="status(1)" description="21 sources">${icon('global')}{{ step() > 1 ? 'Searched the web' : 'Searching the web' }}</div>
          <div dsTraceLine [status]="status(2)">${icon('bookOpen')}{{ step() > 2 ? 'Read sources' : 'Reading sources' }}</div>
          <div dsTraceLine [status]="status(3)">${icon('quillPen')}{{ step() > 3 ? 'Wrote the report' : 'Writing the report' }}</div>
        </div>
        <button dsButton variant="outline" size="sm" style="justify-self: start;" (click)="replay()">${remix('resetLeft', 'dsLeadingIcon')}Reset</button>
      </div>`,
    };
  },
};

/** Figma demo "Code interpreter": the code, its output and the answer it led to. */
export const CodeInterpreter: StoryObj = {
  render: () => ({
    props: {
      code: 'df = pd.read_csv("signups.csv")\nweekly = df.resample("W", on="date").size()\nweekly.pct_change().tail(4).round(3)',
      output: '2026-09-21    0.041\n2026-09-28    0.112\n2026-10-05   -0.018\n2026-10-12    0.236',
    },
    template: `<div style="display: grid; gap: 12px; ${WIDTH}">
      <div dsTraceCollapsible title="Analyzed signups.csv" description="14s" [open]="true">${icon('terminal')}<pre dsTraceCode>{{ code }}</pre><pre dsTraceCode>{{ output }}</pre></div>
      <p style="margin: 0px; color: var(--ds-foreground); font-family: var(--ds-font-sans); font-size: 14px; line-height: 20px;">Signups grew 24% last week, the biggest jump this quarter — right after the pricing page went live.</p>
    </div>`,
  }),
};

/** Figma demo "Files": files the agent read, and one it could not. */
export const Files: StoryObj = {
  render: () => ({
    template: `<div dsTrace style="${WIDTH}">
      <div dsTraceLine description="18 pages"><svg dsFileIcon dsIcon variant="pdf"></svg>Read quarterly-report.pdf</div>
      <div dsTraceLine description="2,400 rows"><svg dsFileIcon dsIcon variant="spreadsheet"></svg>Read signups.csv</div>
      <div dsTraceLine status="error" description="no text found"><svg dsFileIcon dsIcon variant="image"></svg>Couldn't read whiteboard.png</div>
    </div>`,
  }),
};

/** Figma demo "Subagents": agents that ran in parallel, each with its own steps. */
export const Subagents: StoryObj = {
  render: () => ({
    template: `<div style="${WIDTH}">
      <div dsTraceCollapsible title="Ran 2 agents" [open]="true">${icon('robot2')}
        <div dsTraceCollapsible title="Explored the checkout flow" description="41s" [open]="true">
          <div dsTraceLine description="12 files">${icon('folderOpen')}Listed src/checkout</div>
          <div dsTraceLine description="88 lines">${icon('fileCode')}Read src/checkout/total.ts</div>
        </div>
        <div dsTraceCollapsible title="Looked for rounding bug" description="1m 3s" [open]="true">
          <div dsTraceLine description="9 matches">${icon('search')}Searched for Math.round</div>
          <div dsTraceLine description="54 lines">${icon('fileCode')}Read src/lib/money.ts</div>
        </div>
      </div>
    </div>`,
  }),
};

/** Light and Dark, driven only by tokens. */
export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    props: { schemes: ['light', 'dark'] },
    template: `<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));">
      @for (scheme of schemes; track scheme) {
        <div data-ds-brand="theme-1" [attr.data-ds-scheme]="scheme" style="padding: 24px; background: var(--ds-background);">
          <div dsTrace>
            <div dsTraceLine description="14s">${icon('terminal')}Ran pnpm install</div>
            <div dsTraceLine status="error">${icon('errorWarning')}Failed to start the dev server</div>
            <div dsTraceLine status="running">${icon('terminal')}Running the test suite</div>
            <div dsTraceLine status="pending">${icon('checkboxBlankCircle')}Deploy a preview</div>
            <div dsTraceCollapsible title="Ran node --version" [open]="true">${icon('terminal')}<pre dsTraceCode>v22.11.0</pre></div>
          </div>
        </div>
      }
    </div>`,
  }),
};
