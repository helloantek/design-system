import { ChangeDetectionStrategy, Component, ElementRef, afterRenderEffect, booleanAttribute, computed, inject, input, model, output, signal, untracked } from '@angular/core';
import { evalCompareCounts, evalCompareShows, evalVerdict, type EvalCompareFilter, type EvalVerdict } from '@helloantek/ds-core';
import { DsBadge } from '../badge/badge';
import { DsButton } from '../button/button';
import { uniqueId } from '../internal/ids';
import { riArrowRightSLineHidden, riScales2LineHidden } from '../internal/remix';
import { DsToggle } from '../toggle/toggle';
import { DsToggleGroup } from '../toggle-group/toggle-group';

// Styles live in @helloantek/ds-css (classes ds-eval-compare*); this component renders ds-react's EvalCompare markup,
// works out the verdicts and filters the cases.

export type { EvalCompareFilter, EvalVerdict };

/** What one of the runs answered. */
export interface EvalCompareResult {
  /** From 0 to 1. */
  score: number;
  pass: boolean;
  output: string;
}

export interface EvalCompareCase {
  id: string;
  /** "Refund after 30 days is refused". */
  name: string;
  /** Over both outputs: "the refund amount in EUR". */
  expected?: string;
  before: EvalCompareResult;
  after: EvalCompareResult;
}

export interface EvalCompareLabels {
  title: string;
  runs: (before: string, after: string, cases: number) => string;
  filter: string;
  filters: Record<EvalCompareFilter, string>;
  case: string;
  verdict: string;
  verdicts: Record<EvalVerdict, string>;
  expected: (expected: string) => string;
  /** Over an output: "0.88 · pass". */
  result: (score: string, pass: boolean) => string;
  fixed: (count: number) => string;
  regressed: (count: number) => string;
  /** The footer under Failing: "6 of 120 fail in v14, 4 of them new". */
  failing: (failing: number, cases: number, version: string, fresh: number) => string;
  none: Record<Exclude<EvalCompareFilter, 'all'>, (before: string, after: string) => string>;
  more: (count: number) => string;
  openRun: (version: string) => string;
}

const LABELS: EvalCompareLabels = {
  title: 'Compare runs',
  runs: (before, after, cases) => `${before} → ${after} · ${cases} cases`,
  filter: 'Show cases',
  filters: { all: 'All', changed: 'Changed', failing: 'Failing' },
  case: 'Case',
  verdict: 'Verdict',
  verdicts: { fixed: 'Fixed', regressed: 'Regressed', pass: 'pass', fail: 'fail' },
  expected: (expected) => `Expected: ${expected}`,
  result: (score, pass) => `${score} · ${pass ? 'pass' : 'fail'}`,
  fixed: (count) => `${count} fixed`,
  regressed: (count) => `${count} regressed`,
  failing: (failing, cases, version, fresh) => `${failing} of ${cases} fail in ${version}${fresh > 0 ? `, ${fresh} of them new` : ''}`,
  none: { changed: (before, after) => `Nothing changed between ${before} and ${after}`, failing: (_, after) => `No case fails in ${after}` },
  more: (count) => `Show ${count} more`,
  openRun: (version) => `Open ${version} run`,
};

/**
 * Figma pattern "Eval Compare" on a native `<section>`: two runs of the same eval side by side, a row per case with both
 * scores and what became of it: Fixed, Regressed, or pass and fail when it did not move. All, Changed and Failing
 * (`[(filter)]`) filter the cases and carry their counts; a row (`[(openCase)]`) opens in place to show both outputs.
 * Show more reveals the rest and moves focus to its first row.
 *
 *     <section dsEvalCompare before="v13" after="v14" [cases]="cases" openRunButton (openRun)="open()"></section>
 */
