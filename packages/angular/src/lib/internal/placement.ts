import { DestroyRef, afterRenderEffect, effect, inject, signal, untracked, type Signal } from '@angular/core';
import { computePlacement, type PopupSide } from '@helloantek/ds-core';

/**
 * Keeps an open popup (menu, panel, card, tooltip) inside the viewport, as ds-react's usePlacement does, with
 * ds-core's computePlacement for the maths. The popup hangs from its positioned wrapper with CSS; after each render
 * while it is open this measures it: a flip lays it out on the other side and measures again, otherwise it sets
 * `--popup-shift-x` / `--popup-shift-y` and, with `constrain`, `--popup-max-block-size` (keeping a list's scroll).
 * It measures again when the page scrolls (not the popup itself), the window resizes or the popup changes width.
 * Call in an injection context; returns the side the popup is on.
 */
export function popupPlacement(
  popup: () => HTMLElement | undefined,
  open: () => boolean,
  preferred: () => PopupSide,
  { flip = true, constrain = false }: { flip?: boolean; constrain?: boolean } = {},
): Signal<PopupSide> {
  const side = signal<PopupSide>(untracked(preferred));
  const pass = signal(0);
  let scroll: number | null = null;
  // The popup's width when it was last placed: a change from it (not from the first size the observer reports, which
  // may come after a late font already widened it) places it again.
  let placedWidth: number | null = null;

  // Back to the preferred side whenever the popup opens or closes or the preference changes (a closed popup is on its
  // preferred side, as in React: the input is not set yet when this is created).
  effect(() => {
    const wanted = preferred();
    if (!open()) scroll = null;
    side.set(wanted);
  });

  afterRenderEffect(() => {
    pass();
    const current = side();
    const el = popup();
    const anchor = el?.offsetParent;
    if (!open() || !el || !anchor) return;
    scroll ??= el.scrollTop;
    el.style.removeProperty('--popup-shift-x');
    el.style.removeProperty('--popup-shift-y');
    el.style.removeProperty('--popup-max-block-size');
    const viewport = { width: document.documentElement.clientWidth, height: document.documentElement.clientHeight };
    const placed = computePlacement({ anchor: anchor.getBoundingClientRect(), popup: el.getBoundingClientRect(), viewport, side: current, preferred: untracked(preferred), flip, constrain });
    if (placed.flipTo) {
      side.set(placed.flipTo);
      return;
    }
    if (placed.x) el.style.setProperty('--popup-shift-x', `${placed.x}px`);
    if (placed.y) el.style.setProperty('--popup-shift-y', `${placed.y}px`);
    if (placed.maxBlockSize !== undefined) el.style.setProperty('--popup-max-block-size', `${placed.maxBlockSize}px`);
    placedWidth = el.getBoundingClientRect().width;
    if (scroll !== null && el.scrollTop !== scroll) el.scrollTop = scroll;
    scroll = null;
  });

  // Again when the page scrolls or the window resizes while it is open.
  let frame = 0;
  const again = (event: Event) => {
    if (!open() || (event.target instanceof Node && popup()?.contains(event.target))) return;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      side.set(untracked(preferred));
      pass.update((n) => n + 1);
    });
  };
  window.addEventListener('resize', again);
  window.addEventListener('scroll', again, true);

  // Again when the popup's width changes while it is open (a Combobox list follows its filtered options), so a wider
  // popup is shifted back inside the viewport. Only the width: the height changes with the cap set above.
  effect((onCleanup) => {
    const el = popup();
    if (!open() || !el || typeof ResizeObserver === 'undefined') return;
    let resized = 0;
    const observer = new ResizeObserver(() => {
      if (placedWidth === null || Math.abs(el.getBoundingClientRect().width - placedWidth) < 0.5) return;
      cancelAnimationFrame(resized);
      resized = requestAnimationFrame(() => {
        side.set(untracked(preferred));
        pass.update((n) => n + 1);
      });
    });
    observer.observe(el);
    onCleanup(() => {
      cancelAnimationFrame(resized);
      observer.disconnect();
    });
  });

  inject(DestroyRef).onDestroy(() => {
    cancelAnimationFrame(frame);
    window.removeEventListener('resize', again);
    window.removeEventListener('scroll', again, true);
  });

  return side.asReadonly();
}
