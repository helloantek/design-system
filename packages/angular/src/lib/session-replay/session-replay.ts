import { ChangeDetectionStrategy, Component, booleanAttribute, computed, effect, input, model, output, untracked } from '@angular/core';
import { replayClock, replayFraction, replayMinutes, replayStepAt, replayWait, replayWindow, sliderKeyTarget, type ReplayStepKind } from '@helloantek/ds-core';
import { DsBadge } from '../badge/badge';
import { DsButton } from '../button/button';
import { uniqueId } from '../internal/ids';
import { riCheckLineHidden, riCloseLineHidden, riHistoryLineHidden, riPauseLineIcon, riPlayLineIcon, riRestartLineLead, riSkipBackLineIcon, riSkipForwardLineIcon, riTerminalBoxLineLead } from '../internal/remix';
import { DsIcon, DsLeadingIcon } from '../slots/slots';
import { DsToggle } from '../toggle/toggle';
import { DsToggleGroup } from '../toggle-group/toggle-group';

// Styles live in @helloantek/ds-css (classes ds-session-replay*); this component renders ds-react's SessionReplay
// markup and plays the steps. Give it a finished run; nothing is run again.

export type { ReplayStepKind };

/** One step of the finished run. */
export interface ReplayStep {
  id: string;
  /** An LLM call, a tool call, or the end of the run. */
  kind: ReplayStepKind;
  /** A tool's name ("send_email", in mono) or what the model did ("Draft the reminder email"). */
  name: string;
  /** When it started, in seconds from the start of the run. */
  at: number;
  failed?: boolean;
  /** What it returned or wrote, a paragraph each. */
  output?: string[];
}

export type ReplaySpeed = 1 | 2;

export interface SessionReplayLabels {
  title: string;
  summary: (steps: number, duration: string) => string;
  kind: Record<ReplayStepKind, string>;
  /** The legend's names. */
  legend: { llm: string; tool: string; failed: string };
  /** The marks' names for screen readers. */
  mark: { done: string; failed: string };
  steps: string;
  timeline: string;
  /** What a screen reader hears of the playhead. */
  position: (step: number, count: number, name: string, time: string, failed: boolean) => string;
  step: (step: number, count: number) => string;
  previous: string;
  next: string;
  play: string;
  pause: string;
  replay: string;
  speed: string;
  openLogs: string;
}

const LABELS: SessionReplayLabels = {
  title: 'Replay',
  summary: (steps, duration) => `${steps} steps · ${duration}`,
  kind: { llm: 'LLM', tool: 'Tool', done: 'End' },
  legend: { llm: 'LLM call', tool: 'Tool', failed: 'Failed' },
  mark: { done: 'Done', failed: 'Failed' },
  steps: 'Steps',
  timeline: 'Timeline',
  position: (step, count, name, time, failed) => `Step ${step} of ${count}, ${name}${failed ? ', failed' : ''}, ${time}`,
  step: (step, count) => `Step ${step} of ${count}`,
  previous: 'Previous step',
  next: 'Next step',
  play: 'Play',
  pause: 'Pause',
  replay: 'Replay',
  speed: 'Speed',
  openLogs: 'Open in logs',
};

const LEGEND = ['llm', 'tool', 'failed'] as const;
const toneOf = (step: ReplayStep) => (step.failed ? 'failed' : step.kind);
const rtl = (el: Element) => getComputedStyle(el).direction === 'rtl';

/**
 * Figma pattern "Session Replay" on a native `<section>`: a finished run played back step by step, with the list of
 * steps beside the output of the one under the playhead (`[(step)]`, from 0) and a timeline with a block per step (LLM
 * calls violet, tools cyan, failures red). `[(playing)]` keeps the run's pace, but no step stays longer than `maxWait`
 * seconds; `[(speed)]` 2 halves the waits. The timeline is a slider: drag it, or use the arrow keys, Home and End; Space
 * plays and pauses.
 *
 *     <section dsSessionReplay run="invoice-agent · run 4790" [steps]="steps" [duration]="220" logs (openLogs)="open($event)"></section>
 */
