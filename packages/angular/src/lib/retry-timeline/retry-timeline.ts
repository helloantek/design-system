import { ChangeDetectionStrategy, Component, ElementRef, afterRenderEffect, booleanAttribute, computed, effect, inject, input, linkedSignal, model, output, untracked } from '@angular/core';
import { replayMinutes, retryDelay, retryPositions, retryState, type RetryAttemptStatus, type RetryState } from '@helloantek/ds-core';
import { DsBadge } from '../badge/badge';
import { DsButton } from '../button/button';
import { uniqueId } from '../internal/ids';
import { riArrowRightSLineTrail, riCheckLine, riCloseLine, riLoopRightLineHidden, riLoopRightLineLead, riTimerLineHidden } from '../internal/remix';
import { DsLeadingIcon, DsTrailingIcon } from '../slots/slots';
import { DsSpinner } from '../spinner/spinner';
import { DsToggle } from '../toggle/toggle';

// Styles live in @helloantek/ds-css (classes ds-retry-timeline*); this component renders ds-react's RetryTimeline markup
// and counts down. The tries are yours: `(retry)` asks for one, when the countdown ends or on Retry now.

export type { RetryAttemptStatus, RetryState };

/** One try of the step. */
export interface RetryAttempt {
  status: RetryAttemptStatus;
  /** When it started, in seconds from the first try. */
  at: number;
  /** What went wrong: "Timed out". */
  error?: string;
  /** The lines under it, in mono. */
  details?: string[];
}

export interface RetryTimelineLabels {
  title: string;
  attempts: string;
  count: (attempt: number, max: number) => string;
  recovered: string;
  failed: string;
  wait: (seconds: number) => string;
  inSeconds: (seconds: number) => string;
  heldNode: string;
  /** The nodes' names for screen readers. */
  node: (attempt: number, status: RetryAttemptStatus, error?: string) => string;
  detailsTitle: (attempt: number, error?: string) => string;
  recoveredOn: (attempt: number) => string;
  next: (seconds: number) => string;
  held: string;
  running: (attempt: number) => string;
  total: (attempts: number) => string;
  gaveUp: (attempts: number) => string;
  hold: string;
  resume: string;
  retryNow: string;
  retry: string;
  fallback: string;
  openStep: string;
  /** Read out when a try fails and the next one is due. */
  announceWait: (attempt: number, seconds: number) => string;
}

const LABELS: RetryTimelineLabels = {
  title: 'Retries',
  attempts: 'Attempts',
  count: (attempt, max) => `Attempt ${attempt} of ${max}`,
  recovered: 'Recovered',
  failed: 'Failed',
  wait: (seconds) => `${seconds} s`,
  inSeconds: (seconds) => `in ${seconds} s`,
  heldNode: 'held',
  node: (attempt, status, error) => `Attempt ${attempt}, ${status === 'success' ? 'worked' : status === 'running' ? 'running' : `failed${error ? `: ${error}` : ''}`}`,
  detailsTitle: (attempt, error) => `Attempt ${attempt}${error ? ` · ${error}` : ''}`,
  recoveredOn: (attempt) => `Recovered on attempt ${attempt}`,
  next: (seconds) => `Next try in ${seconds} s`,
  held: 'Held, no try starts on its own',
  running: (attempt) => `Attempt ${attempt} is running`,
  total: (attempts) => `${attempts} ${attempts === 1 ? 'attempt' : 'attempts'}`,
  gaveUp: (attempts) => `Gave up after ${attempts} attempts`,
  hold: 'Hold',
  resume: 'Resume',
  retryNow: 'Retry now',
  retry: 'Retry',
  fallback: 'Use fallback',
  openStep: 'Open step',
  announceWait: (attempt, seconds) => `Attempt ${attempt} failed, next try in ${seconds} s`,
};

