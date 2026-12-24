import { ChangeDetectionStrategy, Component, ElementRef, afterRenderEffect, computed, inject, input, output, signal } from '@angular/core';
import { changePreviewCount, type ChangePreviewCount } from '@helloantek/ds-core';
import { DsBadge } from '../badge/badge';
import { DsButton } from '../button/button';
import { DsCheckbox } from '../checkbox/checkbox';
import { uniqueId } from '../internal/ids';
import { riArrowGoBackLineLead, riArrowRightSLineHidden, riCheckLineHidden, riDatabase2LineHidden } from '../internal/remix';
import { DsLeadingIcon } from '../slots/slots';
import { DsSpinner } from '../spinner/spinner';

// Styles live in @helloantek/ds-css (classes ds-change-preview*); this component renders ds-react's ChangePreview markup.

export type { ChangePreviewCount };

export type ChangePreviewStatus = 'running' | 'ready' | 'applied';

/** One field the action changes. */
export interface ChangeField {
  name: string;
  before: string;
  after: string;
}

/** One record the action changes. */
export interface ChangeRecord {
  id: string;
  /** "Acme GmbH". */
  name: string;
  /** Its number or key, muted after the name: "#1042". */
  reference?: string;
  fields: ChangeField[];
  /** Left out of the change. */
  left?: boolean;
}

