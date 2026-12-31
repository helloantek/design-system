import { ChangeDetectionStrategy, Component, ElementRef, Injector, afterNextRender, computed, inject, input, model, output, viewChild } from '@angular/core';
import { bulkAppliedNote, bulkProgress, bulkReview, insertColumn, instructionSegments, type BulkGenerationStatus, type BulkRowStatus } from '@helloantek/ds-core';
import { DsBadge } from '../badge/badge';
import { DsButton } from '../button/button';
import { DsCheckbox } from '../checkbox/checkbox';
import { uniqueId } from '../internal/ids';
import { riArrowGoBackLineLead, riArrowRightLineHidden, riCheckLine, riCheckLineHidden, riErrorWarningLineHidden, riPauseLineLead, riPlayLineLead, riQuillPenAiLine, riRefreshLineLead } from '../internal/remix';
import { DsSelect, type SelectOption } from '../select/select';
import { DsLeadingIcon } from '../slots/slots';
import { DsSpinner } from '../spinner/spinner';

// Styles live in @helloantek/ds-css (classes ds-bulk-generation*); this component renders ds-react's BulkGeneration.
// Writing the rows is yours: pass each row's status and new text as they change.

export type { BulkGenerationStatus, BulkRowStatus };

export interface BulkGenerationRow {
  id: string;
  /** "Oak shelf unit"; its first letter fills the thumbnail. */
  name: string;
  /** Muted text after the name: "SKU 1042 · Furniture". */
  meta?: string;
  /** The current text. */
  before?: string;
  /** The new text (while running, what is written so far). */
  after?: string;
  status: BulkRowStatus;
  /** Why it failed: "No answer in 60 s". */
  error?: string;
}

export interface BulkGenerationLabels {
  rows: string;
  target: string;
  instruction: string;
  insertColumn: string;
  preview: (count: number) => string;
  tryAgain: string;
  generate: (count: number) => string;
  pause: string;
  resume: string;
  cancel: string;
  paused: string;
  applied: string;
  retry: string;
  retryFailed: (count: number) => string;
  done: (count: number) => string;
  failed: (count: number) => string;
  legend: Record<BulkRowStatus, string>;
  keepAll: string;
  keep: (name: string) => string;
  reviewNote: string;
  discard: string;
  apply: (count: number) => string;
  undo: string;
  saved: (count: number) => string;
  live: (progress: { done: number; failed: number; total: number }) => string;
}

const LABELS: BulkGenerationLabels = {
  rows: 'Rows',
  target: 'Write into',
  instruction: 'Instruction for every row',
  insertColumn: 'Insert a column:',
  preview: (n) => `Preview on ${n} ${n === 1 ? 'row' : 'rows'} · nothing is saved yet`,
  tryAgain: 'Try again',
  generate: (n) => `Generate ${n}`,
  pause: 'Pause',
  resume: 'Resume',
  cancel: 'Cancel',
  paused: 'Paused',
  applied: 'Applied',
  retry: 'Retry',
  retryFailed: (n) => `Retry ${n} failed`,
  done: (n) => `${n} done`,
  failed: (n) => `${n} failed`,
  legend: { done: 'Done', running: 'Running', failed: 'Failed', queued: 'Waiting' },
  keepAll: 'Keep all',
  keep: (name) => `Keep ${name}`,
  reviewNote: 'Old text stays until you apply',
  discard: 'Discard all',
  apply: (n) => `Apply ${n}`,
  undo: 'Undo',
  saved: (n) => `${n} ${n === 1 ? 'row' : 'rows'} saved`,
  live: ({ done, failed, total }) => `${done} of ${total} done${failed ? `, ${failed} failed` : ''}`,
};

const KEYS: BulkRowStatus[] = ['done', 'running', 'failed', 'queued'];

