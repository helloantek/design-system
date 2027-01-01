import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type FocusEvent, type HTMLAttributes, type KeyboardEvent, type MouseEvent, type ReactNode, type Ref } from 'react';
import { usePlacement } from '../internal/usePlacement';
import { useField } from '../Field/FieldContext';
import { Badge } from '../Badge';
import { CheckboxMark } from '../Checkbox/Checkbox';
import { RadioMark } from '../Radio/Radio';
import { firstEnabled, lastEnabled, moveEnabled, pageEnabled, revealInList, Typeahead } from '@helloantek/ds-core';
import { withRef } from '../internal/withRef';

// Styles live in @helloantek/ds-css (classes ds-field*, ds-select*); this component renders the markup and the
// WAI-ARIA select-only combobox behaviour (https://www.w3.org/WAI/ARIA/apg/patterns/combobox/examples/combobox-select-only/).

/** Sort UI 2.0 has one field style (`default`); `shadow` adds Shadow/xs, `soft` is a borderless tinted field. */
export type SelectVariant = 'default' | 'shadow' | 'soft';
/** Figma "Size": 40, 36, 32 and 28 px tall, like Button's and Input's sizes of the same name. */
export type SelectSize = 'xl' | 'lg' | 'default' | 'sm';

/** Figma "Select Item". */
export interface SelectOption {
  value: string;
  /** Figma "Label". Also shown in the trigger when selected and used for type-ahead. */
  label: string;
  /** Shown in the trigger in place of `label` while selected, e.g. "Description · replaces the current text". */
  selectedLabel?: string;
  /** Muted text after the label. */
  caption?: ReactNode;
  /** Figma "Leading icon". Icons should use `currentColor`. */
  icon?: ReactNode;
  /** Rendered as `<Badge border>` (Size=sm, Color=Neutral, Style=Soft, Border=True). */
  badge?: ReactNode;
  /**
   * A 20 px picture before the label, e.g. a flag `<svg>` or
   * `<Avatar size="xs" shape="square" …/>`. A single select also shows it in the trigger for the selected option
   * in place of the lead icon.
   */
  media?: ReactNode;
  /** Figma Select Item "Description": a second line under the label. */
  description?: ReactNode;
  disabled?: boolean;
}

/** Figma "Select Label", followed by its options. */
export interface SelectGroup {
  label: ReactNode;
  /** Muted text on the right of the group label. */
  caption?: ReactNode;
  options: SelectOption[];
}

/** Figma "Select Separator". */
export interface SelectSeparator {
  type: 'separator';
}

/** A note in the menu, read out as the menu's description. */
export interface SelectCaption {
  type: 'caption';
  label: ReactNode;
}

export type SelectItem = SelectOption | SelectGroup | SelectSeparator | SelectCaption;

/** The mark of selected options: the Select Item check mark, or the Checkbox / Radio component. */
export type SelectIndicator = 'check' | 'checkbox' | 'radio';

/** Other props (`aria-*`, `data-*`, event handlers…) go to the combobox element. */
interface SelectBaseProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'defaultValue' | 'onChange' | 'role' | 'placeholder'> {
  ref?: Ref<HTMLDivElement>;
  options: SelectItem[];
  /** Figma "Placeholder". */
  placeholder?: string;
  /** Figma "Field Label". Names the combobox and the listbox. */
  label?: ReactNode;
  /** Accessible name when there is no visible label. */
  'aria-label'?: string;
  /** Figma Field "Description": help text under the field. */
  caption?: ReactNode;
  /** Figma State=Invalid (Field "Error"): the message replaces the caption and marks the select invalid. */
  error?: ReactNode;
  variant?: SelectVariant;
  size?: SelectSize;
  /** Figma "Leading icon". */
  leadIcon?: ReactNode;
  /** An icon before the chevron. Turns red when the select is invalid. */
  tailIcon?: ReactNode;
  /** Check mark (Figma Select Item), Checkbox or Radio. */
  indicator?: SelectIndicator;
  /** Figma State=Disabled. */
  disabled?: boolean;
  /** Opens the menu on first render. */
  defaultOpen?: boolean;
  /** Form field name: the value is submitted through a hidden input (one per value with `multiple`). */
  name?: string;
  required?: boolean;
  id?: string;
  /** Class for the outer field element. */
  className?: string;
}

