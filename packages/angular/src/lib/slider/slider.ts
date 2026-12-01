import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, ElementRef, booleanAttribute, computed, forwardRef, input, model, numberAttribute, output, signal, viewChild } from '@angular/core';
import { NG_VALUE_ACCESSOR, type ControlValueAccessor } from '@angular/forms';
import { sliderFraction, sliderKeyTarget, sliderNearestThumb, sliderSnap } from '@helloantek/ds-core';
import { uniqueId } from '../internal/ids';

// Styles live in @helloantek/ds-css (ds-slider*); this component renders ds-react's Slider markup and the WAI-ARIA
// slider: each thumb is a role="slider" with its own Tab stop. Arrow keys move by `step`, Page Up / Page Down by ten
// steps, Home and End to the ends; a click or a drag on the track moves the nearest thumb. With two values (Figma
// Range=True) the thumbs cannot cross. The value maths is ds-core's, shared with React.

/** Figma Orientation. */
export type SliderOrientation = 'horizontal' | 'vertical';
/** Not a Figma property: the demos' looks. `default`, `block` (24 px track, 20 × 24 thumbs) or `scrubber` (32 px bar, label inside). */
export type SliderVariant = 'default' | 'block' | 'scrubber';
/** A step dot under the track (block); `emphasis` draws a bar instead (e.g. the recommended value). */
export type SliderMark = number | { value: number; emphasis?: boolean };
/** A number, or `[from, to]` for a range. */
export type SliderValue = number | [number, number];

const cx = (...classes: (string | false | undefined)[]) => classes.filter(Boolean).join(' ');
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/**
 * Figma "Slider": a track with one thumb, or two for a range.
 *
 *     <ds-slider label="Stagger" [valueText]="ms + ' ms'" [(value)]="ms" [max]="160" [step]="5" />
 *     <ds-slider [aria-label]="['Low cut', 'High cut']" [(value)]="range" />
 *
 * `[(value)]` is a number or `[from, to]` (Figma Range=True); `(valueCommit)` fires once the pointer is released or a
 * key changes it. `label` and `valueText` add the demos' label row; without a label, name the thumbs with `aria-label`.
 * `sliderStyle` styles the slider's box (e.g. `--slider-track` to repaint the track). It works with Reactive Forms
 * and `ngModel` (its `min`, `max` and `name` are its own, not Signal Forms' rules); `name` submits it with a form.
 */
