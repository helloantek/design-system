// Pinned Context (Sort UI 2.0 Patterns, stage 13): facts kept above a conversation, and the facts a message offers.

/** A fact a message offers as a chip. */
export interface PinFact {
  id: string;
  /** On the chip: "Budget €900". */
  label: string;
  /** What the pin says, when it is not the label: "Budget is €900". */
  text?: string;
}

/** A pinned fact. One that came from a message has that fact's id. */
export interface ContextPin {
  id: string;
  text: string;
  /** How many replies used it. */
  uses: number;
}

/** The pins after a fact's chip is pressed: pinned on top, or unpinned when it was there. */
export function togglePin(pins: readonly ContextPin[], fact: PinFact): ContextPin[] {
  return pins.some((p) => p.id === fact.id) ? unpin(pins, fact.id) : [{ id: fact.id, text: fact.text ?? fact.label, uses: 0 }, ...pins];
}

export function unpin(pins: readonly ContextPin[], id: string): ContextPin[] {
  return pins.filter((p) => p.id !== id);
}

/** The pins after one is edited. An empty text, or the same one, changes nothing (and returns `pins` itself). */
export function editPin(pins: ContextPin[], id: string, text: string): ContextPin[] {
  const next = text.trim();
  if (next === '' || !pins.some((p) => p.id === id && p.text !== next)) return pins;
  return pins.map((p) => (p.id === id ? { ...p, text: next } : p));
}

/** Moves `el` (positioned, to pass over the rest) in from where `from` was (a chip's box, a row's), so a fact is seen to travel. Nothing with reduced motion. */
export function flyFrom(el: HTMLElement | null | undefined, from: { left: number; top: number } | null | undefined): void {
  if (!el || !from || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const to = el.getBoundingClientRect();
  el.animate(
    [
      { transform: `translate(${from.left - to.left}px, ${from.top - to.top}px)`, opacity: 0.6, zIndex: 1 },
      { transform: 'none', opacity: 1, zIndex: 1 },
    ],
    { duration: 300, easing: 'cubic-bezier(0, 0, 0.2, 1)' },
  );
}
