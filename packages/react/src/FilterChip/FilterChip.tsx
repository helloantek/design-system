import { RiArrowDownSLine, RiCloseLine } from '@remixicon/react';
import type { ButtonHTMLAttributes, ReactNode, Ref } from 'react';
import { withRef } from '../internal/withRef';

// Styles live in @helloantek/ds-css (classes ds-filter-chip*); this component only renders the markup.

/** Figma "State": Applied (a filter that is on), Open (its values show), Empty (a pinned field with no value). */
export type FilterChipState = 'applied' | 'open' | 'empty';

export interface FilterChipProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'value'> {
  /** The chip's button: it opens the field's values (a Popover trigger gets its `ref`, `aria-*` and `onClick`). */
  ref?: Ref<HTMLButtonElement>;
  /** Figma "Field": the field and its operator, muted ("Stage is"; "Owner" for an empty chip). */
  field: ReactNode;
  /** Figma "Values": what the field keeps, medium ("Qualified, Proposal sent"). */
  values?: ReactNode;
  /** Figma "State" (default `applied`). `open` also follows the button's `aria-expanded`. */
  state?: FilterChipState;
  /** The × after the values (not on an empty chip): removes the filter. */
  onRemove?: () => void;
  /** Accessible name of the ×, e.g. "Remove Stage". */
  removeLabel?: string;
  /** Class for the chip (the outer element). */
  className?: string;
}

/**
 * Figma "Filter Chip": one active filter in a Filter Bar. The chip is a button that opens the field's values; the ×
 * after it removes the filter. An empty chip (a pinned field) has a chevron instead of the ×.
 */
export const FilterChip = withRef(function FilterChip({ field, values, state = 'applied', onRemove, removeLabel, className, type = 'button', ...rest }: FilterChipProps) {
  const empty = state === 'empty';
  return (
    <span className={['ds-filter-chip', state !== 'applied' && `ds-filter-chip--${state}`, className].filter(Boolean).join(' ')}>
      <button {...rest} type={type} className="ds-filter-chip__button">
        <span className="ds-filter-chip__field">{field}</span>
        {!empty && <span className="ds-filter-chip__values">{values}</span>}
        {empty && (
          <span className="ds-filter-chip__chevron" aria-hidden>
            <RiArrowDownSLine />
          </span>
        )}
      </button>
      {!empty && onRemove && (
        <button type="button" className="ds-filter-chip__remove" aria-label={removeLabel} onClick={onRemove}>
          <RiCloseLine aria-hidden />
        </button>
      )}
    </span>
  );
});
