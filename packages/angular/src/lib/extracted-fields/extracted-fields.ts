import { ChangeDetectionStrategy, Component, ElementRef, afterRenderEffect, computed, inject, input, model, output, signal, viewChild } from '@angular/core';
import { extractedFieldState, extractionProgress, formatConfidence, isUnsure, placeholderWidth, type ExtractedFieldState } from '@helloantek/ds-core';
import { DsBadge } from '../badge/badge';
import { DsButton } from '../button/button';
import { DsInput } from '../input/input';
import { uniqueId } from '../internal/ids';
import { riCheckLineHidden, riCornerDownLeftLine, riEyeLineHidden } from '../internal/remix';
import { DsKbd } from '../kbd/kbd';
import { DsRadio } from '../radio/radio';
import { DsSpinner } from '../spinner/spinner';

// Styles live in @helloantek/ds-css (classes ds-extracted-fields*); this component renders ds-react's ExtractedFields.
// Reading the document is yours: pass the fields as they come in, with how sure each reading is.

/** One way a value was read, when it was read more than one way. */
export interface ExtractedFieldReading {
  value: string;
  /** Where in the document: "Page 2 · Total due". */
  source: string;
  /** 0–1. */
  confidence: number;
}

/** The line of the document a value came from, for the peek. */
export interface ExtractedFieldSource {
  /** "Page 1 · line 4". */
  where: string;
  before?: string;
  after?: string;
  /** The line itself; `match` (the words read) is marked in it. */
  line: string;
  match?: string;
}

export interface ExtractedField {
  id: string;
  label: string;
  /** Still being read while left out (a placeholder bar). */
  value?: string;
  /** 0–1; amber below 90%. */
  confidence?: number;
  /** Two readings or more: the field asks for a pick. */
  readings?: ExtractedFieldReading[];
  picked?: number | null;
  edited?: boolean;
  source?: ExtractedFieldSource;
}

export interface ExtractedFieldsLabels {
  read: string;
  progress: (read: number, total: number) => string;
  conflicts: (count: number) => string;
  ready: (total: number) => string;
  ask: string;
  peekHint: string;
  editHint: string;
  edited: string;
  picked: string;
  discard: string;
  create: string;
  enter: string;
}

const LABELS: ExtractedFieldsLabels = {
  read: 'Read',
  progress: (read, total) => `${read} of ${total} fields read`,
  conflicts: (n) => `${n} ${n === 1 ? 'field needs' : 'fields need'} a check`,
  ready: (total) => `All ${total} fields checked`,
  ask: 'Read two ways, pick one',
  peekHint: 'Hover a field or press P',
  editHint: 'Enter saves, Esc cancels',
  edited: 'Edited',
  picked: 'Picked',
  discard: 'Discard',
  create: 'Create',
  enter: 'Enter',
};

interface Row {
  field: ExtractedField;
  index: number;
  state: ExtractedFieldState;
  key: string;
  value?: string;
  confidence?: number;
  width?: number;
  open: boolean;
}

/**
 * Figma pattern "Extracted Fields" on a native `<section>`: a form filled from a document as it is read. Each field
 * shows its value and how sure the reading is; values stream in page by page, a value read two ways asks for a pick, P
 * (or hover) shows the line a value came from, Enter edits a value, and the main button waits until reading is done
 * and every conflict has a pick. The document's 16 px icon is the content.
 *
 *     <section dsExtractedFields name="INV-4471.pdf" meta="2 pages · from Gmail" [fields]="fields" (pick)="…">
 *       <svg …/>
 *     </section>
 */
