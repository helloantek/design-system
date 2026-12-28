import { ChangeDetectionStrategy, Component, computed, effect, signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { DsToggle } from '../toggle/toggle';
import { DsRunLogs, type LogFilter, type LogLine } from './run-logs';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=8133-15709';

const LINES: LogLine[] = [
  { id: 'l1', time: '12:04:31.220', level: 'info', source: 'fetch', message: 'GET /contacts?page=41  200  182 ms' },
  { id: 'l2', time: '12:04:31.418', level: 'info', source: 'fetch', message: 'GET /contacts?page=42  200  171 ms' },
  { id: 'l3', time: '12:04:31.602', level: 'warn', source: 'rate', message: '429 from api.hubspot.com, retry in 2 s' },
  { id: 'l4', time: '12:04:33.640', level: 'info', source: 'fetch', message: 'GET /contacts?page=42  200  204 ms' },
  { id: 'l5', time: '12:04:33.851', level: 'info', source: 'map', message: '500 contacts mapped, 3 skipped (no email)' },
  {
    id: 'l6',
    time: '12:04:34.020',
    level: 'error',
    source: 'write',
    message: 'duplicate key contacts_email_key (anna@kowal.pl)',
    details: ['at upsertContacts (sync/write.ts:88)', 'at batch 42, row 311', 'contact id 88412, source hubspot', 'skipped; the run goes on'],
  },
  { id: 'l7', time: '12:04:34.112', level: 'info', source: 'write', message: 'batch 42 committed: 497 rows' },
  { id: 'l8', time: '12:04:34.300', level: 'info', source: 'fetch', message: 'GET /contacts?page=43  200  166 ms' },
];

/** The two later errors of the run. */
const ERRORS: LogLine[] = [
  { id: 'e1', time: '12:09:12.774', level: 'error', source: 'write', message: 'duplicate key contacts_email_key (j.nowak@firma.pl)', details: ['at upsertContacts (sync/write.ts:88)', 'at batch 71, row 12'] },
  { id: 'e2', time: '12:11:40.051', level: 'error', source: 'fetch', message: 'GET /contacts?page=97  503  after 3 tries', details: ['at fetchPage (sync/fetch.ts:41)', 'retry-after: none'] },
];

const COUNTS: Record<LogFilter, number> = { all: 1284, debug: 70, info: 1131, warn: 71, error: 12 };

/** The sync's line number `i` after the sample: map, commit, token check and fetch, a page every four lines. */
function syncLine(i: number): LogLine {
  const page = 43 + Math.floor(i / 4);
  const seconds = 34.5 + i * 0.22;
  const time = `12:${String(4 + Math.floor(seconds / 60)).padStart(2, '0')}:${(seconds % 60).toFixed(3).padStart(6, '0')}`;
  const line = { id: `s${i}`, time };
  if (i % 4 === 0) return { ...line, level: 'info', source: 'map', message: '500 contacts mapped' };
  if (i % 4 === 1 && page % 5 === 0) return { ...line, level: 'error', source: 'write', message: `duplicate key contacts_email_key (row ${page * 7})`, details: ['at upsertContacts (sync/write.ts:88)', `at batch ${page}, row ${page * 7}`] };
  if (i % 4 === 1) return { ...line, level: 'info', source: 'write', message: `batch ${page} committed: 500 rows` };
  if (i % 4 === 2) return { ...line, level: 'debug', source: 'auth', message: `token valid for ${900 - page} s` };
  return { ...line, level: 'info', source: 'fetch', message: `GET /contacts?page=${page + 1}  200  ${160 + (page % 7) * 6} ms` };
}

const more = (count: number) => Array.from({ length: count }, (_, i) => syncLine(i));


type Start = 'streaming' | 'errors' | 'scrolled' | 'search' | 'empty';

/** Figma's states of the run, each one still. */
const sync = (start: Start) => ({
  status: start === 'empty' ? 'done' : 'running',
  lines: start === 'errors' ? [...LINES, ...ERRORS] : start === 'scrolled' ? [...LINES, ...more(44)] : LINES,
  counts: COUNTS,
  level: start === 'errors' || start === 'empty' ? 'error' : 'all',
  query: start === 'search' ? 'page=42' : start === 'empty' ? 'timeout' : '',
  pausedAt: start === 'scrolled' ? 'l6' : null,
  openId: start === 'errors' ? 'l6' : null,
  copiedId: start === 'search' ? 'l4' : null,
  height: start === 'scrolled' ? 136 : 320,
});

/** The run live: a line about every half second while it streams. */
@Component({
  selector: 'ds-live-sync',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsRunLogs, DsToggle],
  styles: ':host { display: contents; }',
  template: `
    <div style="display: grid; gap: 16px; justify-items: start;">
      <div style="width: 100%;">
        <section dsRunLogs run="nightly-sync · run 4821" [lines]="lines()" [waiting]="waiting()" [height]="240"></section>
      </div>
      <button dsToggle variant="outline" size="sm" [(pressed)]="streaming">Stream new lines</button>
    </div>
  `,
})
class LiveSync {
  protected readonly streaming = signal(false);
  private readonly count = signal(32);
  protected readonly lines = computed(() => [...LINES, ...more(this.count())]);
  protected readonly waiting = computed(() => `waiting for page ${44 + Math.floor(this.count() / 4)}…`);

