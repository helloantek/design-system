// Small DOM helpers with no framework.

const scrolls = (el: HTMLElement) => /(auto|scroll)/.test(getComputedStyle(el).overflowY) && el.scrollHeight > el.clientHeight;

/**
 * Brings a list's active item into view by scrolling only the list it sits in, never the page: `scrollIntoView`
 * would also scroll the window (and every scrolling ancestor) when the list itself is below the fold.
 */
export function revealInList(item: HTMLElement | null | undefined) {
  if (!item) return;
  let list = item.parentElement;
  while (list && list !== document.body && !scrolls(list)) list = list.parentElement;
  if (!list || list === document.body) return;
  const box = list.getBoundingClientRect();
  const rect = item.getBoundingClientRect();
  if (rect.top < box.top) list.scrollTop -= box.top - rect.top;
  else if (rect.bottom > box.bottom) list.scrollTop += rect.bottom - box.bottom;
}

/**
 * Calls `left` once the focus has moved from `el` to somewhere else in the page (not when the window loses it). While a
 * pointer is down it waits for the click, so that what `left` removes does not move the button being pressed. Returns
 * the cleanup.
 */
export function onLeave(el: HTMLElement, left: () => void): () => void {
  const doc = el.ownerDocument;
  let down = false;
  let on = true;
  const settle = () => setTimeout(() => on && !down && doc.activeElement !== el && left());
  const press = () => {
    down = true;
  };
  const release = () => {
    down = false;
    settle();
  };
  el.addEventListener('focusout', settle);
  doc.addEventListener('pointerdown', press, true);
  doc.addEventListener('pointerup', release, true);
  doc.addEventListener('pointercancel', release, true);
  return () => {
    on = false;
    el.removeEventListener('focusout', settle);
    doc.removeEventListener('pointerdown', press, true);
    doc.removeEventListener('pointerup', release, true);
    doc.removeEventListener('pointercancel', release, true);
  };
}
