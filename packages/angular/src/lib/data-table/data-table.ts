import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, Directive, ElementRef, TemplateRef, computed, contentChildren, inject, input, model, signal, type OnDestroy, type OnInit } from '@angular/core';
import {
  cellCount,
  cellRange,
  historyRedo,
  historyUndo,
  inCellRange,
  moveCell,
  nextSort,
  parseDateCell,
  parseTsv,
  pasteCells,
  sortRows,
  toTsv,
  type CellPos,
  type CellRange,
  type SortDirection,
} from '@helloantek/ds-core';
import { DsBadge, type BadgeColor } from '../badge/badge';
import { DsButton } from '../button/button';
import { DsCheckbox } from '../checkbox/checkbox';
import { uniqueId } from '../internal/ids';
import { riAddLineLead, riArrowDownSLine, riArrowGoBackLineIcon, riArrowGoForwardLineIcon, riArrowUpSLine, riDeleteBinLineLead, riFileCopyLineHidden, riFileCopyLineLead } from '../internal/remix';
import { DsIcon, DsLeadingIcon } from '../slots/slots';

// Styles live in @helloantek/ds-css (classes ds-data-table* on ds-table*); this component renders ds-react's DataTable
// markup. It writes the Table's markup itself (the scroll container, the <table> as a grid), since the grid needs its
// role, events and columns on the <table> element.

export type { SortDirection };

export type DataTableColumnType = 'text' | 'tag' | 'link' | 'date';

export interface DataTableColumn {
  id: string;
  label: string;
  /** Its 13 px icon: the name of an `<ng-template dsDataTableIcon>`. */
  icon?: string;
  type?: DataTableColumnType;
  /** Its width in px (132 by default). */
  width?: number;
  /** A tag column: the Badge colour of each value (others are neutral). */
  tags?: Record<string, BadgeColor>;
}

export interface DataTableRow {
  id: string;
  /** Its 14 px logo: the name of an `<ng-template dsDataTableIcon>`. */
  icon?: string;
  values: Record<string, string>;
}

export interface DataTableSelection {
  anchor: CellPos;
  focus: CellPos;
}

export interface DataTableSort {
  column: string;
  direction: SortDirection;
}

export interface DataTableLabels {
  undo: string;
  redo: string;
  selectAll: string;
  selectRow: (name: string) => string;
  selected: (count: number) => string;
  copy: string;
  delete: string;
  addRow: string;
  hint: string;
  hintRange: string;
  hintEditing: string;
  copied: (count: number, unit: 'cells' | 'rows') => string;
  edit: (column: string, row: string) => string;
}

const LABELS: DataTableLabels = {
  undo: 'Undo',
  redo: 'Redo',
  selectAll: 'Select all rows',
  selectRow: (name) => `Select ${name}`,
  selected: (count) => `${count} selected`,
  copy: 'Copy',
  delete: 'Delete',
  addRow: 'Add row',
  hint: 'Double-click a cell to edit',
  hintRange: 'Shift-click to grow the range',
  hintEditing: 'Enter saves · Esc cancels',
  copied: (count, unit) => `${count} ${count === 1 ? unit.slice(0, -1) : unit} copied`,
  edit: (column, row) => `${column} of ${row || 'new row'}`,
};

const dateText = (iso: string) => {
  const d = new Date(`${iso}T00:00:00`);
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};
/** Typed or pasted text back into a column's value: a date to ISO when it reads as one (as `format` writes dates). */
const toValue = (column: DataTableColumn, text: string, format: (iso: string) => string, current?: string) => {
  const t = text.trim();
  if (column.type !== 'date' || !t) return t;
  return parseDateCell(t, format, current) ?? t;
};

const HEAD = 40;
const ROW = 36;
const TICK = 40;
const WIDTH = 132;

let added = 0;

/** An icon or logo, in `currentColor`: `<ng-template dsDataTableIcon="figma"><svg …></svg></ng-template>`. */
@Directive({ selector: 'ng-template[dsDataTableIcon]' })
export class DsDataTableIcon {
  readonly template = inject(TemplateRef);
  readonly name = input.required<string>({ alias: 'dsDataTableIcon' });
}

