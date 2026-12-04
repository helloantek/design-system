import { ChangeDetectionStrategy, Component, Directive, ElementRef, TemplateRef, afterEveryRender, afterRenderEffect, booleanAttribute, computed, contentChildren, inject, input, model, numberAttribute, signal, untracked, viewChild } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { toneUnder, type CarouselTone } from '@helloantek/ds-core';
import { DsButton } from '../button/button';
import { DsIcon } from '../slots/slots';
import { uniqueId } from '../internal/ids';

// Styles live in @helloantek/ds-css (classes ds-carousel*); these render ds-react's Carousel markup and move the track.

export type { CarouselTone } from '@helloantek/ds-core';

/** Figma "Orientation". */
export type CarouselOrientation = 'horizontal' | 'vertical';

type Tones = { previous: CarouselTone; next: CarouselTone; indicators: CarouselTone };
const flip = (under: CarouselTone | null): CarouselTone => (under === 'dark' ? 'light' : 'dark');

// The chevrons of Previous and Next (16 px, 1.25 stroke), as ds-react draws them; the outline buttons mark theirs dsIcon.
const SVG = 'viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"';
const UP = '<path d="m4 10 4-4 4 4" /></svg>';
const LEFT = '<path d="M10 4 6 8l4 4" /></svg>';
const DOWN = '<path d="m4 6 4 4 4-4" /></svg>';
const RIGHT = '<path d="m6 4 4 4-4 4" /></svg>';
const PREVIOUS_ICON = `@if (vertical()) {<svg dsIcon ${SVG}>${UP}} @else {<svg dsIcon ${SVG}>${LEFT}}`;
const NEXT_ICON = `@if (vertical()) {<svg dsIcon ${SVG}>${DOWN}} @else {<svg dsIcon ${SVG}>${RIGHT}}`;
const PREVIOUS_ICON_PLAIN = `@if (vertical()) {<svg ${SVG}>${UP}} @else {<svg ${SVG}>${LEFT}}`;
const NEXT_ICON_PLAIN = `@if (vertical()) {<svg ${SVG}>${DOWN}} @else {<svg ${SVG}>${RIGHT}}`;

/**
 * One slide of a DsCarousel: put `*dsCarouselSlide` on the slide's element (it fills the slide's box). `data-tone`
 * (`light` or `dark`) tells overlay controls what lies under them; without it the carousel reads the slide's pixels
 * or colours.
 *
 *     <div *dsCarouselSlide style="padding: 20px; border-radius: 16px; background: var(--ds-fill-2);">…</div>
 */
@Directive({ selector: '[dsCarouselSlide]' })
export class DsCarouselSlide {
  readonly template = inject(TemplateRef);
}

/**
 * Figma "Carousel" on a native `<section>`: slides (`*dsCarouselSlide`) shown one (or `perView`) at a time. A region
 * named by `aria-label`; each slide is a group named "n of total" and slides out of view are hidden from screen
 * readers and the Tab order. Previous / Next, the indicators, the arrow keys on the focused viewport and a swipe move it.
 *
 *     <section dsCarousel aria-label="Destinations" [(index)]="index" indicators>
 *       <div *dsCarouselSlide …>…</div>
 *     </section>
 *
 * `controls`: `outside` (default, outline buttons beside or above and below the viewport), `overlay` (round
 * translucent buttons over its bottom corners; keep text out of the bottom 52 px) or `none` (drive it with
 * `[(index)]`). `controlsTone` `auto` reads what lies under each overlay control: a dark control on light and grey
 * content, a white one only on near-black content.
 */