/**
 * Figma pattern "Bulk Generation" on a native `<section>`: AI writes one field for many rows at once. Set up picks the
 * rows, the field and an instruction with {Column} marks and previews it; while it runs, a map shows every row with
 * Pause and Cancel; review keeps or drops each new text before Apply; applied counts what was saved, with Undo.
 *
 *     <section dsBulkGeneration status="running" title="Product descriptions" [rows]="rows" (pause)="pause()"></section>
 */
@Component({
  selector: 'section[dsBulkGeneration]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsBadge, DsButton, DsCheckbox, DsLeadingIcon, DsSelect, DsSpinner],
  host: {
    '[class]': '"ds-bulk-generation ds-bulk-generation--" + status()',
    '[attr.aria-labelledby]': 'id + "-title"',
    '[attr.status]': 'null',
    '[attr.title]': 'null',
    '[attr.meta]': 'null',
    '[attr.rows]': 'null',
    '[attr.visible]': 'null',
    '[attr.costPerRow]': 'null',
    '[attr.eta]': 'null',
    '[attr.rowSets]': 'null',
    '[attr.rowSet]': 'null',
    '[attr.targets]': 'null',
    '[attr.target]': 'null',
    '[attr.targetOpen]': 'null',
    '[attr.instruction]': 'null',
    '[attr.columns]': 'null',
    '[attr.estimate]': 'null',
    '[attr.dropped]': 'null',
    '[attr.appliedMeta]': 'null',
    '[attr.labels]': 'null',
  },
  template: `
    <div class="ds-bulk-generation__header">
      <span class="ds-bulk-generation__icon" aria-hidden="true">${riQuillPenAiLine}</span>
      <div class="ds-bulk-generation__name">
        <div class="ds-bulk-generation__title">
          <h3 class="ds-bulk-generation__heading" [id]="id + '-title'">{{ title() }}</h3>
          @if (status() === 'paused') {
            <span dsBadge>{{ t().paused }}</span>
          }
          @if (status() === 'applied') {
            <span dsBadge variant="tint" color="green">{{ t().applied }}</span>
          }
        </div>
        @if (meta() !== undefined) {
          <p class="ds-bulk-generation__meta">{{ meta() }}</p>
        }
      </div>
      @if (status() === 'running') {
        <button dsButton variant="outline" size="sm" (click)="pause.emit()">${riPauseLineLead}{{ t().pause }}</button>
      }
      @if (status() === 'paused') {
        <button dsButton size="sm" (click)="resume.emit()">${riPlayLineLead}{{ t().resume }}</button>
      }
      @if (run()) {
        <button dsButton variant="ghost" size="sm" (click)="cancel.emit()">{{ t().cancel }}</button>
      }
      @if (status() === 'review' && review().failed > 0) {
        <button dsButton variant="outline" size="sm" (click)="retryFailed.emit()">${riRefreshLineLead}{{ t().retryFailed(review().failed) }}</button>
      }
      @if (status() === 'applied') {
        <button dsButton variant="outline" size="sm" (click)="undo.emit()">${riArrowGoBackLineLead}{{ t().undo }}</button>
      }
    </div>
    @if (status() === 'setup') {
      <div class="ds-bulk-generation__form">
        <ds-select [label]="t().rows" [options]="rowSets()" [(value)]="rowSet" />
        <ds-select [label]="t().target" [options]="targets()" [(value)]="target" [open]="targetOpen()" />
        <div class="ds-field">
          <label class="ds-field__label" [for]="id + '-instruction'">{{ t().instruction }}</label>
          <div class="ds-bulk-generation__instruction">
            <textarea #input [id]="id + '-instruction'" class="ds-textarea ds-bulk-generation__input" [value]="instruction()" (input)="instruction.set(input.value)">{{ instruction() }}</textarea>
            <div class="ds-textarea ds-bulk-generation__marks" aria-hidden="true">@for (s of segments(); track $index) {<span [attr.class]="s.column ? 'ds-bulk-generation__mark' : null">{{ s.text }}</span>}{{ trail() }}</div>
          </div>
          @if (columns().length > 0) {
            <div class="ds-bulk-generation__columns">
              <span>{{ t().insertColumn }}</span>
              @for (c of columns(); track c) {
                <button type="button" class="ds-bulk-generation__column" (click)="insert(c)"><span dsBadge variant="tint" color="violet">{{ '{' + c + '}' }}</span></button>
              }
            </div>
          }
        </div>
      </div>
      @if (shown().length > 0) {
        <p class="ds-bulk-generation__preview">{{ t().preview(shown().length) }}</p>
      }
    }
    @if (run()) {
      @if (instruction()) {
        <div class="ds-bulk-generation__brief">
          <div class="ds-bulk-generation__well">
            <span class="ds-bulk-generation__well-label">{{ t().instruction }}</span>
            <p>@for (s of segments(); track $index) {<span [attr.class]="s.column ? 'ds-bulk-generation__mark' : null">{{ s.text }}</span>}</p>
          </div>
        </div>
      }
      <div class="ds-bulk-generation__progress">
        <p class="ds-bulk-generation__stats">
          <span>{{ t().done(progress().done) }}</span>
          @if (progress().failed > 0) {
            <span class="ds-bulk-generation__failed">{{ t().failed(progress().failed) }}</span>
          }
          @if (costPerRow() > 0) {
            <span>{{ progress().cost }}</span>
          }
          <span>{{ progress().percent }}%</span>
          @if (eta()) {
            <span>{{ eta() }}</span>
          }
        </p>
        <div class="ds-bulk-generation__map" aria-hidden="true">
          @for (r of rows(); track r.id) {
            <span [class]="'ds-bulk-generation__cell ds-bulk-generation__cell--' + r.status"></span>
          }
        </div>
        <ul class="ds-bulk-generation__legend" aria-hidden="true">
          @for (s of keys; track s) {
            <li class="ds-bulk-generation__key"><span [class]="'ds-bulk-generation__swatch ds-bulk-generation__swatch--' + s"></span>{{ t().legend[s] }}</li>
          }
        </ul>
      </div>
    }
    @if (status() === 'review') {
      <div class="ds-bulk-generation__keep">
        <ds-checkbox [id]="id + '-keep'" [checked]="review().keepAll === true" [indeterminate]="review().keepAll === 'mixed'" (checkedChange)="keepAll($event)" [aria-label]="t().keepAll" />
        <label class="ds-bulk-generation__keep-label" [for]="id + '-keep'">{{ t().keepAll }}</label>
        <span class="ds-bulk-generation__keep-count">{{ review().label }}</span>
      </div>
    }
    @if (shown().length > 0 && status() !== 'applied') {
      <ul class="ds-bulk-generation__rows">
        @for (row of shown(); track row.id) {
          <li [class]="run() && row.status === 'running' ? 'ds-bulk-generation__row ds-bulk-generation__row--running' : 'ds-bulk-generation__row'">
            @if (status() === 'review') {
              <span class="ds-bulk-generation__check">
                @if (row.status === 'done') {
                  <ds-checkbox [id]="id + '-keep-' + row.id" [checked]="!isDropped(row.id)" (checkedChange)="keep(row.id, $event)" [aria-label]="t().keep(row.name)" />
                }
              </span>
            }
            <span class="ds-bulk-generation__thumb" aria-hidden="true">{{ letter(row.name) }}</span>
            <div class="ds-bulk-generation__text">
              <div class="ds-bulk-generation__top">
                <span class="ds-bulk-generation__row-name">{{ row.name }}</span>
                @if (row.meta !== undefined) {
                  <span class="ds-bulk-generation__row-meta">{{ row.meta }}</span>
                }
                @if (status() !== 'setup' && row.status === 'done') {
                  <span class="ds-bulk-generation__status">${riCheckLineHidden}<span class="ds-bulk-generation__live">{{ t().legend.done }}</span></span>
                }
                @if (run() && row.status === 'running') {
                  <span class="ds-bulk-generation__status"><span dsSpinner [label]="t().legend.running"></span></span>
                }
              </div>
              @if (row.before !== undefined) {
                <p class="ds-bulk-generation__before">{{ row.before }}</p>
              }
              @if (row.status === 'failed' && status() !== 'setup') {
                <p class="ds-bulk-generation__error">
                  ${riErrorWarningLineHidden}
                  <span>{{ row.error ?? t().legend.failed }}</span>
                  <button dsButton variant="ghost" size="xs" (click)="retry.emit(row.id)">${riRefreshLineLead}{{ t().retry }}</button>
                </p>
              } @else if (row.after !== undefined) {
                <p [class]="run() && row.status === 'running' ? 'ds-bulk-generation__new ds-bulk-generation__new--streaming' : 'ds-bulk-generation__new'">
                  ${riArrowRightLineHidden}
                  <span [class]="afterClass(row)">{{ row.after }}</span>
                </p>
              }
            </div>
          </li>
        }
      </ul>
    }
    @if (status() === 'applied') {
      <div class="ds-bulk-generation__summary">
        <p class="ds-bulk-generation__saved">
          <span class="ds-bulk-generation__done" aria-hidden="true">${riCheckLine}</span>
          <span class="ds-bulk-generation__saved-text">{{ t().saved(review().kept.length) }}</span>
          @if (appliedMeta()) {
            <span class="ds-bulk-generation__saved-meta">{{ appliedMeta() }}</span>
          }
        </p>
        @if (note()) {
          <p>{{ note() }}</p>
        }
      </div>
    }
    @if (status() === 'setup') {
      <div class="ds-bulk-generation__footer">
        <p class="ds-bulk-generation__note">{{ estimate() }}</p>
        <button dsButton variant="ghost" size="sm" (click)="tryAgain.emit()">{{ t().tryAgain }}</button>
        <button dsButton size="sm" (click)="generate.emit()">{{ t().generate(rows().length) }}</button>
      </div>
    }
    @if (status() === 'review') {
      <div class="ds-bulk-generation__footer">
        <p class="ds-bulk-generation__note">{{ t().reviewNote }}</p>
        <button dsButton variant="ghost" size="sm" (click)="discard.emit()">{{ t().discard }}</button>
        <button dsButton size="sm" [disabled]="review().kept.length === 0" (click)="apply.emit(review().kept)">{{ t().apply(review().kept.length) }}</button>
      </div>
    }
    <span class="ds-bulk-generation__live" role="status">{{ liveText() }}</span>
  `,
})
export class DsBulkGeneration {
  /** Figma State: setup, running, paused, review or applied. */
  readonly status = input.required<BulkGenerationStatus>();
  /** "Product descriptions". */
  readonly title = input.required<string>();
  /** Under the title: "40 products · Spring catalogue". */
  readonly meta = input<string>();
  /** Every row of the run, in order: the map, the counts and review read them all. */
  readonly rows = input.required<BulkGenerationRow[]>();
  /** Ids of the rows listed, in that order (set up: the preview rows); every row by default. */
  readonly visible = input<string[]>();
  /** What a written row costs, for the running cost: 0.02. */
  readonly costPerRow = input(0);
  /** After the counts: "about 2 min left", "paused at 11:20". */
  readonly eta = input<string>();
  /** Set up: the row sets to write (Figma "Rows"). */
  readonly rowSets = input<SelectOption[]>([]);
  readonly rowSet = model<string | string[] | null>(null);
  /** Set up: the fields it can write into (Figma "Write into"); a field AI can't write is `disabled`. */
  readonly targets = input<SelectOption[]>([]);
  readonly target = model<string | string[] | null>(null);
  /** Opens the Write into menu (Figma's Write into frame). */
  readonly targetOpen = input(false);
  /** The instruction for every row, with {Column} marks. */
  readonly instruction = model('');
  /** Set up: the columns Insert a column offers. */
  readonly columns = input<string[]>([]);
  /** Set up, in the footer: "40 rows · about $0.80 and 3 min". */
  readonly estimate = input<string>();
  /** Review: the done rows dropped from Apply. */
  readonly dropped = model<string[]>([]);
  /** Applied, after the count: "$0.78 · 3 min 40 s". */
  readonly appliedMeta = input<string>();
  readonly labels = input<Partial<BulkGenerationLabels>>({});