@Component({
  selector: 'section[dsEvalCompare]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsBadge, DsButton, DsToggle, DsToggleGroup],
  host: {
    class: 'ds-eval-compare',
    '[attr.aria-labelledby]': 'id + "-title"',
    '[attr.before]': 'null',
    '[attr.after]': 'null',
    '[attr.cases]': 'null',
    '[attr.filter]': 'null',
    '[attr.openCase]': 'null',
    '[attr.visibleRows]': 'null',
    '[attr.openRunButton]': 'null',
    '[attr.labels]': 'null',
  },
  template: `
    <div class="ds-eval-compare__header">
      ${riScales2LineHidden}
      <h3 class="ds-eval-compare__title" [id]="id + '-title'">{{ t().title }}</h3>
      <span class="ds-eval-compare__runs">{{ t().runs(before(), after(), cases().length) }}</span>
      <div dsToggleGroup type="single" size="sm" [allowEmpty]="false" [attr.aria-label]="t().filter" [value]="filter()" (valueChange)="pick($event)">
        @for (f of filters; track f) {
          <button dsToggle [value]="f">{{ t().filters[f] + ' ' + counts()[f] }}</button>
        }
      </div>
    </div>
    <div class="ds-eval-compare__body">
      <div aria-hidden="true" class="ds-eval-compare__columns">
        <span>{{ t().case }}</span>
        <span>{{ before() }}</span>
        <span>{{ after() }}</span>
        <span>{{ t().verdict }}</span>
      </div>
      <ul class="ds-eval-compare__cases">
        @for (c of rows(); track c.id) {
          <li>
            <button type="button" [attr.aria-expanded]="c.open" [attr.aria-controls]="c.open ? id + '-case-' + c.id : null" class="ds-eval-compare__case" (click)="openCase.set(c.open ? null : c.id)">
              ${riArrowRightSLineHidden}
              <span class="ds-eval-compare__name">{{ c.name }}</span>
              @for (side of c.sides; track $index) {
                <span class="ds-eval-compare__score" [class.ds-eval-compare__score--after]="$last"><span class="ds-eval-compare__hidden">{{ side.version + ': ' }}</span>{{ side.score }}</span>
              }
              <span [class]="'ds-eval-compare__verdict ds-eval-compare__verdict--' + c.verdict">@if (c.verdict === 'fixed' || c.verdict === 'regressed') {<span dsBadge variant="tint" [color]="c.verdict === 'fixed' ? 'green' : 'red'">{{ t().verdicts[c.verdict] }}</span>} @else {{{ t().verdicts[c.verdict] }}}</span>
            </button>
            @if (c.open) {
              <div class="ds-eval-compare__outputs" [id]="id + '-case-' + c.id">
                @if (c.expected !== undefined) {
                  <p class="ds-eval-compare__expected">{{ t().expected(c.expected) }}</p>
                }
                <div class="ds-eval-compare__sides">
                  @for (side of c.sides; track $index) {
                    <div class="ds-eval-compare__side">
                      <p class="ds-eval-compare__side-title">
                        <strong>{{ side.version }}</strong>
                        <span [class]="side.pass ? null : 'ds-eval-compare__fail'">{{ t().result(side.score, side.pass) }}</span>
                      </p>
                      <p>{{ side.output }}</p>
                    </div>
                  }
                </div>
              </div>
            }
          </li>
        }
      </ul>
      @if (none(); as text) {
        <p class="ds-eval-compare__none">{{ text }}</p>
      }
    </div>
    <div class="ds-eval-compare__footer">
      <span role="status" class="ds-eval-compare__note">
        @if (filter() === 'failing') {
          {{ t().failing(counts().failing, cases().length, after(), counts().regressed) }}
        } @else {
          <span class="ds-eval-compare__fixed">{{ t().fixed(counts().fixed) }}</span>
          <span class="ds-eval-compare__regressed">{{ t().regressed(counts().regressed) }}</span>
        }
      </span>
      @if (hidden() > 0) {
        <button dsButton variant="ghost" size="sm" (click)="showMore()">{{ t().more(hidden()) }}</button>
      }
      @if (filter() === 'failing' && openRunButton()) {
        <button dsButton variant="ghost" size="sm" (click)="openRun.emit()">{{ t().openRun(after()) }}</button>
      }
    </div>
  `,
})
export class DsEvalCompare {
  /** The baseline's version: "v13". */
  readonly before = input.required<string>();
  /** The candidate's: "v14". */
  readonly after = input.required<string>();
  readonly cases = input.required<EvalCompareCase[]>();
  /** Which cases show; two-way with `[(filter)]`. */
  readonly filter = model<EvalCompareFilter>('all');
  /** The open case's id, or null; two-way with `[(openCase)]`. */
  readonly openCase = model<string | null>(null);
  /** How many cases show before Show more. */
  readonly visibleRows = input(7);
  /** Shows Open run under Failing (`(openRun)`). */
  readonly openRunButton = input(false, { transform: booleanAttribute });
  readonly labels = input<Partial<EvalCompareLabels>>({});

  readonly openRun = output<void>();

  protected readonly id = uniqueId('ds-eval-compare');
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  protected readonly filters = ['all', 'changed', 'failing'] as const;
  protected readonly t = computed<EvalCompareLabels>(() => ({ ...LABELS, ...this.labels() }));
  protected readonly counts = computed(() => evalCompareCounts(this.cases()));
  private readonly expanded = signal(false);
  private readonly matching = computed(() => this.cases().filter((c) => evalCompareShows(c, this.filter())));
  private readonly shown = computed(() => (this.expanded() ? this.matching() : this.matching().slice(0, this.visibleRows())));
  protected readonly hidden = computed(() => this.matching().length - this.shown().length);
  protected readonly rows = computed(() =>
    this.shown().map((c) => ({
      id: c.id,
      name: c.name,
      expected: c.expected,
      open: c.id === this.openCase(),
      verdict: evalVerdict(c),
      sides: [
        { ...c.before, version: this.before(), score: c.before.score.toFixed(2) },
        { ...c.after, version: this.after(), score: c.after.score.toFixed(2) },
      ],
    })),
  );
  protected readonly none = computed(() => {
    const filter = this.filter();
    return this.matching().length === 0 && filter !== 'all' ? this.t().none[filter](this.before(), this.after()) : undefined;
  });
  private readonly focusRow = signal<number | null>(null);

  constructor() {
    // Show more goes away: focus moves to the first case it revealed.
    afterRenderEffect(() => {
      const row = this.focusRow();
      if (row === null) return;
      untracked(() => {
        this.focusRow.set(null);
        this.host.querySelectorAll<HTMLElement>('.ds-eval-compare__case')[row]?.focus();
      });
    });
  }

  protected pick(value: string | string[]) {
    if (typeof value !== 'string' || !value) return;
    this.expanded.set(false);
    this.filter.set(value as EvalCompareFilter);
  }

  protected showMore() {
    this.focusRow.set(this.shown().length);
    this.expanded.set(true);
  }
}
