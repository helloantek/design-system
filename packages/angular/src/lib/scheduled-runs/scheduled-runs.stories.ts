import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { autoPlace } from '@helloantek/ds-core';
import {
  riAttachmentLine,
  riChat3Line,
  riCheckLine,
  riClaudeFill,
  riDriveFill,
  riFileTextLine,
  riGeminiFill,
  riGitBranchLine,
  riGithubFill,
  riListUnordered,
  riNotionFill,
  riOpenaiFill,
  riSlackFill,
} from '../internal/remix';
import { DsScheduledRuns, DsScheduledRunsIcon, type ScheduleMode, type ScheduleNotice, type ScheduleSession, type ScheduleStat, type ScheduleTask } from './scheduled-runs';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6407-6989';

const meta = {
  title: 'Patterns/Scheduled Runs',
  decorators: [moduleMetadata({ imports: [DsScheduledRuns, DsScheduledRunsIcon] })],
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Scheduled Runs** ([open in Figma](${FIGMA_URL})) for Angular: \`<section dsScheduledRuns>\` with the same markup and \`ds-scheduled-runs\` classes as the React ScheduledRuns. Give it the \`[days]\`, \`[times]\`, \`[sessions]\` and \`[tasks]\` (icons as named \`<ng-template dsScheduledRunsIcon="…">\`s, \`[agents]\` by name too), \`[now]\` and a \`[notice]\`. \`[(mode)]\` is Auto or Manual and \`[(moving)]\` the task picked up and the session it is over; a drop emits \`(move)\`, the notice's button \`(noticeAction)\`.`,
      },
    },
  },
} satisfies Meta;

export default meta;

// The week drawn in Figma (Scheduled Runs, 6407:6989); the React stories' fixtures, with icons by name.
const ICONS = [
  ['claude', riClaudeFill],
  ['openai', riOpenaiFill],
  ['gemini', riGeminiFill],
  ['check', riCheckLine],
  ['branch', riGitBranchLine],
  ['file', riFileTextLine],
  ['chat', riChat3Line],
  ['attachment', riAttachmentLine],
  ['github', riGithubFill],
  ['list', riListUnordered],
  ['notion', riNotionFill],
  ['drive', riDriveFill],
  ['slack', riSlackFill],
]
  .map(([name, svg]) => `<ng-template dsScheduledRunsIcon="${name}">${svg}</ng-template>`)
  .join('');

const DAYS = ['Tue 27', 'Wed 28', 'Thu 29'];
const TIMES = ['07:00', '12:00', '17:00'];
const KEYS = ['tue', 'wed', 'thu'];
const HOURS = ['7', '12', '17'];
const SESSIONS: ScheduleSession[] = HOURS.flatMap((_, time) => KEYS.map((key, day) => ({ id: `${key}-${HOURS[time]}`, day, time, past: key === 'tue' && time === 0 })));
const NOW = 'tue-12';
const AGENTS = ['claude', 'openai', 'gemini'];

const tests = (n: number): ScheduleStat => ({ icon: 'check', count: n, label: `${n} tests` });
const branches = (n: number): ScheduleStat => ({ icon: 'branch', count: n, label: `${n} ${n === 1 ? 'branch' : 'branches'}` });
const files = (n: number): ScheduleStat => ({ icon: 'file', count: n, label: `${n} files` });
const messages = (n: number): ScheduleStat => ({ icon: 'chat', count: n, label: `${n} messages` });
const attachments = (n: number): ScheduleStat => ({ icon: 'attachment', count: n, label: `${n} attachments` });

const PLACED: ScheduleTask[] = [
  { id: 'react', title: 'Upgrade to React 19', icon: 'github', what: 'Claude Code · Bump every package', stats: [files(48), branches(1)], share: 30, session: 'tue-7' },
  { id: 'triage', title: 'Triage 120 issues', icon: 'list', what: 'Codex · Label, size and route', stats: [tests(120)], share: 25, session: 'wed-7' },
  { id: 'api', title: 'Public API reference', icon: 'notion', what: 'Codex · Every endpoint', stats: [files(38), attachments(52)], share: 45, session: 'wed-7' },
  { id: 'release', title: 'Ship the v3.0 release', icon: 'github', what: 'Claude Code · Changelog and tags', stats: [branches(14), files(22)], share: 60, session: 'thu-7' },
  { id: 'metrics', title: 'Q4 metrics report', icon: 'drive', what: 'Claude Code · Signups and churn', stats: [files(6), messages(3)], share: 40, session: 'tue-12' },
  { id: 'auth-1', title: 'Migrate auth', part: '1/2', icon: 'github', what: 'Claude Code · Move logins to PKCE', stats: [files(63)], share: 60, session: 'tue-12' },
  { id: 'auth-2', title: 'Migrate auth', part: '2/2', icon: 'github', what: 'Claude Code · Move logins to PKCE', stats: [files(63)], share: 80, session: 'tue-17' },
  { id: 'help', title: 'Rebuild help search', icon: 'notion', what: 'Gemini CLI · Index 340 articles', stats: [files(340)], share: 20, session: 'wed-17' },
];

