import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input, model, output } from '@angular/core';
import { DsButton } from '../button/button';
import { uniqueId } from '../internal/ids';
import { riArrowDownLineHidden, riArrowDownSLineHidden, riArrowRightLineHidden, riArrowRightLineTrail, riArrowRightSLineHidden, riArrowUpLineHidden, riListUnorderedHidden } from '../internal/remix';
import { DsTrailingIcon } from '../slots/slots';

// Styles live in @helloantek/ds-css (classes ds-change-summary*); this component renders ds-react's ChangeSummary markup.

/** Which way the number went. */
export type ChangeDirection = 'up' | 'down' | 'flat';
/** What the change means: good (green), bad (red) or about the same (grey). */
export type ChangeTone = 'good' | 'bad' | 'same';

/** One metric that moved. */
export interface ChangeItem {
  id: string;
  /** "Active users". */
  metric: string;
  /** One sentence: "Up 6.1% to 18.2K". */
  text: string;
  direction: ChangeDirection;
  /** Good when it helps, even when the number goes down (churn); `same` when it barely moved. */
  tone: ChangeTone;
  /** Why it changed, a paragraph each; with them the row opens. */
  why?: string[];
  /** The row's one action when open: "Open the tickets". */
  action?: string;
}

export interface ChangeSummaryLabels {
  title: string;
  /** The tile read out. */
  tone: (tone: ChangeTone) => string;
}

const LABELS: ChangeSummaryLabels = {
  title: "What's changed",
  tone: (tone) => (tone === 'good' ? 'good' : tone === 'bad' ? 'bad' : 'about the same'),
};

/**
 * Figma pattern "Change Summary" (`<section dsChangeSummary>`): what moved this week, in plain words. A row per
 * metric with an arrow in a small tile and one sentence: green when the change is good (even when the number goes
 * down, like churn), red when it is bad, grey when it barely moved. A row with reasons opens to why it changed, with
 * one action; too little data says so.
 *
 *     <section dsChangeSummary period="This week" [changes]="changes" [(open)]="open" (action)="act($event)"></section>
 */
@Component({
  selector: 'section[dsChangeSummary]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgTemplateOutlet, DsButton, DsTrailingIcon],
  host: {
    class: 'ds-change-summary',
    '[attr.aria-labelledby]': 'id + "-title"',
    '[attr.period]': 'null',
    '[attr.changes]': 'null',
    '[attr.empty]': 'null',
    '[attr.open]': 'null',
    '[attr.labels]': 'null',
  },
  template: `
    <ng-template #top let-change>
      <span class="ds-change-summary__metric">{{ change.metric }}</span>
      <span [class]="'ds-change-summary__tile ds-change-summary__tile--' + change.tone" role="img" [attr.aria-label]="t().tone(change.tone)">
        @switch (change.direction) {
          @case ('up') {
            ${riArrowUpLineHidden}
          }
          @case ('down') {
            ${riArrowDownLineHidden}
          }
          @default {
            ${riArrowRightLineHidden}
          }
        }
      </span>
      <span class="ds-change-summary__text">{{ change.text }}</span>
      @if (change.why?.length) {
        @if (open() === change.id) {
          ${riArrowDownSLineHidden}
        } @else {
          ${riArrowRightSLineHidden}
        }
      }
    </ng-template>
    <header class="ds-change-summary__header">
      ${riListUnorderedHidden}
      <h3 class="ds-change-summary__title" [id]="id + '-title'">{{ t().title }}</h3>
      <span class="ds-change-summary__period">{{ period() }}</span>
    </header>
    @if (changes().length) {
      <ul class="ds-change-summary__rows">
        @for (change of changes(); track change.id) {
          <li [class]="isOpen(change) ? 'ds-change-summary__row ds-change-summary__row--open' : 'ds-change-summary__row'" [attr.data-change]="change.id">
            @if (change.why?.length) {
              <button
                type="button"
                class="ds-change-summary__top"
                [attr.aria-expanded]="isOpen(change)"
                [attr.aria-controls]="isOpen(change) ? id + '-' + change.id : null"
                (click)="toggle(change.id)"
              >
                <ng-container [ngTemplateOutlet]="top" [ngTemplateOutletContext]="{ $implicit: change }" />
              </button>
            } @else {
              <div class="ds-change-summary__top"><ng-container [ngTemplateOutlet]="top" [ngTemplateOutletContext]="{ $implicit: change }" /></div>
            }
            @if (isOpen(change)) {
              <div class="ds-change-summary__why" [id]="id + '-' + change.id">
                @for (line of change.why; track $index) {
                  <p>{{ line }}</p>
                }
                @if (change.action) {
                  <div class="ds-change-summary__actions">
                    <button dsButton variant="outline" size="sm" (click)="action.emit(change.id)">{{ change.action }}${riArrowRightLineTrail}</button>
                  </div>
                }
              </div>
            }
          </li>
        }
      </ul>
    } @else if (empty(); as e) {
      <div class="ds-change-summary__empty">
        <strong>{{ e.title }}</strong>
        @if (e.text) {
          <span>{{ e.text }}</span>
        }
      </div>
    }
  `,
})
export class DsChangeSummary {
  /** The period: "This week". */
  readonly period = input.required<string>();
  readonly changes = input.required<ChangeItem[]>();
  /** With no changes: a title and a line. */
  readonly empty = input<{ title: string; text?: string }>();
  /** The row opened (its id); two-way bindable. */
  readonly open = model<string | null>(null);
  readonly labels = input<Partial<ChangeSummaryLabels>>({});
  /** An open row's action. */
  readonly action = output<string>();

  protected readonly id = uniqueId('ds-change-summary');
  protected readonly t = computed<ChangeSummaryLabels>(() => ({ ...LABELS, ...this.labels() }));

  protected isOpen(change: ChangeItem) {
    return !!change.why?.length && this.open() === change.id;
  }

  protected toggle(id: string) {
    this.open.set(this.open() === id ? null : id);
  }
}
