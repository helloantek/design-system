import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, ElementRef, afterRenderEffect, booleanAttribute, computed, inject, input, output, signal, untracked } from '@angular/core';
import { evalChange, evalMetricPasses, evalPasses, formatEvalDelta, type EvalStatus } from '@helloantek/ds-core';
import { DsBadge } from '../badge/badge';
import { DsButton } from '../button/button';
import { uniqueId } from '../internal/ids';
import { riFlaskLineHidden, riPlayLineLead } from '../internal/remix';
import { DsLeadingIcon } from '../slots/slots';
import { DsSpinner } from '../spinner/spinner';

// Styles live in @helloantek/ds-css (classes ds-eval-scorecard*); this component renders ds-react's EvalScorecard markup
// and judges the scores against their marks. The eval runs on your side.

export type { EvalStatus };

/** A case the metric failed. */
export interface EvalCase {
  id: string;
  /** What was asked: "Refund after 30 days". */
  title: string;
  /** What was expected and what came back. */
  detail?: string;
}

export interface EvalMetric {
  id: string;
  name: string;
  /** In percent. */
  score: number;
  /** The least it has to score, in percent. */
  passMark: number;
  /** The change since the last version, in points. */
  delta?: number;
  /** How many cases failed it. */
  failing?: number;
  /** A few of them; they open under the metric, at first when it is below its mark. */
  cases?: EvalCase[];
}

/** A figure for the footer: "p95 latency 2.1 s", and its change ("−0.3 s", good or bad). */
export interface EvalFact {
  text: string;
  change?: { text: string; better: boolean };
}

export interface EvalScorecardLabels {
  title: string;
  status: Record<Exclude<EvalStatus, 'empty'>, string>;
  run: (name: string, version: string, cases: number) => string;
  progress: (done: number, cases: number) => string;
  soFar: string;
  summary: (passMark: number, delta: string | undefined, baseline: string | undefined) => string;
  /** The names of the bars and the changes for screen readers. */
  passMark: (passMark: number) => string;
  change: Record<'better' | 'worse' | 'same', string>;
  failing: (count: number, metric: string) => string;
  marks: string;
  blocks: (version: string) => string;
  stop: string;
  openCases: string;
  viewFailures: string;
  compare: string;
  emptyTitle: (version: string) => string;
  runEval: string;
  announce: (status: EvalStatus, score: number | undefined) => string;
}

const LABELS: EvalScorecardLabels = {
  title: 'Eval',
  status: { running: 'Running', passed: 'Passed', regressed: 'Regressed' },
  run: (name, version, cases) => `${name} · ${version} · ${cases} cases`,
  progress: (done, cases) => `${done} of ${cases} cases`,
  soFar: 'so far',
  summary: (passMark, delta, baseline) => `overall · pass mark ${passMark}%${delta !== undefined ? ` · ${delta}${baseline !== undefined ? ` since ${baseline}` : ''}` : ''}`,
  passMark: (passMark) => `pass mark ${passMark}%`,
  change: { better: 'better', worse: 'worse', same: 'no change' },
  failing: (count, metric) => `${count} ${count === 1 ? 'case' : 'cases'} failed ${metric}`,
  marks: 'Pass marks are set per metric',
  blocks: (version) => `Blocks the release of ${version}`,
  stop: 'Stop',
  openCases: 'Open cases',
  viewFailures: 'View all failures',
  compare: 'Compare runs',
  emptyTitle: (version) => `No eval for ${version} yet`,
  runEval: 'Run eval',
  announce: (status, score) => (status === 'running' ? 'The eval is running' : status === 'passed' ? `Passed, ${score}% overall` : status === 'regressed' ? `Regressed, ${score}% overall` : ''),
};

/**
 * Figma pattern "Eval Scorecard" on a native `<section>`: one eval run. With `[done]` it runs, with `[score]` it has
 * finished, with neither no eval has run yet. It passed when the overall score and every metric reach their marks. A
 * metric with failing `cases` opens them; those below their mark start open.
 *
 *     <section dsEvalScorecard name="support-answers" version="v13" [cases]="200" [score]="87" [metrics]="metrics"></section>
 */