/**
 * Figma pattern "Data Table" (`<section dsDataTable>`): a small table that works like a spreadsheet. Click a cell to
 * select it, drag or Shift-click (or Shift+arrows) for a range, double-click or Enter to edit in place (Enter saves,
 * Esc cancels), copy and paste between cells as tab-separated text, undo and redo in the header, sort by a column,
 * tick rows for bulk Copy and Delete; Add row at the bottom.
 *
 *     <section dsDataTable title="Design stack" icon="doc" [columns]="columns" [(rows)]="rows">
 *       <ng-template dsDataTableIcon="doc"><svg …></svg></ng-template>
 *     </section>
 */
@Component({
  selector: 'section[dsDataTable]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgTemplateOutlet, DsBadge, DsButton, DsCheckbox, DsIcon, DsLeadingIcon],
  host: {
    class: 'ds-data-table',
    '[attr.aria-labelledby]': 'id + "-title"',
    '(document:mouseup)': 'dragging = false',
    '[attr.title]': 'null',
    '[attr.icon]': 'null',
    '[attr.columns]': 'null',
    '[attr.rows]': 'null',
    '[attr.sort]': 'null',
    '[attr.ticked]': 'null',
    '[attr.selection]': 'null',
    '[attr.editing]': 'null',
    '[attr.copied]': 'null',
    '[attr.formatDate]': 'null',
    '[attr.labels]': 'null',
  },
  template: `
    <header class="ds-data-table__header">
      @if (icon()) {
        <span class="ds-data-table__icon" aria-hidden="true"><ng-container [ngTemplateOutlet]="iconFor(icon())" /></span>
      }
      <h3 class="ds-data-table__title" [id]="id + '-title'">{{ title() }}</h3>
      <span class="ds-data-table__spacer"></span>
      @if (tickedRows().length > 0) {
        <span class="ds-data-table__count" aria-live="polite">{{ t().selected(tickedRows().length) }}</span>
        <button dsButton variant="outline" size="sm" (click)="copyTicked()">${riFileCopyLineLead}{{ t().copy }}</button>
        <button dsButton variant="outline" size="sm" (click)="deleteTicked()">${riDeleteBinLineLead}{{ t().delete }}</button>
      }
      <button dsButton variant="ghost" size="sm" [attr.aria-label]="t().undo" [disabled]="!canUndo()" (click)="undo()">${riArrowGoBackLineIcon}</button>
      <button dsButton variant="ghost" size="sm" [attr.aria-label]="t().redo" [disabled]="!canRedo()" (click)="redo()">${riArrowGoForwardLineIcon}</button>
    </header>
    <div class="ds-data-table__grid">
      <div class="ds-table">
        <table
          role="grid"
          [attr.aria-labelledby]="id + '-title'"
          aria-multiselectable="true"
          class="ds-table__table ds-data-table__table"
          (keydown)="gridKey($event)"
          (copy)="onCopy($event)"
          (paste)="onPaste($event)"
        >
          <colgroup>
            <col [style.width.px]="tick" />
            @for (c of columns(); track c.id) {
              <col [style.width.px]="c.width ?? width" />
            }
          </colgroup>
          <thead>
            <tr>
              <th scope="col" class="ds-table__head ds-table__head--fit ds-data-table__tick">
                <ds-checkbox [aria-label]="t().selectAll" [checked]="allTicked()" [indeterminate]="tickedRows().length > 0 && !allTicked()" (checkedChange)="tickAll($event)" />
              </th>
              @for (c of columns(); track c.id) {
                <th scope="col" class="ds-table__head" [attr.aria-sort]="sortOf(c.id) ?? 'none'">
                  <button type="button" class="ds-data-table__sort" (click)="changeSort(c.id)">
                    @if (c.icon) {
                      <span class="ds-data-table__head-icon" aria-hidden="true"><ng-container [ngTemplateOutlet]="iconFor(c.icon)" /></span>
                    }
                    {{ c.label }}
                    @if (sortOf(c.id) === 'descending') {
                      <span class="ds-data-table__sorted" aria-hidden="true">${riArrowDownSLine}</span>
                    } @else if (sortOf(c.id) === 'ascending') {
                      <span class="ds-data-table__sorted" aria-hidden="true">${riArrowUpSLine}</span>
                    }
                  </button>
                </th>
              }
            </tr>
          </thead>
          <tbody>
            @for (row of view(); track row.id; let r = $index) {
              <tr [attr.data-state]="ticked().includes(row.id) ? 'selected' : null" [attr.data-row]="row.id">
                <td class="ds-table__cell ds-table__cell--fit ds-data-table__tick">
                  <ds-checkbox [aria-label]="t().selectRow(nameOf(row))" [checked]="ticked().includes(row.id)" (checkedChange)="tickRow(row.id, $event)" />
                </td>
                @for (c of columns(); track c.id; let col = $index) {
                  <td
                    role="gridcell"
                    [attr.data-cell]="r + ':' + col"
                    [attr.tabindex]="isEditing(row, c) ? null : isActive(r, col) ? 0 : -1"
                    [attr.aria-selected]="selected(r, col)"
                    [class]="cellClass(r, col, row, c)"
                    (mousedown)="cellDown($event, r, col)"
                    (mouseenter)="cellEnter(r, col)"
                    (dblclick)="startEdit({ row: r, col })"
                  >
                    @if (isEditing(row, c)) {
                      <input
                        class="ds-data-table__input"
                        [attr.aria-label]="t().edit(c.label, nameOf(row))"
                        [value]="editing()!.value"
                        (input)="typeEdit($any($event.target).value)"
                        (keydown)="editorKey($event)"
                        (blur)="stopEdit(true)"
                      />
                    } @else if (col === 0) {
                      <span class="ds-data-table__name">
                        @if (row.icon) {
                          <span class="ds-data-table__logo" aria-hidden="true"><ng-container [ngTemplateOutlet]="iconFor(row.icon)" /></span>
                        }
                        {{ row.values[c.id] ?? '' }}
                      </span>
                    } @else if (c.type === 'tag' && row.values[c.id]) {
                      <span dsBadge variant="tint" [color]="c.tags?.[row.values[c.id]] ?? 'neutral'">{{ row.values[c.id] }}</span>
                    } @else if (c.type === 'link' && row.values[c.id]) {
                      <a class="ds-data-table__link" [attr.href]="href(row.values[c.id])" tabindex="-1" (click)="linkClick($event)">{{ row.values[c.id] }}</a>
                    } @else {
                      <span [attr.class]="c.type === 'date' ? 'ds-data-table__muted' : null">{{ display(c, row.values[c.id] ?? '') }}</span>
                    }
                  </td>
                }
              </tr>
            }
          </tbody>
        </table>
      </div>
      @if (range(); as range) {
        <span class="ds-data-table__selection" aria-hidden="true" [style.top.px]="head + rowHeight * range.top" [style.left.px]="left(range.left)" [style.width.px]="left(range.right + 1) - left(range.left)" [style.height.px]="rowHeight * (range.bottom - range.top + 1)">
          <span class="ds-data-table__handle"></span>
        </span>
      }
    </div>
    <footer class="ds-data-table__footer">
      <button dsButton variant="ghost" size="sm" (click)="addRow()">${riAddLineLead}{{ t().addRow }}</button>
      <span class="ds-data-table__spacer"></span>
      <p class="ds-data-table__hint">{{ hint() }}</p>
    </footer>
    @if (copiedNote()) {
      <p class="ds-data-table__toast" role="status">${riFileCopyLineHidden}{{ copiedNote() }}</p>
    }
  `,
})
export class DsDataTable implements OnInit, OnDestroy {
  /** The table's name: "Design stack". */
  readonly title = input.required<string>();
  /** Its 16 px icon: the name of an `<ng-template dsDataTableIcon>`. */
  readonly icon = input<string>();
  readonly columns = input.required<DataTableColumn[]>();
  /** The rows (two-way bindable); undo and redo walk the changes. */
  readonly rows = model<DataTableRow[]>([]);
  /** The sorted column (two-way bindable; `null`: as given). */
  readonly sort = model<DataTableSort | null>(null);
  /** The ticked rows' ids (two-way bindable). */
  readonly ticked = model<string[]>([]);
  /** The selected cells (two-way bindable). */
  readonly selection = model<DataTableSelection | null>(null);
  /** The cell open for editing, with the text typed so far (two-way bindable). */
  readonly editing = model<{ row: string; column: string; value: string } | null>(null);
  /** Shows the "copied" note on first render (how many cells). */
  readonly copied = input<number>();
  /** Writes a date value ("Mar 12, 2026"). */
  readonly formatDate = input<(iso: string) => string>(dateText);
  readonly labels = input<Partial<DataTableLabels>>({});

