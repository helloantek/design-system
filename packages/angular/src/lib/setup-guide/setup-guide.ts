import { ChangeDetectionStrategy, Component, computed, input, model, output } from '@angular/core';
import { guideGroupDone, guideOpenGroup, guideProgress, guideTaskStates, toggleId } from '@helloantek/ds-core';
import { DsButton } from '../button/button';
import { uniqueId } from '../internal/ids';
import { riArrowDownSLine, riArrowUpSLine, riArrowUpSLineIcon, riCheckLine, riCloseLineIcon, riCollapseDiagonalLineIcon } from '../internal/remix';
import { DsProgress } from '../progress/progress';
import { DsIcon } from '../slots/slots';

// Styles live in @helloantek/ds-css (classes ds-setup-guide*); this component renders ds-react's SetupGuide markup and
// behaviour. Which tasks are ready or locked, which group opens and the count come from ds-core (onboarding.ts).

export interface SetupGuideTask {
  id: string;
  label: string;
}

export interface SetupGuideGroup {
  id: string;
  title: string;
  tasks: SetupGuideTask[];
}

export interface SetupGuideLabels {
  edit: string;
  editDone: string;
  fold: string;
  unfold: string;
  close: string;
  dismiss: string;
  progress: (done: number, total: number) => string;
  tasks: (count: number) => string;
  doneTitle: string;
  doneText: string;
  locked: string;
}

const LABELS: SetupGuideLabels = {
  edit: 'Edit',
  editDone: 'Done',
  fold: 'Fold',
  unfold: 'Open',
  close: 'Close',
  dismiss: 'Dismiss',
  progress: (done, total) => `${done} of ${total} tasks done`,
  tasks: (count) => `${count} ${count === 1 ? 'task' : 'tasks'}`,
  doneTitle: 'Setup complete',
  doneText: 'Everything is set up.',
  locked: 'after the task before it',
};

const CHECK = `<span class="ds-setup-guide__status ds-setup-guide__status--done" aria-hidden="true">${riCheckLine}</span>`;

/**
 * Figma pattern "Setup Guide" (`<ds-setup-guide>`): an onboarding panel for a corner of the dashboard. A bar with how
 * many tasks are done, then groups of tasks that open one at a time. Each task unlocks the next (a locked one has a
 * dashed ring); a finished task and a finished group strike through and the next group opens. Edit hides groups you do
 * not need; the panel folds into a small bar and back; when everything is done it says so.
 *
 *     <ds-setup-guide title="Setup guide" [groups]="groups" [(done)]="done" (close)="hide()" />
 */