const FLAKY: ScheduleTask = { id: 'flaky', title: 'Fix the flaky checkout suite', icon: 'github', what: 'Claude Code · 12 tests fail 1 in 20', stats: [tests(12), branches(1)], share: 35 };
const THEMES: ScheduleTask = { id: 'themes', title: 'Support themes for October', icon: 'slack', what: 'Gemini CLI · Cluster 480 tickets', stats: [messages(480)], share: 25 };
const BILLING: ScheduleTask = { id: 'billing', title: 'Split billing into a service', icon: 'github', what: 'Claude Code · Out of the monolith', stats: [files(112), branches(3)], share: 90 };
const CHANGELOG: ScheduleTask = { id: 'changelog', title: 'November changelog', icon: 'notion', what: 'Gemini CLI · Merged since Nov 1', stats: [branches(46)], share: 20 };

/** Manual: four tasks wait to be scheduled. */
const MANUAL: ScheduleTask[] = [...PLACED, FLAKY, THEMES, BILLING, CHANGELOG];

/** Auto placed the four, and Thursday 17:00 is still free. */
const AUTO: ScheduleTask[] = [...PLACED, { ...CHANGELOG, session: 'thu-7' }, { ...BILLING, session: 'wed-12' }, { ...THEMES, session: 'thu-12' }, { ...FLAKY, session: 'wed-17' }];

/** Wednesday 12:00 holds 115% of a session. */
const OVER: ScheduleTask[] = [...PLACED, { ...CHANGELOG, session: 'thu-7' }, { ...BILLING, session: 'wed-12' }, { ...THEMES, session: 'wed-12' }, { ...FLAKY, session: 'wed-17' }];

const AUTO_NOTICE: ScheduleNotice = { tone: 'success', text: 'Auto placed 4 tasks. Thursday 17:00 is still free.', action: 'Undo' };
const OVER_NOTICE: ScheduleNotice = { tone: 'danger', text: 'Wed 12:00 needs 115% of a session. Move a task or let Auto split one.', action: 'Fix with Auto' };

const BASE = `[days]="DAYS" [times]="TIMES" [sessions]="SESSIONS" [agents]="AGENTS" [now]="NOW"`;
const base = { DAYS, TIMES, SESSIONS, AGENTS, NOW };

const story = (props: Record<string, unknown>, attrs = ''): StoryObj => ({
  render: () => ({
    props: { ...base, ...props },
    template: `<div style="width: 640px;"><section dsScheduledRuns ${BASE} [tasks]="tasks" ${attrs}>${ICONS}</section></div>`,
  }),
});

/** Pick up a task (or drag it) and drop it into a session, or let Auto place everything. */
export const Playground: StoryObj = {
  render: () => ({
    props: {
      ...base,
      tasks: MANUAL,
      mode: 'manual' as ScheduleMode,
      notice: undefined as ScheduleNotice | undefined,
      setMode(this: { tasks: ScheduleTask[]; mode: ScheduleMode; notice?: ScheduleNotice }, next: ScheduleMode) {
        this.mode = next;
        if (next !== 'auto') return;
        const placed = autoPlace(this.tasks, SESSIONS);
        this.tasks = placed.tasks;
        this.notice = { ...AUTO_NOTICE, text: `Auto placed ${placed.moved} tasks.` };
      },
      undo(this: { tasks: ScheduleTask[]; mode: ScheduleMode; notice?: ScheduleNotice }) {
        this.tasks = MANUAL;
        this.mode = 'manual';
        this.notice = undefined;
      },
      move(this: { tasks: ScheduleTask[] }, event: { task: string; session: string }) {
        this.tasks = this.tasks.map((t) => (t.id === event.task ? { ...t, session: event.session } : t));
      },
    },
    template: `<div style="width: 640px;"><section dsScheduledRuns ${BASE} [tasks]="tasks" [mode]="mode" (modeChange)="setMode($event)" [notice]="notice" (noticeAction)="undo()" (move)="move($event)">${ICONS}</section></div>`,
  }),
};

/** Figma's Manual, 4 to schedule. */
export const ManualFourToSchedule = story({ tasks: MANUAL });

/** Figma's Dragging into a session. */
export const DraggingIntoASession = story({ tasks: MANUAL, MOVING: { task: 'flaky', over: 'wed-12' } }, '[moving]="MOVING"');

/** Figma's Auto: everything scheduled. */
export const AutoEverythingScheduled = story({ tasks: AUTO, AUTO_NOTICE }, 'mode="auto" [notice]="AUTO_NOTICE"');

/** Figma's A session over its limit. */
export const ASessionOverItsLimit = story({ tasks: OVER, OVER_NOTICE }, '[notice]="OVER_NOTICE"');

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    props: {
      ...base,
      MANUAL,
      OVER,
      OVER_NOTICE,
      MOVING: { task: 'flaky', over: 'wed-12' },
      TITLES: Object.fromEntries(['light', 'dark'].map((scheme) => [scheme, [{ title: `This week (${scheme})` }, { title: `This week (${scheme}, over)` }]])),
    },
    template: `<div style="display: grid;">
      @for (scheme of ['light', 'dark']; track scheme) {
        <div data-ds-brand="theme-1" [attr.data-ds-scheme]="scheme" style="background: var(--ds-background); padding: 24px; display: grid; grid-template-columns: repeat(2, 640px); gap: 40px; align-items: start;">
          <section dsScheduledRuns ${BASE} [tasks]="MANUAL" [moving]="MOVING" [labels]="TITLES[scheme][0]">${ICONS}</section>
          <section dsScheduledRuns ${BASE} [tasks]="OVER" [notice]="OVER_NOTICE" [labels]="TITLES[scheme][1]">${ICONS}</section>
        </div>
      }
    </div>`,
  }),
};