  protected readonly id = uniqueId('ds-data-table');
  protected readonly head = HEAD;
  protected readonly rowHeight = ROW;
  protected readonly tick = TICK;
  protected readonly width = WIDTH;
  protected dragging = false;
  private readonly host = inject(ElementRef<HTMLElement>);
  private readonly icons = contentChildren(DsDataTableIcon);
  private readonly history = signal<{ past: DataTableRow[][]; future: DataTableRow[][] }>({ past: [], future: [] });
  private readonly note = signal<string | null>(null);
  private timer: ReturnType<typeof setTimeout> | undefined;
  /** Whether the editor is still open: blur after Enter or Esc must not save a second time. */
  private editorOpen = true;

  protected readonly t = computed<DataTableLabels>(() => ({ ...LABELS, ...this.labels() }));
  protected readonly view = computed(() => {
    const sort = this.sort();
    const column = this.columns().find((c) => c.id === sort?.column);
    return sort && column ? sortRows(this.rows(), (r) => r.values[column.id] ?? '', sort.direction) : this.rows();
  });
  protected readonly range = computed<CellRange | null>(() => {
    const selection = this.selection();
    return selection && !this.editing() ? cellRange(selection.anchor, selection.focus) : null;
  });
  private readonly active = computed(() => this.selection()?.focus ?? { row: 0, col: 0 });
  protected readonly tickedRows = computed(() => this.rows().filter((r) => this.ticked().includes(r.id)));
  protected readonly allTicked = computed(() => this.rows().length > 0 && this.tickedRows().length === this.rows().length);
  protected readonly canUndo = computed(() => this.history().past.length > 0);
  protected readonly canRedo = computed(() => this.history().future.length > 0);
  protected readonly copiedNote = computed(() => this.note() ?? null);
  protected readonly hint = computed(() => {
    const t = this.t();
    const range = this.range();
    return this.editing() ? t.hintEditing : range && cellCount(range) > 1 ? t.hintRange : t.hint;
  });

