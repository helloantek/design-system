import { signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { DsCommentThread, type CommentPerson, type CommentThreadMessage } from './comment-thread';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6749-12545';

const meta = {
  title: 'Patterns/Comment Thread',
  decorators: [moduleMetadata({ imports: [DsCommentThread] })],
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Comment Thread** ([open in Figma](${FIGMA_URL})) for Angular: \`<section dsCommentThread>\` with the same markup and \`ds-comment-thread\` classes as the React CommentThread. Give it the \`[people]\` (an \`assistant\` gets its tile and an Assistant badge) and the \`[messages]\`, oldest first: a \`badge\` (/edit), an assistant at \`working\`, or its \`result\` that folds open (\`[(open)]\`) to the changes, with Undo edit (\`(undo)\`). Typing @ in the reply (\`[(draft)]\`) suggests who to ask; \`(send)\` gets the reply, \`[(resolved)]\` is Resolve, \`(close)\` the ×.`,
      },
    },
  },
} satisfies Meta;

export default meta;

// Figma's Comment Thread sample (6749:12545); the React stories' fixtures.
const PEOPLE: CommentPerson[] = [
  { id: 'atlas', name: 'Atlas', assistant: true, role: 'Assistant – can make the edit' },
  { id: 'lena', name: 'Lena Lindqvist', initials: 'LL', role: 'Product' },
];
const ASK: CommentThreadMessage = { id: 'ask', author: 'lena', badge: '/edit', time: '3 min ago', text: 'Rename every “customers” to “members” on the pricing page.' };
const WORKING: CommentThreadMessage = { id: 'answer', author: 'atlas', time: 'now', working: 'Editing the pricing page…' };
const DONE: CommentThreadMessage = {
  id: 'answer',
  author: 'atlas',
  time: '1 min ago',
  result: { title: 'Edit completed', changes: ['Renamed 12 mentions in 3 sections', 'Kept “customer support” as it is', 'Left the legal pages untouched'] },
};

type Start = 'working' | 'done' | 'opened' | 'mention';

/** The React stories' PricingThread: one thread that answers in every state. */
class PricingThread {
  readonly people = PEOPLE;
  readonly messages = signal<CommentThreadMessage[]>([]);
  readonly resolved = signal(false);
  readonly open = signal<string[]>([]);
  readonly draft = signal('');
  readonly focus: boolean;

  constructor(start: Start = 'done') {
    this.messages.set([ASK, start === 'working' ? WORKING : DONE]);
    this.open.set(start === 'opened' ? ['answer'] : []);
    this.draft.set(start === 'mention' ? '@At' : '');
    this.focus = start === 'mention';
  }

  send(text: string) {
    const messages = this.messages();
    const n = messages.length;
    const next: CommentThreadMessage[] = [...messages, { id: `reply-${n}`, author: 'lena', time: 'now', text }];
    if (/@Atlas\b/.test(text)) next.push({ id: `answer-${n}`, author: 'atlas', time: 'now', working: 'On it…' });
    this.messages.set(next);
  }

  undo(id: string) {
    this.messages.set(this.messages().map((m) => (m.id === id ? { id: m.id, author: m.author, time: 'now', text: 'Undid the edit: the pricing page is as it was.' } : m)));
  }
}

/** The thread of the story's prop `s` (a PricingThread). */
const thread = (s: string) =>
  `<section dsCommentThread [people]="${s}.people" [messages]="${s}.messages()" [(resolved)]="${s}.resolved" [(open)]="${s}.open" [(draft)]="${s}.draft" [autofocus]="${s}.focus" (send)="${s}.send($event)" (undo)="${s}.undo($event)"></section>`;
const story = (start?: Start): StoryObj => ({
  render: () => ({ props: { s: new PricingThread(start) }, template: `<div style="width: 400px;">${thread('s')}</div>` }),
});

/** Reply, ask @Atlas, open the result and undo it, resolve the thread. */
export const Playground = story();

/** Figma's Asked: the assistant is at work. */
export const Working = story('working');

/** Figma's Done: one line that opens. */
export const Done = story('done');

/** Figma's Opened: what changed, and Undo. */
export const Opened = story('opened');

/** Figma's Typing @: who can answer. */
export const Mention = story('mention');

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    props: { a: new PricingThread('working'), b: new PricingThread('opened'), c: new PricingThread('working'), d: new PricingThread('opened') },
    template: `<div style="display: grid;">
      ${[['light', 'a', 'b'], ['dark', 'c', 'd']]
        .map(
          ([scheme, left, right]) => `<div data-ds-brand="theme-1" data-ds-scheme="${scheme}" style="background: var(--ds-background); padding: 24px; display: grid; grid-template-columns: repeat(2, 400px); gap: 40px; align-items: start;">
        ${thread(left)}
        ${thread(right)}
      </div>`,
        )
        .join('')}
    </div>`,
  }),
};
