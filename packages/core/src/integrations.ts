// Integration Picker (Sort UI 2.0 Patterns, 6734:12138) and Integration Settings (6736:12241): the parts both adapters
// need. Which services a search finds and in what order, how many are connected, and what is wrong with an address.

export interface IntegrationLike {
  id: string;
  name: string;
  /** What it is for: "Docs & wiki". */
  category?: string;
  /** Other words that find it. */
  keywords?: readonly string[];
  connected?: boolean;
}

/** The picker's list: what the search finds, connected services first, each part in the order given. */
export function integrationGroups<T extends IntegrationLike>(items: readonly T[], query = ''): { connected: T[]; available: T[] } {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const found = items.filter((item) => {
    const text = [item.name, item.category, ...(item.keywords ?? [])].join(' ').toLowerCase();
    return words.every((word) => text.includes(word));
  });
  return { connected: found.filter((i) => i.connected), available: found.filter((i) => !i.connected) };
}

/** The service in focus: the one asked for while it is listed, otherwise the first; `null` when nothing is. */
export function integrationInFocus<T extends IntegrationLike>(rows: readonly T[], id: string | null | undefined): T | null {
  return rows.find((r) => r.id === id) ?? rows[0] ?? null;
}

/** Where a key moves the focus (ArrowUp, ArrowDown; the ends stop), or `null` when the key does not move it. */
export function integrationMove(rows: readonly IntegrationLike[], id: string | null | undefined, key: string): string | null {
  if (!rows.length) return null;
  const at = Math.max(0, rows.findIndex((r) => r.id === id));
  if (key === 'ArrowDown') return rows[Math.min(rows.length - 1, at + 1)].id;
  if (key === 'ArrowUp') return rows[Math.max(0, at - 1)].id;
  return null;
}

/** What is wrong with an address typed without its scheme ("acme.slack.com"), or `null`. */
export type AddressProblem = 'empty' | 'spaces' | 'characters' | 'domain';

export function addressProblem(address: string, domain?: string): AddressProblem | null {
  const value = address.trim().toLowerCase();
  if (!value) return 'empty';
  if (/\s/.test(value)) return 'spaces';
  if (!/^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)*$/.test(value)) return 'characters';
  if (domain ? !value.endsWith(`.${domain}`) : !value.includes('.')) return 'domain';
  return null;
}

/** An address to offer for a wrong one: "acme slack" on slack.com → "acme-slack.slack.com" (`null` with nothing to go on). */
export function suggestAddress(address: string, domain: string): string | null {
  let name = address.trim().toLowerCase().replace(/^[a-z]+:\/\//, '').replace(/\/.*$/, '');
  if (name.endsWith(`.${domain}`)) name = name.slice(0, -domain.length - 1);
  name = name.replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  return name ? `${name}.${domain}` : null;
}

/** A key as it is shown after the first time: its prefix, twelve dots and its last four characters. */
export function maskKey(key: string): string {
  const prefix = /^[a-z0-9]+-/i.exec(key)?.[0] ?? '';
  return `${prefix}${'•'.repeat(12)}${key.length >= prefix.length + 8 ? key.slice(-4) : ''}`;
}

/** Whether any setting differs from the saved ones (the save bar shows then). */
export function settingsChanged<T extends object>(saved: T, draft: T): boolean {
  return (Object.keys(draft) as (keyof T)[]).some((key) => !Object.is(saved[key], draft[key]));
}
