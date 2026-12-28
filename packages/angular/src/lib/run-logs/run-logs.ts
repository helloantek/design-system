import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, afterRenderEffect, computed, inject, input, model, output, signal, viewChild } from '@angular/core';
import { filterLogs, LOG_LEVELS, logCounts, logKeyTarget, logLinesSince, logMatches, logText, type LogFilter, type LogLevel, type LogLineLike } from '@helloantek/ds-core';
import { DsBadge } from '../badge/badge';
import { DsButton } from '../button/button';
import { DsInput } from '../input/input';
import { uniqueId } from '../internal/ids';
import { riArrowDownSLine, riArrowDownSLineLead, riArrowRightSLine, riDownloadLineLead, riFileCopyLineLead, riPauseLineLead, riTerminalBoxLineHidden } from '../internal/remix';
import { DsLeadingIcon } from '../slots/slots';
import { DsSpinner } from '../spinner/spinner';
import { DsToggle } from '../toggle/toggle';
import { DsToggleGroup } from '../toggle-group/toggle-group';

// Styles live in @helloantek/ds-css (classes ds-run-logs*); this component renders ds-react's RunLogs markup.

export type { LogFilter, LogLevel };

/** One line of the log; `details` (a stack, for example) open under it in the level filters. */
export type LogLine = LogLineLike;

export type RunLogsStatus = 'running' | 'done' | 'failed';

export interface RunLogsLabels {
  title: string;
  status: Record<RunLogsStatus, string>;
  /** The level switch's name for screen readers. */
  levels: string;
  level: Record<LogFilter, string>;
  /** The search field's placeholder and name. */
  search: string;
  following: string;
  paused: (time: string, newLines: number) => string;
  shown: (shown: string, total: string) => string;
  matching: (shown: string, total: string) => string;
  pause: string;
  jump: string;
  copy: string;
  download: string;
  copied: string;
  /** Read out after a copy. */
  copiedStatus: (lines: number) => string;
  emptyTitle: (level: LogFilter, query: string) => string;
  emptyText: (level: LogFilter, count: string) => string;
  clear: string;
}

const LABELS: RunLogsLabels = {
  title: 'Logs',
  status: { running: 'Running', done: 'Done', failed: 'Failed' },
  levels: 'Level',
  level: { all: 'All', debug: 'Debug', info: 'Info', warn: 'Warn', error: 'Error' },
  search: 'Filter lines',
  following: 'Following the newest line',
  paused: (time, newLines) => `Paused at ${time} · ${newLines} new ${newLines === 1 ? 'line' : 'lines'}`,
  shown: (shown, total) => `${shown} of ${total} lines`,
  matching: (shown, total) => `${shown} of ${total} lines match · Esc clears`,
  pause: 'Pause',
  jump: 'Jump to latest',
  copy: 'Copy',
  download: 'Download',
  copied: 'Copied',
  copiedStatus: (lines) => (lines === 1 ? 'Line copied' : `${lines} lines copied`),
  emptyTitle: (level, query) => `No ${level === 'all' ? '' : `${level} `}lines${query ? ` match “${query}”` : ' yet'}`,
  emptyText: (level, count) => `${count} ${level === 'all' ? '' : `${level} `}lines in this run. Try another word or level.`,
  clear: 'Clear filters',
};

const count = (n: number) => n.toLocaleString('en-US');
const TONE = { running: 'blue', done: 'green', failed: 'red' } as const;
/** How close to the end (in px) still counts as the newest line. */
const END = 8;

/**
 * Figma pattern "Run Logs" on a native `<section>`: the console of one run as it streams. Append to `[lines]` as they
 * arrive; the view follows the newest one until it is scrolled up or paused (`[(pausedAt)]`). Filter by level
 * (`[(level)]`) or text (`[(query)]`, Esc clears). The log is one Tab stop: the arrow keys, Page Up, Page Down, Home
 * and End move between lines, C copies one; in a level filter a line opens to its details (`[(openId)]`).
 *
 *     <section dsRunLogs run="nightly-sync · run 4821" [lines]="lines()" waiting="waiting for page 43…" (download)="save()"></section>
 */
