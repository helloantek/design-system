// Chat (Sort UI 2.0 Patterns, stage 13): the parts both adapters need. How a chat history groups and filters, which
// part of a title a search matched, whether an edited message can be sent, and whether two answers are ready to pick.

/** A chat in the history, as far as grouping and search need it. */
export interface ConversationLike {
  id: string;
  title: string;
  /** Pinned chats come first, under their own heading. */
  pinned?: boolean;
  /** The day it belongs to: "Today", "Yesterday", "Previous 7 days". Chats of one group stay together. */
  group?: string;
}

/** A heading and the chats under it, in the order they are drawn. */
export interface ConversationGroup<T extends ConversationLike> {
  label: string;
  chats: T[];
}

/**
 * The history as it is drawn: pinned chats first (under `pinnedLabel`), then the rest by `group` in the order the
 * groups first appear. A chat without a group goes under `otherLabel`.
 */
export function conversationGroups<T extends ConversationLike>(chats: readonly T[], pinnedLabel = 'Pinned', otherLabel = 'Earlier'): ConversationGroup<T>[] {
  const groups: ConversationGroup<T>[] = [];
  const pinned = chats.filter((c) => c.pinned);
  if (pinned.length) groups.push({ label: pinnedLabel, chats: pinned });
  for (const chat of chats) {
    if (chat.pinned) continue;
    const label = chat.group ?? otherLabel;
    let group = groups.find((g, i) => g.label === label && !(i === 0 && pinned.length));
    if (!group) groups.push((group = { label, chats: [] }));
    group.chats.push(chat);
  }
  return groups;
}

/** The chats whose title holds every word of `query` (case and accents ignored), in their order. */
export function conversationMatches<T extends ConversationLike>(chats: readonly T[], query: string): T[] {
  const words = fold(query).split(/\s+/).filter(Boolean);
  if (!words.length) return chats.slice();
  return chats.filter((c) => {
    const title = fold(c.title);
    return words.every((w) => title.includes(w));
  });
}

/** A piece of a title: `match` pieces are the words the search found (drawn Medium). */
export interface TitlePiece {
  text: string;
  match: boolean;
}

/** A title split into pieces around every place a word of `query` is found. Without a query it is one piece. */
export function titlePieces(title: string, query: string): TitlePiece[] {
  const words = fold(query).split(/\s+/).filter(Boolean);
  const folded = fold(title);
  const marks = new Array<boolean>(title.length).fill(false);
  for (const word of words) {
    for (let at = folded.indexOf(word); at !== -1; at = folded.indexOf(word, at + word.length)) marks.fill(true, at, at + word.length);
  }
  const pieces: TitlePiece[] = [];
  for (let i = 0; i < title.length; i++) {
    const last = pieces[pieces.length - 1];
    if (last && last.match === marks[i]) last.text += title[i];
    else pieces.push({ text: title[i], match: marks[i] });
  }
  return pieces.length ? pieces : [{ text: title, match: false }];
}

// Lower case without accents, one character per character (so indexes stay those of the title).
const fold = (text: string) =>
  text
    .split('')
    .map((ch) => ch.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()[0] ?? ch)
    .join('');

/** Seconds left of an undo window that ends at `deadline` (ms), rounded up: 5, 4, … 1, then 0 (it is over). */
export const undoSecondsLeft = (deadline: number, now: number) => Math.max(0, Math.ceil((deadline - now) / 1000));

/** Whether an edited message can be sent as a new version: it has text, and the text is not the one sent before. */
export const editChanged = (sent: string, draft: string) => draft.trim() !== '' && draft.trim() !== sent.trim();

/** What an answer to pick from is doing: thinking (nothing yet), writing (text arrives) or done. */
export type VariantState = 'thinking' | 'writing' | 'done';

/** Whether the pick can be made: every answer is done. */
export const variantsReady = (states: readonly VariantState[]) => states.length > 0 && states.every((s) => s === 'done');
