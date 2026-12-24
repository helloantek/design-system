import { signal } from '@angular/core';
import { parseEditCommand, type CommentsTab } from '@helloantek/ds-core';
import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { DsCommentsPanel, type PanelComment } from './comments-panel';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6752-12729';

const meta = {
  title: 'Patterns/Comments Panel',
  decorators: [moduleMetadata({ imports: [DsCommentsPanel] })],
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Comments Panel** ([open in Figma](${FIGMA_URL})) for Angular: \`<section dsCommentsPanel>\` with the same markup and \`ds-comments-panel\` classes as the React CommentsPanel. Give it the \`[comments]\`, newest first; \`[(tab)]\` is All, Questions or Edits (the count says how many edits wait). An /edit comment emits \`(run)\`; running it says the assistant is editing, applied what it changed, with \`(undo)\`. A \`resolvedBy\` comment fades back. The composer emits \`(send)\`; \`(filter)\` and \`(close)\` are the header's buttons.`,
      },
    },
  },
} satisfies Meta;

export default meta;

// Figma's Comments Panel sample (6752:12729); the React stories' fixtures.
const RENAME: PanelComment = { id: 'rename', author: { name: 'Mara Lindqvist', initials: 'ML' }, time: '2 min ago', text: 'Rename every “customers” to “members” on the pricing page.', edit: true };
const DISCOUNT: PanelComment = { id: 'discount', author: { name: 'Jonas Weber', initials: 'JW' }, time: '5 min ago', text: 'Should we mention the launch discount in the hero too?' };
const ILLUSTRATIONS: PanelComment = { id: 'illustrations', author: { name: 'Lena Hart', initials: 'LH' }, time: '11 min ago', text: 'The new illustrations look great on mobile.', resolvedBy: 'Jonas' };
const FAQ: PanelComment = { id: 'faq', author: { name: 'Theo Brandt', initials: 'TB' }, time: '18 min ago', text: 'Shorten every FAQ answer to two sentences.', edit: true };
const CHANGES: Record<string, number> = { rename: 12, faq: 9 };

type Start = 'all' | 'edits' | 'empty';

/** The React stories' PricingComments: one panel that answers in every state. */
class PricingComments {
  readonly comments = signal<PanelComment[]>([]);
  readonly tab = signal<CommentsTab>('all');

  constructor(start: Start = 'all') {
    this.comments.set(
      start === 'edits'
        ? [{ ...RENAME, status: 'applied', changes: CHANGES['rename'] }, { ...DISCOUNT }, { ...ILLUSTRATIONS }, { ...FAQ, status: 'running' }]
        : start === 'empty'
          ? [RENAME, FAQ]
          : [RENAME, DISCOUNT, ILLUSTRATIONS, FAQ],
    );
    this.tab.set(start === 'edits' ? 'edits' : start === 'empty' ? 'questions' : 'all');
  }

  update(id: string, part: Partial<PanelComment>) {
    this.comments.set(this.comments().map((c) => (c.id === id ? { ...c, ...part } : c)));
  }

  // A run finishes at once here (stories have no clock); a running edit is Figma's Edits state.
  run(id: string) {
    this.update(id, { status: 'applied', changes: CHANGES[id] ?? 1 });
  }

  undo(id: string) {
    this.update(id, { status: undefined, changes: undefined });
  }

  send(text: string) {
    const { edit, text: body } = parseEditCommand(text);
    this.comments.set([{ id: `new-${this.comments().length}`, author: { name: 'You', initials: 'YO' }, time: 'now', text: body || text, edit }, ...this.comments()]);
  }
}

/** The panel of the story's prop `s` (a PricingComments). */
const panel = (s: string) =>
  `<section dsCommentsPanel [comments]="${s}.comments()" [(tab)]="${s}.tab" (run)="${s}.run($event)" (undo)="${s}.undo($event)" (send)="${s}.send($event)"></section>`;
const story = (start?: Start): StoryObj => ({
  render: () => ({ props: { s: new PricingComments(start) }, template: `<div style="width: 380px;">${panel('s')}</div>` }),
});

/** Switch tabs, run an edit and undo it, add a comment (start one with /edit). */
export const Playground = story();

/** Figma's All: questions and edits, newest on top. */
export const All = story('all');

/** Figma's Edits: one running, one applied with Undo. */
export const Edits = story('edits');

/** Figma's Empty tab: says what will land here. */
export const EmptyTab = story('empty');

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    props: { a: new PricingComments('all'), b: new PricingComments('edits'), c: new PricingComments('all'), d: new PricingComments('edits') },
    template: `<div style="display: grid;">
      ${[['light', 'a', 'b'], ['dark', 'c', 'd']]
        .map(
          ([scheme, left, right]) => `<div data-ds-brand="theme-1" data-ds-scheme="${scheme}" style="background: var(--ds-background); padding: 24px; display: grid; grid-template-columns: repeat(2, 380px); gap: 40px; align-items: start;">
        ${panel(left)}
        ${panel(right)}
      </div>`,
        )
        .join('')}
    </div>`,
  }),
};