@Component({
  selector: 'section[dsEvalScorecard]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsBadge, DsButton, DsLeadingIcon, DsSpinner, NgTemplateOutlet],
  host: {
    '[class]': '"ds-eval-scorecard ds-eval-scorecard--" + status()',
    '[attr.aria-labelledby]': 'id + "-title"',
    '[attr.name]': 'null',
    '[attr.version]': 'null',
    '[attr.cases]': 'null',
    '[attr.done]': 'null',
    '[attr.remaining]': 'null',
    '[attr.score]': 'null',
    '[attr.passMark]': 'null',
    '[attr.delta]': 'null',
    '[attr.baseline]': 'null',
    '[attr.metrics]': 'null',
    '[attr.facts]': 'null',
    '[attr.estimate]': 'null',
    '[attr.compareButton]': 'null',
    '[attr.openCasesButton]': 'null',
    '[attr.caseButtons]': 'null',
    '[attr.labels]': 'null',
  },
  template: `
    <div class="ds-eval-scorecard__header">
      ${riFlaskLineHidden}
      <h3 class="ds-eval-scorecard__title" [id]="id + '-title'">{{ t().title }}</h3>
      <span class="ds-eval-scorecard__run">{{ t().run(name(), version(), cases()) }}</span>
      @if (badge(); as b) {
        <span dsBadge variant="tint" [color]="b.color">{{ b.text }}</span>
      }
    </div>
    @if (status() === 'empty') {
      <div class="ds-eval-scorecard__empty">
        <p class="ds-eval-scorecard__empty-title">{{ t().emptyTitle(version()) }}</p>
        @if (estimate() !== undefined) {
          <p>{{ estimate() }}</p>
        }
        <button dsButton size="sm" (click)="act(run)">${riPlayLineLead}{{ t().runEval }}</button>
      </div>
    } @else {
      <div class="ds-eval-scorecard__body">
        @if (status() === 'running') {
          <div class="ds-eval-scorecard__progress">
            <div class="ds-eval-scorecard__progress-row">
              <span dsSpinner size="sm" decorative></span>
              <span>{{ progress() }}</span>
              <span>{{ remaining() }}</span>
            </div>
            <div role="progressbar" [attr.aria-labelledby]="id + '-title'" aria-valuemin="0" [attr.aria-valuemax]="cases()" [attr.aria-valuenow]="done()" [attr.aria-valuetext]="progress()" class="ds-eval-scorecard__bar">
              <span class="ds-eval-scorecard__done" [style.--fill]="doneShare()"></span>
            </div>
          </div>
        } @else {
          <div tabindex="-1" [class]="'ds-eval-scorecard__overall ds-eval-scorecard__overall--' + (scorePasses() ? 'pass' : 'fail')">
            <p class="ds-eval-scorecard__score">
              <strong>{{ score() + '%' }}</strong>
              <span>{{ summary() }}</span>
            </p>
            <span aria-hidden="true" class="ds-eval-scorecard__meter">
              <span class="ds-eval-scorecard__fill" [style.--fill]="score()! / 100"></span>
              <span class="ds-eval-scorecard__mark" [style.--at]="passMark() / 100"></span>
            </span>
          </div>
        }
        <ul class="ds-eval-scorecard__metrics">
          @for (m of rows(); track m.id) {
            <li>
              @if (m.opens) {
                <button type="button" [attr.aria-expanded]="m.open" [attr.aria-controls]="m.open ? id + '-cases-' + m.id : null" [class]="m.class" (click)="fold(m.id, !m.open)"><ng-container [ngTemplateOutlet]="row" [ngTemplateOutletContext]="{ $implicit: m }" /></button>
              } @else {
                <div [class]="m.class"><ng-container [ngTemplateOutlet]="row" [ngTemplateOutletContext]="{ $implicit: m }" /></div>
              }
              @if (m.open) {
                <div class="ds-eval-scorecard__cases" [id]="id + '-cases-' + m.id">
                  <p class="ds-eval-scorecard__cases-title">{{ t().failing(m.failing, m.name) }}</p>
                  @for (c of m.cases; track c.id) {
                    @if (caseButtons()) {
                      <button type="button" class="ds-eval-scorecard__case" (click)="openCase.emit(c.id)"><ng-container [ngTemplateOutlet]="line" [ngTemplateOutletContext]="{ $implicit: c }" /></button>
                    } @else {
                      <div class="ds-eval-scorecard__case"><ng-container [ngTemplateOutlet]="line" [ngTemplateOutletContext]="{ $implicit: c }" /></div>
                    }
                  }
                </div>
              }
            </li>
          }
        </ul>
      </div>
      <div class="ds-eval-scorecard__footer">
        <span class="ds-eval-scorecard__note">
          @switch (status()) {
            @case ('running') {
              {{ t().marks }}
            }
            @case ('regressed') {
              {{ t().blocks(version()) }}
            }
            @default {
              @for (f of facts(); track $index) {
                <span>{{ ($index > 0 ? ' · ' : '') + f.text + (f.change ? ', ' : '') }}@if (f.change; as change) {<span [class]="'ds-eval-scorecard__change--' + (change.better ? 'better' : 'worse')">{{ change.text }}</span>}</span>
              }
            }
          }
        </span>
        @switch (status()) {
          @case ('running') {
            <button dsButton variant="ghost" size="sm" (click)="act(stop)">{{ t().stop }}</button>
          }
          @case ('passed') {
            @if (openCasesButton()) {
              <button dsButton variant="ghost" size="sm" (click)="openCases.emit()">{{ t().openCases }}</button>
            }
            @if (compareButton()) {
              <button dsButton variant="outline" size="sm" (click)="compare.emit()">{{ t().compare }}</button>
            }
          }
          @default {
            @if (compareButton()) {
              <button dsButton variant="ghost" size="sm" (click)="compare.emit()">{{ t().compare }}</button>
            }
            @if (openCasesButton()) {
              <button dsButton variant="outline" size="sm" (click)="openCases.emit()">{{ t().viewFailures }}</button>
            }
          }
        }
      </div>
    }
    <span role="status" class="ds-eval-scorecard__hidden">{{ t().announce(status(), score()) }}</span>

    <ng-template #row let-m>
          <span class="ds-eval-scorecard__name">{{ m.name }}</span>
          <span aria-hidden="true" class="ds-eval-scorecard__meter">
            <span class="ds-eval-scorecard__fill" [style.--fill]="m.score / 100"></span>
            <span class="ds-eval-scorecard__mark" [style.--at]="m.passMark / 100"></span>
          </span>
          <span class="ds-eval-scorecard__value">{{ m.score + '%' }}<span class="ds-eval-scorecard__hidden">{{ ', ' + t().passMark(m.passMark) + ', ' }}</span></span>
          <span [class]="m.changeClass">{{ m.change }}@if (m.changeName) {<span class="ds-eval-scorecard__hidden">{{ m.changeName }}</span>}</span>
    </ng-template>
    <ng-template #line let-c>
          <span class="ds-eval-scorecard__id">{{ c.id }}</span>
          <span class="ds-eval-scorecard__case-name">{{ c.title }}</span>
          @if (c.detail !== undefined) {
            <span class="ds-eval-scorecard__got">{{ c.detail }}</span>
          }
    </ng-template>
  `,
})
export class DsEvalScorecard {
  /** The eval's name: "support-answers". */
  readonly name = input.required<string>();
  /** The version it judges: "v13". */
  readonly version = input.required<string>();
  /** How many cases the set has. */
  readonly cases = input.required<number>();
  /** While it runs: how many cases are done. */
  readonly done = input<number | undefined>(undefined);
  /** While it runs: "about 4 min left". */
  readonly remaining = input<string | undefined>(undefined);
  /** The overall pass rate, in percent, once it has finished. */
  readonly score = input<number | undefined>(undefined);
  /** The least the overall score has to be, in percent. */
  readonly passMark = input(85);
  /** The change of the overall score since `baseline`, in points. */
  readonly delta = input<number | undefined>(undefined);
  /** The version before: "v12". */
  readonly baseline = input<string | undefined>(undefined);
  readonly metrics = input<EvalMetric[]>([]);
  /** The footer's figures once it passed. */
  readonly facts = input<EvalFact[]>([]);
  /** Before the first run, what it would take: "200 cases in the set · about 6 min · about $1.80". */
  readonly estimate = input<string | undefined>(undefined);
  /** Shows Compare runs once it has finished (`(compare)`). */
  readonly compareButton = input(false, { transform: booleanAttribute });
  /** Shows Open cases, or View all failures once it regressed (`(openCases)`). */
  readonly openCasesButton = input(false, { transform: booleanAttribute });
  /** Makes each failing case a button (`(openCase)`). */
  readonly caseButtons = input(false, { transform: booleanAttribute });
  readonly labels = input<Partial<EvalScorecardLabels>>({});

