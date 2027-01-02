// Artifact Panel (Sort UI 2.0 Patterns, stage 13): a document or a file of code the AI wrote, as lines, and which of
// them changed from the version before.
import { diffLines } from './diff.ts';

/** What the artifact is: a document (a little Markdown: headings, bullets, paragraphs) or code. */
export type ArtifactKind = 'document' | 'code';

export interface ArtifactLine {
  type: 'title' | 'heading' | 'item' | 'text' | 'code';
  /** The line without its Markdown mark ("# ", "- "). */
  text: string;
  /** Its number in the file, from 1. */
  number: number;
}

/**
 * The lines of an artifact as they are drawn. A document's `# ` is its title, `## ` (and deeper) a heading, `- ` or
 * `* ` a bullet, and empty lines are left out; code keeps every line as it is, but for one line break at the end.
 */
export function artifactLines(text: string, kind: ArtifactKind): ArtifactLine[] {
  const raw = text.replace(/\r\n?/g, '\n').replace(/\n$/, '');
  if (raw === '') return [];
  const lines = raw.split('\n');
  if (kind === 'code') return lines.map((line, i) => ({ type: 'code', text: line, number: i + 1 }));
  const out: ArtifactLine[] = [];
  lines.forEach((line, i) => {
    const plain = line.trim();
    if (plain === '') return;
    const [, mark, rest] = /^(#+|[-*])(?:\s+(.*))?$/.exec(plain) ?? [];
    const type = mark === undefined ? 'text' : mark === '#' ? 'title' : mark[0] === '#' ? 'heading' : 'item';
    out.push({ type, text: type === 'text' ? plain : (rest ?? ''), number: i + 1 });
  });
  return out;
}

/** Lines drawn together: bullets that follow each other are one list, any other line stands alone. */
export interface ArtifactBlock {
  list: boolean;
  /** Each line with its place among all lines. */
  lines: { line: ArtifactLine; index: number }[];
}

export function artifactBlocks(lines: readonly ArtifactLine[]): ArtifactBlock[] {
  const blocks: ArtifactBlock[] = [];
  lines.forEach((line, index) => {
    const last = blocks[blocks.length - 1];
    if (line.type === 'item' && last?.list) last.lines.push({ line, index });
    else blocks.push({ list: line.type === 'item', lines: [{ line, index }] });
  });
  return blocks;
}

export interface ArtifactChanges {
  /** For each line, whether it is new or reworded since the version before. */
  changed: boolean[];
  /** How many are. */
  count: number;
  /** How many lines of the version before have nothing in their place: a rewording removes none. */
  removed: number;
}

/** What changed in `lines` from `before` (the version before). Without one, nothing did. */
export function artifactChanges(lines: readonly ArtifactLine[], before: readonly ArtifactLine[] | undefined): ArtifactChanges {
  const changed = lines.map(() => false);
  if (!before) return { changed, count: 0, removed: 0 };
  const key = (all: readonly ArtifactLine[]) => all.map((l) => `${l.type} ${l.text}`).join('\n');
  let out = 0;
  // An empty side is no lines, not one empty line.
  const rows = !before.length ? lines.map((_, i) => ({ type: 'added', newNumber: i + 1 })) : !lines.length ? before.map(() => ({ type: 'removed', newNumber: undefined })) : diffLines(key(before), key(lines));
  for (const row of rows) {
    if (row.type === 'added') changed[row.newNumber! - 1] = true;
    else if (row.type === 'removed') out++;
  }
  const count = changed.filter(Boolean).length;
  return { changed, count, removed: Math.max(0, out - count) };
}

/** Saves `text` as a file called `name` (the browser's download). */
export function saveTextFile(name: string, text: string): void {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Whether a pane follows the text written into it, and where it last scrolled to. */
export interface TextFollow {
  on: boolean;
  top: number;
}

/** How close to the end (in px) still counts as following the text. */
const END = 24;

/** More text has arrived: scroll to its end, unless the pane was scrolled up since (its `scroll` event may still be on its way). */
export function followText(pane: HTMLElement, follow: TextFollow): void {
  if (pane.scrollTop < follow.top - 1) follow.on = false;
  if (!follow.on) return;
  pane.scrollTop = pane.scrollHeight;
  follow.top = pane.scrollTop;
}

/** On the pane's `scroll`: scrolling up stops the following, coming back to the end picks it up. */
export function followScrolled(pane: HTMLElement, follow: TextFollow): void {
  follow.on = pane.scrollHeight - pane.scrollTop - pane.clientHeight <= END;
  follow.top = pane.scrollTop;
}
