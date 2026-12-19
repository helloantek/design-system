import { addTags, splitTags } from '@helloantek/ds-core';
import { useEffect, useId, useRef, useState, type ClipboardEvent, type KeyboardEvent, type ReactNode } from 'react';
import { Badge } from '../Badge';
import { FieldLabel } from '../Field';

// Styles live in @helloantek/ds-css (classes ds-tag-input*); this component renders the markup and keeps the text
// being typed. Splitting and duplicates come from ds-core (tags.ts), shared with the Angular adapter.

export interface TagInputLabels {
  /** Read after a wrong value's own message (Figma: "Click it to fix."). */
  fix: string;
  /** A value already on the list. */
  duplicate: (value: string) => string;
  /** The count under the field. */
  count: (count: number, max: number) => string;
  /** The remove button of a chip. */
  remove: (value: string) => string;
  /** The button on a wrong chip's label. */
  edit: (value: string) => string;
}

const LABELS: TagInputLabels = {
  fix: 'Click it to fix.',
  duplicate: (value) => `${value} is already on the list.`,
  count: (count, max) => `${count}/${max}`,
  remove: (value) => `Remove ${value}`,
  edit: (value) => `Fix ${value}`,
};

export interface TagInputProps {
  /** Figma Field Label: "Invite people". */
  label: ReactNode;
  /** Figma Field Label "Helper": "(Optional)". */
  helper?: ReactNode;
  /** The values; leave out for uncontrolled. */
  values?: string[];
  defaultValues?: string[];
  onValuesChange?: (values: string[]) => void;
  /** Says why a value is wrong ("jonas@acme is not a full email address."), or nothing when it is fine. */
  validate?: (value: string) => string | null | undefined;
  /** The most values it takes; shows the count ("2/10") under the field. */
  max?: number;
  /** The hint under the field: "Paste a whole list – commas, spaces or new lines." */
  description?: ReactNode;
  /** Replaces the hint once `max` is reached: "That is the most you can invite at once." */
  limitText?: ReactNode;
  /** In the empty part of the field: "Add more…". */
  placeholder?: string;
  /** Each chip's 12 px icon (Remix `mail-line` for addresses). */
  icon?: ReactNode;
  /** The text being typed (the draft's "ana@ac"). */
  defaultText?: string;
  /** A value typed again: it stays in the field in red, its chip flashes and the line under the field says so. */
  defaultDuplicate?: string;
  /** Texts, for other languages. */
  labels?: Partial<TagInputLabels>;
  id?: string;
  className?: string;
}

/**
 * Several short values in one field as chips: type and press Enter or a comma, or paste a whole list (it splits at
 * commas, spaces and new lines). Every value is checked as it lands: a wrong one turns red and says why (a click on it
 * puts it back to fix), a duplicate flashes the chip already there, Backspace in the empty field removes the last
 * chip, and `max` is counted under the field.
 */