@Component({
  selector: 'section[dsExtractedFields]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsBadge, DsButton, DsInput, DsKbd, DsRadio, DsSpinner],
  host: {
    class: 'ds-extracted-fields',
    '[attr.aria-labelledby]': 'id + "-name"',
    '[attr.aria-busy]': 'reading() !== undefined || null',
    '[attr.name]': 'null',
    '[attr.meta]': 'null',
    '[attr.fields]': 'null',
    '[attr.reading]': 'null',
    '[attr.peek]': 'null',
    '[attr.editing]': 'null',
    '[attr.labels]': 'null',
  },
  template: `
    <div class="ds-extracted-fields__header">
      <span class="ds-extracted-fields__tile" aria-hidden="true"><ng-content select="svg" /></span>
      <div class="ds-extracted-fields__name">
        <h3 [id]="id + '-name'" class="ds-extracted-fields__title">{{ name() }}</h3>
        @if (meta() !== undefined) {
          <span class="ds-extracted-fields__meta">{{ meta() }}</span>
        }
      </div>
      @if (reading() !== undefined) {
        <span class="ds-extracted-fields__reading" role="status"><span dsSpinner decorative></span>{{ reading() }}</span>
      } @else {
        <span dsBadge variant="tint" color="green">{{ t().read }}</span>
      }
    </div>
    <ul class="ds-extracted-fields__fields" [attr.aria-labelledby]="id + '-name'">
      @for (row of rows(); track row.field.id) {
        @switch (row.state) {
          @case ('pending') {
            <li class="ds-extracted-fields__field ds-extracted-fields__field--pending" aria-busy="true">
              <span class="ds-extracted-fields__label">{{ row.field.label }}</span>
              <span class="ds-extracted-fields__value"><span class="ds-extracted-fields__bar" [style.width.px]="row.width"></span></span>
              <span class="ds-extracted-fields__bar"></span>
            </li>
          }
          @case ('conflict') {
            <li class="ds-extracted-fields__field ds-extracted-fields__field--conflict" role="radiogroup" [attr.aria-labelledby]="row.key + '-label ' + row.key + '-ask'">
              <div class="ds-extracted-fields__top">
                <span [id]="row.key + '-label'" class="ds-extracted-fields__label">{{ row.field.label }}</span>
                <span [id]="row.key + '-ask'" class="ds-extracted-fields__ask">{{ t().ask }}</span>
              </div>
              @for (r of row.field.readings; track $index; let i = $index) {
                <label class="ds-extracted-fields__option">
                  <ds-radio [name]="row.key" [value]="'' + i" [aria-labelledby]="row.key + '-r' + i + ' ' + row.key + '-s' + i" (checkedChange)="$event && pick.emit({ id: row.field.id, reading: i })" />
                  <span [id]="row.key + '-r' + i" class="ds-extracted-fields__option-value">{{ r.value }}</span>
                  <span [id]="row.key + '-s' + i" class="ds-extracted-fields__source">{{ r.source }}</span>
                  <span [class]="confidenceClass(r.confidence)">{{ percent(r.confidence) }}</span>
                </label>
              }
            </li>
          }
          @default {
            @if (editing() === row.field.id) {
              <li class="ds-extracted-fields__field ds-extracted-fields__field--editing">
                <span [id]="row.key + '-label'" class="ds-extracted-fields__label">{{ row.field.label }}</span>
                <ds-input #editor [aria-labelledby]="row.key + '-label'" [(value)]="draft" (keydown)="editorKey($event, row.field)" (focusout)="editorBlur(row.field)" />
                <kbd dsKbd size="sm" [label]="t().enter">${riCornerDownLeftLine}</kbd>
              </li>
            } @else {
              <li
                tabindex="0"
                [attr.aria-describedby]="row.open ? row.key + '-peek' : null"
                [attr.aria-keyshortcuts]="row.field.source ? 'P Enter' : 'Enter'"
                [class]="row.open ? 'ds-extracted-fields__field ds-extracted-fields__field--peek' : 'ds-extracted-fields__field'"
                (keydown)="rowKey($event, row.index)"
                (mouseenter)="row.field.source && peek.set(row.field.id)"
                (mouseleave)="row.open && peek.set(null)"
                (dblclick)="startEdit(row.field)"
              >
                <span class="ds-extracted-fields__label">{{ row.field.label }}</span>
                <span class="ds-extracted-fields__value">{{ row.value }}</span>
                @if (row.open) {
                  <kbd dsKbd size="sm">P</kbd>
                }
                @if (row.state === 'edited' || row.state === 'picked') {
                  <span dsBadge variant="tint" color="neutral">{{ row.state === 'edited' ? t().edited : t().picked }}</span>
                } @else if (row.confidence !== undefined) {
                  <span [class]="confidenceClass(row.confidence)">{{ percent(row.confidence) }}</span>
                }
                @if (row.open && row.field.source; as source) {
                  <div [id]="row.key + '-peek'" role="tooltip" class="ds-extracted-fields__peek">
                    <div class="ds-extracted-fields__peek-head">${riEyeLineHidden}<span>{{ source.where }}</span><kbd dsKbd size="sm">Esc</kbd></div>
                    <p class="ds-extracted-fields__lines">
                      @if (source.before !== undefined) {
                        <span class="ds-extracted-fields__line">{{ source.before }}</span>
                      }
                      <span class="ds-extracted-fields__line ds-extracted-fields__line--source">
                        @if (split(source); as parts) {
                          {{ parts[0] }}<mark>{{ parts[1] }}</mark>{{ parts[2] }}
                        } @else {
                          {{ source.line }}
                        }
                      </span>
                      @if (source.after !== undefined) {
                        <span class="ds-extracted-fields__line">{{ source.after }}</span>
                      }
                    </p>
                  </div>
                }
              </li>
            }
          }
        }
      }
    </ul>
    <div class="ds-extracted-fields__footer">
      <span [class]="status().tone ? 'ds-extracted-fields__status ds-extracted-fields__status--' + status().tone : 'ds-extracted-fields__status'" role="status">
        @if (status().tone === 'done') {
          ${riCheckLineHidden}
        }
        {{ status().text }}</span>
      <button dsButton variant="ghost" size="sm" (click)="discard.emit()">{{ t().discard }}</button>
      <button dsButton size="sm" [disabled]="!ready()" (click)="create.emit()">{{ t().create }}</button>
    </div>
  `,
})
export class DsExtractedFields {
  /** The document's name: "INV-4471.pdf". */
  readonly name = input.required<string>();
  /** "2 pages · from Gmail". */
  readonly meta = input<string>();
  readonly fields = input<ExtractedField[]>([]);
  /** While the document is being read: "Reading page 1 of 2" next to a spinner. Left out, the header says Read. */
  readonly reading = input<string>();
  /** The field whose source line shows (P, or hover). */
  readonly peek = model<string | null>(null);
  /** The field being edited (Enter). */
  readonly editing = model<string | null>(null);
  readonly labels = input<Partial<ExtractedFieldsLabels>>({});

