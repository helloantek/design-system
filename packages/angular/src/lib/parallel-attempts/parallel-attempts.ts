import { ChangeDetectionStrategy, Component, ElementRef, Injector, afterNextRender, booleanAttribute, computed, inject, input, model, output } from '@angular/core';
import { attemptsFinished, attemptsSettled, bestAttempt, rankAttempts, type AttemptStatus } from '@helloantek/ds-core';
import { DsBadge } from '../badge/badge';
import { DsButton } from '../button/button';
import { DsLeadingIcon } from '../slots/slots';
import { uniqueId } from '../internal/ids';
import { riArrowGoBackLineLead } from '../internal/remix';

// Styles live in @helloantek/ds-css (classes ds-parallel-attempts*); this component renders ds-react's
// ParallelAttempts markup.

export type { AttemptStatus };

/** One way the agent tries the task. */
export interface ParallelAttempt {
  id: string;
  /** Its letter: "A". */
  mark: string;
  /** The model it runs on: "Sonnet". */
  model: string;
  /** How it goes about the task: "Add a search index". */
  approach: string;
  status: AttemptStatus;
  /** The step it is on while running, the outcome once done, why it failed: "Writing the migration". */
  detail?: string;
  /** 0–100: how far it got (running, or where it failed). */
  progress?: number;
  /** 0–100, once done; the bar shows it. */
  score?: number;
  /** How long it took: "3:10". */
  time?: string;
  /** What it cost: "$0.21". */
  cost?: string;
}

export interface ParallelAttemptsLabels {
  /** The heading: "Best of 3". */
  title: (count: number) => string;
  list: string;
  progress: (finished: number, total: number) => string;
  percent: (progress: number) => string;
  score: (score: number) => string;
  failed: string;
  best: string;
  bestScore: string;
  yourPick: string;
  use: string;
  undo: string;
  open: string;
  /** The footer once the best is picked: "Picked A: the fastest page with every test passing". */
  pickedBest: (mark: string, summary?: string) => string;
  /** The footer once another is picked: "You picked C instead of the best score". */
  pickedOther: (mark: string) => string;
}

const LABELS: ParallelAttemptsLabels = {
  title: (count) => `Best of ${count}`,
  list: 'Attempts',
  progress: (finished, total) => `${finished} of ${total} done`,
  percent: (progress) => `${Math.round(progress)}%`,
  score: (score) => `Score ${score}`,
  failed: 'Failed',
  best: 'Best',
  bestScore: 'Best score',
  yourPick: 'Your pick',
  use: 'Use this one',
  undo: 'Undo',
  open: 'Open the change',
  pickedBest: (mark, summary) => (summary ? `Picked ${mark}: ${summary}` : `Picked ${mark}`),
  pickedOther: (mark) => `You picked ${mark} instead of the best score`,
};

interface Row {
  attempt: ParallelAttempt;
  classes: string;
  width: number;
  badge: 'best' | 'pick' | 'score' | null;
  figure: string;
  meta: string;
  usable: boolean;
}

/**
 * Figma pattern "Parallel Attempts" on a native `<section>`: an agent tries the same task several ways at once and the
 * best one wins. Every attempt is a row with its model, its approach, the step it is on and a live bar; when it
 * finishes it gets a score. Once all have finished they are ranked: the best is marked and picked, a failed one says
 * why, and another can be picked (Use this one), with Undo back to the best.
 *
 *     <section dsParallelAttempts task="Speed up the search page" [attempts]="attempts" (open)="openChange($event)"></section>
 */