export function TagInput({
  label,
  helper,
  values: valuesProp,
  defaultValues = [],
  onValuesChange,
  validate,
  max,
  description,
  limitText,
  placeholder,
  icon,
  defaultText = '',
  defaultDuplicate,
  labels = {},
  id: idProp,
  className,
}: TagInputProps) {
  const t = { ...LABELS, ...labels };
  const autoId = useId();
  const id = idProp ?? `${autoId}-input`;
  const helpId = `${autoId}-help`;
  const [uncontrolled, setUncontrolled] = useState(defaultValues);
  const values = valuesProp ?? uncontrolled;
  const [text, setText] = useState(defaultText);
  const [duplicate, setDuplicate] = useState<string | null>(defaultDuplicate ?? null);
  const [flash, setFlash] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const focusNext = useRef(false);

  useEffect(() => {
    if (focusNext.current) inputRef.current?.focus();
    focusNext.current = false;
  });

  const setValues = (next: string[]) => {
    if (valuesProp === undefined) setUncontrolled(next);
    onValuesChange?.(next);
  };

  const full = max !== undefined && values.length >= max;
  const errors = validate ? values.map((v) => validate(v) ?? null) : values.map(() => null);
  const firstError = errors.find((e) => e !== null) ?? null;
  const duplicateAt = duplicate === null ? -1 : values.findIndex((v) => v.toLowerCase() === duplicate.toLowerCase());

  /** Adds what was typed or pasted; a duplicate stays in the field and flashes its chip. */
  const commit = (raw: string) => {
    if (!splitTags(raw).length) {
      setText('');
      return;
    }
    const added = addTags(values, raw, max);
    if (added.values.length !== values.length) setValues(added.values);
    const dup = added.duplicates[0];
    if (dup) {
      setDuplicate(dup.value);
      setFlash((n) => n + 1);
      setText(dup.value);
    } else {
      setDuplicate(null);
      setText('');
    }
  };

  const remove = (index: number) => {
    setValues(values.filter((_, i) => i !== index));
    setDuplicate(null);
    focusNext.current = true;
  };

  /** A wrong value goes back into the field to fix. */
  const edit = (index: number) => {
    setValues(values.filter((_, i) => i !== index));
    setText(values[index]);
    setDuplicate(null);
    focusNext.current = true;
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter' || event.key === ',') {
      event.preventDefault();
      commit(text);
    } else if (event.key === 'Backspace' && text === '' && values.length) {
      event.preventDefault();
      remove(values.length - 1);
    }
  };

  const onPaste = (event: ClipboardEvent<HTMLInputElement>) => {
    const pasted = event.clipboardData.getData('text');
    if (!/[\s,;]/.test(pasted.trim())) return;
    event.preventDefault();
    commit(text + pasted);
  };

  const message = duplicateAt >= 0 && duplicate !== null ? t.duplicate(duplicate) : firstError !== null ? `${firstError} ${t.fix}` : full && limitText !== undefined ? limitText : description;
  const isDuplicate = duplicateAt >= 0;
  const tone = isDuplicate || firstError !== null ? 'error' : null;

  return (
    <div className={['ds-tag-input', className].filter(Boolean).join(' ')}>
      <FieldLabel htmlFor={id} helper={helper}>
        {label}
      </FieldLabel>
      <div className={['ds-tag-input__field', firstError !== null && 'ds-tag-input__field--invalid'].filter(Boolean).join(' ')} onClick={(e) => e.target === e.currentTarget && inputRef.current?.focus()}>
        {values.map((value, i) => {
          const error = errors[i];
          const flashes = i === duplicateAt;
          return (
            <Badge
              key={`${value}-${flashes ? flash : 0}`}
              variant="tint"
              color={error !== null ? 'red' : 'neutral'}
              icon={icon}
              className={['ds-tag-input__chip', flashes && flash > 0 && 'ds-tag-input__chip--flash'].filter(Boolean).join(' ')}
              onRemove={() => remove(i)}
              removeLabel={t.remove(value)}
            >
              {error !== null ? (
                <button type="button" className="ds-tag-input__fix" aria-label={t.edit(value)} onClick={() => edit(i)}>
                  {value}
                </button>
              ) : (
                value
              )}
            </Badge>
          );
        })}
        {!full && (
          <input
            ref={inputRef}
            id={id}
            className={['ds-tag-input__input', isDuplicate && 'ds-tag-input__input--duplicate'].filter(Boolean).join(' ')}
            value={text}
            placeholder={placeholder}
            aria-describedby={helpId}
            aria-invalid={isDuplicate || firstError !== null || undefined}
            onChange={(e) => {
              const next = e.currentTarget.value;
              if (/[,]/.test(next)) commit(next);
              else {
                setText(next);
                if (duplicate !== null) setDuplicate(null);
              }
            }}
            onKeyDown={onKeyDown}
            onPaste={onPaste}
            onBlur={() => text.trim() && duplicate === null && commit(text)}
          />
        )}
      </div>
      {(message !== undefined || max !== undefined) && (
        <div className="ds-tag-input__help" id={helpId}>
          <p className={['ds-tag-input__message', tone && `ds-tag-input__message--${tone}`].filter(Boolean).join(' ')} aria-live="polite">
            {message}
          </p>
          {max !== undefined && <span className="ds-tag-input__count">{t.count(values.length, max)}</span>}
        </div>
      )}
    </div>
  );
}
