import { RiClaudeFill } from '@remixicon/react';
import { useEffect, useState } from 'react';
import { ResponseVariants, type ResponseVariant } from './ResponseVariants';

// Figma's Response Variants sample (8477:20305): two ways to change a daily standup.

export const MESSAGE = 'How should we change our daily standup?';

export const FIRST = 'Move the standup to 9:30 and keep it to 15 minutes. Post blockers in the channel before it starts, so the call is only for what needs talking through.';
export const SECOND = 'Keep 9:00 but make it async three days a week: everyone writes yesterday, today and blockers in the thread by 9:15, and the call happens Tuesday and Thursday only.';

export const VARIANTS: ResponseVariant[] = [
  { id: 'a', state: 'done', text: FIRST },
  { id: 'b', state: 'done', text: SECOND },
];

export type ResponseVariantsMoment = 'writing' | 'undecided' | 'picked';

/** Figma's states, as they are drawn (Narrow is Undecided in a 380 px box). */
export function Variants({ moment = 'undecided' }: { moment?: ResponseVariantsMoment }) {
  const variants: ResponseVariant[] =
    moment === 'writing'
      ? [
          { id: 'a', state: 'writing', text: 'Move the standup to 9:30 and keep it to 15 minutes. Post block…' },
          { id: 'b', state: 'thinking' },
        ]
      : VARIANTS;
  return <ResponseVariants message={MESSAGE} variants={variants} defaultPicked={moment === 'picked' ? 'b' : null} assistant="Claude" assistantIcon={<RiClaudeFill />} />;
}

/** Both answers think, then write word by word; the pick opens once both are done. */
export function LiveResponseVariants({ stepMs = 60 }: { stepMs?: number }) {
  const [words, setWords] = useState(-12);
  const first = FIRST.split(' ');
  const second = SECOND.split(' ');
  const total = Math.max(first.length, second.length + 6);
  useEffect(() => {
    if (words >= total) return;
    const t = setTimeout(() => setWords((w) => w + 1), stepMs);
    return () => clearTimeout(t);
  }, [words, total, stepMs]);

  const variant = (id: string, all: string[], n: number): ResponseVariant =>
    n <= 0 ? { id, state: 'thinking' } : n >= all.length ? { id, state: 'done', text: all.join(' ') } : { id, state: 'writing', text: `${all.slice(0, n).join(' ')}…` };

  return <ResponseVariants message={MESSAGE} variants={[variant('a', first, words), variant('b', second, words - 6)]} assistant="Claude" assistantIcon={<RiClaudeFill />} />;
}