@Component({
  selector: 'ds-slider',
  imports: [NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => DsSlider), multi: true }],
  host: {
    style: 'display: contents',
    '[attr.aria-label]': 'null',
    '[attr.label]': 'null',
    '[attr.min]': 'null',
    '[attr.max]': 'null',
    '[attr.step]': 'null',
    '[attr.orientation]': 'null',
    '[attr.disabled]': 'null',
    '[attr.variant]': 'null',
    '[attr.marks]': 'null',
    '[attr.name]': 'null',
    '[attr.id]': 'null',
  },
  template: `
    @if (header()) {
      <div [attr.id]="id() ?? null" [class]="fieldClasses()" [attr.style]="sliderStyle() ?? null">
        <div class="ds-slider-field__header">
          <span [id]="labelId()" class="ds-slider-field__label">{{ label() }}</span>
          @if (valueText() !== undefined) {
            <output class="ds-slider-field__value" aria-hidden="true">{{ valueText() }}</output>
          }
        </div>
        <ng-container [ngTemplateOutlet]="slider" />
      </div>
    } @else {
      <ng-container [ngTemplateOutlet]="slider" />
    }

    <ng-template #slider>
      <div [attr.id]="header() ? null : (id() ?? null)" [class]="sliderClasses()" [attr.style]="boxStyle()">
        <div
          #track
          class="ds-slider__track"
          (pointerdown)="pointerDown($event)"
          (pointermove)="pointerMove($event)"
          (pointerup)="endDrag()"
          (pointercancel)="endDrag()"
          (lostpointercapture)="endDrag()"
        >
          @if (markList().length) {
            <div class="ds-slider__marks" aria-hidden="true">
              @for (mark of markList(); track mark.value) {
                <span [class]="mark.emphasis ? 'ds-slider__mark ds-slider__mark--emphasis' : 'ds-slider__mark'" [style.--slider-at]="fraction(mark.value)"></span>
              }
            </div>
          }
          <div class="ds-slider__range"></div>
          @if (variant() === 'scrubber' && (label() !== undefined || valueText() !== undefined)) {
            <div class="ds-slider__inside" [attr.aria-hidden]="label() === undefined || null">
              <span [id]="labelId()">{{ label() }}</span>
              <span aria-hidden="true">{{ valueText() }}</span>
            </div>
          }
          @for (v of values(); track $index; let i = $index) {
            <span
              role="slider"
              [attr.tabindex]="isDisabled() ? null : 0"
              class="ds-slider__thumb"
              [style.--slider-at]="fraction(v)"
              [attr.aria-valuemin]="i === 1 ? values()[0] : min()"
              [attr.aria-valuemax]="i === 0 && range() ? values()[1] : max()"
              [attr.aria-valuenow]="v"
              [attr.aria-valuetext]="valueTextFor(v, i)"
              [attr.aria-orientation]="orientation()"
              [attr.aria-disabled]="isDisabled() || null"
              [attr.aria-label]="(label() !== undefined && range()) || label() === undefined ? (names()[i] ?? null) : null"
              [attr.aria-labelledby]="label() !== undefined ? (range() ? labelId() + ' ' + thumbId(i) : labelId()) : null"
              [id]="thumbId(i)"
              [attr.data-dragging]="dragging() === i ? '' : null"
              (keydown)="keys($event, i)"
              (blur)="markTouched()"
            >
              @if (thumbDot() !== undefined) {
                <span class="ds-slider__dot" [style.background-color]="thumbDot()" aria-hidden="true"></span>
              }
            </span>
          }
        </div>
        @if (name() !== undefined) {
          @for (v of values(); track $index) {
            <input type="hidden" [attr.name]="name()" [value]="v" [disabled]="isDisabled()" />
          }
        }
      </div>
    </ng-template>
  `,
})
export class DsSlider implements ControlValueAccessor {
  /** A number, or `[from, to]` for a range (Figma Range=True); `null` starts at `min`. Two-way: `[(value)]`. */
  readonly value = model<SliderValue | null>(null);
  /** Once the pointer is released or a key changes the value. */
  readonly valueCommit = output<SliderValue>();
  readonly min = input(0, { transform: numberAttribute });
  readonly max = input(100, { transform: numberAttribute });
  readonly step = input(1, { transform: numberAttribute });
  /** Figma Orientation (default `horizontal`): vertical sliders run bottom to top. */
  readonly orientation = input<SliderOrientation>('horizontal');
  /** Figma State=Disabled. */
  readonly disabled = input(false, { transform: booleanAttribute });
  /** The look (default `default`); block and scrubber are horizontal only. */
  readonly variant = input<SliderVariant>('default');
  /** Step dots in a block slider: `true` for every step, or the values to mark. */
  readonly marks = input<boolean | SliderMark[]>(false);
  /** A colour dot in each thumb (the "Color picker" demo), any CSS colour. */
  readonly thumbDot = input<string>();
  /** A label above the slider (inside it for a scrubber); it names the thumbs. */
  readonly label = input<string>();
  /** Shown at the end of the label row, e.g. "80 ms"; also what screen readers say for a single value. */
  readonly valueText = input<string>();
  /** What screen readers say for one thumb's value (default the number). */
  readonly getAriaValueText = input<(value: number, index: number) => string>();
  /** Names the thumbs when there is no `label`; give two for a range (e.g. `['Minimum', 'Maximum']`). */
  readonly ariaLabel = input<string | [string, string] | undefined>(undefined, { alias: 'aria-label' });
  /** Submits the value with a form (a range submits two fields with this name). */
  readonly name = input<string>();
  readonly id = input<string>();
  /** Inline styles for the slider's box, e.g. `--slider-track: …; --slider-thickness: 16px` (React's `style`). */
  readonly sliderStyle = input<string>();

  private readonly autoId = uniqueId('ds-slider');
  private readonly formDisabled = signal(false);
  private onChange: (value: SliderValue) => void = () => {};
  private onTouched: () => void = () => {};
  private readonly track = viewChild<ElementRef<HTMLElement>>('track');
  protected readonly dragging = signal<number | null>(null);

