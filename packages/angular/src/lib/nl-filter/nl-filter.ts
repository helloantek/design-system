import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, afterRenderEffect, computed, effect, inject, input, model, output, signal, untracked, viewChild } from '@angular/core';
import { sentenceSegments } from '@helloantek/ds-core';
import { DsButton } from '../button/button';
import { DsInput } from '../input/input';
import { counted } from '../internal/counted';
import { uniqueId } from '../internal/ids';
import { riAddLineLead, riArrowRightLineIcon, riCloseLineHidden, riErrorWarningLineHidden, riSparkling2FillLead } from '../internal/remix';
import { DsPopover, DsPopoverTrigger } from '../popover/popover';
import { DsSelect } from '../select/select';
import { DsIcon, DsLeadingIcon } from '../slots/slots';

// Styles live in @helloantek/ds-css (classes ds-nl-filter*); this component renders ds-react's NLFilter. Reading the
// sentence is yours: pass the conditions you read from it, with the words each came from.

/** One condition read from the sentence: a Filter Chip "Amount is over | $10,000". */
export interface NLFilterCondition {
  id: string;
  field: string;
  operator: string;
  value: string;
  /** The words it was read from, as [start, end) offsets in the sentence: they are underlined. */
  from?: readonly [number, number];
}

/** A field a chip can be changed to, with its operators and values (the editor's Selects). */
export interface NLFilterField {
  field: string;
  operators: string[];
  values: string[];
}

/** What could not be read, and what it might have meant. */
export interface NLFilterUnread {
  /** "hot". */
  words: string;
  /** "Stage is Negotiation"; with it, Add emits `(add)`. */
  suggestion?: string;
}

export interface NLFilterLabels {
  input: string;
  placeholder: string;
  submit: string;
  couldNotRead: (words: string) => string;
  didYouMean: (suggestion: string) => string;
  add: string;
  clear: string;
  remove: (field: string) => string;
  field: string;
  operator: string;
  value: string;
  removeCondition: string;
  done: string;
  edit: (field: string) => string;
}

const LABELS: NLFilterLabels = {
  input: 'Describe the rows you want',
  placeholder: 'Describe the rows you want',
  submit: 'Filter',
  couldNotRead: (w) => `Couldn't read “${w}”`,
  didYouMean: (s) => `Did you mean ${s}?`,
  add: 'Add',
  clear: 'Clear',
  remove: (f) => `Remove ${f}`,
  field: 'Field',
  operator: 'Operator',
  value: 'Value',
  removeCondition: 'Remove',
  done: 'Done',
  edit: (f) => `Edit ${f}`,
};

/**
 * Figma pattern "NL Filter" on a native `<section>`: a sentence becomes filter chips. People describe the rows they
 * want and press Enter (`(submitted)`); while `reading`, the field shows a spinner and the chip row placeholders; then
 * the `conditions` drop in as Filter Chips, the words each came from are underlined, and the count rolls from the count
 * before to `count`. What could not be read gets an amber note with a suggestion; with `fields`, a chip opens to change
 * its field, operator or value. The matching rows are the content (`<ds-nl-filter-list>`).
 *
 *     <section dsNLFilter name="Deals" [total]="128" [count]="14" noun="deals" [(value)]="sentence" [conditions]="…">
 *       <ds-nl-filter-list [rows]="rows" [columns]="columns" />
 *     </section>
 */
