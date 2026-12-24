import { parseEditCommand, type CommentsTab } from '@helloantek/ds-core';
import { useState } from 'react';
import { CommentsPanel, type PanelComment } from './CommentsPanel';

// Figma's Comments Panel sample (6752:12729): the comments on a pricing page. One component drives every state, so the
// stories, the visual check and the Angular build show the same panel.

export const RENAME: PanelComment = { id: 'rename', author: { name: 'Mara Lindqvist', initials: 'ML' }, time: '2 min ago', text: 'Rename every “customers” to “members” on the pricing page.', edit: true };
export const DISCOUNT: PanelComment = { id: 'discount', author: { name: 'Jonas Weber', initials: 'JW' }, time: '5 min ago', text: 'Should we mention the launch discount in the hero too?' };
export const ILLUSTRATIONS: PanelComment = { id: 'illustrations', author: { name: 'Lena Hart', initials: 'LH' }, time: '11 min ago', text: 'The new illustrations look great on mobile.', resolvedBy: 'Jonas' };
export const FAQ: PanelComment = { id: 'faq', author: { name: 'Theo Brandt', initials: 'TB' }, time: '18 min ago', text: 'Shorten every FAQ answer to two sentences.', edit: true };

/** How many changes each edit makes when it runs. */
const CHANGES: Record<string, number> = { rename: 12, faq: 9 };

export interface PricingCommentsProps {
  /** Figma's state: every comment, the Edits tab with one running and one applied, or an empty Questions tab. */
  start?: 'all' | 'edits' | 'empty';
}

/** The panel of every state; it answers: switch tabs, run an edit, undo it, add a comment. */
export function PricingComments({ start = 'all' }: PricingCommentsProps) {
  const [comments, setComments] = useState<PanelComment[]>(
    start === 'edits'
      ? [{ ...RENAME, status: 'applied', changes: CHANGES.rename }, { ...DISCOUNT }, { ...ILLUSTRATIONS }, { ...FAQ, status: 'running' }]
      : start === 'empty'
        ? [RENAME, FAQ]
        : [RENAME, DISCOUNT, ILLUSTRATIONS, FAQ],
  );
  const [tab, setTab] = useState<CommentsTab>(start === 'edits' ? 'edits' : start === 'empty' ? 'questions' : 'all');
  const update = (id: string, part: Partial<PanelComment>) => setComments(comments.map((c) => (c.id === id ? { ...c, ...part } : c)));
  // A run finishes at once here (stories have no clock); a running edit is Figma's Edits state.
  const run = (id: string) => update(id, { status: 'applied', changes: CHANGES[id] ?? 1 });
  const undo = (id: string) => update(id, { status: undefined, changes: undefined });
  const send = (text: string) => {
    const { edit, text: body } = parseEditCommand(text);
    setComments([{ id: `new-${comments.length}`, author: { name: 'You', initials: 'YO' }, time: 'now', text: body || text, edit }, ...comments]);
  };
  return <CommentsPanel comments={comments} tab={tab} onTabChange={setTab} onRun={run} onUndo={undo} onFilter={() => undefined} onClose={() => undefined} onSend={send} />;
}
