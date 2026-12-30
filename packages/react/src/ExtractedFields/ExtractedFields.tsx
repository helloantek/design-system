import { extractedFieldState, extractionProgress, formatConfidence, isUnsure, placeholderWidth } from '@helloantek/ds-core';
import { RiCheckLine, RiCornerDownLeftLine, RiEyeLine } from '@remixicon/react';
import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Badge } from '../Badge';
import { Button } from '../Button';
import { Input } from '../Input';
import { Kbd } from '../Kbd';
import { Radio } from '../Radio';
import { Spinner } from '../Spinner';
import { useControlled } from '../internal/useControlled';

// Styles live in @helloantek/ds-css (classes ds-extracted-fields*); this component renders a form read from a document.
// Reading the document is yours: pass the fields as they come in, with how sure each reading is.

/** One way a value was read, when it was read more than one way. */
export interface ExtractedFieldReading {
  value: string;
  /** Where in the document: "Page 2 · Total due". */
  source: ReactNode;
  /** 0–1. */
  confidence: number;
}

/** The line of the document a value came from, for the peek. */
export interface ExtractedFieldSource {
  /** "Page 1 · line 4". */
  where: ReactNode;
  /** The line before it, and after it (muted). */
  before?: ReactNode;
  after?: ReactNode;
  /** The line itself; `match` (the words read) is marked in it. */
  line: string;
  match?: string;
}

export interface ExtractedField {
  id: string;
  label: ReactNode;
  /** Still being read while left out (a placeholder bar). */
  value?: string;
  /** 0–1; amber below 90%. */
  confidence?: number;
  /** Two readings or more: the field asks for a pick. */
  readings?: ExtractedFieldReading[];
  /** The reading picked from `readings`. */
  picked?: number | null;
  /** A person changed the value. */
  edited?: boolean;
  source?: ExtractedFieldSource;
}

export interface ExtractedFieldsLabels {
  read: string;
  /** "4 of 7 fields read". */
  progress: (read: number, total: number) => string;
  /** "1 field needs a check". */
  conflicts: (count: number) => string;
  /** "All 7 fields checked". */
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

export interface ExtractedFieldsProps {
  /** The document's name: "INV-4471.pdf". */
  name: ReactNode;
  /** "2 pages · from Gmail". */
  meta?: ReactNode;
  /** The document's icon, 16 px. */
  icon?: ReactNode;
  fields: ExtractedField[];
  /** While the document is being read: "Reading page 1 of 2" next to a spinner. Left out, the header says Read. */
  reading?: ReactNode;
  /** The field whose source line shows (P, or hover). */
  peek?: string | null;
  defaultPeek?: string | null;
  onPeekChange?: (id: string | null) => void;
  /** The field being edited (Enter). */
  editing?: string | null;
  defaultEditing?: string | null;
  onEditingChange?: (id: string | null) => void;
  /** A reading was picked for a field read two ways. */
  onPick?: (id: string, reading: number) => void;
  /** A value was edited (Enter saved it). */
  onEdit?: (id: string, value: string) => void;
  onDiscard?: () => void;
  /** The main button: waits until every field is read and every conflict has a pick. */
  onCreate?: () => void;
  labels?: Partial<ExtractedFieldsLabels>;
  className?: string;
}

function SourceLine({ line, match }: { line: string; match?: string }) {
  const at = match ? line.indexOf(match) : -1;
  if (!match || at === -1) return <>{line}</>;
  return (
    <>
      {line.slice(0, at)}
      <mark>{match}</mark>
      {line.slice(at + match.length)}
    </>
  );
}

/**
 * Figma pattern "Extracted Fields": a form filled from a document as it is read. Each field shows its value and how sure
 * the reading is; values stream in page by page, a value read two ways asks for a pick, P (or hover) shows the line of
 * the document a value came from, Enter edits a value, and the main button waits until reading is done and every
 * conflict has a pick.
 */
export function ExtractedFields({ name, meta, icon, fields, reading, peek: peekProp, defaultPeek = null, onPeekChange, editing: editingProp, defaultEditing = null, onEditingChange, onPick, onEdit, onDiscard, onCreate, labels, className }: ExtractedFieldsProps) {
  const t = { ...LABELS, ...labels };
  const id = useId();
  const [peek, setPeek] = useControlled(peekProp, defaultPeek, onPeekChange);
  const [editing, setEditing] = useControlled(editingProp, defaultEditing, onEditingChange);
  const [draft, setDraft] = useState('');
  const rows = useRef(new Map<string, HTMLLIElement>());
  const refocus = useRef<string | null>(null);
  const progress = extractionProgress(fields);
  const ready = progress.ready && reading === undefined;

  useEffect(() => {
    if (refocus.current && editing === null) {
      rows.current.get(refocus.current)?.focus();
      refocus.current = null;
    }
  }, [editing]);

  const valueOf = (field: ExtractedField) => field.value ?? (field.picked !== undefined && field.picked !== null ? field.readings?.[field.picked]?.value : undefined);
  const startEdit = (field: ExtractedField) => {
    setDraft(valueOf(field) ?? '');
    setPeek(null);
    setEditing(field.id);
  };
  const finishEdit = (field: ExtractedField, save: boolean) => {
    refocus.current = field.id;
    if (save && draft !== valueOf(field)) onEdit?.(field.id, draft);
    setEditing(null);
  };

  const onRowKeyDown = (event: KeyboardEvent<HTMLLIElement>, index: number) => {
    if (event.target !== event.currentTarget) return;
    const field = fields[index];
    const state = extractedFieldState(field);
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const next = fields[index + (event.key === 'ArrowDown' ? 1 : -1)];
      if (next) {
        rows.current.get(next.id)?.focus();
        if (peek !== null) setPeek(next.source ? next.id : null);
      }
    } else if ((event.key === 'p' || event.key === 'P') && !event.metaKey && !event.ctrlKey && !event.altKey) {
      event.preventDefault();
      if (field.source) setPeek(peek === field.id ? null : field.id);
    } else if (event.key === 'Escape' && peek !== null) {
      event.preventDefault();
      setPeek(null);
    } else if (event.key === 'Enter' && (state === 'read' || state === 'picked' || state === 'edited')) {
      event.preventDefault();
      startEdit(field);
    }
  };

