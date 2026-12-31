import { ChangeDetectionStrategy, Component, computed, input, model, output } from '@angular/core';
import { researchPagesProgress, researchStepStates, type ResearchPageState, type ResearchStepState } from '@helloantek/ds-core';
import { DsBadge } from '../badge/badge';
import { DsButton } from '../button/button';
import { uniqueId } from '../internal/ids';
import { riArrowDownSLineHidden, riArrowUpSLineHidden, riArticleLineHidden, riCheckLine, riExternalLinkLineTrail, riPlayLineLead, riSearchLineHidden, riStopLine, riStopLineLead, riTimeLineHidden } from '../internal/remix';
import { DsLeadingIcon, DsTrailingIcon } from '../slots/slots';
import { DsSpinner } from '../spinner/spinner';
import { DsStepper } from '../stepper/stepper';

// Styles live in @helloantek/ds-css (classes ds-web-search*, ds-deep-research*, ds-research__*); these components
// render ds-react's WebSearch and DeepResearch. Running the search is yours: pass where it got as it changes.

export type { ResearchPageState, ResearchStepState };

const DONE = `<span class="ds-research__done" aria-hidden="true">${riCheckLine}</span>`;

export interface WebSearchPage {
  id: string;
  /** The site: "gov.uk". */
  site: string;
  /** Its round letter (default: the site's first letter). */
  letter?: string;
  title: string;
  state: ResearchPageState;
}

export interface WebSearchLabels {
  label: string;
  searching: string;
  reading: string;
  done: (pages: number, searches: number) => string;
  searches: (count: number) => string;
  queued: string;
  readingPage: string;
}

const WEB_LABELS: WebSearchLabels = {
  label: 'Web search',
  searching: 'Searching the web',
  reading: 'Reading pages',
  done: (p, s) => `Read ${p} pages from ${s} searches`,
  searches: (n) => `${n} searches`,
  queued: 'Queued',
  readingPage: 'Reading',
};

/**
 * Figma pattern "Research Progress", web search, on a native `<section>`: the queries appear as they are sent, then the
 * pages are read one at a time with a meter, and it folds to one line above the answer. The header opens and folds it.
 *
 *     <section dsWebSearch state="reading" [queries]="queries" [pages]="pages"></section>
 */
@Component({
  selector: 'section[dsWebSearch]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsSpinner],
  host: {
    '[class]': 'classes()',
    '[attr.aria-label]': 't().label',
    '[attr.aria-busy]': 'state() !== "done" || null',
    '[attr.state]': 'null',
    '[attr.queries]': 'null',
    '[attr.pages]': 'null',
    '[attr.elapsed]': 'null',
    '[attr.open]': 'null',
    '[attr.labels]': 'null',
  },
  template: `
    <button type="button" class="ds-web-search__header" [attr.aria-expanded]="shown()" [attr.aria-controls]="id + '-body'" (click)="open.set(!shown())">
      @if (state() === 'done') {
        ${DONE}
      } @else {
        <span dsSpinner decorative></span>
      }
      <span class="ds-web-search__title">{{ title() }}</span>
      @if (state() === 'reading') {
        <span class="ds-web-search__count">{{ progress().text }}</span>
      }
      @if (state() === 'done' && elapsed() !== undefined) {
        <span class="ds-web-search__count">{{ elapsed() }}</span>
      }
      @if (shown()) {
        ${riArrowUpSLineHidden}
      } @else {
        ${riArrowDownSLineHidden}
      }
    </button>
    @if (state() === 'reading' && shown()) {
      <div class="ds-web-search__meter" aria-hidden="true"><span class="ds-web-search__meter-fill" [style.width.%]="progress().share * 100"></span></div>
    }
    @if (shown()) {
      <div [id]="id + '-body'" class="ds-web-search__body">
        @if (state() === 'searching') {
          <ul class="ds-web-search__queries">
            @for (q of queries(); track $index; let last = $last) {
              <li [class]="last ? 'ds-web-search__query ds-web-search__query--new' : 'ds-web-search__query'">${riSearchLineHidden}<span>{{ q }}</span></li>
            }
          </ul>
          <div class="ds-web-search__placeholders" aria-hidden="true">
            @for (i of [0, 1, 2]; track i) {
              <span class="ds-web-search__placeholder"><span></span><span></span></span>
            }
          </div>
        } @else {
          <p class="ds-web-search__summary">${riSearchLineHidden}<span>{{ t().searches(queries().length) }} · {{ queries().join(', ') }}</span></p>
          <ul class="ds-web-search__pages">
            @for (p of pages(); track p.id) {
              <li [class]="'ds-web-search__page ds-web-search__page--' + p.state">
                <span class="ds-research__source ds-research__source--square" aria-hidden="true">{{ p.letter ?? p.site.charAt(0).toUpperCase() }}</span>
                <span class="ds-web-search__site">{{ p.site }}</span>
                <span class="ds-web-search__page-title">{{ p.title }}</span>
                @if (p.state === 'done') {
                  ${DONE}
                } @else if (p.state === 'reading') {
                  <span dsSpinner [label]="t().readingPage"></span>
                } @else {
                  <span class="ds-web-search__queued">{{ t().queued }}</span>
                }
              </li>
            }
          </ul>
        }
      </div>
    }
  `,
})
export class DsWebSearch {
  /** Where it got: sending queries, reading pages, or done (it folds to one line above the answer). */
  readonly state = input.required<'searching' | 'reading' | 'done'>();
  /** The queries sent so far; the last one is new while it searches. */
  readonly queries = input<string[]>([]);
  /** The pages it reads, one at a time. */
  readonly pages = input<WebSearchPage[]>([]);
  /** Once done: how long it took ("14 s"). */
  readonly elapsed = input<string>();
  /** Whether it shows its queries and pages (default: open until done). */
  readonly open = model<boolean | undefined>(undefined);
  readonly labels = input<Partial<WebSearchLabels>>({});