@Component({
  selector: 'section[dsCarousel]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgTemplateOutlet, DsButton, DsIcon],
  host: {
    'aria-roledescription': 'carousel',
    '[class]': 'classes()',
    '[style.--carousel-index]': 'current()',
    '[style.--carousel-per-view]': 'perView()',
    '[style.--carousel-gap]': 'gap() === undefined ? null : gap() + "px"',
    '[style.--carousel-slide-size]': 'slideSize() === undefined ? null : slideSize() + "px"',
    '[attr.orientation]': 'null',
    '[attr.perView]': 'null',
    '[attr.gap]': 'null',
    '[attr.slideSize]': 'null',
    '[attr.index]': 'null',
    '[attr.controls]': 'null',
    '[attr.indicators]': 'null',
    '[attr.controlsTone]': 'null',
  },
  template: `
    <ng-template #previousButton>
      @if (overlay()) {
        <button #previous type="button" [class]="controlClass('previous')" aria-label="Previous slide" [attr.aria-controls]="trackId" [disabled]="current() === 0" (click)="go(current() - 1)">${PREVIOUS_ICON_PLAIN}</button>
      } @else {
        <button dsButton variant="outline" size="sm" class="ds-carousel__previous" aria-label="Previous slide" [attr.aria-controls]="trackId" [disabled]="current() === 0" (click)="go(current() - 1)">${PREVIOUS_ICON}</button>
      }
    </ng-template>
    <ng-template #nextButton>
      @if (overlay()) {
        <button #next type="button" [class]="controlClass('next')" aria-label="Next slide" [attr.aria-controls]="trackId" [disabled]="current() >= last()" (click)="go(current() + 1)">${NEXT_ICON_PLAIN}</button>
      } @else {
        <button dsButton variant="outline" size="sm" class="ds-carousel__next" aria-label="Next slide" [attr.aria-controls]="trackId" [disabled]="current() >= last()" (click)="go(current() + 1)">${NEXT_ICON}</button>
      }
    </ng-template>
    <ng-template #dots>
      @if (indicators() && last() > 0) {
        <div #indicatorsEl [class]="indicatorsClass()">
          @for (i of positions(); track i) {
            <button type="button" class="ds-carousel__indicator" [attr.aria-label]="'Slide ' + (i + 1) + ' of ' + (last() + 1)" [attr.aria-current]="i === current() ? 'true' : null" [attr.aria-controls]="trackId" (click)="go(i)"></button>
          }
        </div>
      }
    </ng-template>
    <div class="ds-carousel__body">
      @if (controls() !== 'none') {
        <ng-container [ngTemplateOutlet]="previousButton" />
      }
      <div class="ds-carousel__viewport" tabindex="0" (keydown)="keydown($event)" (pointerdown)="pointerdown($event)" (pointerup)="pointerup($event)" (pointercancel)="swipe = null">
        <div #track class="ds-carousel__track" [id]="trackId" aria-live="polite">
          @for (slide of slides(); track slide; let i = $index) {
            <div class="ds-carousel__slide" role="group" aria-roledescription="slide" [attr.aria-label]="label(i)" [attr.aria-hidden]="hidden(i) ? 'true' : null" [inert]="hidden(i)">
              <ng-container [ngTemplateOutlet]="slide.template" />
            </div>
          }
        </div>
      </div>
      @if (controls() !== 'none') {
        <ng-container [ngTemplateOutlet]="nextButton" />
      }
      @if (overlay() && perView() === 1) {
        <ng-container [ngTemplateOutlet]="dots" />
      }
    </div>
    @if (!(overlay() && perView() === 1)) {
      <ng-container [ngTemplateOutlet]="dots" />
    }
  `,
})
export class DsCarousel {
  /** Figma Orientation (default `horizontal`). */
  readonly orientation = input<CarouselOrientation>('horizontal');
  /** Slides in view at once; the carousel steps one slide at a time. */
  readonly perView = input(1, { transform: numberAttribute });
  /** Space between slides in px (default 16). */
  readonly gap = input<number | undefined, unknown>(undefined, { transform: (v: unknown) => (v == null ? undefined : numberAttribute(v)) });
  /** Height of each slide in px, vertical only (default 192). */
  readonly slideSize = input<number | undefined, unknown>(undefined, { transform: (v: unknown) => (v == null ? undefined : numberAttribute(v)) });
  /** The first slide in view; two-way with `[(index)]`. */
  readonly index = model(0);
  /** Where Previous and Next go: `outside` (default), `overlay` or `none`. */
  readonly controls = input<'outside' | 'overlay' | 'none'>('outside');
  /** Show a dot per position under the carousel (or in the overlay); the dots move to their slide. */
  readonly indicators = input(false, { transform: booleanAttribute });
  /** Name of a slide for screen readers (default "1 of 3"). */
  readonly slideLabel = input<(index: number, count: number) => string>((i, n) => `${i + 1} of ${n}`);
  /** Look of the overlay controls: `auto` (default) reads what lies under each control; `light` or `dark` fixes it. */
  readonly controlsTone = input<'auto' | CarouselTone>('auto');

  protected readonly trackId = uniqueId('ds-carousel-track');
  protected readonly slides = contentChildren(DsCarouselSlide);
  protected readonly vertical = computed(() => this.orientation() === 'vertical');
  protected readonly overlay = computed(() => this.controls() === 'overlay');
  protected readonly last = computed(() => Math.max(0, this.slides().length - this.perView()));
  protected readonly current = computed(() => Math.min(this.last(), Math.max(0, this.index())));
  protected readonly positions = computed(() => Array.from({ length: this.last() + 1 }, (_, i) => i));
  protected readonly classes = computed(() => ['ds-carousel', this.vertical() && 'ds-carousel--vertical', this.overlay() && 'ds-carousel--overlay'].filter(Boolean).join(' '));
  private readonly tones = signal<Tones>({ previous: 'dark', next: 'dark', indicators: 'dark' });
  protected swipe: number | null = null;