  let status: ReactNode;
  let tone: 'warn' | 'done' | undefined;
  if (editing !== null) status = t.editHint;
  else if (progress.read < progress.total || reading !== undefined) status = t.progress(progress.read, progress.total);
  else if (progress.conflicts > 0) {
    status = t.conflicts(progress.conflicts);
    tone = 'warn';
  } else if (peek !== null) status = t.peekHint;
  else {
    status = (
      <>
        <RiCheckLine aria-hidden />
        {t.ready(progress.total)}
      </>
    );
    tone = 'done';
  }

  return (
    <section aria-labelledby={`${id}-name`} aria-busy={reading !== undefined || undefined} className={['ds-extracted-fields', className].filter(Boolean).join(' ')}>
      <div className="ds-extracted-fields__header">
        <span className="ds-extracted-fields__tile" aria-hidden>
          {icon}
        </span>
        <div className="ds-extracted-fields__name">
          <h3 id={`${id}-name`} className="ds-extracted-fields__title">
            {name}
          </h3>
          {meta !== undefined && <span className="ds-extracted-fields__meta">{meta}</span>}
        </div>
        {reading !== undefined ? (
          <span className="ds-extracted-fields__reading" role="status">
            <Spinner decorative />
            {reading}
          </span>
        ) : (
          <Badge variant="tint" color="green">
            {t.read}
          </Badge>
        )}
      </div>
      <ul className="ds-extracted-fields__fields" aria-labelledby={`${id}-name`}>
        {fields.map((field, index) => {
          const state = extractedFieldState(field);
          const labelId = `${id}-${field.id}`;
          if (state === 'pending') {
            return (
              <li key={field.id} className="ds-extracted-fields__field ds-extracted-fields__field--pending" aria-busy>
                <span className="ds-extracted-fields__label">{field.label}</span>
                <span className="ds-extracted-fields__value">
                  <span className="ds-extracted-fields__bar" style={{ width: placeholderWidth(fields.slice(0, index).filter((f) => extractedFieldState(f) === 'pending').length) }} />
                </span>
                <span className="ds-extracted-fields__bar" />
              </li>
            );
          }
          if (state === 'conflict') {
            return (
              <li key={field.id} className="ds-extracted-fields__field ds-extracted-fields__field--conflict" role="radiogroup" aria-labelledby={`${labelId}-label ${labelId}-ask`}>
                <div className="ds-extracted-fields__top">
                  <span id={`${labelId}-label`} className="ds-extracted-fields__label">
                    {field.label}
                  </span>
                  <span id={`${labelId}-ask`} className="ds-extracted-fields__ask">
                    {t.ask}
                  </span>
                </div>
                {field.readings!.map((r, i) => (
                  <label key={i} className="ds-extracted-fields__option">
                    <Radio name={labelId} value={String(i)} checked={false} onChange={() => onPick?.(field.id, i)} aria-labelledby={`${labelId}-r${i} ${labelId}-s${i}`} />
                    <span id={`${labelId}-r${i}`} className="ds-extracted-fields__option-value">
                      {r.value}
                    </span>
                    <span id={`${labelId}-s${i}`} className="ds-extracted-fields__source">
                      {r.source}
                    </span>
                    <span className={isUnsure(r.confidence) ? 'ds-extracted-fields__confidence ds-extracted-fields__confidence--unsure' : 'ds-extracted-fields__confidence'}>{formatConfidence(r.confidence)}</span>
                  </label>
                ))}
              </li>
            );
          }
          const value = valueOf(field);
          const open = peek === field.id && !!field.source;
          if (editing === field.id) {
            return (
              <li key={field.id} className="ds-extracted-fields__field ds-extracted-fields__field--editing">
                <span id={`${labelId}-label`} className="ds-extracted-fields__label">
                  {field.label}
                </span>
                <Input
                  autoFocus
                  aria-labelledby={`${labelId}-label`}
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      finishEdit(field, true);
                    } else if (e.key === 'Escape') {
                      e.preventDefault();
                      finishEdit(field, false);
                    }
                  }}
                  onBlur={() => editing === field.id && setEditing(null)}
                />
                <Kbd size="sm" icon={<RiCornerDownLeftLine />} label={t.enter} />
              </li>
            );
          }
          const confidence = field.confidence ?? (field.picked !== undefined && field.picked !== null ? field.readings?.[field.picked]?.confidence : undefined);
          return (
            <li
              key={field.id}
              ref={(node) => {
                if (node) rows.current.set(field.id, node);
                else rows.current.delete(field.id);
              }}
              tabIndex={0}
              aria-describedby={open ? `${labelId}-peek` : undefined}
              aria-keyshortcuts={field.source ? 'P Enter' : 'Enter'}
              className={['ds-extracted-fields__field', open && 'ds-extracted-fields__field--peek'].filter(Boolean).join(' ')}
              onKeyDown={(e) => onRowKeyDown(e, index)}
              onMouseEnter={() => field.source && setPeek(field.id)}
              onMouseLeave={() => open && setPeek(null)}
              onDoubleClick={() => startEdit(field)}
            >
              <span className="ds-extracted-fields__label">{field.label}</span>
              <span className="ds-extracted-fields__value">{value}</span>
              {open && <Kbd size="sm">P</Kbd>}
              {state === 'edited' || state === 'picked' ? (
                <Badge variant="tint" color="neutral">
                  {state === 'edited' ? t.edited : t.picked}
                </Badge>
              ) : (
                confidence !== undefined && <span className={isUnsure(confidence) ? 'ds-extracted-fields__confidence ds-extracted-fields__confidence--unsure' : 'ds-extracted-fields__confidence'}>{formatConfidence(confidence)}</span>
              )}
              {open && field.source && (
                <div id={`${labelId}-peek`} role="tooltip" className="ds-extracted-fields__peek">
                  <div className="ds-extracted-fields__peek-head">
                    <RiEyeLine aria-hidden />
                    <span>{field.source.where}</span>
                    <Kbd size="sm">Esc</Kbd>
                  </div>
                  <p className="ds-extracted-fields__lines">
                    {field.source.before !== undefined && <span className="ds-extracted-fields__line">{field.source.before}</span>}
                    <span className="ds-extracted-fields__line ds-extracted-fields__line--source">
                      <SourceLine line={field.source.line} match={field.source.match} />
                    </span>
                    {field.source.after !== undefined && <span className="ds-extracted-fields__line">{field.source.after}</span>}
                  </p>
                </div>
              )}
            </li>
          );
        })}
      </ul>
      <div className="ds-extracted-fields__footer">
        <span className={['ds-extracted-fields__status', tone && `ds-extracted-fields__status--${tone}`].filter(Boolean).join(' ')} role="status">
          {status}
        </span>
        <Button variant="ghost" size="sm" onClick={onDiscard}>
          {t.discard}
        </Button>
        <Button size="sm" disabled={!ready} onClick={onCreate}>
          {t.create}
        </Button>
      </div>
    </section>
  );
}