  ngOnInit() {
    this.editorOpen = !!this.editing();
    const copied = this.copied();
    if (copied) this.flash(this.t().copied(copied, 'cells'));
  }

  ngOnDestroy() {
    clearTimeout(this.timer);
  }

  protected iconFor(name: string | undefined) {
    return this.icons().find((i) => i.name() === name)?.template ?? null;
  }

  protected nameOf(row: DataTableRow) {
    return row.values[this.columns()[0]?.id] ?? '';
  }

  protected sortOf(column: string) {
    const sort = this.sort();
    return sort?.column === column ? sort.direction : undefined;
  }

  protected display(column: DataTableColumn, value: string) {
    return column.type === 'date' && value ? this.formatDate()(value) : value;
  }

  protected href(value: string) {
    return /^https?:\/\//.test(value) ? value : `https://${value}`;
  }

  protected left(col: number) {
    return TICK + this.columns().slice(0, col).reduce((sum, c) => sum + (c.width ?? WIDTH), 0);
  }

  protected selected(row: number, col: number) {
    return inCellRange(this.range(), row, col);
  }

  protected isEditing(row: DataTableRow, column: DataTableColumn) {
    const editing = this.editing();
    return editing?.row === row.id && editing.column === column.id;
  }

  protected isActive(row: number, col: number) {
    return this.selection() ? this.active().row === row && this.active().col === col : row === 0 && col === 0;
  }

