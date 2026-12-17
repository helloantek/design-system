import {
  cellCount,
  cellRange,
  historyPush,
  historyRedo,
  historyStart,
  historyUndo,
  inCellRange,
  moveCell,
  nextSort,
  parseTsv,
  pasteCells,
  sortRows,
  toTsv,
  type CellPos,
  type SortDirection,
} from '@helloantek/ds-core';
import { RiAddLine, RiArrowDownSLine, RiArrowGoBackLine, RiArrowGoForwardLine, RiArrowUpSLine, RiDeleteBinLine, RiFileCopyLine } from '@remixicon/react';
import { useEffect, useId, useRef, useState, type ClipboardEvent, type KeyboardEvent, type MouseEvent, type ReactNode } from 'react';
import { Badge, type BadgeColor } from '../Badge';
import { Button } from '../Button';
import { Checkbox } from '../Checkbox';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../Table';

// Styles live in @helloantek/ds-css (classes ds-data-table*); this component only renders the markup.

export type { SortDirection };

/** How a column shows its values: plain text, a coloured tag, a link to a site, or a date (ISO `2026-03-12`). */
export type DataTableColumnType = 'text' | 'tag' | 'link' | 'date';

export interface DataTableColumn {
  id: string;
  label: string;
  /** A 13 px icon before the label. */
  icon?: ReactNode;
  type?: DataTableColumnType;
  /** Its width in px (132 by default); the first column also shows each row's icon. */
  width?: number;
  /** A tag column: the Badge colour of each value (others are neutral). */
  tags?: Record<string, BadgeColor>;
}

export interface DataTableRow {
  id: string;
  /** A 14 px logo before the first value. */
  icon?: ReactNode;
  values: Record<string, string>;
}

/** The cells selected: where the selection started and the cell it reaches (row and column of the shown order). */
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
  /** The editor's name: "Category of Notion". */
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

export interface DataTableProps {
  /** The table's name: "Design stack". */
  title: string;
  /** A 16 px icon before the name. */
  icon?: ReactNode;
  columns: DataTableColumn[];
  /** The rows (controlled); `defaultRows` uncontrolled. Undo and redo walk the changes either way. */
  rows?: DataTableRow[];
  defaultRows?: DataTableRow[];
  onRowsChange?: (rows: DataTableRow[]) => void;
  /** The sorted column (controlled, `null`: as given); `defaultSort` uncontrolled. */
  sort?: DataTableSort | null;
  defaultSort?: DataTableSort | null;
  onSortChange?: (sort: DataTableSort | null) => void;
  /** The ticked rows' ids (controlled); `defaultTicked` uncontrolled. */
  ticked?: string[];
  defaultTicked?: string[];
  onTickedChange?: (ticked: string[]) => void;
  /** The selected cells on first render. */
  defaultSelection?: DataTableSelection | null;
  /** A cell open for editing on first render, with the text typed so far. */
  defaultEditing?: { row: string; column: string; value?: string } | null;
  /** Shows the "copied" note on first render (how many cells). */
  defaultCopied?: number;
  /** Writes a date value ("Mar 12, 2026"). */
  formatDate?: (iso: string) => string;
  labels?: Partial<DataTableLabels>;
  className?: string;
}

