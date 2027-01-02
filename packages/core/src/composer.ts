// The prompt box of an AI chat (Sort UI 2.0 AI Chat Composer, 1660:754, and the stage 13 patterns around it): which
// pieces of the prompt are tinted, what an @ or / under the caret asks for, which mentions a text holds, how a starter
// prompt types itself in, and the greeting over an empty chat.

/** How a tinted piece looks: `blue` is the composer's own /command, `muted` is text that is not final yet. */
export type ComposerTokenTone = 'blue' | 'neutral' | 'violet' | 'teal' | 'outline' | 'muted';

/** A piece of the prompt to tint, from `start` up to `end`. */
export interface ComposerTokenRange {
  start: number;
  end: number;
  /** Default `blue`. */
  tone?: ComposerTokenTone;
}

/** What to tint: a pattern (in blue), the pieces themselves, or `false` for nothing. */
export type ComposerTokens = RegExp | readonly ComposerTokenRange[] | false;

/** /commands at the start of a word. */
export const COMPOSER_COMMANDS = /(?<=^|\s)\/[\w.-]+/g;

/** A piece of the prompt as it is drawn; a tinted one has a `tone`. */
export interface ComposerPiece {
  start: number;
  text: string;
  tone?: ComposerTokenTone;
  /** A chip of several words, e.g. "@Maya Chen": its words, which are drawn closer together where the field's spaces are wider. */
  words?: string[];
}

/** The prompt cut into plain and tinted pieces. Ranges that overlap an earlier one, or fall outside the text, are left out. */
export function composerPieces(text: string, tokens: ComposerTokens): ComposerPiece[] {
  if (!text) return [];
  const ranges: ComposerTokenRange[] = [];
  if (tokens instanceof RegExp) {
    const re = new RegExp(tokens.source, tokens.flags.includes('g') ? tokens.flags : tokens.flags + 'g');
    for (const m of text.matchAll(re)) if (m[0]) ranges.push({ start: m.index ?? 0, end: (m.index ?? 0) + m[0].length });
  } else if (tokens) {
    ranges.push(...[...tokens].sort((a, b) => a.start - b.start));
  }
  const pieces: ComposerPiece[] = [];
  let last = 0;
  for (const { start, end, tone = 'blue' } of ranges) {
    const stop = Math.min(end, text.length);
    if (start < last || stop <= start) continue;
    if (start > last) pieces.push({ start: last, text: text.slice(last, start) });
    const piece: ComposerPiece = { start, text: text.slice(start, stop), tone };
    if (tone !== 'muted' && piece.text.includes(' ')) piece.words = piece.text.split(' ');
    pieces.push(piece);
    last = stop;
  }
  if (last < text.length) pieces.push({ start: last, text: text.slice(last) });
  return pieces;
}

/** Notes which chips of the drawn prompt run over a line end (`data-wrapped`): their words stay where the lines put them. */
export function noteWrappedTokens(backdrop: HTMLElement): void {
  for (const mark of backdrop.querySelectorAll<HTMLElement>('[style*="--token-spaces"]')) {
    mark.toggleAttribute('data-wrapped', mark.getClientRects().length > 1);
  }
}

const PHRASES = [
  [2, 6, 9, 7, 10, 6, 6, 8, 5, 8, 7, 3, 9, 6, 8, 9, 7, 10, 8, 5, 6, 4, 7, 8, 6, 2],
  [2, 5, 8, 6, 9, 9, 4, 7, 10, 8, 6, 9, 5, 3, 7, 8, 10, 7, 6, 9, 8, 5, 9, 7, 8],
].map((phrase) => phrase.map((level) => level / 10));
const PAUSE: number[] = Array(5).fill(0);

/** Figma's sample waveform, oldest first: silence, then two phrases with a pause between them (levels 0–1). */
export const SAMPLE_WAVEFORM: readonly number[] = [...Array<number>(30).fill(0), ...PHRASES[0], ...PAUSE, ...PHRASES[1]];

/** Level `n` of someone talking on and on, for demos without a microphone. */
export function sampleVoice(n: number): number {
  const talk = [...PHRASES[0], ...PAUSE, ...PHRASES[1], ...PAUSE];
  return talk[n % talk.length];
}

/** Which bars of a waveform are drawn as voice: those above 0.1, and a dip of one or two bars between them, so a word does not fall apart into dots. */
export function voicedBars(levels: readonly number[]): boolean[] {
  const loud = levels.map((level) => level > 0.1);
  return loud.map((on, i) => on || ((loud[i - 1] || loud[i - 2]) && (loud[i + 1] || (loud[i + 2] && loud[i - 1]))) || false);
}

/**
 * Slides a waveform one bar to the left, from where the last one left it, over the time since the last level (`since`,
 * ms), so levels that come in one by one move as one wave. Nothing with reduced motion or levels that come rarely.
 */