@Component({
  selector: 'ds-setup-guide',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsButton, DsIcon, DsProgress],
  host: {
    style: 'display: contents',
    '[attr.title]': 'null',
    '[attr.groups]': 'null',
    '[attr.done]': 'null',
    '[attr.hidden]': 'null',
    '[attr.openGroup]': 'null',
    '[attr.editing]': 'null',
    '[attr.folded]': 'null',
    '[attr.labels]': 'null',
  },
  template: `
    <section class="ds-setup-guide" [attr.aria-labelledby]="titleId">
      @if (folded()) {
        <div class="ds-setup-guide__folded">
          <h3 class="ds-setup-guide__title" [id]="titleId">{{ title() }}</h3>
          <div dsProgress [value]="progress().done" [max]="progress().total" [valueLabel]="false" [aria-label]="t().progress(progress().done, progress().total)"></div>
          <span class="ds-setup-guide__count" aria-hidden="true">{{ progress().done }}/{{ progress().total }}</span>
          <button type="button" dsButton variant="ghost" size="xs" [attr.aria-label]="t().unfold" aria-expanded="false" (click)="folded.set(false)">${riArrowUpSLineIcon}</button>
        </div>
      } @else if (allDone() && !editing()) {
        <div class="ds-setup-guide__done">
          <span class="ds-setup-guide__status ds-setup-guide__status--done ds-setup-guide__status--lg" aria-hidden="true">${riCheckLine}</span>
          <h3 class="ds-setup-guide__done-title" [id]="titleId">{{ t().doneTitle }}</h3>
          <p class="ds-setup-guide__done-text">{{ t().doneText }}</p>
          <button type="button" dsButton variant="outline" size="sm" (click)="dismiss.emit()">{{ t().dismiss }}</button>
        </div>
      } @else {
        <div class="ds-setup-guide__header">
          <div class="ds-setup-guide__top">
            <h3 class="ds-setup-guide__title" [id]="titleId">{{ title() }}</h3>
            <span class="ds-setup-guide__spacer"></span>
            @if (editing()) {
              <button type="button" dsButton size="xs" (click)="editing.set(false)">{{ t().editDone }}</button>
            } @else {
              <button type="button" dsButton variant="ghost" size="xs" (click)="editing.set(true)">{{ t().edit }}</button>
              <button type="button" dsButton variant="ghost" size="xs" [attr.aria-label]="t().fold" aria-expanded="true" (click)="folded.set(true)">${riCollapseDiagonalLineIcon}</button>
              <button type="button" dsButton variant="ghost" size="xs" [attr.aria-label]="t().close" (click)="close.emit()">${riCloseLineIcon}</button>
            }
          </div>
          <div class="ds-setup-guide__progress">
            <div dsProgress [value]="progress().done" [max]="progress().total" [valueLabel]="false" [aria-label]="t().progress(progress().done, progress().total)"></div>
            <span class="ds-setup-guide__count" aria-hidden="true">{{ progress().done }}/{{ progress().total }}</span>
          </div>
        </div>
        <div class="ds-setup-guide__separator" aria-hidden="true"></div>
        <div class="ds-setup-guide__groups">
          @if (editing()) {
            @for (group of groups(); track group.id) {
              <label class="ds-setup-guide__pick">
                <span class="ds-checkbox">
                  <input [id]="id + '-' + group.id + '-check'" type="checkbox" class="ds-checkbox__input" [checked]="!hidden().includes(group.id)" [attr.aria-labelledby]="id + '-' + group.id + '-pick'" (change)="pick(group.id, $event)" />
                  <svg class="ds-checkbox__check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.14" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg>
                  <svg class="ds-checkbox__minus" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.14" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14" /></svg>
                </span>
                <span class="ds-setup-guide__pick-name" [id]="id + '-' + group.id + '-pick'">{{ group.title }}</span>
                <span class="ds-setup-guide__pick-count">{{ t().tasks(group.tasks.length) }}</span>
              </label>
            }
          } @else {
            @for (group of progress().groups; track group.id) {
              <div [class]="groupClass(group)">
                <button type="button" class="ds-setup-guide__group-title" [attr.aria-expanded]="openGroup() === group.id" [attr.aria-controls]="openGroup() === group.id ? id + '-' + group.id + '-tasks' : null" (click)="setOpen(openGroup() === group.id ? null : group.id)">
                  @if (groupDone(group)) {
                    ${CHECK}
                  }
                  <span class="ds-setup-guide__group-name">{{ group.title }}</span>
                  <span class="ds-setup-guide__chevron" aria-hidden="true">
                    @if (openGroup() === group.id) {
                      ${riArrowUpSLine}
                    } @else {
                      ${riArrowDownSLine}
                    }
                  </span>
                </button>
                @if (openGroup() === group.id) {
                  <ul class="ds-setup-guide__tasks" [id]="id + '-' + group.id + '-tasks'">
                    @for (task of group.tasks; track task.id; let i = $index) {
                      <li>
                        <button
                          type="button"
                          [class]="taskClass(group, i)"
                          [attr.aria-pressed]="state(group, i) === 'done'"
                          [attr.aria-description]="state(group, i) === 'locked' ? t().locked : null"
                          [disabled]="state(group, i) === 'locked'"
                          (click)="press(task.id, group)"
                        >
                          @if (state(group, i) === 'done') {
                            ${CHECK}
                          } @else {
                            <span [class]="state(group, i) === 'locked' ? 'ds-setup-guide__status ds-setup-guide__status--locked' : 'ds-setup-guide__status'" aria-hidden="true"></span>
                          }
                          <span class="ds-setup-guide__task-label">{{ task.label }}</span>
                        </button>
                      </li>
                    }
                  </ul>
                }
              </div>
            }
          }
        </div>
      }
    </section>
  `,
})
export class DsSetupGuide {
  /** "Setup guide". */
  readonly title = input.required<string>();
  readonly groups = input.required<SetupGuideGroup[]>();
  /** The tasks done (ids), two-way with `[(done)]`. */
  readonly done = model<string[]>([]);
  /** Groups hidden in Edit, two-way with `[(hidden)]`. */
  readonly hidden = model<string[]>([]);
  /** The open group, two-way with `[(openGroup)]`; `undefined` opens the first one not done. */
  readonly openGroupChoice = model<string | null | undefined>(undefined, { alias: 'openGroup' });
  /** Edit: choose the groups you need, two-way with `[(editing)]`. */
  readonly editing = model(false);
  /** Folded into a small bar, two-way with `[(folded)]`. */
  readonly folded = model(false);
  readonly labels = input<Partial<SetupGuideLabels>>({});
  /** A task pressed (it is then marked done, or undone when it was). */
  readonly task = output<string>();
  /** The × in the header. */
  readonly close = output<void>();
  /** Dismiss, once every task is done. */
  readonly dismiss = output<void>();

  protected readonly t = computed<SetupGuideLabels>(() => ({ ...LABELS, ...this.labels() }));
  protected readonly id = uniqueId('ds-setup-guide');
  protected readonly titleId = `${this.id}-title`;
  // While editing, the bar still counts every group (as Figma's Edit draws it); hidden ones drop out after Done.
  protected readonly progress = computed(() => guideProgress(this.groups(), this.done(), this.editing() ? [] : this.hidden()));
  protected readonly openGroup = computed(() => {
    const chosen = this.openGroupChoice();
    return chosen === undefined ? guideOpenGroup(this.groups(), this.done(), this.hidden()) : chosen;
  });
  protected readonly allDone = computed(() => this.progress().total > 0 && this.progress().done === this.progress().total);

  protected groupDone(group: SetupGuideGroup) {
    return guideGroupDone(group, this.done());
  }

  protected state(group: SetupGuideGroup, index: number) {
    return guideTaskStates(group, this.done())[index];
  }

  protected groupClass(group: SetupGuideGroup) {
    return ['ds-setup-guide__group', this.openGroup() === group.id && 'ds-setup-guide__group--open', this.groupDone(group) && 'ds-setup-guide__group--done'].filter(Boolean).join(' ');
  }

  protected taskClass(group: SetupGuideGroup, index: number) {
    const state = this.state(group, index);
    return state === 'ready' ? 'ds-setup-guide__task' : `ds-setup-guide__task ds-setup-guide__task--${state}`;
  }

  protected setOpen(group: string | null | undefined) {
    this.openGroupChoice.set(group);
  }

  protected press(taskId: string, group: SetupGuideGroup) {
    this.task.emit(taskId);
    const next = toggleId(this.done(), taskId);
    this.done.set(next);
    // A group just finished hands over to the next one.
    if (guideGroupDone(group, next)) this.setOpen(undefined);
  }

  protected pick(group: string, event: Event) {
    const keep = (event.target as HTMLInputElement).checked;
    this.hidden.set(toggleId(this.hidden(), group, !keep));
  }
}
