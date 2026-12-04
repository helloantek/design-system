import { ChangeDetectionStrategy, Component, DestroyRef, Directive, ElementRef, afterNextRender, booleanAttribute, effect, inject, input, numberAttribute, output, signal, viewChild } from '@angular/core';
import { DsButton } from '../button/button';
import { DsIcon } from '../slots/slots';

// Styles live in @helloantek/ds-css (classes ds-message-scroller*); this component renders ds-react's MessageScroller
// markup and keeps the transcript where the reader expects it: at the live edge while they follow it, with a new
// anchored turn near the top edge, and in place when earlier messages load above.

/** Where a transcript opens: the first message, the live edge, or the last anchored turn (the "Opening Position" demo). */
export type MessageScrollerPosition = 'start' | 'end' | 'last-anchor';
/** How turns added at the end come in (the "Animation" demo). */
export type MessageScrollerAnimation = 'none' | 'fade' | 'slide' | 'scale';

export interface MessageScrollerState {
  /** Nothing above: the reader can only scroll down. */
  atStart: boolean;
  /** Nothing below: the reader is at the live edge. */
  atEnd: boolean;
}

export interface MessageScrollerScrollOptions {
  /** `smooth` (default, instant with reduced motion) or `instant`. */
  behavior?: 'smooth' | 'instant';
}

const ANCHOR = '[data-scroll-anchor]';
const EDGE = 2;

const reducedMotion = () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/**
 * One turn in the transcript; give it an `id` to jump to it or follow it in an outline. `scrollAnchor` marks a turn (a
 * user's message, a Marker) that settles near the top edge when it is added at the end.
 */
@Directive({
  selector: 'div[dsMessageScrollerItem]',
  host: { class: 'ds-message-scroller__item', '[attr.data-scroll-anchor]': "scrollAnchor() ? '' : null", '[attr.scrollAnchor]': 'null' },
})
export class DsMessageScrollerItem {
  readonly scrollAnchor = input(false, { transform: booleanAttribute });
}

/**
 * Figma "Message Scroller" on a native `<div>`: a chat transcript in a fixed height that keeps the reader's place.
 *
 *     <div dsMessageScroller #scroller="dsMessageScroller" aria-label="Conversation" style="height: 340px">
 *       @for (turn of turns; track turn.id) {
 *         <div dsMessageScrollerItem [id]="turn.id" [scrollAnchor]="turn.role === 'user'">…</div>
 *       }
 *     </div>
 *
 * `fade`, `scrollToEndButton`, `scrollToStartButton`, `autoScroll`, `defaultScrollPosition`, `anchorOffset` and
 * `animation` as in ds-react; `(scrollStateChange)` and `(anchorChange)` report where the reader is, and the exported
 * `scrollToStart()`, `scrollToEnd()` and `scrollToItem(id)` drive it from outside.
 */
