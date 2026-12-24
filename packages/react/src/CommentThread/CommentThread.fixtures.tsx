import { useState } from 'react';
import { CommentThread, type CommentPerson, type CommentThreadMessage } from './CommentThread';

// Figma's Comment Thread sample (6749:12545): Lena asks Atlas to rename a word on the pricing page. One component
// drives every state, so the stories, the visual check and the Angular build show the same card.

export const THREAD_PEOPLE: CommentPerson[] = [
  { id: 'atlas', name: 'Atlas', assistant: true, role: 'Assistant – can make the edit' },
  { id: 'lena', name: 'Lena Lindqvist', initials: 'LL', role: 'Product' },
];

export const ASK: CommentThreadMessage = { id: 'ask', author: 'lena', badge: '/edit', time: '3 min ago', text: 'Rename every “customers” to “members” on the pricing page.' };
export const WORKING: CommentThreadMessage = { id: 'answer', author: 'atlas', time: 'now', working: 'Editing the pricing page…' };
export const DONE: CommentThreadMessage = {
  id: 'answer',
  author: 'atlas',
  time: '1 min ago',
  result: { title: 'Edit completed', changes: ['Renamed 12 mentions in 3 sections', 'Kept “customer support” as it is', 'Left the legal pages untouched'] },
};

export interface PricingThreadProps {
  /** Figma's state: Atlas at work, done (folded), done and opened, or someone typing @At. */
  start?: 'working' | 'done' | 'opened' | 'mention';
}

/** The thread of every state; it answers: send a reply, ask @Atlas, open the result, undo it, resolve. */
export function PricingThread({ start = 'done' }: PricingThreadProps) {
  const [messages, setMessages] = useState<CommentThreadMessage[]>([ASK, start === 'working' ? WORKING : DONE]);
  const [resolved, setResolved] = useState(false);
  const send = (text: string) => {
    const n = messages.length;
    const next: CommentThreadMessage[] = [...messages, { id: `reply-${n}`, author: 'lena', time: 'now', text }];
    if (/@Atlas\b/.test(text)) next.push({ id: `answer-${n}`, author: 'atlas', time: 'now', working: 'On it…' });
    setMessages(next);
  };
  const undo = (id: string) => setMessages(messages.map((m) => (m.id === id ? { id: m.id, author: m.author, time: 'now', text: 'Undid the edit: the pricing page is as it was.' } : m)));
  return (
    <CommentThread
      people={THREAD_PEOPLE}
      messages={messages}
      resolved={resolved}
      onResolvedChange={setResolved}
      onClose={() => undefined}
      defaultOpen={start === 'opened' ? ['answer'] : []}
      onUndo={undo}
      defaultDraft={start === 'mention' ? '@At' : ''}
      autoFocus={start === 'mention'}
      onSend={send}
    />
  );
}