@Component({
  selector: 'section[dsRunLogs]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsBadge, DsButton, DsInput, DsLeadingIcon, DsSpinner, DsToggle, DsToggleGroup],
  host: {
    class: 'ds-run-logs',
    '[attr.aria-labelledby]': 'id + "-title"',
    '[attr.run]': 'null',
    '[attr.status]': 'null',
    '[attr.lines]': 'null',
    '[attr.counts]': 'null',
    '[attr.waiting]': 'null',
    '[attr.level]': 'null',
    '[attr.query]': 'null',
    '[attr.pausedAt]': 'null',
    '[attr.openId]': 'null',
    '[attr.copiedId]': 'null',
    '[attr.height]': 'null',
    '[attr.labels]': 'null',
  },
  template: `
    <div class="ds-run-logs__header">
      ${riTerminalBoxLineHidden}
      <h3 class="ds-run-logs__title" [id]="id + '-title'">{{ t().title }}</h3>
      @if (run() !== undefined) {
        <span class="ds-run-logs__run">{{ run() }}</span>
      }
      <span dsBadge variant="tint" [color]="tone()">{{ t().status[status()] }}</span>
    </div>
    <div class="ds-run-logs__toolbar">
      <div dsToggleGroup type="single" size="sm" [allowEmpty]="false" [attr.aria-label]="t().levels" [value]="level()" (valueChange)="setLevel($event)">
        @for (f of filters; track f) {
          <button dsToggle [value]="f">{{ t().level[f] + ' ' + number(total()[f]) }}</button>
        }
      </div>
      <div class="ds-run-logs__search" (keydown.escape)="escape($event)">
        <ds-input [placeholder]="t().search" [aria-label]="t().search" [(value)]="query" />
      </div>
    </div>
    @if (empty()) {
      <div class="ds-run-logs__empty">
        <p class="ds-run-logs__empty-title">{{ t().emptyTitle(level(), words()) }}</p>
        <p class="ds-run-logs__empty-text">{{ t().emptyText(level(), number(total()[level()])) }}</p>
        <button dsButton variant="outline" size="sm" (click)="clear()">{{ t().clear }}</button>
      </div>
    } @else {
      <div #log role="log" aria-live="off" [attr.aria-labelledby]="id + '-title'" class="ds-run-logs__log" [style.max-height.px]="height()" (scroll)="scrolled()" (keydown)="key($event)">
        <ol [class]="opens() ? 'ds-run-logs__lines ds-run-logs__lines--open' : 'ds-run-logs__lines'">
          @for (line of shown(); track line.id) {
            <li class="ds-run-logs__item">
              <button type="button" [attr.tabindex]="line.id === tabStop() ? 0 : -1" [attr.aria-expanded]="canOpen(line) ? isOpen(line) : null" [attr.aria-controls]="isOpen(line) ? id + '-' + line.id : null" [class]="lineClass(line)" (focus)="tabId.set(line.id)" (click)="press(line)">
                @if (opens()) {
                  <span class="ds-run-logs__chevron" aria-hidden="true">
                    @if (isOpen(line)) {
                      ${riArrowDownSLine}
                    } @else if (canOpen(line)) {
                      ${riArrowRightSLine}
                    }
                  </span>
                }
                <span class="ds-run-logs__time">{{ line.time }}</span>
                <span class="ds-run-logs__level">{{ line.level.toUpperCase() }}</span>
                <span class="ds-run-logs__source">{{ line.source }}</span>
                <span class="ds-run-logs__message">@for (part of matches(line); track $index) {@if (part.match) {<mark class="ds-run-logs__match">{{ part.text }}</mark>} @else {{{ part.text }}}}</span>
                @if (copiedId() === line.id) {
                  <span dsBadge variant="tint" color="neutral">{{ t().copied }}</span>
                }
              </button>
              @if (isOpen(line)) {
                <div class="ds-run-logs__details" [id]="id + '-' + line.id">
                  @for (detail of line.details; track $index) {
                    <p class="ds-run-logs__detail">{{ detail }}</p>
                  }
                </div>
              }
            </li>
          }
        </ol>
        @if (waits()) {
          <p class="ds-run-logs__waiting"><span dsSpinner size="sm" decorative></span><span>{{ waiting() }}</span></p>
        }
      </div>
    }
    <div class="ds-run-logs__footer">
      <span class="ds-run-logs__note">{{ note() }}</span>
      @if (paused() && !empty()) {
        <button dsButton size="sm" (click)="jump()">${riArrowDownSLineLead}{{ t().jump }}</button>
      } @else {
        @if (level() !== 'all' && !empty()) {
          <button dsButton variant="ghost" size="sm" (click)="copy(shown(), null)">${riFileCopyLineLead}{{ t().copy }}</button>
        } @else if (running() && !empty()) {
          <button dsButton variant="ghost" size="sm" (click)="hold()">${riPauseLineLead}{{ t().pause }}</button>
        }
        <button dsButton variant="ghost" size="sm" (click)="download.emit()">${riDownloadLineLead}{{ t().download }}</button>
      }
    </div>
    <span role="status" class="ds-run-logs__status">{{ copiedLines() > 0 ? t().copiedStatus(copiedLines()) : '' }}</span>
  `,
})
export class DsRunLogs {
  /** The run: "nightly-sync · run 4821". */
  readonly run = input<string | undefined>(undefined);
  readonly status = input<RunLogsStatus>('running');
  /** The lines so far, oldest first. */
  readonly lines = input.required<LogLine[]>();
  /** How many lines each level has in the whole run, when `lines` holds only the latest. Counted from `lines` by default. */
  readonly counts = input<Record<LogFilter, number> | undefined>(undefined);
  /** While it runs: what the next line waits for ("waiting for page 43…"). */
  readonly waiting = input<string | undefined>(undefined);
  readonly level = model<LogFilter>('all');
  readonly query = model('');
  /** The line the view stopped at, by its id; `null` follows the newest line. */
  readonly pausedAt = model<string | null>(null);
  /** The line that is open to its details. */
  readonly openId = model<string | null>(null);
  /** The line just copied. */
  readonly copiedId = model<string | null>(null);
  /** The tallest the log gets before it scrolls, in px. */
  readonly height = input(320);
  readonly labels = input<Partial<RunLogsLabels>>({});

