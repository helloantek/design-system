// Stepper Form (Sort UI 2.0 Patterns, 6702:10018): the parts of a step-by-step setup both adapters need. The workspace
// address is built from the name and checked in place; invites count only the rows with an address; the review
// names the invites and the price counts every seat, the person who sets it up included.

/** The address for a name: lowercase letters, digits and single dashes ("Northwind Studio" → "northwind-studio"). */
export function slugify(text: string): string {
  return text
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** What is wrong with an address, if anything: `empty`, `format` (not lowercase letters, digits and dashes) or `taken`. */
export type SlugProblem = 'empty' | 'format' | 'taken';

export function slugProblem(slug: string, taken: readonly string[] = []): SlugProblem | null {
  if (!slug.trim()) return 'empty';
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) return 'format';
  return taken.includes(slug) ? 'taken' : null;
}

/** A free address close to a taken one: the name's own slug if it is free, else the slug with -2, -3… */
export function freeSlug(wanted: string, taken: readonly string[] = []): string {
  if (!taken.includes(wanted)) return wanted;
  for (let n = 2; ; n++) if (!taken.includes(`${wanted}-${n}`)) return `${wanted}-${n}`;
}

export interface InviteLike {
  email: string;
  role: string;
}

/** The invites that have an address (an empty last row is a place to type, not an invite). */
export function filledInvites<T extends InviteLike>(invites: readonly T[]): T[] {
  return invites.filter((i) => i.email.trim() !== '');
}

/** A first name from an address: "ana@northwind.co" → "Ana", "jonas.berg@…" → "Jonas". */
export function nameFromEmail(email: string): string {
  const local = email.trim().split('@')[0].split(/[._+-]/)[0];
  return local ? local[0].toUpperCase() + local.slice(1) : email;
}

/** Each filled invite as the review names it: the first name, and the role when it is not the default ("Ana (Admin)"). */
export function inviteNames(invites: readonly InviteLike[], defaultRole: string): string[] {
  return filledInvites(invites).map((i) => (i.role === defaultRole ? nameFromEmail(i.email) : `${nameFromEmail(i.email)} (${i.role})`));
}

/** The monthly price: every seat, the person who sets the workspace up included. */
export function seatPrice(perSeat: number, invites: readonly InviteLike[]): number {
  return perSeat * (filledInvites(invites).length + 1);
}