@Component({
  selector: 'section[dsNLFilter]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsButton, DsIcon, DsInput, DsLeadingIcon, DsPopover, DsPopoverTrigger, DsSelect],
  host: {
    class: 'ds-nl-filter',
    '[attr.aria-labelledby]': 'id + "-name"',
    '[attr.aria-busy]': 'reading() || null',
    '[attr.name]': 'null',
    '[attr.total]': 'null',
    '[attr.count]': 'null',
    '[attr.before]': 'null',
    '[attr.noun]': 'null',
    '[attr.value]': 'null',
    '[attr.reading]': 'null',
    '[attr.read]': 'null',
    '[attr.conditions]': 'null',
    '[attr.unread]': 'null',
    '[attr.fields]': 'null',
    '[attr.editing]': 'null',
    '[attr.removable]': 'null',
    '[attr.addable]': 'null',
    '[attr.labels]': 'null',
  },
  template: `
    <div class="ds-nl-filter__header">
      <h3 [id]="id + '-name'" class="ds-nl-filter__title">{{ name() }}</h3>
      <span class="ds-nl-filter__count" role="status">
        @if (count() !== undefined) {
          <span class="ds-nl-filter__from">{{ before() ?? previous() }}</span><span aria-hidden="true">→</span>
        }
        <span class="ds-nl-filter__total">{{ shown()[0] }}</span> {{ noun() }}</span>
    </div>
    <div class="ds-nl-filter__filter">
      <form #query class="ds-nl-filter__query" role="search" (submit)="submit($event)">
        <ds-input #field [aria-label]="t().input" [placeholder]="t().placeholder" [(value)]="value" [loading]="reading() ? 'end' : false" [readonly]="reading()">
          ${riSparkling2FillLead}
          @if (!reading()) {
            <button dsButton dsInputAction type="submit" size="xs" [attr.aria-label]="t().submit">${riArrowRightLineIcon}</button>
          }
        </ds-input>
        @if (marked() && marksStyle(); as style) {
          <span class="ds-nl-filter__marks" [style]="style" aria-hidden="true">
            @for (s of segments(); track $index) {
              @if (s.condition) {
                <u class="ds-nl-filter__mark">{{ s.text }}</u>
              } @else {
                {{ s.text }}
              }
            }
          </span>
        }
      </form>
      @if (reading()) {
        <div class="ds-nl-filter__busy" aria-hidden="true"><span class="ds-nl-filter__skeleton"></span><span class="ds-nl-filter__skeleton"></span><span class="ds-nl-filter__skeleton"></span></div>
      }
      @if (!reading() && conditions().length > 0) {
        <div class="ds-nl-filter__chips">
          <div class="ds-nl-filter__chip-list" role="list">
            @for (c of conditions(); track c.id; let i = $index) {
              <div role="listitem" class="ds-nl-filter__chip" [style.--i]="i">
                @if (fields()) {
                  <div dsPopover align="start" width="260px" panelClass="ds-nl-filter__editor" [aria-label]="t().edit(c.field)" [open]="editing() === c.id" (openChange)="setEditing(c, $event)">
                    <ng-container ngProjectAs="[dsPopoverTrigger]"><span [class]="editing() === c.id ? 'ds-filter-chip ds-filter-chip--open' : 'ds-filter-chip'">
                      <button type="button" dsPopoverTrigger class="ds-filter-chip__button"><span class="ds-filter-chip__field">{{ c.field + ' ' + c.operator }}</span><span class="ds-filter-chip__values">{{ c.value }}</span></button>
                      @if (removable()) {
                        <button type="button" class="ds-filter-chip__remove" [attr.aria-label]="t().remove(c.field)" (click)="remove.emit(c.id)">${riCloseLineHidden}</button>
                      }
                    </span></ng-container>
                    <div class="ds-nl-filter__fields">
                      <div class="ds-nl-filter__field">
                        <span class="ds-nl-filter__label">{{ t().field }}</span>
                        <ds-select size="sm" [aria-label]="t().field" [options]="fieldOptions()" [value]="draftFor(c).field" (valueChange)="setField($any($event))" />
                      </div>
                      <div class="ds-nl-filter__field">
                        <span class="ds-nl-filter__label">{{ t().operator }}</span>
                        <ds-select size="sm" [aria-label]="t().operator" [options]="operatorOptions(draftFor(c))" [value]="draftFor(c).operator" (valueChange)="patch({ operator: $any($event) })" />
                      </div>
                      <div class="ds-nl-filter__field">
                        <span class="ds-nl-filter__label">{{ t().value }}</span>
                        <ds-select size="sm" [aria-label]="t().value" [options]="valueOptions(draftFor(c))" [value]="draftFor(c).value" (valueChange)="patch({ value: $any($event) })" />
                      </div>
                    </div>
                    <div class="ds-nl-filter__footer">
                      <button dsButton variant="ghost" size="sm" (click)="removeFromEditor(c)">{{ t().removeCondition }}</button>
                      <span class="ds-nl-filter__spacer"></span>
                      <button dsButton size="sm" (click)="done(c)">{{ t().done }}</button>
                    </div>
                  </div>
                } @else {
                  <span class="ds-filter-chip">
                    <button type="button" class="ds-filter-chip__button"><span class="ds-filter-chip__field">{{ c.field + ' ' + c.operator }}</span><span class="ds-filter-chip__values">{{ c.value }}</span></button>
                    @if (removable()) {
                      <button type="button" class="ds-filter-chip__remove" [attr.aria-label]="t().remove(c.field)" (click)="remove.emit(c.id)">${riCloseLineHidden}</button>
                    }
                  </span>
                }
              </div>
            }
          </div>
          @if (!unread()) {
            <span class="ds-nl-filter__spacer"></span>
            <button dsButton variant="ghost" size="xs" (click)="clear.emit()">{{ t().clear }}</button>
          }
        </div>
      }
      @if (!reading() && unread(); as u) {
        <div class="ds-nl-filter__unread">
          <p class="ds-nl-filter__note">
            ${riErrorWarningLineHidden}<span class="ds-nl-filter__note-title">{{ t().couldNotRead(u.words) }}</span>
            @if (u.suggestion) {
              <span>{{ t().didYouMean(u.suggestion) }}</span>
            }
          </p>
          @if (u.suggestion && addable()) {
            <button dsButton variant="ghost" size="xs" (click)="add.emit()">${riAddLineLead}{{ t().add }}</button>
          }
          <span class="ds-nl-filter__spacer"></span>
          <button dsButton variant="ghost" size="xs" (click)="clear.emit()">{{ t().clear }}</button>
        </div>
      }
    </div>
    <ng-content />
  `,
})
export class DsNLFilter {
  /** The table's name: "Deals". */
  readonly name = input.required<string>();
  /** All rows: 128. */
  readonly total = input.required<number>();
  /** The rows that match, once the sentence is read; the header rolls from the count before ("128 → 14"). */
  readonly count = input<number>();
  /** The count before the last change, before the arrow (default: the previous `count`, at first `total`). */
  readonly before = input<number>();
  /** What a row is, after the count: "deals". */
  readonly noun = input.required<string>();
  /** The sentence, two-way with `[(value)]`. */
  readonly value = model('');
  /** It is reading: the field shows a spinner, the chip row placeholders. */
  readonly reading = input(false);
  /** The sentence the `conditions` were read from; their words are underlined while the field still says it. */
  readonly read = input<string>();
  readonly conditions = input<NLFilterCondition[]>([]);
  /** What could not be read: an amber note with a suggestion and Add. */
  readonly unread = input<NLFilterUnread>();
  /** The fields a chip can be changed to; without them, chips only remove. */
  readonly fields = input<NLFilterField[]>();
  /** The condition whose editor is open, two-way with `[(editing)]`. */
  readonly editing = model<string | null>(null);
  /** Chips have a × (`(remove)`). */
  readonly removable = input(true);
  /** The note has Add for its suggestion (`(add)`). */
  readonly addable = input(true);
  readonly labels = input<Partial<NLFilterLabels>>({});