  protected readonly id = uniqueId('ds-web-search');
  protected readonly t = computed<WebSearchLabels>(() => ({ ...WEB_LABELS, ...this.labels() }));
  protected readonly shown = computed(() => this.open() ?? this.state() !== 'done');
  protected readonly progress = computed(() => researchPagesProgress(this.pages().map((p) => p.state)));
  protected readonly title = computed(() => {
    const t = this.t();
    return this.state() === 'searching' ? t.searching : this.state() === 'reading' ? t.reading : t.done(this.pages().length, this.queries().length);
  });
  protected readonly classes = computed(() => `ds-web-search ds-web-search--${this.state()}${this.shown() ? ' ds-web-search--open' : ''}`);
}

export interface DeepResearchSection {
  id: string;
  title: string;
  summary: string;
  /** The letters of the sources it cites. */
  cites: string[];
}

export interface DeepResearchLabels {
  title: string;
  phases: [string, string, string];
  plan: string;
  stop: string;
  resume: string;
  done: string;
  openReport: string;
}

const DEEP_LABELS: DeepResearchLabels = {
  title: 'Deep research',
  phases: ['Search', 'Read', 'Write'],
  plan: 'Plan',
  stop: 'Stop',
  resume: 'Resume',
  done: 'Done',
  openReport: 'Open report',
};

/**
 * Figma pattern "Research Progress", deep research, on a native `<section>`: its phases on a Stepper bar, its plan
 * step by step, the sources it found and how long it has run, Stop and Resume (it keeps its place), and at the end the
 * report's sections with the sources each cites and Open report.
 *
 *     <section dsDeepResearch question="Can a 1900s terraced house run on a heat pump?" status="running" [phase]="1" [plan]="plan" [step]="1"></section>
 */