@Component({
  selector: 'div[dsMessageScroller]',
  exportAs: 'dsMessageScroller',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsButton, DsIcon],
  host: {
    class: 'ds-message-scroller',
    '[attr.data-at-start]': "edge().atStart ? '' : null",
    '[attr.data-at-end]': "edge().atEnd ? '' : null",
    '[attr.data-animation]': "animation() === 'none' ? null : animation()",
    '[attr.aria-label]': 'null',
    '[attr.fade]': 'null',
    '[attr.scrollToEndButton]': 'null',
    '[attr.scrollToStartButton]': 'null',
    '[attr.autoScroll]': 'null',
    '[attr.defaultScrollPosition]': 'null',
    '[attr.anchorOffset]': 'null',
    '[attr.animation]': 'null',
    '[attr.scrollToEndLabel]': 'null',
    '[attr.scrollToStartLabel]': 'null',
  },
  template: `
    <div #viewport class="ds-message-scroller__viewport" role="log" [attr.aria-label]="ariaLabel() ?? null" tabindex="0">
      <div #content class="ds-message-scroller__content"><ng-content /></div>
      <div #spacer class="ds-message-scroller__spacer" aria-hidden="true"></div>
    </div>
    @if (fade()) {
      <div class="ds-message-scroller__fade" aria-hidden="true"></div>
    }
    @if (scrollToStartButton()) {
      <button dsButton class="ds-message-scroller__to-start" variant="outline" size="sm" [attr.aria-label]="scrollToStartLabel()" [hidden]="edge().atStart" (click)="jump('start')">
        <svg dsIcon viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13 7.83V20h-2V7.83l-5.36 5.36-1.42-1.41L12 4l7.78 7.78-1.42 1.41L13 7.83z"></path></svg>
      </button>
    }
    @if (scrollToEndButton()) {
      <button dsButton class="ds-message-scroller__to-end" variant="outline" size="sm" [attr.aria-label]="scrollToEndLabel()" [hidden]="edge().atEnd" (click)="jump('end')">
        <svg dsIcon viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13 16.17l5.36-5.36 1.41 1.42L12 20l-7.78-7.78 1.42-1.41L11 16.17V4h2v12.17z"></path></svg>
      </button>
    }
  `,
})
export class DsMessageScroller {
  /** Names the log (required for assistive technology). */
  readonly ariaLabel = input<string | undefined>(undefined, { alias: 'aria-label' });
  /** Figma "Fade" (default true): a 40 px fade over the bottom edge while there is more below. */
  readonly fade = input(true, { transform: booleanAttribute });
  /** Figma "Button end" (default true): a button that jumps to the live edge while the reader is above it. */
  readonly scrollToEndButton = input(true, { transform: booleanAttribute });
  /** Figma "Button start" (default false): a button that jumps to the first message while the reader is below it. */
  readonly scrollToStartButton = input(false, { transform: booleanAttribute });
  /** Follow the live edge as messages arrive or stream while the reader is at it (default true). */
  readonly autoScroll = input(true, { transform: booleanAttribute });
  /** Where the transcript opens (default `end`); only read when it opens. */
  readonly defaultScrollPosition = input<MessageScrollerPosition>('end');
  /** Pixels of the previous reply kept in view above an anchored turn (default 0). */
  readonly anchorOffset = input(0, { transform: numberAttribute });
  /** How turns added at the end come in (default `none`; still with reduced motion). */
  readonly animation = input<MessageScrollerAnimation>('none');
  /** The end button's name. */
  readonly scrollToEndLabel = input('Scroll to latest message');
  /** The start button's name. */
  readonly scrollToStartLabel = input('Scroll to first message');
  /** Emitted when the reader reaches or leaves either end. */
  readonly scrollStateChange = output<MessageScrollerState>();
  /** Emitted with the `id` of the anchored turn at the top edge as the reader scrolls (the "Transcript Outline" demo). */
  readonly anchorChange = output<string | null>();

  protected readonly edge = signal<MessageScrollerState>({ atStart: true, atEnd: true });

  private readonly viewportRef = viewChild.required<ElementRef<HTMLDivElement>>('viewport');
  private readonly contentRef = viewChild.required<ElementRef<HTMLDivElement>>('content');
  private readonly spacerRef = viewChild.required<ElementRef<HTMLDivElement>>('spacer');

