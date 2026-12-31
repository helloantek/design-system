import { sentenceSegments } from '@helloantek/ds-core';
import { RiAddLine, RiArrowRightLine, RiErrorWarningLine, RiSparkling2Fill } from '@remixicon/react';
import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Button } from '../Button';
import { FilterChip } from '../FilterChip';
import { Input } from '../Input';
import { Popover } from '../Popover';
import { Select } from '../Select';
import { useControlled } from '../internal/useControlled';
import { useCounted } from '../internal/useCounted';

// Styles live in @helloantek/ds-css (classes ds-nl-filter*); this component renders the markup. Reading the
// sentence is yours: pass the conditions you read from it, with the words each came from.

/** One condition read from the sentence: a Filter Chip "Amount is over | $10,000". */
export interface NLFilterCondition {
  id: string;
  /** "Amount". */
  field: string;
  /** "is over". */
  operator: string;
  /** "$10,000". */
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
  /** "Stage is Negotiation". */
  suggestion?: string;
  /** Add the suggestion as a condition. */
  onAdd?: () => void;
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

export interface NLFilterProps {
  /** The table's name: "Deals". */
  name: ReactNode;
  /** All rows: 128. */
  total: number;
  /** The rows that match, once the sentence is read; the header rolls from the count before ("128 → 14"). */
  count?: number;
  /** The count before the last change, shown before the arrow (default: the previous `count`, at first `total`). */
  before?: number;
  /** What a row is, after the count: "deals". */
  noun: ReactNode;
  /** The sentence (controlled). */
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Enter or the arrow button: read this sentence. */
  onSubmit?: (sentence: string) => void;
  /** It is reading: the field shows a spinner, the chip row placeholders. */
  reading?: boolean;
  /** The sentence the `conditions` were read from; their words are underlined while the field still says it. */
  read?: string;
  conditions?: NLFilterCondition[];
  /** What could not be read: an amber note with a suggestion and Add. */
  unread?: NLFilterUnread;
  /** The fields a chip can be changed to; without them, chips only remove. */
  fields?: NLFilterField[];
  /** The condition whose editor is open (controlled). */
  editing?: string | null;
  defaultEditing?: string | null;
  onEditingChange?: (id: string | null) => void;
  /** Done in a chip's editor. */
  onChange?: (condition: NLFilterCondition) => void;
  /** A chip's × or Remove in its editor. */
  onRemove?: (id: string) => void;
  /** Clear: every condition and the sentence. */
  onClear?: () => void;
  /** The matching rows: an NLFilterList. */
  children?: ReactNode;
  labels?: Partial<NLFilterLabels>;
  className?: string;
}

/**
 * Figma pattern "NL Filter": a sentence becomes filter chips. People describe the rows they want and press Enter; it
 * reads (a spinner, chip placeholders), then the conditions drop in as Filter Chips, the words each came from are
 * underlined, and the count rolls from all rows to the matching ones. What it could not read gets an amber note with
 * a suggestion; a chip opens to change its field, operator or value.
 */
export function NLFilter({ name, total, count, before, noun, value: valueProp, defaultValue = '', onValueChange, onSubmit, reading = false, read, conditions = [], unread, fields, editing: editingProp, defaultEditing = null, onEditingChange, onChange, onRemove, onClear, children, labels, className }: NLFilterProps) {
  const t = { ...LABELS, ...labels };
  const id = useId();
  const [value, setValue] = useControlled(valueProp, defaultValue, onValueChange);
  const [editing, setEditing] = useControlled(editingProp, defaultEditing, onEditingChange);
  const [shown] = useCounted([count ?? total]);
  // "128 → 14", then "14 → 11" after a chip changes.
  const last = useRef(count);
  const [previous, setPrevious] = useState(total);
  useEffect(() => {
    if (last.current === count) return;
    setPrevious(last.current ?? total);
    last.current = count;
  }, [count, total]);
  const queryRef = useRef<HTMLFormElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [marksStyle, setMarksStyle] = useState<CSSProperties | null>(null);

  const marked = !reading && read !== undefined && value === read && conditions.some((c) => c.from);
  const segments = marked ? sentenceSegments(value, conditions) : [];

  // The marks lie over the field's own text: same box, same font, same scroll.
  useLayoutEffect(() => {
    if (!marked) return;
    const place = () => {
      const input = inputRef.current;
      const form = queryRef.current;
      if (!input || !form) return;
      const a = input.getBoundingClientRect();
      const b = form.getBoundingClientRect();
      const cs = getComputedStyle(input);
      // In the order Angular's style binding writes them (by name), so both adapters render the same attribute.
      setMarksStyle({ font: cs.font, height: a.height, left: a.left - b.left, letterSpacing: cs.letterSpacing, lineHeight: `${a.height}px`, textIndent: -input.scrollLeft, top: a.top - b.top, width: a.width });
    };
    place();
    const input = inputRef.current;
    input?.addEventListener('scroll', place);
    window.addEventListener('resize', place);
    return () => {
      input?.removeEventListener('scroll', place);
      window.removeEventListener('resize', place);
    };
  }, [marked, value]);

  const hasChips = !reading && conditions.length > 0;
  const clear = (
    <Button variant="ghost" size="xs" onClick={onClear}>
      {t.clear}
    </Button>
  );

  return (
    <section aria-labelledby={`${id}-name`} aria-busy={reading || undefined} className={['ds-nl-filter', className].filter(Boolean).join(' ')}>
      <div className="ds-nl-filter__header">
        <h3 id={`${id}-name`} className="ds-nl-filter__title">
          {name}
        </h3>
        <span className="ds-nl-filter__count" role="status">
          {count !== undefined && (
            <>
              <span className="ds-nl-filter__from">{before ?? previous}</span>
              <span aria-hidden>→</span>
            </>
          )}
          <span className="ds-nl-filter__total">{shown}</span> {noun}
        </span>
      </div>
      <div className="ds-nl-filter__filter">
        <form
          ref={queryRef}
          className="ds-nl-filter__query"
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            if (!reading && value.trim()) onSubmit?.(value.trim());
          }}
        >
          <Input
            ref={inputRef}
            aria-label={t.input}
            placeholder={t.placeholder}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            leadIcon={<RiSparkling2Fill />}
            loading={reading ? 'end' : false}
            readOnly={reading}
            action={reading ? undefined : <Button type="submit" size="xs" icon={<RiArrowRightLine />} aria-label={t.submit} />}
          />
          {marked && marksStyle && (
            <span className="ds-nl-filter__marks" style={marksStyle} aria-hidden>
              {segments.map((s, i) =>
                s.condition ? (
                  <u key={i} className="ds-nl-filter__mark">
                    {s.text}
                  </u>
                ) : (
                  s.text
                ),
              )}
            </span>
          )}
        </form>
        {reading && (
          <div className="ds-nl-filter__busy" aria-hidden>
            <span className="ds-nl-filter__skeleton" />
            <span className="ds-nl-filter__skeleton" />
            <span className="ds-nl-filter__skeleton" />
          </div>
        )}
        {hasChips && (
          <div className="ds-nl-filter__chips">
            <div className="ds-nl-filter__chip-list" role="list">
              {conditions.map((c, i) => (
                <div key={c.id} role="listitem" className="ds-nl-filter__chip" style={{ '--i': i } as CSSProperties}>
                  {fields ? (
                    <ChipEditor condition={c} fields={fields} open={editing === c.id} onOpenChange={(open) => setEditing(open ? c.id : null)} onChange={onChange} onRemove={onRemove} t={t} />
                  ) : (
                    <FilterChip field={`${c.field} ${c.operator}`} values={c.value} onRemove={onRemove && (() => onRemove(c.id))} removeLabel={t.remove(c.field)} />
                  )}
                </div>
              ))}
            </div>
            {!unread && (
              <>
                <span className="ds-nl-filter__spacer" />
                {clear}
              </>
            )}
          </div>
        )}
        {!reading && unread && (
          <div className="ds-nl-filter__unread">
            <p className="ds-nl-filter__note">
              <RiErrorWarningLine aria-hidden />
              <span className="ds-nl-filter__note-title">{t.couldNotRead(unread.words)}</span>
              {unread.suggestion && <span>{t.didYouMean(unread.suggestion)}</span>}
            </p>
            {unread.suggestion && unread.onAdd && (
              <Button variant="ghost" size="xs" leadingIcon={<RiAddLine />} onClick={unread.onAdd}>
                {t.add}
              </Button>
            )}
            <span className="ds-nl-filter__spacer" />
            {clear}
          </div>
        )}
      </div>
      {children}
    </section>
  );
}