  constructor() {
    effect((onCleanup) => {
      if (!this.streaming()) return;
      const timer = setInterval(() => this.count.update((n) => n + 1), 500);
      onCleanup(() => clearInterval(timer));
    });
  }
}

const meta = {
  title: 'Patterns/Run Logs',
  decorators: [moduleMetadata({ imports: [DsRunLogs, LiveSync] })],
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Run Logs** ([open in Figma](${FIGMA_URL})) for Angular: \`<section dsRunLogs>\` with the same markup and \`ds-run-logs\` classes as the React RunLogs. Append to \`[lines]\` as they arrive; the view follows the newest one until it is scrolled up or paused (\`[(pausedAt)]\`). \`[(level)]\` and \`[(query)]\` filter, \`[counts]\` are the whole run's, \`[(openId)]\` is the line open to its details; \`(copied)\` and \`(download)\` tell what the person took.`,
      },
    },
  },
} satisfies Meta;

export default meta;

const card = (s: string) => `
  <section dsRunLogs run="nightly-sync · run 4821" [status]="${s}.status" [lines]="${s}.lines" [counts]="${s}.counts" waiting="waiting for page 43…"
    [level]="${s}.level" [query]="${s}.query" [pausedAt]="${s}.pausedAt" [openId]="${s}.openId" [copiedId]="${s}.copiedId" [height]="${s}.height"></section>`;
const story = (start: Start): StoryObj => ({
  render: () => ({ props: { a: sync(start) }, template: `<div style="width: 640px;">${card('a')}</div>` }),
});

/** Press Stream new lines, then scroll up, pause, filter, search and copy while they arrive. */
export const Playground: StoryObj = {
  render: () => ({ template: `<div style="width: 640px;"><ds-live-sync /></div>` }),
};

/** Figma's Streaming: following the newest line. */
export const Streaming = story('streaming');

/** Figma's Errors only: one level, with a line open to its stack. */
export const ErrorsOnly = story('errors');

/** Figma's Scrolled up: new lines wait below. */
export const ScrolledUp = story('scrolled');

/** Figma's Search: the matches are marked; a line was just copied. */
export const Search = story('search');

/** Figma's No match: how to get lines back. */
export const NoMatch = story('empty');

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    props: { a: sync('errors'), b: sync('search') },
    template: `
      <div style="display: grid;">
        <div data-ds-brand="theme-1" data-ds-scheme="light" style="background: var(--ds-background); padding: 24px; display: grid; grid-template-columns: repeat(2, 640px); gap: 40px; align-items: start;">${card('a')}${card('b')}</div>
        <div data-ds-brand="theme-1" data-ds-scheme="dark" style="background: var(--ds-background); padding: 24px; display: grid; grid-template-columns: repeat(2, 640px); gap: 40px; align-items: start;">${card('a')}${card('b')}</div>
      </div>`,
  }),
};
