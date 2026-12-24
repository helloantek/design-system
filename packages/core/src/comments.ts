// Comment Thread (Sort UI 2.0 Patterns, 6749:12545) and Comments Panel (6752:12729): the parts both adapters need.
// Who an @ in the reply asks for and how picking someone fills it in, and which comments a tab of the panel shows.

/** An @ being typed: where it starts in the text and what follows it so far. */
export interface MentionQuery {
  /** The index of the @. */
  start: number;
  /** The letters after it, up to the caret: "At". */
  query: string;
}

/**
 * The @ the caret is in, or `null`: an @ at the start or after a space, followed up to the caret by letters, digits,
 * dots, dashes or underscores (an email address, "lena@acme.com", is not a mention).
 */
export function mentionQuery(text: string, caret: number = text.length): MentionQuery | null {
  const before = text.slice(0, Math.max(0, Math.min(caret, text.length)));
  const match = /(^|\s)@([\p{L}\p{N}._-]*)$/u.exec(before);
  if (!match) return null;
  return { start: before.length - match[2].length - 1, query: match[2] };
}

/** Whether a name answers to what was typed after the @: one of its words starts with it (case does not count). */
export function mentionMatches(name: string, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const lower = name.toLowerCase();
  return lower.startsWith(q) || lower.split(/\s+/).some((word) => word.startsWith(q));
}

/**
 * The people to suggest, in order: those whose name answers to the query first, then the rest of the thread (they
 * can still be asked), each part in the order given.
 */
export function mentionOptions<T extends { name: string }>(people: readonly T[], query: string): T[] {
  const hits = people.filter((p) => mentionMatches(p.name, query));
  return [...hits, ...people.filter((p) => !hits.includes(p))];
}

/** The reply with the @ under the caret replaced by `@Name ` and where the caret goes after it. */
export function insertMention(text: string, mention: MentionQuery, caret: number, name: string): { text: string; caret: number } {
  const end = Math.max(mention.start + 1 + mention.query.length, Math.min(caret, text.length));
  const after = text.slice(end).replace(/^\s+/, '');
  const inserted = `@${name} `;
  return { text: text.slice(0, mention.start) + inserted + after, caret: mention.start + inserted.length };
}

/** Where ArrowUp and ArrowDown move the highlight in a list of `count` (round the ends), or `null` for other keys. */
export function mentionMove(count: number, active: number, key: string): number | null {
  if (count === 0) return null;
  if (key === 'ArrowDown') return (active + 1) % count;
  if (key === 'ArrowUp') return (active - 1 + count) % count;
  if (key === 'Home') return 0;
  if (key === 'End') return count - 1;
  return null;
}

/** The panel's tabs: every comment, the questions (comments that are not /edit) or the /edit comments. */
export type CommentsTab = 'all' | 'questions' | 'edits';

/** What the panel needs to know about a comment. */
export interface PanelCommentLike {
  /** An /edit comment: the assistant can run it. */
  edit?: boolean;
  /** An edit that runs (`running`) or ran (`applied`); an edit without one waits to be run. */
  status?: 'running' | 'applied';
}

/** The comments a tab shows, in the order given (newest first). */
export function commentsInTab<T extends PanelCommentLike>(comments: readonly T[], tab: CommentsTab): T[] {
  if (tab === 'questions') return comments.filter((c) => !c.edit);
  if (tab === 'edits') return comments.filter((c) => c.edit);
  return [...comments];
}

/** How many edits still wait: /edit comments not applied yet (running ones count, they are not done). */
export function editsWaiting(comments: readonly PanelCommentLike[]): number {
  return comments.filter((c) => c.edit && c.status !== 'applied').length;
}

/** Whether a new comment is an /edit: it starts with `/edit`. Returns the text without it. */
export function parseEditCommand(text: string): { edit: boolean; text: string } {
  const match = /^\s*\/edit(?:\s+|$)/i.exec(text);
  return match ? { edit: true, text: text.slice(match[0].length).trim() } : { edit: false, text: text.trim() };
}