/** One value. */
interface SelectSingleProps {
  multiple?: false;
  tags?: never;
  tagsOverflow?: never;
  /** Selected value (controlled). `null` shows the placeholder. */
  value?: string | null;
  /** Initially selected value (uncontrolled). */
  defaultValue?: string | null;
  onValueChange?: (value: string) => void;
}

/** Several values: options toggle and the menu stays open; the trigger lists the labels. */
interface SelectMultipleProps {
  multiple: true;
  /**
   * The trigger shows each value as a removable badge (× with the mouse, Backspace removes the
   * last one).
   */
  tags?: boolean;
  /** Tags that do not fit: `wrap` onto more rows (default), or keep one row and `count` the rest in a "+N" badge. */
  tagsOverflow?: 'wrap' | 'count';
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
}

export type SelectProps = SelectBaseProps & (SelectSingleProps | SelectMultipleProps);

const isSeparator = (item: SelectItem): item is SelectSeparator => 'type' in item && item.type === 'separator';
const isGroup = (item: SelectItem): item is SelectGroup => 'options' in item;
const isCaption = (item: SelectItem): item is SelectCaption => 'type' in item && item.type === 'caption';
const isOption = (item: SelectItem): item is SelectOption => 'value' in item;

// Sort UI 2.0 icons (24 px grid, 1.25 px stroke). Figma draws the chevron and the item's check mark at 72 % in a 16 px
// slot, hence the viewBox; the Checkbox's check fills its 14 px box.
const chevronDown = (
  <svg viewBox="0.9 0.9 22.2 22.2" fill="none" stroke="currentColor" strokeWidth={1.736} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="m6 9 6 6 6-6" />
  </svg>
);
const checkMark = (
  <svg viewBox="0.9 0.9 22.2 22.2" fill="none" stroke="currentColor" strokeWidth={1.736} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M20 6 9 17l-5-5" />
  </svg>
);
const toList = (value: string | string[] | null | undefined) => (value === undefined ? undefined : value === null ? [] : Array.isArray(value) ? value : [value]);