function ChipEditor({ condition, fields, open, onOpenChange, onChange, onRemove, t }: { condition: NLFilterCondition; fields: NLFilterField[]; open: boolean; onOpenChange: (open: boolean) => void; onChange?: (c: NLFilterCondition) => void; onRemove?: (id: string) => void; t: NLFilterLabels }) {
  const [draft, setDraft] = useState(condition);
  // Each opening starts from the chip as it is.
  useEffect(() => {
    if (open) setDraft(condition);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);
  const of = (field: string) => fields.find((f) => f.field === field);
  const current = of(draft.field);
  const options = (list: string[]) => list.map((v) => ({ value: v, label: v }));
  // A value the field does not list (read from the sentence) stays choosable.
  const withOwn = (list: string[], own: string) => (list.includes(own) ? list : [own, ...list]);

  return (
    <Popover
      align="start"
      width="260px"
      className="ds-nl-filter__editor"
      aria-label={t.edit(condition.field)}
      open={open}
      onOpenChange={onOpenChange}
      trigger={<FilterChip field={`${condition.field} ${condition.operator}`} values={condition.value} state={open ? 'open' : 'applied'} onRemove={onRemove && (() => onRemove(condition.id))} removeLabel={t.remove(condition.field)} />}
    >
      <div className="ds-nl-filter__fields">
        <div className="ds-nl-filter__field">
          <span className="ds-nl-filter__label">{t.field}</span>
          <Select
            size="sm"
            aria-label={t.field}
            options={options(fields.map((f) => f.field))}
            value={draft.field}
            onValueChange={(field) => {
              const f = of(field);
              setDraft({ ...draft, field, operator: f?.operators[0] ?? '', value: f?.values[0] ?? '' });
            }}
          />
        </div>
        <div className="ds-nl-filter__field">
          <span className="ds-nl-filter__label">{t.operator}</span>
          <Select size="sm" aria-label={t.operator} options={options(withOwn(current?.operators ?? [], draft.operator))} value={draft.operator} onValueChange={(operator) => setDraft({ ...draft, operator })} />
        </div>
        <div className="ds-nl-filter__field">
          <span className="ds-nl-filter__label">{t.value}</span>
          <Select size="sm" aria-label={t.value} options={options(withOwn(current?.values ?? [], draft.value))} value={draft.value} onValueChange={(value) => setDraft({ ...draft, value })} />
        </div>
      </div>
      <div className="ds-nl-filter__footer">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            onOpenChange(false);
            onRemove?.(condition.id);
          }}
        >
          {t.removeCondition}
        </Button>
        <span className="ds-nl-filter__spacer" />
        <Button
          size="sm"
          onClick={() => {
            onChange?.({ ...draft, from: draft.field === condition.field ? condition.from : undefined });
            onOpenChange(false);
          }}
        >
          {t.done}
        </Button>
      </div>
    </Popover>
  );
}