  /** After a line, or all the lines shown, went to the clipboard, with the text. */
  readonly copied = output<string>();
  readonly download = output<void>();

  protected readonly id = uniqueId('ds-run-logs');
  protected readonly filters: LogFilter[] = ['all', ...LOG_LEVELS];
  protected readonly number = count;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly log = viewChild<ElementRef<HTMLElement>>('log');
  protected readonly t = computed<RunLogsLabels>(() => ({ ...LABELS, ...this.labels() }));
  protected readonly tone = computed(() => TONE[this.status()]);
  protected readonly total = computed(() => this.counts() ?? logCounts(this.lines()));
  protected readonly words = computed(() => this.query().trim());
  protected readonly shown = computed(() => filterLogs(this.lines(), this.level(), this.query()));
  protected readonly running = computed(() => this.status() === 'running');
  protected readonly paused = computed(() => this.running() && this.pausedAt() !== null);
  protected readonly empty = computed(() => this.shown().length === 0 && (this.words() !== '' || this.level() !== 'all'));
  /** Only the level filters open lines: the whole log stays a plain list of lines. */
  protected readonly opens = computed(() => this.level() !== 'all' && this.shown().some((l) => l.details?.length));
  protected readonly tabId = signal<string | null>(null);
  protected readonly tabStop = computed(() => (this.shown().find((l) => l.id === this.tabId()) ?? this.shown().at(-1))?.id);
  protected readonly copiedLines = signal(0);
  protected readonly waits = computed(() => this.running() && !this.paused() && this.waiting() !== undefined && this.level() === 'all' && !this.words());
  protected readonly note = computed(() => {
    const t = this.t();
    const total = this.total();
    const found = count(this.words() ? this.shown().length : total[this.level()]);
    const stop = this.paused() ? this.lines().find((l) => l.id === this.pausedAt()) : undefined;
    if (stop && !this.empty()) return t.paused(stop.time.split('.')[0], logLinesSince(this.lines(), stop.id));
    if (this.words() && !this.empty()) return t.matching(found, count(total.all));
    return this.level() === 'all' && !this.words() && this.running() ? t.following : t.shown(found, count(total.all));
  });
  // Pause holds even at the end of the log; only scrolling up is undone by scrolling back down.
  private held = false;
  private timer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
    afterRenderEffect(() => {
      this.waiting();
      const shown = this.shown();
      const log = this.log()?.nativeElement;
      // An open line stays where it is read, also while new ones arrive.
      const reading = this.opens() && shown.some((l) => l.id === this.openId());
      if (log && this.running() && !this.paused() && !reading) log.scrollTop = log.scrollHeight;
    });
  }

  protected matches(line: LogLine) {
    return logMatches(line.message, this.query());
  }

  protected canOpen(line: LogLine) {
    return this.opens() && !!line.details?.length;
  }

  protected isOpen(line: LogLine) {
    return this.canOpen(line) && this.openId() === line.id;
  }

  protected lineClass(line: LogLine) {
    return ['ds-run-logs__line', `ds-run-logs__line--${line.level}`, this.copiedId() === line.id && 'ds-run-logs__line--copied'].filter(Boolean).join(' ');
  }

  protected setLevel(value: string | string[]) {
    if (typeof value === 'string' && value) this.level.set(value as LogFilter);
  }

  protected escape(event: Event) {
    if (this.query() === '') return;
    event.preventDefault();
    this.query.set('');
  }

  protected hold() {
    this.held = true;
    this.pause();
  }

  private pause() {
    this.pausedAt.set(this.lines().at(-1)?.id ?? null);
  }

  protected scrolled() {
    const log = this.log()?.nativeElement;
    if (!log || !this.running()) return;
    const atEnd = log.scrollHeight - log.scrollTop - log.clientHeight <= END;
    if (!atEnd && !this.paused()) this.pause();
    else if (atEnd && this.paused() && !this.held && log.scrollHeight > log.clientHeight) this.pausedAt.set(null);
  }

  protected jump() {
    this.held = false;
    this.pausedAt.set(null);
    this.host.querySelector<HTMLElement>('.ds-run-logs__line[tabindex="0"]')?.focus({ preventScroll: true });
  }

  protected copy(list: LogLine[], lineId: string | null) {
    const text = logText(list);
    navigator.clipboard?.writeText(text).catch(() => {});
    this.copied.emit(text);
    this.copiedId.set(lineId);
    this.copiedLines.set(list.length);
    clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      this.copiedId.set(null);
      this.copiedLines.set(0);
    }, 1500);
  }

  protected press(line: LogLine) {
    if (this.canOpen(line)) this.openId.set(this.openId() === line.id ? null : line.id);
    else this.copy([line], line.id);
  }

  protected key(event: KeyboardEvent) {
    const buttons = [...(event.currentTarget as HTMLElement).querySelectorAll<HTMLElement>('.ds-run-logs__line')];
    const at = buttons.indexOf(event.target as HTMLElement);
    if (at < 0 || event.altKey || event.ctrlKey || event.metaKey) return;
    const shown = this.shown();
    if (event.key.toLowerCase() === 'c') {
      event.preventDefault();
      this.copy([shown[at]], shown[at].id);
      return;
    }
    const to = logKeyTarget(event.key, at, shown.length);
    if (to === undefined) return;
    event.preventDefault();
    buttons[to].focus();
  }

  protected clear() {
    this.level.set('all');
    this.query.set('');
    this.host.querySelector<HTMLElement>('.ds-run-logs__search input')?.focus();
  }
}