  readonly tryAgain = output<void>();
  readonly generate = output<void>();
  readonly pause = output<void>();
  readonly resume = output<void>();
  readonly cancel = output<void>();
  /** Retry on a failed row. */
  readonly retry = output<string>();
  /** Review: Retry N failed. */
  readonly retryFailed = output<void>();
  /** Review: Apply, with the ids of the rows kept. */
  readonly apply = output<string[]>();
  readonly discard = output<void>();
  readonly undo = output<void>();

  protected readonly id = uniqueId('ds-bulk-generation');
  protected readonly keys = KEYS;
  protected readonly t = computed<BulkGenerationLabels>(() => {
    const labels = this.labels();
    return { ...LABELS, ...labels, legend: { ...LABELS.legend, ...labels.legend } };
  });
  protected readonly run = computed(() => this.status() === 'running' || this.status() === 'paused');
  protected readonly progress = computed(() =>
    bulkProgress(
      this.rows().map((r) => r.status),
      this.costPerRow(),
    ),
  );
  protected readonly review = computed(() => bulkReview(this.rows(), this.dropped()));
  protected readonly shown = computed(() => {
    const visible = this.visible();
    const rows = this.rows();
    return visible ? visible.flatMap((id) => rows.filter((r) => r.id === id)) : rows;
  });
  protected readonly segments = computed(() => instructionSegments(this.instruction()));
  /** A trailing new line still takes a line in the textarea. */
  protected readonly trail = computed(() => (this.instruction().endsWith('\n') ? ' ' : ''));
  protected readonly note = computed(() => (this.status() === 'applied' ? bulkAppliedNote(this.rows(), this.dropped()) : null));
  protected readonly liveText = computed(() => (this.run() ? `${this.t().live(this.progress())}${this.status() === 'paused' ? ` · ${this.t().paused}` : ''}` : ''));
  private readonly input = viewChild<ElementRef<HTMLTextAreaElement>>('input');
  private readonly injector = inject(Injector);

