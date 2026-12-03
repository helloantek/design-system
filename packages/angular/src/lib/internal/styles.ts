import { effect } from '@angular/core';

/**
 * Writes `styles` at the start of the host's style attribute, before the element's own inline styles, the way ds-react
 * spreads `{ ...ownStyles, ...style }` (the markup then matches ds-react's). Call it in an injection context; it
 * rewrites the properties whenever the signals `styles` reads change. `undefined` values are left out.
 */
export function leadingStyles(host: HTMLElement, styles: () => Record<string, string | number | undefined>) {
  let written: string[] = [];
  effect(() => {
    const entries = Object.entries(styles()).filter((entry): entry is [string, string | number] => entry[1] !== undefined);
    // Nothing to write and nothing written before: leave the element as it is (no empty style attribute).
    if (!entries.length && !written.length) return;
    for (const name of written) host.style.removeProperty(name);
    written = entries.map(([name]) => name);
    const own = host.style.cssText;
    const lead = entries.map(([name, value]) => `${name}: ${value};`).join(' ');
    host.style.cssText = lead && own ? `${lead} ${own}` : lead || own;
    if (!host.style.cssText) host.removeAttribute('style');
  });
}