@Component({
  selector: 'section[dsSessionReplay]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsBadge, DsButton, DsIcon, DsLeadingIcon, DsToggle, DsToggleGroup],
  host: {
    class: 'ds-session-replay',
    '[attr.aria-labelledby]': 'id + "-title"',
    '[attr.run]': 'null',
    '[attr.steps]': 'null',
    '[attr.duration]': 'null',
    '[attr.step]': 'null',
    '[attr.playing]': 'null',
    '[attr.speed]': 'null',
    '[attr.maxWait]': 'null',
    '[attr.logs]': 'null',
    '[attr.labels]': 'null',
  },
  template: `
    <div class="ds-session-replay__header">
      ${riHistoryLineHidden}
      <h3 class="ds-session-replay__title" [id]="id + '-title'">{{ t().title }}</h3>
      @if (run() !== undefined) {
        <span class="ds-session-replay__run">{{ run() }}</span>
      }
      <span class="ds-session-replay__summary">{{ t().summary(count(), minutes()) }}</span>
    </div>
    <div class="ds-session-replay__body">
      <div class="ds-session-replay__panes">
        <ol class="ds-session-replay__steps" [attr.aria-label]="t().steps" [attr.start]="from() + 1">
          @for (s of listed(); track s.id) {
            <li>
              <button type="button" [attr.aria-current]="from() + $index === at() ? 'step' : null" [class]="stepClass(s, from() + $index)" (click)="go(from() + $index)">
                <span class="ds-session-replay__dot" aria-hidden="true"></span>
                <span class="ds-session-replay__number">{{ two(from() + $index + 1) }}</span>
                <span class="ds-session-replay__name">{{ s.name }}</span>
                <span class="ds-session-replay__hidden">{{ s.failed ? t().legend.failed : t().kind[s.kind] }}</span>
              </button>
            </li>
          }
        </ol>
        <div [class]="current().failed ? 'ds-session-replay__output ds-session-replay__output--failed' : 'ds-session-replay__output'" [attr.aria-live]="playing() ? 'off' : 'polite'">
          <div class="ds-session-replay__output-title">
            <span class="ds-session-replay__mark" role="img" [attr.aria-label]="current().failed ? t().mark.failed : t().mark.done">
              @if (current().failed) {
                ${riCloseLineHidden}
              } @else {
                ${riCheckLineHidden}
              }
            </span>
            @if (current().kind !== 'done') {
              <span dsBadge variant="tint" [color]="current().kind === 'tool' ? 'cyan' : 'violet'">{{ t().kind[current().kind] }}</span>
            }
            <span [class]="current().kind === 'tool' ? 'ds-session-replay__what ds-session-replay__what--tool' : 'ds-session-replay__what'">{{ current().name }}</span>
            <span class="ds-session-replay__at">{{ clock(current().at, true) }}</span>
          </div>
          @for (text of current().output; track $index) {
            <p class="ds-session-replay__text">{{ text }}</p>
          }
        </div>
      </div>
      <div class="ds-session-replay__scrubber">
        <div
          role="slider"
          tabindex="0"
          [attr.aria-label]="t().timeline"
          aria-valuemin="1"
          [attr.aria-valuemax]="count()"
          [attr.aria-valuenow]="at() + 1"
          [attr.aria-valuetext]="t().position(at() + 1, count(), current().name, clock(current().at), !!current().failed)"
          class="ds-session-replay__timeline"
          [style.--at]="fraction()"
          (keydown)="key($event)"
          (pointerdown)="grab($event)"
          (pointermove)="dragging && point($event)"
          (pointerup)="dragging = false"
          (pointercancel)="dragging = false"
        >
          @for (s of steps(); track s.id) {
            <span [class]="blockClass(s, $index)"></span>
          }
          <span class="ds-session-replay__playhead"></span>
        </div>
        <div class="ds-session-replay__times">
          <span class="ds-session-replay__now">{{ clock(current().at) }}</span>
          @for (kind of legend; track kind) {
            <span [class]="'ds-session-replay__key ds-session-replay__key--' + kind">{{ t().legend[kind] }}</span>
          }
          <span>{{ clock(duration()) }}</span>
        </div>
      </div>
    </div>
    <div class="ds-session-replay__controls">
      <button dsButton variant="ghost" size="sm" [attr.aria-label]="t().previous" (click)="go(at() - 1)">${riSkipBackLineIcon}</button>
      <button dsButton size="sm" [attr.aria-label]="over() ? null : playing() ? t().pause : t().play" (click)="toggle()">
        @if (over()) {
          ${riRestartLineLead}
        } @else if (playing()) {
          ${riPauseLineIcon}
        } @else {
          ${riPlayLineIcon}
        }
        {{ over() ? t().replay : '' }}
      </button>
      <button dsButton variant="ghost" size="sm" [attr.aria-label]="t().next" (click)="go(at() + 1)">${riSkipForwardLineIcon}</button>
      <span class="ds-session-replay__position">{{ t().step(at() + 1, count()) }}</span>
      @if (current().failed && logs()) {
        <button dsButton variant="ghost" size="sm" (click)="openLogs.emit(current().id)">${riTerminalBoxLineLead}{{ t().openLogs }}</button>
      }
      <div dsToggleGroup type="single" size="sm" [allowEmpty]="false" [attr.aria-label]="t().speed" [value]="speed() + ''" (valueChange)="setSpeed($event)">
        <button dsToggle value="1">1×</button>
        <button dsToggle value="2">2×</button>
      </div>
    </div>
  `,
})
export class DsSessionReplay {
  /** The run: "invoice-agent · run 4790 · Dec 24". */
  readonly run = input<string | undefined>(undefined);
  readonly steps = input.required<ReplayStep[]>();
  /** How long the run took, in seconds. */
  readonly duration = input.required<number>();
  /** The step under the playhead, from 0. */
  readonly step = model(0);
  readonly playing = model(false);
  readonly speed = model<ReplaySpeed>(1);
  /** The longest a step stays while it plays, in seconds at 1×: long waits of the run are cut short. */
  readonly maxWait = input(2);
  /** Shows Open in logs on a failed step (`(openLogs)`). */
  readonly logs = input(false, { transform: booleanAttribute });
  readonly labels = input<Partial<SessionReplayLabels>>({});