  private readonly live = {
    stick: true, // following the live edge
    seeking: false, // a smooth scroll to the end is under way
    pinned: null as HTMLElement | null, // the anchored turn held near the top edge
    pinTop: 0,
    pinning: false, // a smooth scroll to the anchored turn is under way
    ref: null as HTMLElement | null, // the first visible item, to keep in place
    refTop: 0,
    anchors: new Set<Element>(),
    anchorId: undefined as string | null | undefined,
    edge: { atStart: true, atEnd: true },
  };
  private ready = false;

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      this.open();
      const cleanup = this.observe();
      this.ready = true;
      destroyRef.onDestroy(cleanup);
    });
    // A new peek size re-sizes the room under the anchored turn.
    effect(() => {
      this.anchorOffset();
      if (this.ready) this.sizeSpacer();
    });
  }

  private get viewport() {
    return this.viewportRef().nativeElement;
  }

  private get content() {
    return this.contentRef().nativeElement;
  }

  /** Brings the first message into view. */
  scrollToStart(options?: MessageScrollerScrollOptions): void {
    this.live.stick = false;
    this.live.seeking = false;
    this.scrollTo(0, this.behaviorOf(options));
  }

  /** Brings the live edge into view and follows it again. */
  scrollToEnd(options?: MessageScrollerScrollOptions): void {
    this.live.stick = true;
    this.live.pinned = null;
    this.live.pinning = false;
    this.sizeSpacer();
    const behavior = this.behaviorOf(options);
    this.live.seeking = behavior === 'smooth';
    this.scrollTo(this.viewport.scrollHeight, behavior);
  }

  /** Brings the item with this `id` to the top edge (less `anchorOffset`). Returns false when there is none. */
  scrollToItem(id: string, options?: MessageScrollerScrollOptions): boolean {
    const item = Array.from(this.content.querySelectorAll<HTMLElement>('[id]')).find((el) => el.id === id);
    if (!item) return false;
    this.live.stick = false;
    this.live.seeking = false;
    this.scrollTo(this.topOf(item) - this.anchorOffset(), this.behaviorOf(options));
    return true;
  }

  // The buttons disappear once used, so focus moves to the log rather than being lost.
  protected jump(to: 'start' | 'end') {
    this.viewport.focus({ preventScroll: true });
    if (to === 'end') this.scrollToEnd();
    else this.scrollToStart();
  }

  private behaviorOf(options?: MessageScrollerScrollOptions): ScrollBehavior {
    return options?.behavior === 'instant' || reducedMotion() ? 'instant' : 'smooth';
  }

  // Where an element sits in the scrolled content, from layout offsets: unlike its bounding box, this ignores the
  // transform of an entering animation, so a turn settles where it will be once the animation ends.
  private topOf(el: Element) {
    const viewport = this.viewport;
    let top = 0;
    let node: HTMLElement | null = el as HTMLElement;
    while (node && node !== viewport.offsetParent && viewport.contains(node)) {
      top += node.offsetTop;
      node = node.offsetParent as HTMLElement | null;
    }
    return top - viewport.offsetTop;
  }

  /** Room below an anchored turn, so it can reach the top edge before its reply fills the view. */
  private sizeSpacer() {
    const content = this.content;
    const pinned = this.live.pinned;
    let height = 0;
    if (pinned?.isConnected) {
      const contentBottom = this.topOf(content) + content.offsetHeight;
      height = Math.max(0, this.viewport.clientHeight - this.anchorOffset() - (contentBottom - this.topOf(pinned)));
    }
    this.spacerRef().nativeElement.style.height = `${height}px`;
  }

  /** Notes the edges, the first visible item and the anchored turn at the top, after any scroll or change. */
  private measure() {
    const viewport = this.viewport;
    const content = this.content;
    const state = this.live;
    const atStart = viewport.scrollTop <= EDGE;
    const atEnd = viewport.scrollHeight - viewport.scrollTop - viewport.clientHeight <= EDGE;
    if (atStart !== state.edge.atStart || atEnd !== state.edge.atEnd) {
      state.edge = { atStart, atEnd };
      this.edge.set(state.edge);
      this.scrollStateChange.emit(state.edge);
    }
    const scrollTop = viewport.scrollTop;
    state.ref = null;
    for (const item of Array.from(content.children) as HTMLElement[]) {
      const top = this.topOf(item);
      if (top + item.offsetHeight > scrollTop) {
        state.ref = item;
        state.refTop = top - scrollTop;
        break;
      }
    }
    const line = scrollTop + this.anchorOffset() + EDGE;
    let current: Element | null = null;
    for (const anchor of Array.from(content.querySelectorAll(ANCHOR))) {
      if (this.topOf(anchor) <= line) current = anchor;
      else break;
    }
    current ??= content.querySelector(ANCHOR);
    const id = current?.id || null;
    if (id !== state.anchorId) {
      state.anchorId = id;
      this.anchorChange.emit(id);
    }
  }

  private scrollTo(top: number, behavior: ScrollBehavior) {
    this.viewport.scrollTo({ top, behavior });
    if (behavior === 'instant') this.measure();
  }

  /** Opens where asked (only once: the opening position does not move an open transcript). */
  private open() {
    const viewport = this.viewport;
    const content = this.content;
    this.live.anchors = new Set(content.querySelectorAll(ANCHOR));
    const position = this.defaultScrollPosition();
    if (position === 'end') viewport.scrollTop = viewport.scrollHeight;
    else if (position === 'last-anchor') {
      const anchors = content.querySelectorAll(ANCHOR);
      const last = anchors[anchors.length - 1];
      viewport.scrollTop = last ? this.topOf(last) - this.anchorOffset() : viewport.scrollHeight;
    }
    this.live.stick = viewport.scrollHeight - viewport.scrollTop - viewport.clientHeight <= EDGE;
    this.measure();
  }

  /** Reacts to new, removed and resized messages and to the reader's scrolling. */
  private observe() {
    const viewport = this.viewport;
    const content = this.content;

    const reconcile = () => {
      const state = this.live;
      // A new anchored turn in the last item settles near the top edge.
      const anchors = new Set(content.querySelectorAll(ANCHOR));
      let fresh: HTMLElement | null = null;
      for (const anchor of anchors) if (!state.anchors.has(anchor)) fresh = anchor as HTMLElement;
      state.anchors = anchors;
      const last = content.lastElementChild;
      if (fresh && last && (last === fresh || last.contains(fresh))) {
        state.pinned = fresh;
        state.stick = false;
        state.seeking = false;
        this.sizeSpacer();
        state.pinTop = this.topOf(fresh) - this.anchorOffset();
        const behavior: ScrollBehavior = reducedMotion() ? 'instant' : 'smooth';
        state.pinning = behavior === 'smooth';
        if (state.pinning) setTimeout(() => (state.pinning = false), 1000);
        viewport.scrollTo({ top: state.pinTop, behavior });
        this.measure();
        return;
      }
      this.sizeSpacer();
      if (state.stick && this.autoScroll() && !state.pinned) {
        viewport.scrollTop = viewport.scrollHeight;
      } else if (state.ref?.isConnected && !state.pinned) {
        // Keep the first visible message where it was (earlier messages loaded above it).
        const delta = this.topOf(state.ref) - viewport.scrollTop - state.refTop;
        if (Math.abs(delta) > 0.5) viewport.scrollTop += delta;
      }
      this.measure();
    };

    const mutations = new MutationObserver((records) => {
      const added: Element[] = [];
      for (const record of records) for (const node of Array.from(record.addedNodes)) if (node instanceof Element && node.parentElement === content) added.push(node);
      // Turns added at the end come in with the animation.
      for (const node of added) {
        let next = node.nextElementSibling;
        while (next && added.includes(next)) next = next.nextElementSibling;
        if (!next && node.classList.contains('ds-message-scroller__item')) {
          node.setAttribute('data-entering', '');
          node.addEventListener('animationend', () => node.removeAttribute('data-entering'), { once: true });
          // Without an animation nothing ends it.
          setTimeout(() => node.removeAttribute('data-entering'), 600);
        }
      }
      reconcile();
    });
    mutations.observe(content, { childList: true, subtree: true, characterData: true });

    const resize = new ResizeObserver(() => reconcile());
    resize.observe(content);
    resize.observe(viewport);

    const onScroll = () => {
      const state = this.live;
      const atEnd = viewport.scrollHeight - viewport.scrollTop - viewport.clientHeight <= EDGE;
      if (!state.seeking) state.stick = atEnd;
      else if (atEnd) state.seeking = false;
      // Scrolling away from an anchored turn lets go of it.
      if (state.pinned && !state.pinning && Math.abs(viewport.scrollTop - state.pinTop) > EDGE) state.pinned = null;
      this.measure();
    };
    // The reader takes over from a smooth scroll in progress.
    const takeOver = () => {
      this.live.seeking = false;
      this.live.pinning = false;
    };
    viewport.addEventListener('scroll', onScroll, { passive: true });
    viewport.addEventListener('scrollend', takeOver);
    viewport.addEventListener('wheel', takeOver, { passive: true });
    viewport.addEventListener('touchstart', takeOver, { passive: true });
    viewport.addEventListener('keydown', takeOver);
    return () => {
      mutations.disconnect();
      resize.disconnect();
      viewport.removeEventListener('scroll', onScroll);
      viewport.removeEventListener('scrollend', takeOver);
      viewport.removeEventListener('wheel', takeOver);
      viewport.removeEventListener('touchstart', takeOver);
      viewport.removeEventListener('keydown', takeOver);
    };
  }
}