@Component({
  selector: 'section[dsDeepResearch]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsBadge, DsButton, DsLeadingIcon, DsSpinner, DsStepper, DsTrailingIcon],
  host: {
    '[class]': '"ds-deep-research ds-deep-research--" + status()',
    '[attr.aria-labelledby]': 'id + "-title"',
    '[attr.aria-busy]': 'status() === "running" || null',
    '[attr.question]': 'null',
    '[attr.status]': 'null',
    '[attr.phase]': 'null',
    '[attr.plan]': 'null',
    '[attr.step]': 'null',
    '[attr.planOpen]': 'null',
    '[attr.sources]': 'null',
    '[attr.summary]': 'null',
    '[attr.elapsed]': 'null',
    '[attr.footer]': 'null',
    '[attr.report]': 'null',
    '[attr.activeSection]': 'null',
    '[attr.labels]': 'null',
  },
  template: `
    <div class="ds-deep-research__header">
      <div class="ds-deep-research__name">
        <h3 [id]="id + '-title'" class="ds-deep-research__title">{{ t().title }}</h3>
        <span class="ds-deep-research__question">{{ question() }}</span>
      </div>
      @if (status() === 'running') {
        <button dsButton variant="outline" size="sm" (click)="stop.emit()">${riStopLineLead}{{ t().stop }}</button>
      } @else if (status() === 'stopped') {
        <button dsButton size="sm" (click)="resume.emit()">${riPlayLineLead}{{ t().resume }}</button>
      } @else {
        <span dsBadge variant="tint" color="green">{{ t().done }}</span>
      }
    </div>
    <div class="ds-deep-research__rail">
      <ol dsStepper variant="bar" [attr.aria-label]="t().title" [steps]="phaseSteps()" [current]="done() ? 3 : phase()"></ol>
    </div>
    <div class="ds-deep-research__plan">
      <button type="button" class="ds-deep-research__toggle" [attr.aria-expanded]="planShown()" [attr.aria-controls]="id + '-plan'" (click)="planOpen.set(!planShown())">
        <span class="ds-deep-research__toggle-label">{{ t().plan }}</span>
        <span class="ds-deep-research__toggle-count">{{ current() }} of {{ plan().length }}</span>
        @if (planShown()) {
          ${riArrowUpSLineHidden}
        } @else {
          ${riArrowDownSLineHidden}
        }
      </button>
      @if (planShown()) {
        <ol [id]="id + '-plan'" class="ds-deep-research__steps">
          @for (label of plan(); track $index; let i = $index) {
            <li [class]="'ds-deep-research__step ds-deep-research__step--' + states()[i]">
              @switch (states()[i]) {
                @case ('done') {
                  ${DONE}
                }
                @case ('running') {
                  <span dsSpinner decorative></span>
                }
                @case ('stopped') {
                  <span class="ds-deep-research__stopped" aria-hidden="true">${riStopLine}</span>
                }
                @default {
                  <span class="ds-deep-research__upcoming" aria-hidden="true"></span>
                }
              }
              <span>{{ label }}</span>
            </li>
          }
        </ol>
      }
    </div>
    @if (done() && report(); as r) {
      <div class="ds-deep-research__report">
        <div class="ds-deep-research__report-title">
          ${riArticleLineHidden}
          <span>{{ r.title }}</span>
          @if (r.meta !== undefined) {
            <span class="ds-deep-research__report-meta">{{ r.meta }}</span>
          }
        </div>
        <ol class="ds-deep-research__sections">
          @for (s of r.sections; track s.id; let i = $index) {
            <li [class]="activeSection() === s.id ? 'ds-deep-research__section ds-deep-research__section--active' : 'ds-deep-research__section'">
              <span class="ds-deep-research__section-number">{{ i + 1 }}</span>
              <span class="ds-deep-research__section-text">
                <span class="ds-deep-research__section-title">{{ s.title }}</span>
                <span class="ds-deep-research__section-summary">{{ s.summary }}</span>
              </span>
              <span class="ds-deep-research__cites">
                @for (c of s.cites; track $index) {
                  <span class="ds-research__source ds-research__source--sm">{{ c }}</span>
                }
              </span>
            </li>
          }
        </ol>
      </div>
    } @else {
      <div class="ds-deep-research__sources">
        <span class="ds-deep-research__stack" aria-hidden="true">
          @for (s of sources().slice(0, 5); track $index) {
            <span class="ds-research__source">{{ s }}</span>
          }
        </span>
        <span class="ds-deep-research__summary">{{ summary() }}</span>
        @if (elapsed() !== undefined) {
          <span class="ds-deep-research__elapsed">${riTimeLineHidden}{{ elapsed() }}</span>
        }
      </div>
    }
    @if (footer() !== undefined) {
      <div class="ds-deep-research__footer">
        <span class="ds-deep-research__footer-text">{{ footer() }}</span>
        @if (done()) {
          <button dsButton size="sm" (click)="openReport.emit()">{{ t().openReport }}${riExternalLinkLineTrail}</button>
        }
      </div>
    }
  `,
})
export class DsDeepResearch {
  /** What it looks into. */
  readonly question = input.required<string>();
  /** It works, you stopped it (it keeps its place), or the report is written. */
  readonly status = input.required<'running' | 'stopped' | 'done'>();
  /** The phase it is in: 0 Search, 1 Read, 2 Write (done: all three). */
  readonly phase = input(0);
  /** The plan's steps. */
  readonly plan = input<string[]>([]);
  /** The step it works on (the ones before it are done). */
  readonly step = input(0);
  /** Whether the plan's steps show (default: open until done). */
  readonly planOpen = model<boolean | undefined>(undefined);
  /** The sources found so far, as letters (the first five show). */
  readonly sources = input<string[]>([]);
  readonly summary = input<string>();
  readonly elapsed = input<string>();
  readonly footer = input<string>();
  readonly report = input<{ title: string; meta?: string; sections: DeepResearchSection[] }>();
  /** The section that shows highlighted (as on hover). */
  readonly activeSection = input<string | null>(null);
  readonly labels = input<Partial<DeepResearchLabels>>({});

  readonly stop = output<void>();
  readonly resume = output<void>();
  readonly openReport = output<void>();

  protected readonly id = uniqueId('ds-deep-research');
  protected readonly t = computed<DeepResearchLabels>(() => ({ ...DEEP_LABELS, ...this.labels() }));
  protected readonly done = computed(() => this.status() === 'done');
  protected readonly planShown = computed(() => this.planOpen() ?? !this.done());
  protected readonly phaseSteps = computed(() => this.t().phases.map((label) => ({ label })));
  protected readonly current = computed(() => (this.done() ? this.plan().length : Math.min(this.step(), this.plan().length)));
  protected readonly states = computed(() => researchStepStates(this.plan().length, this.done() ? this.plan().length : this.step(), this.status() === 'stopped'));
}
