import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { preflightSummary, type PreflightStatus, type PreflightSummary } from '@helloantek/ds-core';
import { DsButton } from '../button/button';
import { uniqueId } from '../internal/ids';
import { riCheckLineHidden, riCloseLineHidden, riErrorWarningLineHidden, riRefreshLineLead, riShieldCheckLineHidden } from '../internal/remix';
import { DsLeadingIcon } from '../slots/slots';
import { DsSpinner } from '../spinner/spinner';

// Styles live in @helloantek/ds-css (classes ds-preflight*); this component renders ds-react's PreflightChecks markup.

export type { PreflightStatus };

/** One check before the run. */
export interface PreflightCheck {
  id: string;
  label: string;
  status: PreflightStatus;
  /** What it found, on the right once it finished: "128 of 128", "$9.10 of $10", "3 failed". */
  result?: string;
  /** Opens under the row: why a warning matters, or what failed. */
  details?: string[];
  /** The details are code (test names, paths) in the mono face. */
  detailsAs?: 'text' | 'code';
}

export interface PreflightChecksLabels {
  title: string;
  /** The header counter: "2 of 5". */
  count: (done: number, total: number) => string;
  waiting: string;
  running: string;
  /** The footer line per state. */
  message: (summary: PreflightSummary) => string;
  run: string;
  runAnyway: string;
  cancel: string;
  recheck: string;
  /** The marks' names for screen readers. */
  status: Record<PreflightStatus, string>;
}

const LABELS: PreflightChecksLabels = {
  title: 'Preflight',
  count: (done, total) => `${done} of ${total}`,
  waiting: 'Waiting',
  running: 'Checking…',
  message: (s) =>
    s.state === 'checking'
      ? `Checking ${s.current || s.done + 1} of ${s.total}…`
      : s.state === 'passed'
        ? `All ${s.total} checks passed`
        : s.state === 'warning'
          ? `${s.warnings} ${s.warnings === 1 ? 'warning' : 'warnings'}`
          : `Fix ${s.failed} ${s.failed === 1 ? 'check' : 'checks'} to run`,
  run: 'Run',
  runAnyway: 'Run anyway',
  cancel: 'Cancel',
  recheck: 'Check again',
  status: { waiting: 'Waiting', running: 'Checking', passed: 'Passed', warning: 'Warning', failed: 'Failed' },
};

/**
 * Figma pattern "Preflight Checks" on a native `<section>`: the checks before a run that is hard to undo, each with
 * its status and what it found. Run waits for them, a warning lets it run anyway with the reason in view, a failure
 * holds it back and offers Check again (`(recheck)`).
 *
 *     <section dsPreflightChecks subject="Deploy billing-api to production" [checks]="checks" (run)="run()"></section>
 */
@Component({
  selector: 'section[dsPreflightChecks]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsButton, DsLeadingIcon, DsSpinner],
  host: {
    '[class]': '"ds-preflight ds-preflight--" + summary().state',
    '[attr.aria-labelledby]': 'id + "-title"',
    '[attr.aria-busy]': 'summary().state === "checking"',
    '[attr.subject]': 'null',
    '[attr.checks]': 'null',
    '[attr.labels]': 'null',
  },
  template: `
    <div class="ds-preflight__header">
      ${riShieldCheckLineHidden}
      <h3 class="ds-preflight__title" [id]="id + '-title'">{{ t().title }}</h3>
      <span class="ds-preflight__subject">{{ subject() }}</span>
      <span class="ds-preflight__count">{{ t().count(summary().done, summary().total) }}</span>
    </div>
    <ul class="ds-preflight__checks">
      @for (check of checks(); track check.id) {
        <li [class]="'ds-preflight__check ds-preflight__check--' + check.status">
          <div class="ds-preflight__row">
            <span class="ds-preflight__mark" role="img" [attr.aria-label]="t().status[check.status]">
              @switch (check.status) {
                @case ('passed') {
                  ${riCheckLineHidden}
                }
                @case ('failed') {
                  ${riCloseLineHidden}
                }
                @case ('warning') {
                  ${riErrorWarningLineHidden}
                }
                @case ('running') {
                  <span dsSpinner size="sm" decorative></span>
                }
              }
            </span>
            <span class="ds-preflight__label">{{ check.label }}</span>
            <span class="ds-preflight__result">{{ check.status === 'waiting' ? t().waiting : check.status === 'running' ? t().running : check.result }}</span>
          </div>
          @if (check.details?.length) {
            <div class="ds-preflight__details">
              @for (detail of check.details; track $index) {
                <p [class]="check.detailsAs === 'code' ? 'ds-preflight__detail ds-preflight__detail--code' : 'ds-preflight__detail'">{{ detail }}</p>
              }
            </div>
          }
        </li>
      }
    </ul>
    <div class="ds-preflight__footer">
      <p class="ds-preflight__message" role="status">{{ t().message(summary()) }}</p>
      @if (summary().state === 'failed') {
        <button dsButton variant="outline" size="sm" (click)="recheck.emit()">${riRefreshLineLead}{{ t().recheck }}</button>
      } @else {
        <button dsButton variant="ghost" size="sm" (click)="cancel.emit()">{{ t().cancel }}</button>
      }
      <button dsButton size="sm" [disabled]="!summary().canRun" (click)="run.emit()">{{ summary().state === 'warning' ? t().runAnyway : t().run }}</button>
    </div>
  `,
})
export class DsPreflightChecks {
  /** What is about to run: "Deploy billing-api to production". */
  readonly subject = input('');
  readonly checks = input.required<PreflightCheck[]>();
  readonly labels = input<Partial<PreflightChecksLabels>>({});

  readonly run = output<void>();
  readonly cancel = output<void>();
  /** Check again, after a failure. */
  readonly recheck = output<void>();

  protected readonly id = uniqueId('ds-preflight');
  protected readonly t = computed<PreflightChecksLabels>(() => ({ ...LABELS, ...this.labels() }));
  protected readonly summary = computed(() => preflightSummary(this.checks()));
}
