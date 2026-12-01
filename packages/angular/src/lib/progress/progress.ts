import { ChangeDetectionStrategy, Component, computed, input, numberAttribute } from '@angular/core';
import { uniqueId } from '../internal/ids';

// Styles live in @helloantek/ds-css (ds-progress*, ds-progress-circle*); these components render ds-react's Progress
// and ProgressCircle markup.

/** Figma "Variant": one bar, or one segment per step. */
export type ProgressVariant = 'default' | 'dashed';

const clamp = (value: number, max: number) => Math.min(max, Math.max(0, value));
const optionalNumber = (v: unknown) => (v === undefined || v === null || v === '' ? undefined : numberAttribute(v));

/**
 * Figma "Progress": how far a task has got, as a bar with an optional header and footer.
 *
 *     <div dsProgress label="Copying" [value]="54" description="2.5GB of 5GB"></div>
 *     <div dsProgress variant="dashed" label="Steps" [value]="3" [max]="10" valueLabel="3/10 completed"></div>
 *
 * Without a `value` it is indeterminate. Without a `label`, name it with `aria-label`.
 */
@Component({
  selector: 'div[dsProgress]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'ds-progress',
    '[attr.value]': 'null',
    '[attr.max]': 'null',
    '[attr.variant]': 'null',
    '[attr.label]': 'null',
    '[attr.valueLabel]': 'null',
    '[attr.description]': 'null',
    '[attr.aria-label]': 'null',
  },
  template: `
    @if (label() !== undefined || shownValue() !== undefined) {
      <div class="ds-progress__header">
        @if (label() !== undefined) {
          <span [id]="id + '-label'" class="ds-progress__label">{{ label() }}</span>
        }
        @if (shownValue() !== undefined) {
          <span class="ds-progress__value" aria-hidden="true">{{ shownValue() }}</span>
        }
      </div>
    }
    <div
      role="progressbar"
      [attr.aria-labelledby]="label() !== undefined ? id + '-label' : null"
      [attr.aria-label]="label() === undefined ? (ariaLabel() ?? null) : null"
      [attr.aria-describedby]="description() !== undefined ? id + '-description' : null"
      aria-valuemin="0"
      [attr.aria-valuemax]="max()"
      [attr.aria-valuenow]="known() ? current() : null"
      [attr.aria-valuetext]="known() ? (shownValue() ?? null) : null"
      [class]="trackClasses()"
    >
      @if (variant() === 'dashed') {
        @for (step of steps(); track $index) {
          <span [class]="step ? 'ds-progress__step ds-progress__step--done' : 'ds-progress__step'"></span>
        }
      } @else {
        <div class="ds-progress__indicator" [style.--progress]="known() ? percent() : null"></div>
      }
    </div>
    @if (description() !== undefined) {
      <p [id]="id + '-description'" class="ds-progress__description">{{ description() }}</p>
    }
  `,
})
export class DsProgress {
  /** How far it has got, from 0 to `max`; leave it out while unknown (an indeterminate bar). */
  readonly value = input<number | undefined, unknown>(undefined, { transform: optionalNumber });
  /** The value when done (default 100); with `variant="dashed"`, the number of steps. */
  readonly max = input(100, { transform: numberAttribute });
  /** Figma Variant. */
  readonly variant = input<ProgressVariant>('default');
  /** Figma header "Label": names the bar. */
  readonly label = input<string>();
  /** Figma header "Value": defaults to the percentage ("54%"), or "3/10" for dashed steps; `false` hides it. */
  readonly valueLabel = input<string | false>();
  /** Figma footer "Description". */
  readonly description = input<string>();
  readonly ariaLabel = input<string | undefined>(undefined, { alias: 'aria-label' });

  protected readonly id = uniqueId('ds-progress');
  protected readonly known = computed(() => this.value() !== undefined);
  protected readonly current = computed(() => (this.known() ? clamp(this.value()!, this.max()) : 0));
  protected readonly percent = computed(() => (this.max() > 0 ? (this.current() / this.max()) * 100 : 0));
  protected readonly shownValue = computed(() => {
    const label = this.valueLabel();
    if (label === false) return undefined;
    if (label !== undefined) return label;
    if (!this.known()) return undefined;
    return this.variant() === 'dashed' ? `${this.current()}/${this.max()}` : `${Math.round(this.percent())}%`;
  });
  protected readonly steps = computed(() => Array.from({ length: Math.max(1, Math.round(this.max())) }, (_, i) => i < this.current()));
  protected readonly trackClasses = computed(() =>
    ['ds-progress__track', this.variant() === 'dashed' && 'ds-progress__track--dashed', !this.known() && 'ds-progress__track--indeterminate'].filter(Boolean).join(' '),
  );
}

/**
 * Figma "Progress circle": a ring filling clockwise from 12 o'clock. Name it with `aria-label` or `aria-labelledby`.
 *
 *     <div dsProgressCircle [value]="75" size="96px" [thickness]="7.5" label="75%" aria-label="Tailwind CSS"></div>
 */
@Component({
  selector: 'div[dsProgressCircle]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    role: 'progressbar',
    'aria-valuemin': '0',
    '[attr.aria-valuemax]': 'max()',
    '[attr.aria-valuenow]': 'current()',
    '[attr.aria-valuetext]': 'label() ?? null',
    '[class]': "variant() === 'destructive' ? 'ds-progress-circle ds-progress-circle--destructive' : 'ds-progress-circle'",
    '[style.--progress]': 'percent()',
    '[style.--progress-circle-size]': 'size() ?? null',
    '[style.--progress-circle-thickness]': 'thickness() ?? null',
    '[attr.value]': 'null',
    '[attr.max]': 'null',
    '[attr.variant]': 'null',
    '[attr.size]': 'null',
    '[attr.thickness]': 'null',
    '[attr.label]': 'null',
  },
  template: `
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <circle class="ds-progress-circle__track" cx="50" cy="50" r="45" />
      <circle class="ds-progress-circle__indicator" cx="50" cy="50" r="45" pathLength="100" />
    </svg>
    @if (label() !== undefined) {
      <span class="ds-progress-circle__label" aria-hidden="true">{{ label() }}</span>
    }
  `,
})
export class DsProgressCircle {
  /** From 0 to `max`. */
  readonly value = input.required<number, unknown>({ transform: numberAttribute });
  /** Default 100. */
  readonly max = input(100, { transform: numberAttribute });
  /** The "Circle" demo's warning: a destructive ring and label. */
  readonly variant = input<'default' | 'destructive'>('default');
  /** Diameter, any CSS length (default 72 px). */
  readonly size = input<string>();
  /** Ring width in % of the size (default 10; the "Circle" demo uses 7.5). */
  readonly thickness = input<number | undefined, unknown>(undefined, { transform: optionalNumber });
  /** Text in the middle, e.g. "75%"; read as the value. */
  readonly label = input<string>();

  protected readonly current = computed(() => clamp(this.value(), this.max()));
  protected readonly percent = computed(() => (this.max() > 0 ? (this.current() / this.max()) * 100 : 0));
}