@Component({
  selector: 'section[dsParallelAttempts]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsBadge, DsButton, DsLeadingIcon],
  host: {
    '[class]': "'ds-parallel-attempts' + (settled() ? ' ds-parallel-attempts--settled' : '')",
    '[attr.aria-labelledby]': "task() === undefined ? id + '-title' : id + '-title ' + id + '-task'",
    '[attr.title]': 'null',
    '[attr.task]': 'null',
    '[attr.attempts]': 'null',
    '[attr.cost]': 'null',
    '[attr.summary]': 'null',
    '[attr.picked]': 'null',
    '[attr.openable]': 'null',
    '[attr.labels]': 'null',
  },
  template: `
    <header class="ds-parallel-attempts__header">
      <h3 class="ds-parallel-attempts__title" [id]="id + '-title'">{{ title() ?? t().title(attempts().length) }}</h3>
      @if (task() !== undefined) {
        <p class="ds-parallel-attempts__task" [id]="id + '-task'">{{ task() }}</p>
      }
      <p class="ds-parallel-attempts__progress"><span>{{ t().progress(finished(), attempts().length) }}</span>@if (cost() !== undefined) {<span class="ds-parallel-attempts__cost">{{ cost() }}</span>}</p>
    </header>
    <ol class="ds-parallel-attempts__list" [attr.aria-label]="t().list">
      @for (row of rows(); track row.attempt.id) {
        <li [attr.data-attempt]="row.attempt.id" [class]="row.classes">
          <span class="ds-parallel-attempts__mark">{{ row.attempt.mark }}</span>
          <span class="ds-parallel-attempts__text">
            <span class="ds-parallel-attempts__who" [id]="id + '-' + row.attempt.id"><span class="ds-parallel-attempts__model">{{ row.attempt.model }}</span><span class="ds-parallel-attempts__dot" aria-hidden="true">·</span><span class="ds-parallel-attempts__approach">{{ row.attempt.approach }}</span>@switch (row.badge) {
                @case ('best') {<span dsBadge variant="tint" color="green">{{ t().best }}</span>}
                @case ('pick') {<span dsBadge variant="tint" color="blue">{{ t().yourPick }}</span>}
                @case ('score') {<span dsBadge variant="soft" color="neutral" border>{{ t().bestScore }}</span>}
              }</span>
            @if (row.attempt.detail !== undefined) {
              <span class="ds-parallel-attempts__detail">{{ row.attempt.detail }}</span>
            }
          </span>
          <span class="ds-parallel-attempts__bar" aria-hidden="true"><span class="ds-parallel-attempts__fill" [style.width.%]="row.width"></span></span>
          <span class="ds-parallel-attempts__numbers"><span class="ds-parallel-attempts__figure">{{ row.figure }}</span><span class="ds-parallel-attempts__meta">{{ row.meta }}</span></span>
          @if (settled()) {
            <span class="ds-parallel-attempts__action">@if (row.usable) {<button dsButton variant="ghost" size="xs" [attr.aria-describedby]="id + '-' + row.attempt.id" (click)="pick(row.attempt.id)">{{ t().use }}</button>}</span>
          }
        </li>
      }
    </ol>
    @if (chosen(); as c) {
      <footer class="ds-parallel-attempts__footer">
        <p class="ds-parallel-attempts__note" role="status">{{ c === best() ? t().pickedBest(c.mark, summary()) : t().pickedOther(c.mark) }}</p>
        @if (best(); as b) {
          @if (c !== b) {
            <button dsButton variant="ghost" size="sm" (click)="pick(b.id)">${riArrowGoBackLineLead}{{ t().undo }}</button>
          }
        }
        @if (openable()) {
          <button dsButton size="sm" (click)="open.emit(c.id)">{{ t().open }}</button>
        }
      </footer>
    }
  `,
})
export class DsParallelAttempts {
  /** Defaults to "Best of" the number of attempts. */
  readonly title = input<string>();
  /** The task: "Speed up the search page". */
  readonly task = input<string>();
  readonly attempts = input<ParallelAttempt[]>([]);
  /** What they cost together: "$0.29". */
  readonly cost = input<string>();
  /** Why the best one won, after "Picked A:". */
  readonly summary = input<string>();
  /** The attempt picked once all have finished, two-way with `[(picked)]`; by default the best. */
  readonly picked = model<string>();
  /** Shows Open the change once all have finished; it emits `(open)` with the picked attempt's id. */
  readonly openable = input(true, { transform: booleanAttribute });
  readonly labels = input<Partial<ParallelAttemptsLabels>>({});

  readonly open = output<string>();

  protected readonly id = uniqueId('ds-parallel-attempts');
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly injector = inject(Injector);
  protected readonly t = computed(() => ({ ...LABELS, ...this.labels() }));
  protected readonly best = computed(() => bestAttempt(this.attempts()));
  protected readonly settled = computed(() => attemptsSettled(this.attempts()));
  protected readonly finished = computed(() => attemptsFinished(this.attempts()));
  protected readonly chosen = computed(() => {
    if (!this.settled()) return undefined;
    const id = this.picked() ?? this.best()?.id;
    return this.attempts().find((a) => a.id === id && a.status === 'done') ?? this.best();
  });
  protected readonly rows = computed<Row[]>(() => {
    const best = this.best();
    const chosen = this.chosen();
    const t = this.t();
    return rankAttempts(this.attempts(), chosen?.id).map((attempt) => {
      const isBest = attempt === best;
      const isPicked = attempt === chosen;
      const width = attempt.status === 'done' ? attempt.score : attempt.progress;
      const classes = [
        'ds-parallel-attempts__attempt',
        `ds-parallel-attempts__attempt--${attempt.status}`,
        isPicked && 'ds-parallel-attempts__attempt--picked',
        isBest && 'ds-parallel-attempts__attempt--best',
      ];
      return {
        attempt,
        classes: classes.filter(Boolean).join(' '),
        width: Math.max(0, Math.min(100, width ?? 0)),
        badge: !chosen ? null : isPicked && isBest ? 'best' : isPicked ? 'pick' : isBest ? 'score' : null,
        figure: attempt.status === 'failed' ? t.failed : attempt.status === 'done' ? t.score(attempt.score ?? 0) : t.percent(attempt.progress ?? 0),
        meta: (attempt.status === 'running' ? attempt.cost : [attempt.time, attempt.cost].filter(Boolean).join(' · ')) ?? '',
        usable: attempt.status === 'done' && !isPicked,
      };
    });
  });

  protected pick(id: string) {
    this.picked.set(id);
    // The button pressed goes away (Use this one, Undo): focus moves to the footer's first button.
    afterNextRender(() => this.host.querySelector<HTMLElement>('.ds-parallel-attempts__footer > .ds-button')?.focus(), { injector: this.injector });
  }
}