/**
 * Figma pattern "Retry Timeline" on a native `<section>`: the tries of one failing step on a time line. The waits
 * between them double from `baseDelay` to `maxDelay`; the next try counts down on its own, then `(retry)` asks for it.
 * Hold (`[(held)]`) stops the countdown, Retry now skips it. Picking a node (or the arrow keys, Home and End) shows that
 * try's error. Once a try works the line settles on it; after `maxAttempts` it gives up, with an optional `fallback`.
 *
 *     <section dsRetryTimeline step="send-invoice · step 4" [attempts]="attempts()" (retry)="run()" fallback (useFallback)="skip()"></section>
 */
@Component({
  selector: 'section[dsRetryTimeline]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsBadge, DsButton, DsLeadingIcon, DsSpinner, DsToggle, DsTrailingIcon],
  host: {
    '[class]': '"ds-retry-timeline ds-retry-timeline--" + state()',
    '[attr.aria-labelledby]': 'id + "-title"',
    '[attr.step]': 'null',
    '[attr.attempts]': 'null',
    '[attr.maxAttempts]': 'null',
    '[attr.baseDelay]': 'null',
    '[attr.maxDelay]': 'null',
    '[attr.remaining]': 'null',
    '[attr.held]': 'null',
    '[attr.defaultSelected]': 'null',
    '[attr.fallback]': 'null',
    '[attr.stepLink]': 'null',
    '[attr.labels]': 'null',
  },
  template: `
    <div class="ds-retry-timeline__header">
      ${riLoopRightLineHidden}
      <h3 class="ds-retry-timeline__title" [id]="id + '-title'">{{ t().title }}</h3>
      @if (step() !== undefined) {
        <span class="ds-retry-timeline__step">{{ step() }}</span>
      }
      @if (state() === 'recovered') {
        <span dsBadge variant="tint" color="green">{{ t().recovered }}</span>
      } @else if (state() === 'failed') {
        <span dsBadge variant="tint" color="red">{{ t().failed }}</span>
      } @else {
        <span class="ds-retry-timeline__count">{{ t().count(first(), maxAttempts()) }}</span>
      }
    </div>
    <div class="ds-retry-timeline__body">
      <div class="ds-retry-timeline__axis">
        <div role="radiogroup" [attr.aria-label]="t().attempts" class="ds-retry-timeline__attempts" (keydown)="key($event)">
          @for (a of finished(); track $index) {
            <button
              type="button"
              role="radio"
              [attr.aria-checked]="$index === selected()"
              [attr.aria-label]="t().node($index + 1, a.status, a.error)"
              [attr.tabindex]="$index === selected() ? 0 : -1"
              [class]="nodeClass(a.status, $index)"
              [style.--at]="positions()[$index]"
              (click)="picked.set($index)"
            >
              <span class="ds-retry-timeline__mark" aria-hidden="true">
                @if (a.status === 'success') {
                  ${riCheckLine}
                } @else {
                  ${riCloseLine}
                }
              </span>
              <span class="ds-retry-timeline__when">{{ $index + 1 + ' · ' + minutes(a.at) }}</span>
            </button>
          }
        </div>
        @if (state() === 'running' || state() === 'waiting') {
          <span aria-hidden="true" [class]="nodeClass(state() === 'running' ? 'running' : held() ? 'held' : 'next', done())" [style.--at]="positions()[done()]">
            @if (state() === 'running') {
              <span dsSpinner size="sm" decorative></span>
            } @else {
              <svg class="ds-retry-timeline__ring" viewBox="0 0 18 18"><circle cx="9" cy="9" r="8.25"></circle></svg>
            }
            <span class="ds-retry-timeline__when">{{ nextLabel() }}</span>
          </span>
        }
        @for (w of waits(); track $index) {
          <span aria-hidden="true" class="ds-retry-timeline__wait" [style.--at]="w.at">{{ t().wait(w.seconds) }}</span>
        }
      </div>
      @if (shown(); as a) {
        <div tabindex="-1" [class]="a.status === 'success' ? 'ds-retry-timeline__details ds-retry-timeline__details--success' : 'ds-retry-timeline__details'">
          <p class="ds-retry-timeline__details-title">{{ a.status === 'success' ? t().recoveredOn(selected() + 1) : t().detailsTitle(selected() + 1, a.error) }}</p>
          @for (line of a.details; track $index) {
            <p class="ds-retry-timeline__detail">{{ line }}</p>
          }
        </div>
      }
    </div>
    <div class="ds-retry-timeline__footer">
      @if (state() === 'recovered' || state() === 'failed') {
        <span class="ds-retry-timeline__note">{{ state() === 'failed' ? t().gaveUp(tries()) : t().total(tries()) }}</span>
      } @else {
        <span [class]="state() === 'waiting' && !held() ? 'ds-retry-timeline__note ds-retry-timeline__note--next' : 'ds-retry-timeline__note'">
          ${riTimerLineHidden}
          <span>{{ state() === 'running' ? t().running(tries()) : held() ? t().held : t().next(seconds()) }}</span>
        </span>
      }
      @if (state() === 'recovered') {
        @if (stepLink()) {
          <button dsButton variant="ghost" size="sm" (click)="openStep.emit()">{{ t().openStep }}${riArrowRightSLineTrail}</button>
        }
      } @else if (state() === 'failed') {
        @if (fallback()) {
          <button dsButton variant="outline" size="sm" (click)="useFallback.emit()">{{ t().fallback }}</button>
        }
        <button dsButton size="sm" (click)="act()">${riLoopRightLineLead}{{ t().retry }}</button>
      } @else {
        <button dsToggle size="sm" [pressed]="held()" (pressedChange)="hold($event)">{{ held() ? t().resume : t().hold }}</button>
        <button dsButton variant="outline" size="sm" [disabled]="state() === 'running'" (click)="act()">${riLoopRightLineLead}{{ t().retryNow }}</button>
      }
    </div>
    <span role="status" class="ds-retry-timeline__status">{{ announcement() }}</span>
  `,
})
export class DsRetryTimeline {
  /** The failing step: "send-invoice · step 4". */
  readonly step = input<string | undefined>(undefined);
  /** The tries so far, the first one first. */
  readonly attempts = input.required<RetryAttempt[]>();
  /** How many tries the step gets. */
  readonly maxAttempts = input(5);
  /** The first wait, in seconds; each next one doubles. */
  readonly baseDelay = input(2);
  /** The longest wait, in seconds. */
  readonly maxDelay = input(60);
  /** Seconds left to the next try, when your own clock counts them. By default the component counts the wait down. */
  readonly remaining = input<number | undefined>(undefined);
  /** Hold: no try starts on its own. */
  readonly held = model(false);
  /** The try whose error shows at first, from 0; the last finished one by default. */
  readonly defaultSelected = input<number | undefined>(undefined);
  /** Shows Use fallback after the last try (`(useFallback)`). */
  readonly fallback = input(false, { transform: booleanAttribute });
  /** Shows Open step once a try worked (`(openStep)`). */
  readonly stepLink = input(false, { transform: booleanAttribute });
  readonly labels = input<Partial<RetryTimelineLabels>>({});