  /** A reading was picked for a field read two ways. */
  readonly pick = output<{ id: string; reading: number }>();
  /** A value was edited (Enter saved it). */
  readonly edit = output<{ id: string; value: string }>();
  readonly discard = output<void>();
  /** The main button: waits until every field is read and every conflict has a pick. */
  readonly create = output<void>();

  protected readonly id = uniqueId('ds-extracted-fields');
  protected readonly draft = signal('');
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly editor = viewChild<DsInput>('editor');
  private refocus: string | null = null;
  private editorOpened: string | null = null;

  protected readonly t = computed<ExtractedFieldsLabels>(() => ({ ...LABELS, ...this.labels() }));
  protected readonly progress = computed(() => extractionProgress(this.fields()));
  protected readonly ready = computed(() => this.progress().ready && this.reading() === undefined);

  protected readonly rows = computed<Row[]>(() => {
    const fields = this.fields();
    let pending = 0;
    return fields.map((field, index) => {
      const state = extractedFieldState(field);
      const width = state === 'pending' ? placeholderWidth(pending++) : undefined;
      return { field, index, state, key: `${this.id}-${field.id}`, value: this.valueOf(field), confidence: this.confidenceOf(field), width, open: this.peek() === field.id && !!field.source };
    });
  });

  protected readonly status = computed<{ text: string; tone?: 'warn' | 'done' }>(() => {
    const p = this.progress();
    const t = this.t();
    if (this.editing() !== null) return { text: t.editHint };
    if (p.read < p.total || this.reading() !== undefined) return { text: t.progress(p.read, p.total) };
    if (p.conflicts > 0) return { text: t.conflicts(p.conflicts), tone: 'warn' };
    if (this.peek() !== null) return { text: t.peekHint };
    return { text: t.ready(p.total), tone: 'done' };
  });

