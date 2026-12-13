import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input, model, output, signal } from '@angular/core';
import { DsButton } from '../button/button';
import { uniqueId } from '../internal/ids';
import { riArrowRightSLineHidden, riCheckLineHidden, riCloseLineHidden, riTimeLineHidden } from '../internal/remix';

// Styles live in @helloantek/ds-css (classes ds-away-summary*); this component renders ds-react's AwaySummary markup.

export type AwayStatus = 'needs' | 'failed' | 'done';

/** One thing that happened while you were away. */
export interface AwayItem {
  id: string;
  title: string;
  /** One line on it: "2.3 GB, last read 41 days ago". */
  detail?: string;
  status: AwayStatus;
  /** Its one action: "Approve", "Retry". */
  action?: string;
  /** What a person did about it, shown instead of the detail. */
  acted?: string;
}

export interface AwaySummaryLabels {
  title: string;
  summary: (away: string, updates: number) => string;
  divider: (away: string, updates: number) => string;
  gotIt: string;
  needs: string;
  failed: string;
  done: string;
  more: (count: number) => string;
  show: string;
  undo: string;
}

const LABELS: AwaySummaryLabels = {
  title: 'While you were away',
  summary: (away, updates) => `${away} · ${updates} ${updates === 1 ? 'update' : 'updates'}`,
  divider: (away, updates) => `You were away ${away} · ${updates ? `${updates} ${updates === 1 ? 'update' : 'updates'}` : 'nothing new'}`,
  gotIt: 'Got it',
  needs: 'Needs you',
  failed: 'Failed',
  done: 'Done',
  more: (count) => `${count} more`,
  show: 'Show',
  undo: 'Undo',
};

/**
 * Figma pattern "Away Summary" (`<section dsAwaySummary>`): the "While you were away" card in a chat thread, right
 * where you left off. It says how long you were gone and lists what needs you, what failed and what's done, one short
 * row each with one action; done items fold behind a count. Got it folds the card into a one-line divider in the
 * thread, which opens it again.
 *
 *     <section dsAwaySummary away="2h 14m" [items]="items" moreText="Tests, docs and a cleanup" (action)="act($event)"></section>
 */