export interface ChangePreviewLabels {
  dryRun: string;
  /** The header count: "4 changes", "3 of 4 changes". */
  count: (count: ChangePreviewCount) => string;
  running: string;
  note: string;
  cancel: string;
  apply: (changes: number) => string;
  /** Apply while the dry run works, disabled. */
  applyWaiting: string;
  fields: (n: number) => string;
  leftOut: string;
  /** The checkbox's name. */
  include: (name: string) => string;
  /** The folded line once applied. */
  applied: (count: ChangePreviewCount) => string;
  undo: string;
  mark: string;
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

const LABELS: ChangePreviewLabels = {
  dryRun: 'Dry run',
  count: (c) => (c.kept === c.total ? plural(c.total, 'change', 'changes') : `${c.kept} of ${plural(c.total, 'change', 'changes')}`),
  running: 'Working out what would change…',
  note: 'Nothing has changed yet',
  cancel: 'Cancel',
  apply: (n) => `Apply ${plural(n, 'change', 'changes')}`,
  applyWaiting: 'Apply',
  fields: (n) => plural(n, 'field', 'fields'),
  leftOut: 'Left out',
  include: (name) => `Include ${name}`,
  applied: (c) => `Updated ${plural(c.records, 'record', 'records')}, ${plural(c.kept, 'change', 'changes')}`,
  undo: 'Undo',
  mark: 'Applied',
};

/**
 * Figma pattern "Change Preview" on a native `<section>`: a dry run of what an agent's action would change. Each of
 * the `[records]` lists its fields from before to after, with a checkbox to leave it out (`(leave)` with the id and
 * whether it is now left out; `leaveChangeRecord` from `@helloantek/ds-core`). Apply names how many changes it makes
 * (`(apply)`); while `status="running"` it waits, and once `applied` the card folds to a line with Undo (`(undo)`).
 * Focus follows the card as it folds.
 *
 *     <section dsChangePreview title="Update 3 customer records" [records]="records()" [status]="status()" (apply)="apply()"></section>
 */
@Component({
  selector: 'section[dsChangePreview]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsBadge, DsButton, DsCheckbox, DsLeadingIcon, DsSpinner],
  host: {
    '[class]': '"ds-change-preview ds-change-preview--" + status()',
    '[attr.aria-labelledby]': 'status() === "applied" ? null : id + "-title"',
    '[attr.aria-label]': 'status() === "applied" ? title() : null',
    '[attr.aria-busy]': 'status() === "applied" ? null : status() === "running"',
    '[attr.title]': 'null',
    '[attr.records]': 'null',
    '[attr.status]': 'null',
    '[attr.labels]': 'null',
  },
  template: `
    @if (status() === 'applied') {
      <div class="ds-change-preview__line">
        <span class="ds-change-preview__mark" role="img" [attr.aria-label]="t().mark">${riCheckLineHidden}</span>
        <p class="ds-change-preview__summary" role="status">{{ t().applied(count()) }}</p>
        <button dsButton variant="ghost" size="xs" (click)="press('undo')">${riArrowGoBackLineLead}{{ t().undo }}</button>
      </div>
    } @else {
      <div class="ds-change-preview__header">
        ${riDatabase2LineHidden}
        <h3 class="ds-change-preview__title" [id]="id + '-title'">{{ title() }}</h3>
        <span dsBadge variant="tint" color="neutral">{{ t().dryRun }}</span>
        @if (status() === 'ready') {
          <span class="ds-change-preview__count">{{ t().count(count()) }}</span>
        }
      </div>
      @if (status() === 'running') {
        <div class="ds-change-preview__running">
          <span dsSpinner size="sm" decorative></span>
          <span>{{ t().running }}</span>
        </div>
      } @else {
        <ul class="ds-change-preview__records">
          @for (record of records(); track record.id) {
            <li [class]="record.left ? 'ds-change-preview__record ds-change-preview__record--left' : 'ds-change-preview__record'">
              <div class="ds-change-preview__record-header">
                <ds-checkbox [aria-label]="t().include(record.name)" [checked]="!record.left" (checkedChange)="leave.emit({ id: record.id, left: !$event })" />
                <span class="ds-change-preview__name">{{ record.name }}</span>
                @if (record.reference !== undefined) {
                  <span class="ds-change-preview__id">{{ record.reference }}</span>
                }
                <span class="ds-change-preview__fields-count">{{ record.left ? t().leftOut : t().fields(record.fields.length) }}</span>
              </div>
              @if (!record.left) {
                @for (field of record.fields; track field.name) {
                  <p class="ds-change-preview__field">
                    <span class="ds-change-preview__field-name">{{ field.name }}</span>
                    <del class="ds-change-preview__before">{{ field.before }}</del>
                    ${riArrowRightSLineHidden}
                    <ins class="ds-change-preview__after">{{ field.after }}</ins>
                  </p>
                }
              }
            </li>
          }
        </ul>
      }
      <div class="ds-change-preview__footer">
        <p class="ds-change-preview__note">{{ t().note }}</p>
        <button dsButton variant="ghost" size="sm" (click)="cancel.emit()">{{ t().cancel }}</button>
        <button dsButton size="sm" [disabled]="status() === 'running' || count().kept === 0" (click)="press('apply')">{{ status() === 'running' ? t().applyWaiting : t().apply(count().kept) }}</button>
      </div>
    }
  `,
})
export class DsChangePreview {
  /** What the action does: "Update 3 customer records". */
  readonly title = input.required<string>();
  readonly records = input.required<ChangeRecord[]>();
  /** The dry run still works, the records listed (default), or the change applied. */
  readonly status = input<ChangePreviewStatus>('ready');
  readonly labels = input<Partial<ChangePreviewLabels>>({});

  /** A record's checkbox: left out (`left: true`) or put back. */
  readonly leave = output<{ id: string; left: boolean }>();
  readonly apply = output<void>();
  readonly cancel = output<void>();
  readonly undo = output<void>();

  protected readonly id = uniqueId('ds-change-preview');
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  protected readonly t = computed<ChangePreviewLabels>(() => ({ ...LABELS, ...this.labels() }));
  protected readonly count = computed(() => changePreviewCount(this.records()));
  private readonly movedFrom = signal<ChangePreviewStatus | null>(null);

  constructor() {
    // Focus follows the card as it folds and unfolds, so the keyboard is never left on a button that is gone.
    afterRenderEffect(() => {
      const from = this.movedFrom();
      const status = this.status();
      if (from === null || from === status) return;
      this.movedFrom.set(null);
      this.host.querySelector<HTMLElement>(status === 'applied' ? '.ds-change-preview__line .ds-button' : '.ds-change-preview__footer > .ds-button:last-child')?.focus();
    });
  }

  protected press(action: 'apply' | 'undo') {
    this.movedFrom.set(this.status());
    if (action === 'apply') this.apply.emit();
    else this.undo.emit();
  }
}
