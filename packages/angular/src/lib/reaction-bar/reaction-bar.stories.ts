import { signal } from '@angular/core';
import { toggleReaction } from '@helloantek/ds-core';
import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { DsAvatar } from '../avatar/avatar';
import { riChat3Line, riHeart3Fill, riHeart3Line, riRepeat2Line } from '../internal/remix';
import { DsReactionBar, DsReactionIcon, type Reaction } from './reaction-bar';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6757-12888';

const meta = {
  title: 'Patterns/Reaction Bar',
  decorators: [moduleMetadata({ imports: [DsReactionBar, DsReactionIcon, DsAvatar] })],
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Reaction Bar** ([open in Figma](${FIGMA_URL})) for Angular: \`<div dsReactionBar>\` with the same markup and \`ds-reaction-bar\` classes as the React ReactionBar. Give it the \`[reactions]\` (id, label, count, pressed) and an icon per reaction in \`<ng-template dsReactionIcon="like" let-pressed>\` (\`pressed\` fills the heart); pressing one emits \`(toggle)\` with its id (\`toggleReaction\` from \`@helloantek/ds-core\` flips it). Share emits \`(share)\`; counts are shortened, 1200 → 1.2k; \`compact\` drops the borders.`,
      },
    },
  },
} satisfies Meta;

export default meta;

type Start = 'default' | 'liked' | 'compact';

/** The React stories' PostReactions: one bar that answers in every state. */
class PostReactions {
  readonly reactions = signal<Reaction[]>([]);
  readonly compact: boolean;

  constructor(start: Start = 'default') {
    const counts = start === 'compact' ? [1200, 86, 14] : [24, 8, 3];
    const base: Reaction[] = [
      { id: 'like', label: 'Like', count: counts[0] },
      { id: 'comment', label: 'Comment', count: counts[1] },
      { id: 'repost', label: 'Repost', count: counts[2] },
    ];
    this.reactions.set(start === 'liked' ? toggleReaction(base, 'like') : base);
    this.compact = start === 'compact';
  }

  toggle(id: string) {
    this.reactions.set(toggleReaction(this.reactions(), id));
  }
}

/** The bar of the story's prop `s` (a PostReactions). */
const bar = (s: string) => `
  <div dsReactionBar [reactions]="${s}.reactions()" [compact]="${s}.compact" (toggle)="${s}.toggle($event)">
    <ng-template dsReactionIcon="like" let-pressed>@if (pressed) {${riHeart3Fill}} @else {${riHeart3Line}}</ng-template>
    <ng-template dsReactionIcon="comment">${riChat3Line}</ng-template>
    <ng-template dsReactionIcon="repost">${riRepeat2Line}</ng-template>
  </div>`;
const post = (s: string) => `
  <article class="ds-reaction-bar__post">
    <div class="ds-reaction-bar__author">
      <span dsAvatar size="sm" initials="LK" aria-hidden="true"></span>
      <div class="ds-reaction-bar__byline"><span class="ds-reaction-bar__name">Lena Kowal</span><span class="ds-reaction-bar__time">2 h ago</span></div>
    </div>
    <p class="ds-reaction-bar__text">We moved the design review to Thursdays. Same time, same room – bring the prototypes you want feedback on.</p>
    ${bar(s)}
  </article>`;
const story = (start?: Start, width = 360): StoryObj => ({
  render: () => ({ props: { s: new PostReactions(start) }, template: `<div style="width: ${width}px;">${bar('s')}</div>` }),
});

/** Press a reaction to give it, again to take it back. */
export const Playground = story();

/** Figma's Default: nothing chosen yet. */
export const Default = story('default');

/** Figma's Liked: your like is in, the heart filled. */
export const Liked = story('liked');

/** Figma's In a post: at the bottom of the card. */
export const InAPost: StoryObj = {
  render: () => ({ props: { s: new PostReactions('liked') }, template: `<div style="width: 360px;">${post('s')}</div>` }),
};

/** Figma's Compact: borderless, for a dense feed; large counts shortened. */
export const Compact = story('compact', 280);

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    props: { a: new PostReactions('liked'), b: new PostReactions('compact'), c: new PostReactions('liked'), d: new PostReactions('compact') },
    template: `
      <div style="display: grid;">
        <div data-ds-brand="theme-1" data-ds-scheme="light" style="background: var(--ds-background); padding: 24px; display: grid; grid-template-columns: repeat(2, 360px); gap: 40px; align-items: start;">${post('a')}${bar('b')}</div>
        <div data-ds-brand="theme-1" data-ds-scheme="dark" style="background: var(--ds-background); padding: 24px; display: grid; grid-template-columns: repeat(2, 360px); gap: 40px; align-items: start;">${post('c')}${bar('d')}</div>
      </div>`,
  }),
};