  /** Enter or the arrow button: read this sentence. */
  readonly submitted = output<string>();
  /** Done in a chip's editor. */
  readonly conditionChange = output<NLFilterCondition>();
  /** A chip's × or Remove in its editor, by condition id. */
  readonly remove = output<string>();
  /** Add in the note: take the suggestion. */
  readonly add = output<void>();
  /** Clear: every condition and the sentence. */
  readonly clear = output<void>();

  protected readonly id = uniqueId('ds-nl-filter');
  protected readonly t = computed<NLFilterLabels>(() => ({ ...LABELS, ...this.labels() }));
  protected readonly shown = counted(computed(() => [this.count() ?? this.total()]));
  protected readonly previous = signal(0);
  protected readonly marked = computed(() => !this.reading() && this.read() !== undefined && this.value() === this.read() && this.conditions().some((c) => c.from));
  protected readonly segments = computed(() => (this.marked() ? sentenceSegments(this.value(), this.conditions()) : []));
  protected readonly marksStyle = signal<Record<string, string> | null>(null);
  protected readonly draft = signal<NLFilterCondition>({ id: '', field: '', operator: '', value: '' });

  private readonly query = viewChild<ElementRef<HTMLFormElement>>('query');
  private readonly field = viewChild<DsInput>('field');
  private readonly opened = computed(() => this.conditions().find((c) => c.id === this.editing()));

  private readonly of = (field: string) => this.fields()?.find((f) => f.field === field);
  // A value the field does not list (read from the sentence) stays choosable.
  private readonly withOwn = (list: string[], own: string) => (list.includes(own) ? list : [own, ...list]);
  private readonly options = (list: string[]) => list.map((v) => ({ value: v, label: v }));
  protected readonly fieldOptions = computed(() => this.options((this.fields() ?? []).map((f) => f.field)));
  // A closed editor shows its chip as it is; the open one, what is being changed.
  protected draftFor(c: NLFilterCondition) {
    return this.editing() === c.id && this.draft().id === c.id ? this.draft() : c;
  }
  protected operatorOptions(d: NLFilterCondition) {
    return this.options(this.withOwn(this.of(d.field)?.operators ?? [], d.operator));
  }
  protected valueOptions(d: NLFilterCondition) {
    return this.options(this.withOwn(this.of(d.field)?.values ?? [], d.value));
  }