export function slideWaveform(wave: HTMLElement, since: number): void {
  if (!(since > 0 && since <= 500) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const [first, second] = wave.children;
  if (!first || !second) return;
  const step = second.getBoundingClientRect().left - first.getBoundingClientRect().left;
  for (const running of wave.getAnimations()) running.cancel();
  wave.animate({ transform: [`translateX(${step}px)`, 'none'] }, { duration: since, easing: 'linear' });
}

/** What a mention can bring in. */
export type MentionKind = 'person' | 'agent' | 'file' | 'command';

/** Something to mention, as far as the list and the text need it. */
export interface MentionItemLike {
  id: string;
  kind: MentionKind;
  /** "Maya Chen", "Q1-research.pdf"; a command without its slash, "summarize". */
  name: string;
}

/** What a pick puts in the text: "@Maya Chen", "Q1-research.pdf", "/summarize". */
export function mentionText(item: Pick<MentionItemLike, 'kind' | 'name'>): string {
  return item.kind === 'command' ? `/${item.name}` : item.kind === 'file' ? item.name : `@${item.name}`;
}

/** How each kind is tinted in the text. */
export const MENTION_TONES: Record<MentionKind, ComposerTokenTone> = { person: 'neutral', agent: 'violet', file: 'outline', command: 'teal' };

/** A mention in the text. */
export interface MentionChip<T extends MentionItemLike> {
  start: number;
  end: number;
  item: T;
}

const WORD = /[\p{L}\p{N}_]/u;

/**
 * The mentions a text holds, in order: every place that reads as one of `items` and stands on its own ("@Maya Chen",
 * not "@Maya Chenoweth"). The longest name wins. A mention that was edited no longer reads as one and becomes text.
 */
export function mentionChips<T extends MentionItemLike>(text: string, items: readonly T[]): MentionChip<T>[] {
  const byLength = items.map((item) => ({ item, token: mentionText(item) })).sort((a, b) => b.token.length - a.token.length);
  const chips: MentionChip<T>[] = [];
  for (const { item, token } of byLength) {
    if (!token) continue;
    for (let at = text.indexOf(token); at !== -1; at = text.indexOf(token, at + token.length)) {
      const end = at + token.length;
      if (at > 0 && !/[\s(]/.test(text[at - 1])) continue;
      if (end < text.length && WORD.test(text[end])) continue;
      if (chips.some((c) => at < c.end && end > c.start)) continue;
      chips.push({ start: at, end, item });
    }
  }
  return chips.sort((a, b) => a.start - b.start);
}

/** An @ or / being typed: which one, where it starts and what follows it up to the caret. */
export interface MentionTrigger {
  sign: '@' | '/';
  start: number;
  query: string;
}

/**
 * The @ or / the caret is in, or `null`: at the start or after a space, followed up to the caret by letters, digits,
 * dots, dashes or underscores. A caret right after a finished mention is not in one.
 */
export function mentionTrigger(text: string, caret: number, chips: readonly { start: number; end: number }[] = []): MentionTrigger | null {
  const at = Math.max(0, Math.min(caret, text.length));
  const match = /(?:^|\s)([@/])([\p{L}\p{N}._-]*)$/u.exec(text.slice(0, at));
  if (!match) return null;
  const start = at - match[2].length - 1;
  if (chips.some((c) => start >= c.start && start < c.end && at >= c.end)) return null;
  return { sign: match[1] as '@' | '/', start, query: match[2] };
}

const fold = (text: string) =>
  text
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase();

/** A heading of the list and the items under it. */
export interface MentionGroup<T extends MentionItemLike> {
  kind: MentionKind;
  items: T[];
}

/**
 * The list for a trigger: / asks for commands, @ for people, agents and files, in that order. An item stays when its
 * name, or a word in it, starts with the query (case and accents ignored). Kinds with nothing left are gone.
 */
export function mentionGroups<T extends MentionItemLike>(items: readonly T[], trigger: Pick<MentionTrigger, 'sign' | 'query'>): MentionGroup<T>[] {
  const kinds: MentionKind[] = trigger.sign === '/' ? ['command'] : ['person', 'agent', 'file'];
  const query = fold(trigger.query);
  const hit = (name: string) => {
    const folded = fold(name);
    return folded.startsWith(query) || folded.split(/[\s._-]+/).some((word) => word.startsWith(query));
  };
  return kinds.map((kind) => ({ kind, items: items.filter((i) => i.kind === kind && hit(i.name)) })).filter((g) => g.items.length > 0);
}

/**
 * The text with the trigger replaced by the pick and a space, and where the caret goes after it. Next to another mention
 * (`chips`) the space is doubled, which leaves room for the sides of both.
 */
export function insertMentionItem(text: string, trigger: MentionTrigger, item: Pick<MentionItemLike, 'kind' | 'name'>, chips: readonly { start: number; end: number }[] = []): { text: string; caret: number } {
  const end = trigger.start + 1 + trigger.query.length;
  const rest = text.slice(end).replace(/^ +/, '');
  const after = chips.some((c) => c.end === trigger.start - 1 && text[c.end] === ' ');
  const before = chips.some((c) => c.start === text.length - rest.length);
  const inserted = `${after ? ' ' : ''}${mentionText(item)}${before ? '  ' : ' '}`;
  return { text: text.slice(0, trigger.start) + inserted + rest, caret: trigger.start + inserted.length };
}

/** Backspace with the caret right after a mention: the text without it, or `null` when there is none to remove. */
export function removeMentionBefore(text: string, caret: number, chips: readonly { start: number; end: number }[]): { text: string; caret: number } | null {
  const chip = chips.find((c) => c.end === caret);
  return chip ? { text: text.slice(0, chip.start) + text.slice(chip.end), caret: chip.start } : null;
}

/** The part of the day a greeting names. Nights until 5 still count as the evening. */
export type DayPart = 'morning' | 'afternoon' | 'evening';

export function dayPart(date: Date): DayPart {
  const hour = date.getHours();
  return hour >= 5 && hour < 12 ? 'morning' : hour >= 12 && hour < 18 ? 'afternoon' : 'evening';
}

/** One more step of a prompt that types itself in: the next character, whole (an emoji is one). */
export function typeNext(prompt: string, typed: string): string {
  const next = [...prompt.slice(typed.length)][0] ?? '';
  return typed + next;
}