export interface NLFilterRow {
  id: string;
  /** The row's cells, in order. */
  cells: ReactNode[];
}

export interface NLFilterListProps {
  rows: NLFilterRow[];
  /** Each cell's width in px, whether it is muted (13 px, muted colour) and whether it ends at the right (amounts, dates). */
  columns: { width: number; muted?: boolean; align?: 'start' | 'end' }[];
  /** Shown when no row matches. */
  empty?: ReactNode;
  'aria-label'?: string;
}

/** The rows that match, under an NL Filter. */
export function NLFilterList({ rows, columns, empty = 'No rows match.', 'aria-label': ariaLabel }: NLFilterListProps) {
  if (rows.length === 0) return <p className="ds-nl-filter__empty">{empty}</p>;
  return (
    <ul className="ds-nl-filter__list" aria-label={ariaLabel}>
      {rows.map((row) => (
        <li key={row.id} className="ds-nl-filter__row">
          {row.cells.map((cell, i) => (
            <span key={i} className={['ds-nl-filter__cell', columns[i]?.muted && 'ds-nl-filter__cell--muted', columns[i]?.align === 'end' && 'ds-nl-filter__cell--end'].filter(Boolean).join(' ')} style={{ width: columns[i]?.width }}>
              {cell}
            </span>
          ))}
        </li>
      ))}
    </ul>
  );
}