  protected cellClass(r: number, col: number, row: DataTableRow, column: DataTableColumn) {
    return ['ds-table__cell', 'ds-data-table__cell', this.selected(r, col) && 'ds-data-table__cell--selected', this.isEditing(row, column) && 'ds-data-table__cell--editing'].filter(Boolean).join(' ');
  }

  private flash(note: string) {
    clearTimeout(this.timer);
    this.note.set(note);
    this.timer = setTimeout(() => this.note.set(null), 2000);
  }

  private commit(next: DataTableRow[]) {
    this.history.set({ past: [...this.history().past, this.rows()].slice(-100), future: [] });
    this.rows.set(next);
  }

  protected undo() {
    const h = historyUndo({ ...this.history(), present: this.rows() });
    if (h.present === this.rows()) return;
    this.history.set({ past: h.past, future: h.future });
    this.rows.set(h.present);
  }

  protected redo() {
    const h = historyRedo({ ...this.history(), present: this.rows() });
    if (h.present === this.rows()) return;
    this.history.set({ past: h.past, future: h.future });
    this.rows.set(h.present);
  }

  private focusCell(pos: CellPos) {
    requestAnimationFrame(() => (this.host.nativeElement as HTMLElement).querySelector<HTMLElement>(`[data-cell="${pos.row}:${pos.col}"]`)?.focus());
  }

  private write(cells: { row: number; col: number; value: string }[]) {
    const view = this.view();
    const columns = this.columns();
    const byId = new Map<string, Record<string, string>>();
    for (const c of cells) {
      const row = view[c.row];
      const column = columns[c.col];
      if (!row || !column) continue;
      byId.set(row.id, { ...(byId.get(row.id) ?? row.values), [column.id]: toValue(column, c.value, this.formatDate(), row.values[column.id]) });
    }
    if (byId.size) this.commit(this.rows().map((r) => (byId.has(r.id) ? { ...r, values: byId.get(r.id)! } : r)));
  }

  protected startEdit(pos: CellPos, value?: string) {
    const row = this.view()[pos.row];
    const column = this.columns()[pos.col];
    if (!row || !column) return;
    this.selection.set({ anchor: pos, focus: pos });
    this.editorOpen = true;
    this.editing.set({ row: row.id, column: column.id, value: value ?? this.display(column, row.values[column.id] ?? '') });
    requestAnimationFrame(() => (this.host.nativeElement as HTMLElement).querySelector<HTMLInputElement>('.ds-data-table__input')?.focus());
  }

  protected typeEdit(value: string) {
    const editing = this.editing();
    if (editing) this.editing.set({ ...editing, value });
  }

  protected stopEdit(save: boolean) {
    const editing = this.editing();
    if (!editing || !this.editorOpen) return;
    this.editorOpen = false;
    const at = this.view().findIndex((r) => r.id === editing.row);
    const col = this.columns().findIndex((c) => c.id === editing.column);
    if (save && at >= 0 && col >= 0) this.write([{ row: at, col, value: editing.value }]);
    this.editing.set(null);
    if (at >= 0 && col >= 0) this.focusCell({ row: at, col });
  }

  protected editorKey(event: KeyboardEvent) {
    if (event.key === 'Enter') {
      event.preventDefault();
      this.stopEdit(true);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      this.stopEdit(false);
    }
  }

  private rangeValues(r: CellRange) {
    const columns = this.columns();
    return this.view()
      .slice(r.top, r.bottom + 1)
      .map((row) => columns.slice(r.left, r.right + 1).map((c) => this.display(c, row.values[c.id] ?? '')));
  }

  protected onCopy(event: ClipboardEvent) {
    const range = this.range();
    if (this.editing() || !range || !event.clipboardData) return;
    event.preventDefault();
    event.clipboardData.setData('text/plain', toTsv(this.rangeValues(range)));
    this.flash(this.t().copied(cellCount(range), 'cells'));
  }

  protected onPaste(event: ClipboardEvent) {
    const range = this.range();
    if (this.editing() || !range || !event.clipboardData) return;
    event.preventDefault();
    const pasted = pasteCells(range, parseTsv(event.clipboardData.getData('text/plain')), this.view().length, this.columns().length);
    this.write(pasted.cells);
    this.selection.set({ anchor: { row: pasted.range.top, col: pasted.range.left }, focus: { row: pasted.range.bottom, col: pasted.range.right } });
  }

