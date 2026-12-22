import { ChangeDetectionStrategy, Component, booleanAttribute, computed, input, output } from '@angular/core';
import { riArrowDownSLine, riCloseLineHidden } from '../internal/remix';

// Styles live in @helloantek/ds-css (classes ds-filter-chip*); this component renders ds-react's FilterChip markup.

/** Figma "State": Applied (a filter that is on), Open (its values show), Empty (a pinned field with no value). */
export type FilterChipState = 'applied' | 'open' | 'empty';

/**
 * Figma "Filter Chip" (`<span dsFilterChip>`): one active filter in a Filter Bar. The chip is a button that opens the
 * field's values; the × after it (`removable`, `(remove)`) removes the filter. An empty chip (a pinned field) has a
 * chevron instead of the ×. `(open)` fires when the chip's button is pressed.
 *
 *     <span dsFilterChip field="Stage is" values="Qualified, Proposal sent" removable removeLabel="Remove Stage" (remove)="…"></span>
 *
 * Inside a Popover, the Filter Bar draws the same markup with the inner button as the trigger.
 */
@Component({
  selector: 'span[dsFilterChip]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'classes()',
    '[attr.field]': 'null',
    '[attr.values]': 'null',
    '[attr.state]': 'null',
    '[attr.removable]': 'null',
    '[attr.removeLabel]': 'null',
    '[attr.expanded]': 'null',
  },
  template: `
    <button type="button" class="ds-filter-chip__button" [attr.aria-expanded]="expanded() ?? null" (click)="open.emit()">
      <span class="ds-filter-chip__field">{{ field() }}</span>
      @if (state() !== 'empty') {
        <span class="ds-filter-chip__values">{{ values() }}</span>
      } @else {
        <span class="ds-filter-chip__chevron" aria-hidden="true">${riArrowDownSLine}</span>
      }
    </button>
    @if (state() !== 'empty' && removable()) {
      <button type="button" class="ds-filter-chip__remove" [attr.aria-label]="removeLabel() ?? null" (click)="remove.emit()">${riCloseLineHidden}</button>
    }
  `,
})
export class DsFilterChip {
  /** Figma "Field": the field and its operator, muted ("Stage is"; "Owner" for an empty chip). */
  readonly field = input.required<string>();
  /** Figma "Values": what the field keeps, medium ("Qualified, Proposal sent"). */
  readonly values = input('');
  /** Figma "State" (default `applied`). */
  readonly state = input<FilterChipState>('applied');
  /** Shows the × (not on an empty chip). */
  readonly removable = input(false, { transform: booleanAttribute });
  /** Accessible name of the ×, e.g. "Remove Stage". */
  readonly removeLabel = input<string>();
  /** The button's `aria-expanded`, when it opens a panel of yours. */
  readonly expanded = input<boolean>();
  /** The × was pressed. */
  readonly remove = output<void>();
  /** The chip's button was pressed. */
  readonly open = output<void>();

  protected readonly classes = computed(() => ['ds-filter-chip', this.state() !== 'applied' && `ds-filter-chip--${this.state()}`].filter(Boolean).join(' '));
}