export const Select = withRef(function Select(props: SelectProps) {
  const {
    ref,
    options,
    multiple = false,
    // Kept out of `rest`; read through `props`, where `multiple` narrows their types.
    value: _value,
    defaultValue: _defaultValue,
    onValueChange: _onValueChange,
    tags = false,
    tagsOverflow = 'wrap',
    placeholder,
    label,
    'aria-label': ariaLabel,
    caption,
    error,
    variant = 'default',
    size = 'default',
    leadIcon,
    tailIcon,
    indicator = 'check',
    disabled: disabledProp,
    defaultOpen = false,
    name,
    required: requiredProp,
    id: idProp,
    className,
    onClick,
    onKeyDown: onKeyDownProp,
    onBlur,
    'aria-describedby': describedByProp,
    ...rest
  } = props;
  // Inside a Field: its ids, its description and its state.
  const field = useField();
  const autoId = useId();
  const id = idProp ?? field?.id ?? autoId;
  const disabled = disabledProp ?? field?.disabled ?? false;
  const required = requiredProp ?? field?.required;
  const describedBy = [field?.describedBy, describedByProp].filter(Boolean).join(' ') || undefined;
  const labelId = `${id}-label`;
  const menuId = `${id}-menu`;
  const captionId = `${id}-caption`;
  const optionId = (index: number) => `${id}-option-${index}`;

  // Values are kept as a list in both modes.
  const defaults = toList(props.defaultValue) ?? [];
  const [uncontrolled, setUncontrolled] = useState(defaults);
  const values = toList(props.value) ?? uncontrolled;
  const [open, setOpen] = useState(defaultOpen && !disabled);
  // Index into `flat` of the option with visual focus, or -1. Opening with the mouse highlights nothing,
  // so the selected option is not drawn as highlighted.
  const [highlighted, setHighlighted] = useState(-1);
  const triggerRef = useRef<HTMLDivElement | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const placed = usePlacement(menuRef, open, 'bottom', { constrain: true });
  const hiddenRef = useRef<HTMLInputElement | null>(null);
  const [typeahead] = useState(() => new Typeahead());
  // Tags: what was removed, announced through a live region (the combobox's own text changes silently).
  const [status, setStatus] = useState('');

  const flat = useMemo(() => options.flatMap((item) => (isGroup(item) ? item.options : isOption(item) ? [item] : [])), [options]);
  const selected = flat.filter((o) => values.includes(o.value));
  // First selected option: where keyboard navigation and type-ahead start.
  const selectedIndex = flat.findIndex((o) => values.includes(o.value));
  const hasError = error !== undefined && error !== null && error !== false;
  const invalid = hasError || (field?.invalid ?? false);

  // Tags with tagsOverflow="count": how many badges fit on one row next to the "+N" badge, measured on an
  // invisible copy of every badge (and of the widest counter) whenever the values or the row's width change.
  const counting = tags && tagsOverflow === 'count';
  const rowRef = useRef<HTMLSpanElement | null>(null);
  const measureRef = useRef<HTMLSpanElement | null>(null);
  const [fit, setFit] = useState(Infinity);
  const selectedKey = selected.map((o) => o.value).join('\n');
  useLayoutEffect(() => {
    const row = rowRef.current, measure = measureRef.current;
    if (!counting || !row || !measure) return;
    const compute = () => {
      const style = getComputedStyle(row);
      const room = row.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
      const gap = parseFloat(style.columnGap) || 0;
      const [counter, ...badges] = Array.from(measure.children).map((el) => el.getBoundingClientRect().width).reverse();
      badges.reverse();
      let used = 0, count = 0;
      for (; count < badges.length; count++) {
        const next = used + (count ? gap : 0) + badges[count];
        const rest = count < badges.length - 1 ? gap + counter : 0;
        if (next + rest > room) break;
        used = next;
      }
      setFit(count);
    };
    compute();
    const observer = new ResizeObserver(compute);
    observer.observe(row);
    observer.observe(measure);
    return () => observer.disconnect();
  }, [counting, selectedKey]);
  // A single select shows the selected option's picture (e.g. an Avatar) instead of the lead icon.
  const leadMedia = !multiple ? selected[0]?.media : undefined;
  const shown = counting ? selected.slice(0, fit) : selected;
  const hidden = counting ? selected.slice(fit) : [];
  const help = hasError ? error : caption;

  const setRef = (node: HTMLDivElement | null) => {
    triggerRef.current = node;
    if (typeof ref === 'function') ref(node);
    else if (ref) ref.current = node;
  };

  // Like a native <select>, an uncontrolled Select goes back to defaultValue when its form is reset.
  const defaultsKey = defaults.join('\n'); // `defaults` is a new array on every render
  useEffect(() => {
    const form = hiddenRef.current?.form;
    if (!form) return;
    const reset = () => setUncontrolled(defaults);
    form.addEventListener('reset', reset);
    return () => form.removeEventListener('reset', reset);
  }, [defaultsKey]);

  useEffect(() => {
    if (!open || highlighted < 0) return;
    revealInList(document.getElementById(`${id}-option-${highlighted}`));
  }, [open, highlighted, id]);

  const enabled = (i: number) => i >= 0 && i < flat.length && !flat[i].disabled;
  // List navigation from ds-core: the next enabled option in a direction, the first and the last.
  const move = (from: number, step: 1 | -1) => moveEnabled(flat.length, enabled, from, step);
  const first = () => firstEnabled(flat.length, enabled);
  const last = () => lastEnabled(flat.length, enabled);

  const openMenu = (index: number) => {
    setOpen(true);
    setHighlighted(index);
  };
  const close = () => {
    setOpen(false);
    setHighlighted(-1);
  };
  const update = (next: string[]) => {
    if (props.value === undefined) setUncontrolled(next);
    if (props.multiple) props.onValueChange?.(next);
    else if (next[0] !== values[0]) props.onValueChange?.(next[0]);
  };
  const remove = (option: SelectOption) => {
    update(values.filter((v) => v !== option.value));
    setStatus(`${option.label} removed`);
  };
  // Single: select and close. Multiple: toggle and keep the menu open.
  const choose = (index: number) => {
    if (!enabled(index)) return;
    const value = flat[index].value;
    if (!multiple) {
      update([value]);
      close();
      return;
    }
    update(values.includes(value) ? values.filter((v) => v !== value) : flat.filter((o) => o.value === value || values.includes(o.value)).map((o) => o.value));
    setHighlighted(index);
  };

  // Type-ahead (ds-core): characters typed within 500 ms form one search (any other key starts a new one);
  // repeating one letter cycles through matches.
  const search = (char: string) => {
    const match = typeahead.find(
      char,
      flat.map((o) => o.label),
      enabled,
      open ? highlighted : selectedIndex,
    );
    if (match >= 0) openMenu(match);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDownProp?.(event);
    if (disabled || event.defaultPrevented) return;
    const { key, altKey } = event;
    const current = highlighted >= 0 ? highlighted : selectedIndex;
    const printable = key.length === 1 && !event.ctrlKey && !event.metaKey && !altKey;
    if (!printable) typeahead.reset();
    let handled = true;
    if (tags && (key === 'Backspace' || key === 'Delete') && selected.length) remove(selected[selected.length - 1]);
    else if (!open) {
      if (key === 'ArrowDown' || key === 'ArrowUp' || key === 'Enter' || key === ' ') openMenu(enabled(selectedIndex) ? selectedIndex : first());
      else if (key === 'Home') openMenu(first());
      else if (key === 'End') openMenu(last());
      else if (printable) search(key);
      else handled = false;
    } else if (altKey && key === 'ArrowUp') (multiple ? close() : choose(current));
    else if (key === 'ArrowDown') setHighlighted(current < 0 ? first() : move(current, 1));
    else if (key === 'ArrowUp') setHighlighted(current < 0 ? last() : move(current, -1));
    else if (key === 'Home') setHighlighted(first());
    else if (key === 'End') setHighlighted(last());
    else if (key === 'PageDown') setHighlighted(pageEnabled(flat.length, enabled, current, 1));
    else if (key === 'PageUp') setHighlighted(pageEnabled(flat.length, enabled, current, -1));
    else if (key === 'Enter' || key === ' ') (highlighted >= 0 ? choose(highlighted) : close());
    else if (key === 'Escape') close();
    // Tab picks the highlighted option of a single select (as the APG example does); a multiple select just closes.
    else if (key === 'Tab') {
      if (highlighted >= 0 && !multiple) choose(highlighted);
      else close();
      handled = false;
    } else if (printable) search(key);
    else handled = false;
    if (handled) event.preventDefault();
  };

  let index = -1;
  const renderOption = (option: SelectOption) => {
    const i = ++index;
    const isSelected = values.includes(option.value);
    const large = option.description !== undefined;
    const mark = indicator === 'check' ? isSelected && checkMark : indicator === 'checkbox' ? <CheckboxMark checked={isSelected} /> : <RadioMark checked={isSelected} />;
    return (
      <div
        key={option.value}
        id={optionId(i)}
        role="option"
        className={large ? 'ds-select__option ds-select__option--large' : 'ds-select__option'}
        aria-selected={isSelected}
        aria-disabled={option.disabled || undefined}
        data-highlighted={i === highlighted || undefined}
        onMouseMove={() => i !== highlighted && setHighlighted(enabled(i) ? i : -1)}
        onClick={() => choose(i)}
      >
        {!large && (
          <span className="ds-select__check" aria-hidden>
            {mark}
          </span>
        )}
        <span className="ds-select__content">
          {option.icon && (
            <span className="ds-select__icon" aria-hidden>
              {option.icon}
            </span>
          )}
          {option.media && (
            <span className="ds-select__media" aria-hidden>
              {option.media}
            </span>
          )}
          {large ? (
            <span className="ds-select__text">
              <span className="ds-select__label">{option.label}</span>
              <span className="ds-select__description">{option.description}</span>
            </span>
          ) : (
            <span className="ds-select__label">{option.label}</span>
          )}
          {option.caption !== undefined && <span className="ds-select__caption">{option.caption}</span>}
          {/* An item with a description shows the mark on the right, before the badge. */}
          {large && (isSelected || indicator !== 'check') && (
            <span className="ds-select__check" aria-hidden>
              {mark}
            </span>
          )}
          {option.badge !== undefined && <Badge border>{option.badge}</Badge>}
        </span>
      </div>
    );
  };

  // Notes describe the menu.
  const noteIds = options.map((item, i) => (isCaption(item) ? `${id}-note-${i}` : null)).filter(Boolean).join(' ');

  const triggerClasses = [
    'ds-select__trigger',
    `ds-select__trigger--${variant}`,
    invalid && 'ds-select__trigger--invalid',
    disabled && 'ds-select__trigger--disabled',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={['ds-field', `ds-field--${size}`, 'ds-select', className].filter(Boolean).join(' ')}>
      {label !== undefined && (
        // A <label> cannot point at a non-form element, so it names the combobox through aria-labelledby and focuses it on click.
        <label className="ds-field__label" id={labelId} onClick={() => triggerRef.current?.focus()}>
          {label}
        </label>
      )}
      <div className="ds-select__anchor">
        <div
          {...rest}
          ref={setRef}
          id={id}
          role="combobox"
          tabIndex={disabled ? undefined : 0}
          className={triggerClasses}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={menuId}
          aria-labelledby={label !== undefined ? labelId : ariaLabel === undefined ? (field?.labelId ?? rest['aria-labelledby']) : undefined}
          aria-label={label === undefined ? ariaLabel : undefined}
          aria-describedby={[help !== undefined ? captionId : null, describedBy].filter(Boolean).join(' ') || undefined}
          aria-activedescendant={open && highlighted >= 0 ? optionId(highlighted) : undefined}
          aria-invalid={invalid || undefined}
          aria-disabled={disabled || undefined}
          aria-required={required || undefined}
          onClick={(event: MouseEvent<HTMLDivElement>) => {
            onClick?.(event);
            if (disabled || event.defaultPrevented) return;
            if (open) close();
            else openMenu(-1);
          }}
          onKeyDown={onKeyDown}
          onBlur={(event: FocusEvent<HTMLDivElement>) => {
            onBlur?.(event);
            close();
          }}
        >
          <span className="ds-select__main">
            {leadMedia ? (
              <span className="ds-select__media" aria-hidden>
                {leadMedia}
              </span>
            ) : (
              leadIcon && (
                <span className="ds-select__icon" aria-hidden>
                  {leadIcon}
                </span>
              )
            )}
            {tags && selected.length ? (
              <span ref={rowRef} className={counting ? 'ds-select__tags ds-select__tags--count' : 'ds-select__tags'}>
                {shown.map((o) => (
                  <Badge key={o.value} border removeButton={false} onRemove={disabled ? undefined : () => remove(o)}>
                    {o.label}
                  </Badge>
                ))}
                {hidden.length > 0 && (
                  <Badge border className="ds-select__more" title={hidden.map((o) => o.label).join(', ')}>
                    <span aria-hidden>+{hidden.length}</span>
                    <span className="ds-select__hidden">{`and ${hidden.length} more: ${hidden.map((o) => o.label).join(', ')}`}</span>
                  </Badge>
                )}
                {counting && (
                  <span ref={measureRef} className="ds-select__measure" aria-hidden>
                    {selected.map((o) => (
                      <Badge key={o.value} border removeButton={false} onRemove={disabled ? undefined : () => {}}>
                        {o.label}
                      </Badge>
                    ))}
                    <Badge border>+{selected.length}</Badge>
                  </span>
                )}
              </span>
            ) : (
              <span className={selected.length ? 'ds-select__value' : 'ds-select__value ds-select__value--placeholder'}>
                {selected.length ? selected.map((o) => o.selectedLabel ?? o.label).join(', ') : placeholder}
              </span>
            )}
          </span>
          {tailIcon && (
            <span className="ds-select__icon ds-select__icon--tail" aria-hidden>
              {tailIcon}
            </span>
          )}
          <span className="ds-select__icon" aria-hidden>
            {chevronDown}
          </span>
        </div>
        <div
          ref={menuRef}
          id={menuId}
          role="listbox"
          className={placed === 'top' ? 'ds-select__menu ds-select__menu--top' : 'ds-select__menu'}
          aria-labelledby={label !== undefined ? labelId : undefined}
          aria-label={label === undefined ? ariaLabel : undefined}
          aria-multiselectable={multiple || undefined}
          aria-describedby={noteIds || undefined}
          tabIndex={-1}
          hidden={!open}
          // Keep focus on the combobox while clicking options or the scrollbar.
          onMouseDown={(event) => event.preventDefault()}
          onMouseLeave={() => setHighlighted(-1)}
        >
          {options.map((item, i) => {
            // A listbox may only own options and groups, so the divider is decoration hidden from assistive technology.
            if (isSeparator(item)) return <div key={`separator-${i}`} className="ds-select__separator" aria-hidden />;
            // Same for a caption; the listbox's aria-describedby still reads it (hidden content counts for descriptions).
            if (isCaption(item))
              return (
                <div key={`note-${i}`} id={`${id}-note-${i}`} className="ds-select__note" aria-hidden>
                  <span>{item.label}</span>
                </div>
              );
            if (!isGroup(item)) return renderOption(item);
            const groupLabelId = `${id}-group-${i}`;
            return (
              <div key={`group-${i}`} role="group" aria-labelledby={groupLabelId}>
                <div className="ds-select__group-label" id={groupLabelId} role="presentation">
                  <span>{item.label}</span>
                  {item.caption !== undefined && <span className="ds-select__group-caption">{item.caption}</span>}
                </div>
                {item.options.map(renderOption)}
              </div>
            );
          })}
        </div>
        {/* Like a native <select>, the field takes part in its form: this input is checked for `required` (an empty
            Select stops the submit and the browser's message points here, under the trigger, which takes the focus),
            carries a single value and hears the form's reset. A multiple select adds one hidden input per value. */}
        <input
          ref={hiddenRef}
          className="ds-select__validator"
          tabIndex={-1}
          aria-hidden="true"
          name={multiple ? undefined : name}
          value={values[0] ?? ''}
          required={required || undefined}
          disabled={disabled}
          onChange={() => {}}
          onFocus={() => triggerRef.current?.focus()}
        />
      </div>
      {name !== undefined && multiple && values.map((v) => <input key={v} type="hidden" name={name} value={v} disabled={disabled} />)}
      {tags && (
        <span className="ds-select__status" aria-live="polite">
          {status}
        </span>
      )}
      {help !== undefined && (
        <p id={captionId} className={hasError ? 'ds-field__caption ds-field__caption--error' : 'ds-field__caption'}>
          {help}
        </p>
      )}
    </div>
  );
});
