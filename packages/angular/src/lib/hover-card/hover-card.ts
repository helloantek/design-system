import { ChangeDetectionStrategy, Component, DestroyRef, Directive, ElementRef, computed, effect, inject, input, model, viewChild } from '@angular/core';
import { popupPlacement } from '../internal/placement';

// Styles live in @helloantek/ds-css (classes ds-hover-card*); this component renders ds-react's HoverCard markup and
// behaviour: the card previews what is behind a link for sighted pointer and keyboard users. It opens after the
// pointer rests on the trigger (or at once on keyboard focus), stays while the pointer or focus is on the trigger or
// the card, and Escape closes it. The link itself must make sense without it.

/** Where the card opens, 4 px from the trigger. */
export type HoverCardSide = 'bottom' | 'top' | 'left' | 'right';
/** How the card lines up with the trigger along that side. */
export type HoverCardAlign = 'center' | 'start' | 'end';

/** Marks the element the card previews, usually a link; it should take focus. */
@Directive({ selector: '[dsHoverCardTrigger]' })
export class DsHoverCardTrigger {}

/**
 * Figma "Hover Card" on a native `<span>`: the trigger (marked `dsHoverCardTrigger`) and the card's content.
 *
 *     Photos by <span dsHoverCard align="start">
 *       <a href="/maya" dsHoverCardTrigger>&#64;maya.travels</a>
 *       …a person, a page, an event…
 *     </span>
 */
@Component({
  selector: 'span[dsHoverCard]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'ds-hover-card',
    '[attr.side]': 'null',
    '[attr.align]': 'null',
    '[attr.width]': 'null',
    '[attr.openDelay]': 'null',
    '[attr.closeDelay]': 'null',
    '[attr.open]': 'null',
    '[attr.contentClass]': 'null',
    '(mouseenter)': 'enter()',
    '(mouseleave)': 'leave()',
    '(focusin)': 'focus($event)',
    '(focusout)': 'blur($event)',
  },
  template: `
    <ng-content select="[dsHoverCardTrigger]" />
    <div #card [hidden]="!open()" [class]="classes()" [style.--hover-card-width]="width() ?? null"><ng-content /></div>
  `,
})
export class DsHoverCard {
  /** Default `bottom`. */
  readonly side = input<HoverCardSide>('bottom');
  /** Default `center`. */
  readonly align = input<HoverCardAlign>('center');
  /** Card width (any CSS length; default 288 px, as in Figma). */
  readonly width = input<string>();
  /** Milliseconds the pointer rests on the trigger before the card opens (default 700). */
  readonly openDelay = input(700);
  /** Milliseconds after the pointer leaves before the card closes (default 300), time to move onto the card. */
  readonly closeDelay = input(300);
  /** Open state; two-way with `[(open)]`, or set it to draw the card open. */
  readonly open = model(false);
  /** Classes for the card. */
  readonly contentClass = input<string>();

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly card = viewChild.required<ElementRef<HTMLElement>>('card');
  private readonly placed = popupPlacement(() => this.card().nativeElement, () => this.open(), () => this.side());
  protected readonly classes = computed(() =>
    ['ds-hover-card__content', this.placed() !== 'bottom' && `ds-hover-card__content--${this.placed()}`, this.align() !== 'center' && `ds-hover-card__content--${this.align()}`, this.contentClass()]
      .filter(Boolean)
      .join(' '),
  );
  private timer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') this.setOpen(false);
    };
    effect((onCleanup) => {
      if (!this.open()) return;
      document.addEventListener('keydown', onKey);
      onCleanup(() => document.removeEventListener('keydown', onKey));
    });
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
  }

  private setOpen(next: boolean) {
    clearTimeout(this.timer);
    if (next !== this.open()) this.open.set(next);
  }

  private later(next: boolean, ms: number) {
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.setOpen(next), ms);
  }

  protected enter() {
    if (this.open()) clearTimeout(this.timer);
    else this.later(true, this.openDelay());
  }

  protected leave() {
    if (this.open()) this.later(false, this.closeDelay());
    else clearTimeout(this.timer);
  }

  // Keyboard focus only; a click focuses the link too and then navigates.
  protected focus(event: FocusEvent) {
    if ((event.target as HTMLElement).matches(':focus-visible')) this.setOpen(true);
  }

  protected blur(event: FocusEvent) {
    if (!this.host.contains(event.relatedTarget as Node | null)) this.setOpen(false);
  }
}