  /** Start a try: the countdown ended, or Retry now (Retry, after the last one) was pressed. */
  readonly retry = output<void>();
  readonly useFallback = output<void>();
  readonly openStep = output<void>();

  protected readonly id = uniqueId('ds-retry-timeline');
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  protected readonly minutes = replayMinutes;
  protected readonly t = computed<RetryTimelineLabels>(() => ({ ...LABELS, ...this.labels() }));
  protected readonly state = computed(() => retryState(this.attempts(), this.maxAttempts()));
  protected readonly tries = computed(() => this.attempts().length);
  protected readonly first = computed(() => Math.max(1, this.tries()));
  protected readonly done = computed(() => (this.state() === 'running' ? this.tries() - 1 : this.tries()));
  protected readonly finished = computed(() => this.attempts().slice(0, this.done()));
  private readonly delay = computed(() => retryDelay(this.first(), this.baseDelay(), this.maxDelay()));
  // The countdown and the picked node belong to the tries so far: another try starts both again.
  private readonly left = linkedSignal<number, number>({ source: this.tries, computation: () => untracked(this.delay) });
  protected readonly picked = linkedSignal<number, number | undefined>({ source: this.done, computation: (_, previous) => (previous ? undefined : untracked(this.defaultSelected)) });
  protected readonly seconds = computed(() => this.remaining() ?? this.left());
  protected readonly selected = computed(() => Math.min(this.done() - 1, this.picked() ?? this.done() - 1));
  protected readonly shown = computed<RetryAttempt | undefined>(() => this.attempts()[this.selected()]);
  protected readonly positions = computed(() => retryPositions(Math.max(this.maxAttempts(), this.tries()), this.baseDelay(), this.maxDelay()));
  protected readonly waits = computed(() => {
    const over = this.state() === 'recovered' || this.state() === 'failed';
    const at = this.positions();
    return at.slice(1, over ? this.done() : this.done() + 1).map((p, i) => ({ at: (at[i] + p) / 2, seconds: retryDelay(i + 1, this.baseDelay(), this.maxDelay()) }));
  });
  protected readonly nextLabel = computed(() => {
    const when = this.state() === 'running' ? replayMinutes(this.attempts()[this.done()].at) : this.held() ? this.t().heldNode : this.t().inSeconds(this.seconds());
    return `${this.done() + 1} · ${when}`;
  });
  protected readonly announcement = computed(() => {
    const t = this.t();
    const n = this.tries();
    if (this.state() === 'running') return t.running(n);
    if (this.state() === 'recovered') return t.recoveredOn(n);
    if (this.state() === 'failed') return t.gaveUp(n);
    return this.held() ? t.held : n > 0 ? t.announceWait(n, this.delay()) : '';
  });
  private acted = false;