  private readonly track = viewChild<ElementRef<HTMLElement>>('track');
  private readonly previousEl = viewChild<ElementRef<HTMLElement>>('previous');
  private readonly nextEl = viewChild<ElementRef<HTMLElement>>('next');
  private readonly indicatorsEl = viewChild<ElementRef<HTMLElement>>('indicatorsEl');
  private readonly styled = new WeakSet<Element>();

  constructor() {
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    // Each slide's element fills its box (React's CarouselSlide: height 100%, border-box, before its own styles).
    afterEveryRender(() => {
      for (const slide of host.querySelectorAll(':scope > .ds-carousel__body > .ds-carousel__viewport > .ds-carousel__track > .ds-carousel__slide')) {
        const el = slide.firstElementChild as HTMLElement | null;
        if (!el || this.styled.has(el)) continue;
        this.styled.add(el);
        // As React's { height: '100%', boxSizing: 'border-box', ...style }: the slide's own value of either keeps its place.
        const own = el.style;
        const height = own.getPropertyValue('height') || '100%';
        const boxSizing = own.getPropertyValue('box-sizing') || 'border-box';
        own.removeProperty('height');
        own.removeProperty('box-sizing');
        own.cssText = `height: ${height}; box-sizing: ${boxSizing}; ${own.cssText}`;
      }
    });
    // Overlay controls follow what lies under them: re-read after the track has moved, on resize and when an image loads.
    afterRenderEffect((onCleanup) => {
      this.current();
      this.perView();
      this.slides();
      const track = this.track()?.nativeElement;
      if (!this.overlay() || this.controlsTone() !== 'auto' || !track) return;
      const update = () => {
        const read = (el: ElementRef<HTMLElement> | undefined) => (el ? flip(toneUnder(el.nativeElement, track)) : 'dark');
        const next: Tones = { previous: read(untracked(this.previousEl)), next: read(untracked(this.nextEl)), indicators: read(untracked(this.indicatorsEl)) };
        const prev = untracked(this.tones);
        if (prev.previous !== next.previous || prev.next !== next.next || prev.indicators !== next.indicators) this.tones.set(next);
      };
      update();
      const timer = setTimeout(update, 350);
      const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(update);
      observer?.observe(track);
      track.addEventListener('transitionend', update);
      track.addEventListener('load', update, true);
      onCleanup(() => {
        clearTimeout(timer);
        observer?.disconnect();
        track.removeEventListener('transitionend', update);
        track.removeEventListener('load', update, true);
      });
    });
  }

  /** Moves the first slide in view to `next` (clamped). */
  go(next: number) {
    const clamped = Math.min(this.last(), Math.max(0, next));
    if (clamped !== this.current()) this.index.set(clamped);
  }

  protected label(i: number) {
    return this.slideLabel()(i, this.slides().length);
  }

  protected hidden(i: number) {
    return i < this.current() || i >= this.current() + this.perView();
  }

  private toneFor(part: keyof Tones) {
    const fixed = this.controlsTone();
    return fixed === 'auto' ? this.tones()[part] : fixed;
  }

  protected controlClass(direction: 'previous' | 'next') {
    return ['ds-carousel__control', `ds-carousel__${direction}`, this.toneFor(direction) === 'light' && 'ds-carousel__control--light'].filter(Boolean).join(' ');
  }

  protected indicatorsClass() {
    return ['ds-carousel__indicators', this.overlay() && this.perView() === 1 && this.toneFor('indicators') === 'light' && 'ds-carousel__indicators--light'].filter(Boolean).join(' ');
  }

  protected keydown(event: KeyboardEvent) {
    const keys: Record<string, number> = this.vertical() ? { ArrowUp: -1, ArrowDown: 1 } : { ArrowLeft: -1, ArrowRight: 1 };
    if (event.key in keys) this.go(this.current() + keys[event.key]);
    else if (event.key === 'Home') this.go(0);
    else if (event.key === 'End') this.go(this.last());
    else return;
    event.preventDefault();
  }

  protected pointerdown(event: PointerEvent) {
    if (event.pointerType !== 'mouse') this.swipe = this.vertical() ? event.clientY : event.clientX;
  }

  protected pointerup(event: PointerEvent) {
    if (this.swipe === null) return;
    const delta = (this.vertical() ? event.clientY : event.clientX) - this.swipe;
    this.swipe = null;
    if (Math.abs(delta) > 40) this.go(this.current() + (delta < 0 ? 1 : -1));
  }
}
