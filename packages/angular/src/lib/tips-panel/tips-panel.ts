import { ChangeDetectionStrategy, Component, computed, input, model, numberAttribute, output } from '@angular/core';
import { tipsShown, toggleId } from '@helloantek/ds-core';
import { DsButton } from '../button/button';
import { uniqueId } from '../internal/ids';
import { riCheckLine } from '../internal/remix';

// Styles live in @helloantek/ds-css (classes ds-tips-panel*); this component renders ds-react's TipsPanel markup and
// behaviour. What it shows and counts comes from ds-core (onboarding.ts).

export interface TipsPanelTip {
  id: string;
  title: string;
  description: string;
  action: string;
  primary?: boolean;
  doneText?: string;
}

export interface TipsPanelLabels {
  count: (done: number, total: number) => string;
  more: (count: number) => string;
  nothingLeft: string;
  undo: string;
  close: string;
  allDoneTitle: string;
  allDoneText: string;
  taken: string;
}

const LABELS: TipsPanelLabels = {
  count: (done, total) => `${done}/${total} done`,
  more: (count) => `${count} more below`,
  nothingLeft: 'Nothing left',
  undo: 'Undo',
  close: 'Close',
  allDoneTitle: 'You have tried everything',
  allDoneText: 'Tips for new features show up here when they arrive.',
  taken: 'done',
};

/**
 * Figma pattern "Tips Panel" (`<section dsTipsPanel>`): a grid of short tips for features people have not tried yet,
 * each with one action. A tip that is taken turns into a quiet done state that says what happened, with Undo; the
 * header counts what is done and the footer what waits below; when every tip is taken the panel says so.
 *
 *     <section dsTipsPanel title="Tips" [tips]="tips" [(taken)]="taken" (action)="open($event)" (close)="hide()"></section>
 */
@Component({
  selector: 'section[dsTipsPanel]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsButton],
  host: {
    class: 'ds-tips-panel',
    '[attr.aria-labelledby]': 'id + "-title"',
    '[attr.title]': 'null',
    '[attr.tips]': 'null',
    '[attr.taken]': 'null',
    '[attr.limit]': 'null',
    '[attr.labels]': 'null',
  },
  template: `
    <div class="ds-tips-panel__header">
      <h3 class="ds-tips-panel__title" [id]="id + '-title'">{{ title() }}</h3>
      <span class="ds-tips-panel__spacer"></span>
      <span class="ds-tips-panel__count">{{ t().count(view().done, view().total) }}</span>
    </div>
    <div class="ds-tips-panel__separator" aria-hidden="true"></div>
    @if (allTaken()) {
      <div class="ds-tips-panel__done">
        <span class="ds-tips-panel__check ds-tips-panel__check--lg" aria-hidden="true">${riCheckLine}</span>
        <p class="ds-tips-panel__done-title">{{ t().allDoneTitle }}</p>
        <p class="ds-tips-panel__done-text">{{ t().allDoneText }}</p>
      </div>
    } @else {
      <ul class="ds-tips-panel__grid">
        @for (tip of view().shown; track tip.id) {
          <li [class]="isTaken(tip.id) ? 'ds-tips-panel__tip ds-tips-panel__tip--taken' : 'ds-tips-panel__tip'">
            <div class="ds-tips-panel__name">
              @if (isTaken(tip.id)) {
                <span class="ds-tips-panel__check" aria-hidden="true">${riCheckLine}</span>
              }
              <h4 class="ds-tips-panel__tip-title" [attr.aria-description]="isTaken(tip.id) ? t().taken : null">{{ tip.title }}</h4>
            </div>
            <p class="ds-tips-panel__text">{{ isTaken(tip.id) ? (tip.doneText ?? tip.description) : tip.description }}</p>
            <span class="ds-tips-panel__push"></span>
            @if (isTaken(tip.id)) {
              <button type="button" dsButton variant="ghost" size="xs" [attr.aria-label]="t().undo + ': ' + tip.title" (click)="setTaken(tip.id, false)">{{ t().undo }}</button>
            } @else {
              <button type="button" dsButton [variant]="tip.primary ? 'default' : 'outline'" size="xs" (click)="take(tip.id)">{{ tip.action }}</button>
            }
          </li>
        }
      </ul>
    }
    <div class="ds-tips-panel__separator" aria-hidden="true"></div>
    <div class="ds-tips-panel__footer">
      <p class="ds-tips-panel__more">{{ allTaken() || view().more === 0 ? t().nothingLeft : t().more(view().more) }}</p>
      <span class="ds-tips-panel__spacer"></span>
      <button type="button" dsButton variant="outline" size="sm" (click)="close.emit()">{{ t().close }}</button>
    </div>
  `,
})
export class DsTipsPanel {
  /** "Tips". */
  readonly title = input.required<string>();
  readonly tips = input.required<TipsPanelTip[]>();
  /** The tips taken (ids), two-way with `[(taken)]`. */
  readonly taken = model<string[]>([]);
  /** How many tips the grid shows (default 6); the rest are counted below. */
  readonly limit = input(6, { transform: numberAttribute });
  readonly labels = input<Partial<TipsPanelLabels>>({});
  /** A tip's action (it is then taken). */
  readonly action = output<string>();
  /** The footer's Close. */
  readonly close = output<void>();

  protected readonly t = computed<TipsPanelLabels>(() => ({ ...LABELS, ...this.labels() }));
  protected readonly id = uniqueId('ds-tips-panel');
  protected readonly view = computed(() => tipsShown(this.tips(), this.taken(), this.limit()));
  protected readonly allTaken = computed(() => this.view().total > 0 && this.view().done === this.view().total);

  protected isTaken(id: string) {
    return this.taken().includes(id);
  }

  protected setTaken(id: string, on: boolean) {
    this.taken.set(toggleId(this.taken(), id, on));
  }

  protected take(id: string) {
    this.action.emit(id);
    this.setTaken(id, true);
  }
}