  constructor() {
    effect((onCleanup) => {
      if (this.state() !== 'waiting' || this.held() || this.remaining() !== undefined) return;
      this.tries();
      const left = this.left();
      // The countdown stops at 0: its try is asked for once, and the count starts again when that try arrives.
      if (left <= 0) return;
      const timer = setTimeout(() => {
        this.left.set(left - 1);
        if (left <= 1) this.retry.emit();
      }, 1000);
      onCleanup(() => clearTimeout(timer));
    });
    // The footer's buttons go away (or wait) once pressed: focus moves to Hold while the try runs, then to its result.
    afterRenderEffect(() => {
      const state = this.state();
      if (!this.acted || state === 'waiting') return;
      if (state !== 'running') this.acted = false;
      const focused = document.activeElement;
      if (focused && focused !== document.body && !focused.matches(':disabled')) return;
      const target = this.host.querySelector<HTMLElement>(state === 'running' ? '.ds-retry-timeline__footer .ds-toggle' : '.ds-retry-timeline__details');
      untracked(() => target?.focus());
    });
  }

  protected nodeClass(status: string, index: number) {
    return ['ds-retry-timeline__node', `ds-retry-timeline__node--${status}`, index === 0 ? 'ds-retry-timeline__node--first' : index === this.positions().length - 1 && 'ds-retry-timeline__node--last'].filter(Boolean).join(' ');
  }

  protected hold(next: boolean) {
    this.acted = true;
    this.held.set(next);
  }

  protected act() {
    this.acted = true;
    this.retry.emit();
  }

  protected key(event: KeyboardEvent) {
    const by: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
    const done = this.done();
    const to = event.key === 'Home' ? 0 : event.key === 'End' ? done - 1 : event.key in by ? (this.selected() + by[event.key] + done) % done : undefined;
    if (to === undefined || done === 0) return;
    event.preventDefault();
    this.picked.set(to);
    (event.currentTarget as HTMLElement).querySelectorAll<HTMLElement>('[role="radio"]')[to]?.focus();
  }
}