  readonly run = output<void>();
  readonly stop = output<void>();
  readonly compare = output<void>();
  readonly openCases = output<void>();
  /** The failing case's id. */
  readonly openCase = output<string>();

  protected readonly id = uniqueId('ds-eval-scorecard');
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  protected readonly t = computed<EvalScorecardLabels>(() => ({ ...LABELS, ...this.labels() }));
  protected readonly status = computed<EvalStatus>(() => {
    const score = this.score();
    if (this.done() !== undefined) return 'running';
    if (score === undefined) return 'empty';
    return evalPasses({ score, passMark: this.passMark() }, this.metrics()) ? 'passed' : 'regressed';
  });
  protected readonly badge = computed(() => {
    const status = this.status();
    if (status === 'empty') return undefined;
    return { text: this.t().status[status], color: status === 'running' ? ('blue' as const) : status === 'passed' ? ('green' as const) : ('red' as const) };
  });
  protected readonly progress = computed(() => this.t().progress(this.done() ?? 0, this.cases()));
  protected readonly doneShare = computed(() => (this.cases() > 0 ? (this.done() ?? 0) / this.cases() : 0));
  protected readonly scorePasses = computed(() => evalMetricPasses({ score: this.score() ?? 0, passMark: this.passMark() }));
  protected readonly summary = computed(() => {
    const delta = this.delta();
    return this.t().summary(this.passMark(), delta === undefined ? undefined : formatEvalDelta(delta), this.baseline());
  });
  private readonly folds = signal<Record<string, boolean>>({});
  protected readonly rows = computed(() => {
    const t = this.t();
    const running = this.status() === 'running';
    return this.metrics().map((m) => {
      const passes = evalMetricPasses(m);
      const opens = !running && !!m.cases?.length;
      const change = evalChange(m.delta ?? 0);
      return {
        id: m.id,
        name: m.name,
        score: m.score,
        passMark: m.passMark,
        cases: m.cases ?? [],
        failing: m.failing ?? m.cases?.length ?? 0,
        opens,
        open: opens && (this.folds()[m.id] ?? !passes),
        class: `ds-eval-scorecard__metric${running ? '' : passes ? ' ds-eval-scorecard__metric--pass' : ' ds-eval-scorecard__metric--fail'}`,
        changeClass: running || change === 'same' ? 'ds-eval-scorecard__change' : `ds-eval-scorecard__change ds-eval-scorecard__change--${change}`,
        change: running ? t.soFar : m.delta === undefined ? '' : formatEvalDelta(m.delta),
        changeName: running || m.delta === undefined ? '' : ` (${t.change[change]})`,
      };
    });
  });
  private seen: EvalStatus | undefined;
  private acted = false;

  constructor() {
    // Run eval and Stop go away with their state: focus moves to what took their place.
    afterRenderEffect(() => {
      const status = this.status();
      if (this.seen === status) return;
      this.seen = status;
      if (!this.acted) return;
      if (status !== 'running') this.acted = false;
      if (document.activeElement !== document.body) return;
      const target = this.host.querySelector<HTMLElement>(status === 'running' ? '.ds-eval-scorecard__footer .ds-button' : status === 'empty' ? '.ds-eval-scorecard__empty .ds-button' : '.ds-eval-scorecard__overall');
      untracked(() => target?.focus());
    });
  }

  protected fold(id: string, open: boolean) {
    this.folds.update((folds) => ({ ...folds, [id]: open }));
  }

  protected act(action: { emit: () => void }) {
    this.acted = true;
    action.emit();
  }
}