const dateText = (iso: string) => {
  const d = new Date(`${iso}T00:00:00`);
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};
const pad = (n: number) => String(n).padStart(2, '0');
/** Typed or pasted text back into a column's value: a date to ISO when it reads as one. */
const toValue = (column: DataTableColumn, text: string) => {
  const t = text.trim();
  if (column.type !== 'date' || !t || /^\d{4}-\d{2}-\d{2}$/.test(t)) return t;
  const d = new Date(t);
  return Number.isNaN(d.getTime()) ? t : `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

const HEAD = 40;
const ROW = 36;
const TICK = 40;
const WIDTH = 132;

let added = 0;

/**
 * Figma pattern "Data Table": a small table that works like a spreadsheet. Click a cell to select it, drag or
 * Shift-click (or Shift+arrows) for a range, double-click or Enter to edit in place (Enter saves, Esc cancels), copy
 * and paste between cells (as tab-separated text, so other spreadsheets understand it), undo and redo in the header,
 * sort by a column, tick rows for bulk Copy and Delete; Add row at the bottom. Tag columns wear the palette colours.
 */
export function DataTable({
  title,
  icon,
  columns,
  rows: rowsProp,
  defaultRows = [],
  onRowsChange,
  sort: sortProp,
  defaultSort = null,
  onSortChange,
  ticked: tickedProp,
  defaultTicked = [],
  onTickedChange,
  defaultSelection = null,
  defaultEditing = null,
  defaultCopied,
  formatDate = dateText,
  labels,
  className,
}: DataTableProps) {
  const t = { ...LABELS, ...labels };
  const id = useId();
  const [history, setHistory] = useState(() => historyStart(rowsProp ?? defaultRows));
  const rows = rowsProp ?? history.present;
  const [sortState, setSortState] = useState(defaultSort);
  const sort = sortProp === undefined ? sortState : sortProp;
  const [tickedState, setTickedState] = useState(defaultTicked);
  const ticked = tickedProp ?? tickedState;
  const [selection, setSelection] = useState<DataTableSelection | null>(defaultSelection);
  const [editing, setEditing] = useState(defaultEditing ? { ...defaultEditing, value: defaultEditing.value ?? '' } : null);
  const [copied, setCopied] = useState<string | null>(defaultCopied ? t.copied(defaultCopied, 'cells') : null);
  const dragging = useRef(false);
  const gridRef = useRef<HTMLDivElement | null>(null);
  const editorRef = useRef<HTMLInputElement | null>(null);

  const sortColumn = columns.find((c) => c.id === sort?.column);
  const view = sort && sortColumn ? sortRows(rows, (r) => r.values[sortColumn.id] ?? '', sort.direction) : rows;
  const range = selection && !editing ? cellRange(selection.anchor, selection.focus) : null;
  const active = selection?.focus ?? { row: 0, col: 0 };

  useEffect(() => {
    const up = () => (dragging.current = false);
    window.addEventListener('mouseup', up);
    return () => window.removeEventListener('mouseup', up);
  }, []);
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(null), 2000);
    return () => clearTimeout(timer);
  }, [copied]);
  // The editor takes focus when an edit starts from the keyboard or the mouse (not for `defaultEditing`).
  const focusEditor = useRef(false);
  // Whether the editor is still open: blur after Enter or Esc must not save a second time.
  const editorOpen = useRef(!!defaultEditing);
  useEffect(() => {
    if (editing && focusEditor.current) {
      focusEditor.current = false;
      editorRef.current?.focus();
    }
  }, [editing]);

  const commit = (next: DataTableRow[]) => {
    if (rowsProp === undefined) setHistory((h) => historyPush(h, next));
    else setHistory((h) => historyPush({ ...h, present: rows }, next));
    onRowsChange?.(next);
  };
  const travel = (step: typeof historyUndo) => {
    const h = step({ ...history, present: rows });
    if (h === history) return;
    setHistory(h);
    onRowsChange?.(h.present);
  };
  const setTicked = (next: string[]) => {
    if (tickedProp === undefined) setTickedState(next);
    onTickedChange?.(next);
  };
  const focusCell = (pos: CellPos) => requestAnimationFrame(() => gridRef.current?.querySelector<HTMLElement>(`[data-cell="${pos.row}:${pos.col}"]`)?.focus());

  const display = (column: DataTableColumn, value: string) => (column.type === 'date' && value ? formatDate(value) : value);
  const write = (cells: { row: number; col: number; value: string }[]) => {
    const byId = new Map<string, Record<string, string>>();
    for (const c of cells) {
      const row = view[c.row];
      const column = columns[c.col];
      if (!row || !column) continue;
      byId.set(row.id, { ...(byId.get(row.id) ?? row.values), [column.id]: toValue(column, c.value) });
    }
    if (byId.size) commit(rows.map((r) => (byId.has(r.id) ? { ...r, values: byId.get(r.id)! } : r)));
  };

  const startEdit = (pos: CellPos, value?: string) => {
    const row = view[pos.row];
    const column = columns[pos.col];
    if (!row || !column) return;
    setSelection({ anchor: pos, focus: pos });
    focusEditor.current = true;
    editorOpen.current = true;
    setEditing({ row: row.id, column: column.id, value: value ?? display(column, row.values[column.id] ?? '') });
  };
  const stopEdit = (save: boolean) => {
    if (!editing || !editorOpen.current) return;
    editorOpen.current = false;
    const at = view.findIndex((r) => r.id === editing.row);
    const col = columns.findIndex((c) => c.id === editing.column);
    if (save && at >= 0 && col >= 0) write([{ row: at, col, value: editing.value }]);
    setEditing(null);
    if (at >= 0 && col >= 0) focusCell({ row: at, col });
  };

  const rangeValues = (r: NonNullable<typeof range>) =>
    view.slice(r.top, r.bottom + 1).map((row) => columns.slice(r.left, r.right + 1).map((c) => display(c, row.values[c.id] ?? '')));

  const onCopy = (event: ClipboardEvent<HTMLTableElement>) => {
    if (editing || !range) return;
    event.preventDefault();
    event.clipboardData.setData('text/plain', toTsv(rangeValues(range)));
    setCopied(t.copied(cellCount(range), 'cells'));
  };
  const onPaste = (event: ClipboardEvent<HTMLTableElement>) => {
    if (editing || !range) return;
    event.preventDefault();
    const pasted = pasteCells(range, parseTsv(event.clipboardData.getData('text/plain')), view.length, columns.length);
    write(pasted.cells);
    setSelection({ anchor: { row: pasted.range.top, col: pasted.range.left }, focus: { row: pasted.range.bottom, col: pasted.range.right } });
  };

  const onGridKey = (event: KeyboardEvent<HTMLTableElement>) => {
    if (editing || !(event.target instanceof HTMLElement) || !event.target.dataset.cell) return;
    const mod = event.metaKey || event.ctrlKey;
    if (mod && event.key.toLowerCase() === 'z') {
      event.preventDefault();
      travel(event.shiftKey ? historyRedo : historyUndo);
      return;
    }
    if (mod && event.key.toLowerCase() === 'y') {
      event.preventDefault();
      travel(historyRedo);
      return;
    }
    if (mod && event.key.toLowerCase() === 'a') {
      event.preventDefault();
      setSelection({ anchor: { row: 0, col: 0 }, focus: { row: view.length - 1, col: columns.length - 1 } });
      return;
    }
    if (event.key === 'Enter' || event.key === 'F2') {
      event.preventDefault();
      startEdit(active);
      return;
    }
    if (event.key === 'Escape') {
      setSelection({ anchor: active, focus: active });
      return;
    }
    if ((event.key === 'Delete' || event.key === 'Backspace') && range) {
      event.preventDefault();
      const cells = [];
      for (let row = range.top; row <= range.bottom; row++) for (let col = range.left; col <= range.right; col++) cells.push({ row, col, value: '' });
      write(cells);
      return;
    }
    const next = moveCell(active, event.key, view.length, columns.length, { ctrl: mod, shift: event.shiftKey });
    if (next) {
      event.preventDefault();
      setSelection(event.shiftKey && event.key !== 'Tab' ? { anchor: selection?.anchor ?? active, focus: next } : { anchor: next, focus: next });
      focusCell(next);
      return;
    }
    if (event.key.length === 1 && !mod && !event.altKey) {
      event.preventDefault();
      startEdit(active, event.key);
    }
  };

  const onCellDown = (event: MouseEvent, pos: CellPos) => {
    if (event.button !== 0) return;
    if (event.shiftKey && selection) {
      event.preventDefault();
      setSelection({ anchor: selection.anchor, focus: pos });
    } else setSelection({ anchor: pos, focus: pos });
    dragging.current = true;
  };
  const onCellEnter = (pos: CellPos) => {
    if (dragging.current && selection) setSelection({ anchor: selection.anchor, focus: pos });
  };

  const changeSort = (column: string) => {
    const direction = nextSort(sort?.column === column ? sort.direction : null);
    const next = direction ? { column, direction } : null;
    if (sortProp === undefined) setSortState(next);
    onSortChange?.(next);
    setSelection(null);
  };

  const tickedRows = rows.filter((r) => ticked.includes(r.id));
  const copyTicked = () => {
    const text = toTsv(view.filter((r) => ticked.includes(r.id)).map((r) => columns.map((c) => display(c, r.values[c.id] ?? ''))));
    void navigator.clipboard?.writeText(text).catch(() => undefined);
    setCopied(t.copied(tickedRows.length, 'rows'));
  };
  const deleteTicked = () => {
    commit(rows.filter((r) => !ticked.includes(r.id)));
    setTicked([]);
    setSelection(null);
  };
  const addRow = () => {
    const row: DataTableRow = { id: `row-${Date.now().toString(36)}-${++added}`, values: {} };
    const next = [...rows, row];
    commit(next);
    const at = (sort && sortColumn ? sortRows(next, (r) => r.values[sortColumn.id] ?? '', sort.direction) : next).indexOf(row);
    setSelection({ anchor: { row: at, col: 0 }, focus: { row: at, col: 0 } });
    focusEditor.current = true;
    editorOpen.current = true;
    setEditing({ row: row.id, column: columns[0].id, value: '' });
  };

  const left = (col: number) => TICK + columns.slice(0, col).reduce((sum, c) => sum + (c.width ?? WIDTH), 0);
  const hint = editing ? t.hintEditing : range && cellCount(range) > 1 ? t.hintRange : t.hint;
  const canUndo = history.past.length > 0;
  const canRedo = history.future.length > 0;
  const allTicked = rows.length > 0 && tickedRows.length === rows.length;

  return (
    <section className={['ds-data-table', className].filter(Boolean).join(' ')} aria-labelledby={`${id}-title`}>
      <header className="ds-data-table__header">
        {icon && (
          <span className="ds-data-table__icon" aria-hidden="true">
            {icon}
          </span>
        )}
        <h3 className="ds-data-table__title" id={`${id}-title`}>
          {title}
        </h3>
        <span className="ds-data-table__spacer" />
        {tickedRows.length > 0 && (
          <>
            <span className="ds-data-table__count" aria-live="polite">
              {t.selected(tickedRows.length)}
            </span>
            <Button variant="outline" size="sm" leadingIcon={<RiFileCopyLine />} onClick={copyTicked}>
              {t.copy}
            </Button>
            <Button variant="outline" size="sm" leadingIcon={<RiDeleteBinLine />} onClick={deleteTicked}>
              {t.delete}
            </Button>
          </>
        )}
        <Button variant="ghost" size="sm" icon={<RiArrowGoBackLine />} aria-label={t.undo} disabled={!canUndo} onClick={() => travel(historyUndo)} />
        <Button variant="ghost" size="sm" icon={<RiArrowGoForwardLine />} aria-label={t.redo} disabled={!canRedo} onClick={() => travel(historyRedo)} />
      </header>
      <div className="ds-data-table__grid" ref={gridRef}>
        <Table
          role="grid"
          aria-labelledby={`${id}-title`}
          aria-multiselectable="true"
          className="ds-data-table__table"
          onKeyDown={onGridKey}
          onCopy={onCopy}
          onPaste={onPaste}
        >
          <colgroup>
            <col style={{ width: TICK }} />
            {columns.map((c) => (
              <col key={c.id} style={{ width: c.width ?? WIDTH }} />
            ))}
          </colgroup>
          <TableHeader>
            <TableRow>
              <TableHead fit className="ds-data-table__tick">
                <Checkbox aria-label={t.selectAll} checked={allTicked} indeterminate={tickedRows.length > 0 && !allTicked} onCheckedChange={(on) => setTicked(on ? rows.map((r) => r.id) : [])} />
              </TableHead>
              {columns.map((c) => {
                const direction = sort?.column === c.id ? sort.direction : undefined;
                return (
                  <TableHead key={c.id} aria-sort={direction ?? 'none'}>
                    <button type="button" className="ds-data-table__sort" onClick={() => changeSort(c.id)}>
                      {c.icon && (
                        <span className="ds-data-table__head-icon" aria-hidden="true">
                          {c.icon}
                        </span>
                      )}
                      {c.label}
                      {direction && (
                        <span className="ds-data-table__sorted" aria-hidden="true">
                          {direction === 'descending' ? <RiArrowDownSLine /> : <RiArrowUpSLine />}
                        </span>
                      )}
                    </button>
                  </TableHead>
                );
              })}
            </TableRow>
          </TableHeader>
          <TableBody>
            {view.map((row, r) => {
              const name = row.values[columns[0]?.id] ?? '';
              return (
                <TableRow key={row.id} selected={ticked.includes(row.id)} data-row={row.id}>
                  <TableCell fit className="ds-data-table__tick">
                    <Checkbox aria-label={t.selectRow(name)} checked={ticked.includes(row.id)} onCheckedChange={(on) => setTicked(on ? [...ticked, row.id] : ticked.filter((x) => x !== row.id))} />
                  </TableCell>
                  {columns.map((c, col) => {
                    const value = row.values[c.id] ?? '';
                    const isEditing = editing?.row === row.id && editing.column === c.id;
                    const isActive = selection ? active.row === r && active.col === col : r === 0 && col === 0;
                    return (
                      <TableCell
                        key={c.id}
                        role="gridcell"
                        data-cell={`${r}:${col}`}
                        tabIndex={isEditing ? undefined : isActive ? 0 : -1}
                        aria-selected={inCellRange(range, r, col)}
                        className={['ds-data-table__cell', inCellRange(range, r, col) && 'ds-data-table__cell--selected', isEditing && 'ds-data-table__cell--editing'].filter(Boolean).join(' ')}
                        onMouseDown={(event) => onCellDown(event, { row: r, col })}
                        onMouseEnter={() => onCellEnter({ row: r, col })}
                        onDoubleClick={() => startEdit({ row: r, col })}
                      >
                        {isEditing ? (
                          <input
                            ref={editorRef}
                            className="ds-data-table__input"
                            aria-label={t.edit(c.label, name)}
                            value={editing.value}
                            onChange={(event) => setEditing({ ...editing, value: event.target.value })}
                            onKeyDown={(event) => {
                              if (event.key === 'Enter') {
                                event.preventDefault();
                                stopEdit(true);
                              } else if (event.key === 'Escape') {
                                event.preventDefault();
                                stopEdit(false);
                              }
                            }}
                            onBlur={() => stopEdit(true)}
                          />
                        ) : col === 0 ? (
                          <span className="ds-data-table__name">
                            {row.icon && (
                              <span className="ds-data-table__logo" aria-hidden="true">
                                {row.icon}
                              </span>
                            )}
                            {value}
                          </span>
                        ) : c.type === 'tag' && value ? (
                          <Badge variant="tint" color={c.tags?.[value] ?? 'neutral'}>
                            {value}
                          </Badge>
                        ) : c.type === 'link' && value ? (
                          <a
                            className="ds-data-table__link"
                            href={/^https?:\/\//.test(value) ? value : `https://${value}`}
                            tabIndex={-1}
                            onClick={(event) => {
                              if (!event.metaKey && !event.ctrlKey) event.preventDefault();
                            }}
                          >
                            {value}
                          </a>
                        ) : (
                          <span className={c.type === 'date' ? 'ds-data-table__muted' : undefined}>{display(c, value)}</span>
                        )}
                      </TableCell>
                    );
                  })}
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
        {range && (
          <span
            className="ds-data-table__selection"
            aria-hidden="true"
            style={{ top: HEAD + ROW * range.top, left: left(range.left), width: left(range.right + 1) - left(range.left), height: ROW * (range.bottom - range.top + 1) }}
          >
            <span className="ds-data-table__handle" />
          </span>
        )}
      </div>
      <footer className="ds-data-table__footer">
        <Button variant="ghost" size="sm" leadingIcon={<RiAddLine />} onClick={addRow}>
          {t.addRow}
        </Button>
        <span className="ds-data-table__spacer" />
        <p className="ds-data-table__hint">{hint}</p>
      </footer>
      {copied && (
        <p className="ds-data-table__toast" role="status">
          <RiFileCopyLine aria-hidden />
          {copied}
        </p>
      )}
    </section>
  );
}