  constructor() {
    // The editor takes focus when it opens; a closed one gives it back to its row.
    afterRenderEffect(() => {
      const editing = this.editing();
      const editor = this.editor();
      if (editing !== null && editor && this.editorOpened !== editing) {
        this.editorOpened = editing;
        editor.focus();
      }
      if (editing === null) {
        this.editorOpened = null;
        if (this.refocus) {
          this.rowElement(this.refocus)?.focus();
          this.refocus = null;
        }
      }
    });
  }

  // Each field is one row of the list, in order.
  private rowElement(id: string) {
    const index = this.fields().findIndex((f) => f.id === id);
    return this.host.nativeElement.querySelectorAll<HTMLElement>('.ds-extracted-fields__fields > li')[index];
  }

  private valueOf(field: ExtractedField) {
    return field.value ?? (field.picked !== undefined && field.picked !== null ? field.readings?.[field.picked]?.value : undefined);
  }

  private confidenceOf(field: ExtractedField) {
    return field.confidence ?? (field.picked !== undefined && field.picked !== null ? field.readings?.[field.picked]?.confidence : undefined);
  }

  protected percent(value: number) {
    return formatConfidence(value);
  }

  protected confidenceClass(value: number) {
    return isUnsure(value) ? 'ds-extracted-fields__confidence ds-extracted-fields__confidence--unsure' : 'ds-extracted-fields__confidence';
  }

  protected split(source: ExtractedFieldSource): [string, string, string] | null {
    const at = source.match ? source.line.indexOf(source.match) : -1;
    if (!source.match || at === -1) return null;
    return [source.line.slice(0, at), source.match, source.line.slice(at + source.match.length)];
  }

  protected startEdit(field: ExtractedField) {
    this.draft.set(this.valueOf(field) ?? '');
    this.peek.set(null);
    this.editing.set(field.id);
  }

  private finishEdit(field: ExtractedField, save: boolean) {
    this.refocus = field.id;
    const draft = this.draft();
    if (save && draft !== this.valueOf(field)) this.edit.emit({ id: field.id, value: draft });
    this.editing.set(null);
  }

  protected editorKey(event: KeyboardEvent, field: ExtractedField) {
    if (event.key === 'Enter') {
      event.preventDefault();
      this.finishEdit(field, true);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      this.finishEdit(field, false);
    }
  }

  protected editorBlur(field: ExtractedField) {
    if (this.editing() === field.id) this.editing.set(null);
  }

  protected rowKey(event: KeyboardEvent, index: number) {
    if (event.target !== event.currentTarget) return;
    const fields = this.fields();
    const field = fields[index];
    const state = extractedFieldState(field);
    const peek = this.peek();
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const next = fields[index + (event.key === 'ArrowDown' ? 1 : -1)];
      if (next) {
        this.rowElement(next.id)?.focus();
        if (peek !== null) this.peek.set(next.source ? next.id : null);
      }
    } else if ((event.key === 'p' || event.key === 'P') && !event.metaKey && !event.ctrlKey && !event.altKey) {
      event.preventDefault();
      if (field.source) this.peek.set(peek === field.id ? null : field.id);
    } else if (event.key === 'Escape' && peek !== null) {
      event.preventDefault();
      this.peek.set(null);
    } else if (event.key === 'Enter' && (state === 'read' || state === 'picked' || state === 'edited')) {
      event.preventDefault();
      this.startEdit(field);
    }
  }
}