@Component({
  selector: 'section[dsAwaySummary]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgTemplateOutlet, DsButton],
  host: {
    '[class]': "folded() ? 'ds-away-summary ds-away-summary--folded' : 'ds-away-summary'",
    '[attr.aria-label]': 'folded() ? t().title : null',
    '[attr.aria-labelledby]': 'folded() ? null : id + "-title"',
    '[attr.away]': 'null',
    '[attr.updates]': 'null',
    '[attr.items]': 'null',
    '[attr.doneLimit]': 'null',
    '[attr.moreText]': 'null',
    '[attr.folded]': 'null',
    '[attr.labels]': 'null',
  },
  template: `
    <ng-template #mark let-status>
      <span [class]="'ds-away-summary__mark ds-away-summary__mark--' + status" aria-hidden="true">
        @switch (status) {
          @case ('done') {
            ${riCheckLineHidden}
          }
          @case ('failed') {
            ${riCloseLineHidden}
          }
          @case ('more') {
            ${riArrowRightSLineHidden}
          }
        }
      </span>
    </ng-template>
    @if (folded()) {
      <button type="button" class="ds-away-summary__divider" aria-expanded="false" (click)="folded.set(false)">
        <span class="ds-away-summary__rule" aria-hidden="true"></span>
        <span class="ds-away-summary__label">{{ t().divider(away(), count()) }}${riArrowRightSLineHidden}</span>
        <span class="ds-away-summary__rule" aria-hidden="true"></span>
      </button>
    } @else {
      <header class="ds-away-summary__header">
        ${riTimeLineHidden}
        <div class="ds-away-summary__heading">
          <h3 class="ds-away-summary__title" [id]="id + '-title'">{{ t().title }}</h3>
          <span class="ds-away-summary__sub">{{ t().summary(away(), count()) }}</span>
        </div>
        <button dsButton variant="outline" size="sm" (click)="folded.set(true)">{{ t().gotIt }}</button>
      </header>
      @if (sections().length > 0) {
        <div class="ds-away-summary__body">
          @for (section of sections(); track section.status) {
            <div class="ds-away-summary__section" role="group" [attr.aria-labelledby]="id + '-' + section.status">
              <h4 class="ds-away-summary__section-title" [id]="id + '-' + section.status">{{ sectionName(section.status) }}</h4>
              <ul class="ds-away-summary__rows">
                @for (item of section.shown; track item.id) {
                  <li [class]="rowClass(item)" [attr.data-item]="item.id">
                    <ng-container [ngTemplateOutlet]="mark" [ngTemplateOutletContext]="{ $implicit: item.acted ? 'done' : item.status }" />
                    <span class="ds-away-summary__text">
                      <strong>{{ item.title }}</strong>
                      @if (item.acted ?? item.detail) {
                        <span class="ds-away-summary__detail">{{ item.acted ?? item.detail }}</span>
                      }
                    </span>
                    @if (item.acted) {
                      <button dsButton variant="ghost" size="sm" (click)="action.emit({ item: item.id, action: t().undo })">{{ t().undo }}</button>
                    } @else if (item.action) {
                      <button dsButton variant="outline" size="sm" (click)="action.emit({ item: item.id, action: item.action })">{{ item.action }}</button>
                    }
                  </li>
                }
                @if (section.hidden > 0) {
                  <li class="ds-away-summary__row ds-away-summary__row--more">
                    <ng-container [ngTemplateOutlet]="mark" [ngTemplateOutletContext]="{ $implicit: 'more' }" />
                    <span class="ds-away-summary__text">
                      <strong>{{ t().more(section.hidden) }}</strong>
                      @if (moreText()) {
                        <span class="ds-away-summary__detail">{{ moreText() }}</span>
                      }
                    </span>
                    <button dsButton variant="ghost" size="sm" (click)="showAll.set(true)">{{ t().show }}</button>
                  </li>
                }
              </ul>
            </div>
          }
        </div>
      }
    }
  `,
})
export class DsAwaySummary {
  /** How long you were away: "2h 14m". */
  readonly away = input.required<string>();
  /** How many updates there were (defaults to the items). */
  readonly updates = input<number>();
  readonly items = input.required<AwayItem[]>();
  /** Done items shown before the rest fold behind a count. */
  readonly doneLimit = input(2);
  /** What the folded done items are: "Tests, docs and a cleanup". */
  readonly moreText = input<string>();
  /** Folded into a one-line divider (after Got it). */
  readonly folded = model(false);
  readonly labels = input<Partial<AwaySummaryLabels>>({});

  /** A row's action, or Undo on one acted on. */
  readonly action = output<{ item: string; action: string }>();

  protected readonly id = uniqueId('ds-away-summary');
  protected readonly showAll = signal(false);
  protected readonly t = computed<AwaySummaryLabels>(() => ({ ...LABELS, ...this.labels() }));
  protected readonly count = computed(() => this.updates() ?? this.items().length);
  protected readonly sections = computed(() =>
    (['needs', 'failed', 'done'] as const)
      .map((status) => {
        const rows = this.items().filter((item) => item.status === status);
        const shown = status === 'done' && !this.showAll() ? rows.slice(0, this.doneLimit()) : rows;
        return { status, shown, hidden: rows.length - shown.length };
      })
      .filter((s) => s.shown.length + s.hidden > 0),
  );

  protected sectionName(status: AwayStatus) {
    const t = this.t();
    return status === 'needs' ? t.needs : status === 'failed' ? t.failed : t.done;
  }

  protected rowClass(item: AwayItem) {
    return ['ds-away-summary__row', `ds-away-summary__row--${item.status}`, item.acted && 'ds-away-summary__row--acted'].filter(Boolean).join(' ');
  }
}