  protected letter(name: string) {
    return name.charAt(0).toUpperCase();
  }

  protected isDropped(id: string) {
    return this.dropped().includes(id);
  }

  protected afterClass(row: BulkGenerationRow) {
    return ['ds-bulk-generation__after', this.status() === 'review' && this.isDropped(row.id) && 'ds-bulk-generation__after--dropped', this.run() && row.status === 'running' && 'ds-bulk-generation__after--shimmer'].filter(Boolean).join(' ');
  }

  protected keepAll(keep: boolean) {
    this.dropped.set(keep ? [] : this.rows().filter((r) => r.status === 'done').map((r) => r.id));
  }

  protected keep(id: string, on: boolean) {
    const dropped = this.dropped();
    this.dropped.set(on ? dropped.filter((d) => d !== id) : [...dropped, id]);
  }

  // Insert a column puts its mark at the caret (or over the selection) and puts the caret after it.
  protected insert(column: string) {
    const el = this.input()?.nativeElement;
    const text = this.instruction();
    const next = insertColumn(text, el?.selectionStart ?? text.length, el?.selectionEnd ?? text.length, column);
    this.instruction.set(next.text);
    afterNextRender(
      () => {
        if (!el) return;
        el.focus();
        el.setSelectionRange(next.caret, next.caret);
      },
      { injector: this.injector },
    );
  }
}