  protected readonly isDisabled = computed(() => this.disabled() || this.formDisabled());
  protected readonly range = computed(() => Array.isArray(this.value()));
  protected readonly values = computed(() => {
    const value = this.value() ?? this.min();
    return Array.isArray(value) ? value : [value];
  });
  private readonly baseId = computed(() => this.id() ?? this.autoId);
  protected readonly labelId = computed(() => `${this.baseId()}-label`);
  protected thumbId(i: number) {
    return `${this.baseId()}-thumb-${i}`;
  }
  private readonly vertical = computed(() => this.orientation() === 'vertical' && this.variant() === 'default');
  /** A scrubber shows its label and value inside the bar, not above it. */
  protected readonly header = computed(() => this.label() !== undefined && this.variant() !== 'scrubber');
  protected readonly fieldClasses = computed(() => cx('ds-slider-field', this.isDisabled() && 'ds-slider-field--disabled'));
  protected readonly sliderClasses = computed(() =>
    cx('ds-slider', this.vertical() && 'ds-slider--vertical', this.variant() !== 'default' && `ds-slider--${this.variant()}`, this.isDisabled() && 'ds-slider--disabled'),
  );
  // Written whole, as React writes it: own styles first, then the range's ends (Angular's [style] would sort them).
  protected readonly boxStyle = computed(() => {
    const values = this.values();
    const vars = `--slider-start: ${this.range() ? this.fraction(values[0]) : 0}; --slider-end: ${this.fraction(values[values.length - 1])};`;
    const own = this.header() ? '' : (this.sliderStyle() ?? '');
    return own ? `${own.trim().replace(/;?$/, ';')} ${vars}` : vars;
  });
  protected readonly names = computed(() => {
    const label = this.ariaLabel();
    return Array.isArray(label) ? label : label ? [label, label] : this.range() ? ['Minimum', 'Maximum'] : [undefined, undefined];
  });
  protected readonly markList = computed(() => {
    const marks = this.marks();
    if (this.variant() !== 'block' || !marks) return [];
    const list = marks === true ? Array.from({ length: Math.floor((this.max() - this.min()) / this.step()) + 1 }, (_, i) => this.min() + i * this.step()) : marks;
    return list.map((m) => (typeof m === 'number' ? { value: m, emphasis: false } : { emphasis: false, ...m }));
  });

  protected fraction(v: number) {
    return sliderFraction(v, this.min(), this.max());
  }
  protected valueTextFor(v: number, i: number) {
    return this.getAriaValueText()?.(v, i) ?? (!this.range() && this.valueText() !== undefined ? this.valueText()! : null);
  }

  private toValue(list: number[]): SliderValue {
    return this.range() ? [list[0], list[1]] : list[0];
  }
  private setAt(index: number, raw: number) {
    const values = this.values();
    const next = [...values];
    const lo = index === 1 ? values[0] : this.min();
    const hi = index === 0 && this.range() ? values[1] : this.max();
    next[index] = clamp(sliderSnap(raw, this.min(), this.max(), this.step()), lo, hi);
    if (next[index] === values[index]) return null;
    const value = this.toValue(next);
    this.value.set(value);
    this.onChange(value);
    return value;
  }

  // Where the pointer is on the track, as a value. A thumb's centre sits half a thumb in from each end.
  private valueFromPointer(event: PointerEvent) {
    const track = this.track()?.nativeElement;
    const min = this.min(), max = this.max(), vertical = this.vertical();
    if (!track) return min;
    const rect = track.getBoundingClientRect();
    const thumbRect = track.querySelector('.ds-slider__thumb')?.getBoundingClientRect();
    const size = thumbRect ? (vertical ? thumbRect.height : thumbRect.width) : 16;
    const length = (vertical ? rect.height : rect.width) - size;
    const rtl = !vertical && getComputedStyle(track).direction === 'rtl';
    let pos = vertical ? rect.bottom - event.clientY : rtl ? rect.right - event.clientX : event.clientX - rect.left;
    pos -= size / 2;
    return min + clamp(length > 0 ? pos / length : 0, 0, 1) * (max - min);
  }

  protected pointerDown(event: PointerEvent) {
    if (this.isDisabled() || event.button !== 0) return;
    const v = this.valueFromPointer(event);
    const values = this.values();
    // The nearest thumb moves; between two equal thumbs, the one on the side of the click.
    const index = this.range() ? sliderNearestThumb(v, [values[0], values[1]]) : 0;
    event.preventDefault();
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
    this.dragging.set(index);
    this.setAt(index, v);
    this.track()?.nativeElement.querySelectorAll<HTMLElement>('[role="slider"]')[index]?.focus();
  }
  protected pointerMove(event: PointerEvent) {
    const index = this.dragging();
    if (index !== null) this.setAt(index, this.valueFromPointer(event));
  }
  protected endDrag() {
    if (this.dragging() === null) return;
    this.dragging.set(null);
    this.valueCommit.emit(this.toValue(this.values()));
  }

  protected keys(event: KeyboardEvent, index: number) {
    if (this.isDisabled()) return;
    const rtl = !this.vertical() && getComputedStyle(event.currentTarget as HTMLElement).direction === 'rtl';
    const target = sliderKeyTarget(event.key, this.values()[index], { min: this.min(), max: this.max(), step: this.step(), rtl });
    if (target === undefined) return;
    event.preventDefault();
    const next = this.setAt(index, target);
    if (next !== null) this.valueCommit.emit(next);
  }

  protected markTouched() {
    this.onTouched();
  }

  writeValue(value: unknown) {
    this.value.set(Array.isArray(value) ? [Number(value[0]), Number(value[1])] : value == null ? null : Number(value));
  }
  registerOnChange(fn: (value: SliderValue) => void) {
    this.onChange = fn;
  }
  registerOnTouched(fn: () => void) {
    this.onTouched = fn;
  }
  setDisabledState(disabled: boolean) {
    this.formDisabled.set(disabled);
  }
}