  /** Open in logs, with the failed step's id. */
  readonly openLogs = output<string>();

  protected readonly id = uniqueId('ds-session-replay');
  protected readonly legend = LEGEND;
  protected readonly clock = replayClock;
  protected dragging = false;
  protected readonly t = computed<SessionReplayLabels>(() => ({ ...LABELS, ...this.labels() }));
  protected readonly count = computed(() => this.steps().length);
  protected readonly minutes = computed(() => replayMinutes(this.duration()));
  protected readonly at = computed(() => Math.min(this.count() - 1, Math.max(0, this.step())));
  protected readonly current = computed(() => this.steps()[this.at()]);
  protected readonly from = computed(() => replayWindow(this.count(), this.at()));
  protected readonly listed = computed(() => this.steps().slice(this.from(), this.from() + 6));
  protected readonly fraction = computed(() => replayFraction(this.at(), this.count()));
  private readonly ended = computed(() => this.at() === this.count() - 1);
  /** At the end and still: Play has become Replay. */
  protected readonly over = computed(() => this.ended() && !this.playing());

  // The wait depends on the step's times, not on the array: a parent that passes new, equal steps does not restart it.
  private readonly wait = computed(() => (this.playing() && !this.ended() ? replayWait(this.steps(), this.at(), this.speed(), this.maxWait()) : undefined));

  constructor() {
    effect((onCleanup) => {
      const wait = this.wait();
      if (wait === undefined) return;
      const at = this.at();
      const timer = setTimeout(() => untracked(() => this.advance(at + 1)), wait * 1000);
      onCleanup(() => clearTimeout(timer));
    });
  }

  private advance(to: number) {
    this.go(to);
    if (to >= this.count() - 1) this.playing.set(false);
  }

  protected two(n: number) {
    return String(n).padStart(2, '0');
  }

  protected stepClass(step: ReplayStep, index: number) {
    return ['ds-session-replay__step', `ds-session-replay__step--${toneOf(step)}`, index > this.at() && 'ds-session-replay__step--ahead'].filter(Boolean).join(' ');
  }

  protected blockClass(step: ReplayStep, index: number) {
    return ['ds-session-replay__block', `ds-session-replay__block--${toneOf(step)}`, index > this.at() && 'ds-session-replay__block--ahead'].filter(Boolean).join(' ');
  }

  protected go(to: number) {
    const next = Math.min(this.count() - 1, Math.max(0, to));
    if (next !== this.at()) this.step.set(next);
  }

  protected toggle() {
    if (this.over()) this.go(0);
    this.playing.set(!this.playing());
  }

  protected setSpeed(value: string | string[]) {
    if (typeof value === 'string' && value) this.speed.set(Number(value) as ReplaySpeed);
  }

  protected key(event: KeyboardEvent) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      this.toggle();
      return;
    }
    const to = sliderKeyTarget(event.key, this.at(), { min: 0, max: this.count() - 1, step: 1, rtl: rtl(event.currentTarget as Element) });
    if (to === undefined) return;
    event.preventDefault();
    this.go(to);
  }

  protected grab(event: PointerEvent) {
    if (event.button !== 0) return;
    (event.currentTarget as Element).setPointerCapture(event.pointerId);
    this.dragging = true;
    this.point(event);
  }

  protected point(event: PointerEvent) {
    const bar = event.currentTarget as Element;
    const box = bar.getBoundingClientRect();
    const fraction = (event.clientX - box.left) / box.width;
    this.go(replayStepAt(rtl(bar) ? 1 - fraction : fraction, this.count()));
  }
}