  constructor() {
    // "128 → 14", then "14 → 11" after a chip changes.
    let last: number | undefined;
    let first = true;
    effect(() => {
      const count = this.count();
      const total = untracked(this.total);
      if (first) {
        first = false;
        last = count;
        this.previous.set(total);
        return;
      }
      if (count === last) return;
      this.previous.set(last ?? total);
      last = count;
    });
    // Each opening of an editor starts from its chip as it is.
    effect(() => {
      const c = this.opened();
      if (c) this.draft.set({ ...c });
    });
    // The marks lie over the field's own text: same box, same font, same scroll.
    const place = () => {
      const form = this.query()?.nativeElement;
      const field = this.field();
      if (!form || !field || !this.marked()) return;
      const input = field.input;
      const a = input.getBoundingClientRect();
      const b = form.getBoundingClientRect();
      const cs = getComputedStyle(input);
      const style = { left: `${a.left - b.left}px`, top: `${a.top - b.top}px`, width: `${a.width}px`, height: `${a.height}px`, 'line-height': `${a.height}px`, font: cs.font, 'letter-spacing': cs.letterSpacing, 'text-indent': `${-input.scrollLeft || 0}px` };
      const now = this.marksStyle();
      if (!now || Object.entries(style).some(([k, v]) => now[k] !== v)) this.marksStyle.set(style);
    };
    afterRenderEffect(() => {
      this.marked();
      this.value();
      place();
    });
    let scrolled: HTMLInputElement | undefined;
    afterRenderEffect(() => {
      const input = this.field()?.input;
      if (input && input !== scrolled) {
        scrolled?.removeEventListener('scroll', place);
        input.addEventListener('scroll', place);
        scrolled = input;
      }
    });
    window.addEventListener('resize', place);
    inject(DestroyRef).onDestroy(() => {
      window.removeEventListener('resize', place);
      scrolled?.removeEventListener('scroll', place);
    });
  }

  protected submit(event: Event) {
    event.preventDefault();
    const sentence = this.value().trim();
    if (!this.reading() && sentence) this.submitted.emit(sentence);
  }

  protected setEditing(c: NLFilterCondition, open: boolean) {
    this.editing.set(open ? c.id : this.editing() === c.id ? null : this.editing());
  }

  protected setField(field: string) {
    const f = this.of(field);
    this.draft.set({ ...this.draft(), field, operator: f?.operators[0] ?? '', value: f?.values[0] ?? '' });
  }

  protected patch(part: Partial<NLFilterCondition>) {
    this.draft.set({ ...this.draft(), ...part });
  }

  protected removeFromEditor(c: NLFilterCondition) {
    this.editing.set(null);
    this.remove.emit(c.id);
  }

  protected done(c: NLFilterCondition) {
    const draft = this.draft();
    this.conditionChange.emit({ ...draft, from: draft.field === c.field ? c.from : undefined });
    this.editing.set(null);
  }
}

export interface NLFilterRow {
  id: string;
  cells: string[];
}

/** The rows that match, under an NL Filter. The element itself takes no space (`display: contents`). */
@Component({
  selector: 'ds-nl-filter-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents', '[attr.rows]': 'null', '[attr.columns]': 'null', '[attr.empty]': 'null', '[attr.aria-label]': 'null' },
  template: `
    @if (rows().length === 0) {
      <p class="ds-nl-filter__empty">{{ empty() }}</p>
    } @else {
      <ul class="ds-nl-filter__list" [attr.aria-label]="ariaLabel() ?? null">
        @for (row of rows(); track row.id) {
          <li class="ds-nl-filter__row">
            @for (cell of row.cells; track $index; let i = $index) {
              <span [class]="cellClass(i)" [style.width.px]="columns()[i]?.width ?? null">{{ cell }}</span>
            }
          </li>
        }
      </ul>
    }
  `,
})
export class DsNLFilterList {
  readonly rows = input<NLFilterRow[]>([]);
  /** Each cell's width in px, whether it is muted and whether it ends at the right (amounts, dates). */
  readonly columns = input<{ width: number; muted?: boolean; align?: 'start' | 'end' }[]>([]);
  /** Shown when no row matches. */
  readonly empty = input('No rows match.');
  readonly ariaLabel = input<string | undefined>(undefined, { alias: 'aria-label' });

  protected cellClass(i: number) {
    const c = this.columns()[i];
    return ['ds-nl-filter__cell', c?.muted && 'ds-nl-filter__cell--muted', c?.align === 'end' && 'ds-nl-filter__cell--end'].filter(Boolean).join(' ');
  }
}