  protected gridKey(event: KeyboardEvent) {
    if (this.editing() || !(event.target instanceof HTMLElement) || !event.target.dataset['cell']) return;
    const mod = event.metaKey || event.ctrlKey;
    const active = this.active();
    const key = event.key.toLowerCase();
    if (mod && (key === 'z' || key === 'y')) {
      event.preventDefault();
      if (key === 'z' && !event.shiftKey) this.undo();
      else this.redo();
      return;
    }
    if (mod && key === 'a') {
      event.preventDefault();
      this.selection.set({ anchor: { row: 0, col: 0 }, focus: { row: this.view().length - 1, col: this.columns().length - 1 } });
      return;
    }
    if (event.key === 'Enter' || event.key === 'F2') {
      event.preventDefault();
      this.startEdit(active);
      return;
    }
    if (event.key === 'Escape') {
      this.selection.set({ anchor: active, focus: active });
      return;
    }
    const range = this.range();
    if ((event.key === 'Delete' || event.key === 'Backspace') && range) {
      event.preventDefault();
      const cells = [];
      for (let row = range.top; row <= range.bottom; row++) for (let col = range.left; col <= range.right; col++) cells.push({ row, col, value: '' });
      this.write(cells);
      return;
    }
    const next = moveCell(active, event.key, this.view().length, this.columns().length, { ctrl: mod, shift: event.shiftKey });
    if (next) {
      event.preventDefault();
      this.selection.set(event.shiftKey && event.key !== 'Tab' ? { anchor: this.selection()?.anchor ?? active, focus: next } : { anchor: next, focus: next });
      this.focusCell(next);
      return;
    }
    if (event.key.length === 1 && !mod && !event.altKey) {
      event.preventDefault();
      this.startEdit(active, event.key);
    }
  }

  protected cellDown(event: MouseEvent, row: number, col: number) {
    if (event.button !== 0) return;
    const pos = { row, col };
    const selection = this.selection();
    if (event.shiftKey && selection) {
      event.preventDefault();
      this.selection.set({ anchor: selection.anchor, focus: pos });
    } else this.selection.set({ anchor: pos, focus: pos });
    this.dragging = true;
  }

  protected cellEnter(row: number, col: number) {
    const selection = this.selection();
    if (this.dragging && selection) this.selection.set({ anchor: selection.anchor, focus: { row, col } });
  }

  protected linkClick(event: MouseEvent) {
    if (!event.metaKey && !event.ctrlKey) event.preventDefault();
  }

  protected changeSort(column: string) {
    const direction = nextSort(this.sortOf(column) ?? null);
    this.sort.set(direction ? { column, direction } : null);
    this.selection.set(null);
  }

  protected tickAll(on: boolean) {
    this.ticked.set(on ? this.rows().map((r) => r.id) : []);
  }

  protected tickRow(id: string, on: boolean) {
    const ticked = this.ticked();
    this.ticked.set(on ? [...ticked, id] : ticked.filter((x) => x !== id));
  }

  protected copyTicked() {
    const columns = this.columns();
    const ticked = this.ticked();
    const text = toTsv(this.view().filter((r) => ticked.includes(r.id)).map((r) => columns.map((c) => this.display(c, r.values[c.id] ?? ''))));
    void navigator.clipboard?.writeText(text).catch(() => undefined);
    this.flash(this.t().copied(this.tickedRows().length, 'rows'));
  }

  protected deleteTicked() {
    const ticked = this.ticked();
    this.commit(this.rows().filter((r) => !ticked.includes(r.id)));
    this.ticked.set([]);
    this.selection.set(null);
  }

  protected addRow() {
    const row: DataTableRow = { id: `row-${Date.now().toString(36)}-${++added}`, values: {} };
    this.commit([...this.rows(), row]);
    const at = this.view().indexOf(row);
    this.startEdit({ row: at, col: 0 }, '');
  }
}
