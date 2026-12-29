import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { DsButton } from '../button/button';
import { DsPromptVersions, type PromptVersion } from './prompt-versions';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=8138-16814';

const VERSIONS: PromptVersion[] = [
  { id: 'v14', label: 'v14', note: 'Ask one question at a time', date: 'Dec 24', author: 'Ola', score: 91, text: 'You are a support agent for Sklep Antek. Answer in a short, friendly tone and ask one question at a time. Never promise a refund before checking the order in the shop panel.' },
  { id: 'v13', label: 'v13', note: 'Shorter answers', date: 'Dec 20', author: 'Marek', score: 85, text: 'You are a support agent for Sklep Antek. Answer in a short, friendly tone. Never promise a refund before checking the order.' },
  { id: 'v12', label: 'v12', note: 'List every option', date: 'Dec 12', author: 'Ola', score: 87, text: 'You are a support agent for Sklep Antek. Answer in a friendly tone and list every option the customer has. Never promise a refund before checking the order.' },
  { id: 'v11', label: 'v11', note: 'First version with examples', date: 'Dec 3', author: 'Ola', score: 83, text: 'You are a support agent for Sklep Antek. Answer in a friendly tone, as in the examples. Never promise a refund.' },
];
const SCORES = [78, 83, 87, 85, 91];

type SupportReplyState = 'list' | 'picked' | 'compare' | 'restored';

/** Figma's states of the versions. */
const reply = (state: SupportReplyState) => ({
  versions: VERSIONS,
  scores: SCORES,
  picked: state === 'picked' || state === 'compare' ? ['v12', 'v14'] : [],
  comparing: state === 'compare',
  live: state === 'restored' ? 'v12' : 'v14',
  restoredFrom: state === 'restored' ? 'v14' : undefined,
});

/** The versions live: Start over puts v14 back and clears the picks. */
@Component({
  selector: 'ds-live-versions',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsButton, DsPromptVersions],
  styles: ':host { display: contents; }',
  template: `
    <div style="display: grid; gap: 16px;">
      @for (round of [round()]; track round) {
        <section dsPromptVersions prompt="support-reply" [versions]="versions" [scores]="scores"></section>
      }
      <div>
        <button dsButton variant="ghost" size="sm" (click)="round.set(round() + 1)">Start over</button>
      </div>
    </div>
  `,
})
class LiveVersions {
  protected readonly versions = VERSIONS;
  protected readonly scores = SCORES;
  protected readonly round = signal(0);
}

const meta = {
  title: 'Patterns/Prompt Versions',
  decorators: [moduleMetadata({ imports: [DsPromptVersions, LiveVersions] })],
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Prompt Versions** ([open in Figma](${FIGMA_URL})) for Angular: \`<section dsPromptVersions>\` with the same markup and \`ds-prompt-versions\` classes as the React PromptVersions. \`[versions]\` is newest first, \`[(live)]\` the live one's id: Restore and its Undo change it. \`[(picked)]\` holds the two ticked to compare; \`comparing\` starts with their word diff.`,
      },
    },
  },
} satisfies Meta;

export default meta;

const card = (s: string) => `
  <section dsPromptVersions prompt="support-reply" [versions]="${s}.versions" [scores]="${s}.scores" [picked]="${s}.picked" [comparing]="${s}.comparing" [live]="${s}.live" [restoredFrom]="${s}.restoredFrom"></section>`;
const story = (state: SupportReplyState): StoryObj => ({
  render: () => ({ props: { a: reply(state) }, template: `<div style="width: 600px;">${card('a')}</div>` }),
});

/** Tick two versions, compare them, restore the older one and undo it. */
export const Playground: StoryObj = {
  render: () => ({ template: `<div style="width: 600px;"><ds-live-versions /></div>` }),
};

/** Figma's List: newest first, Live marked. */
export const List = story('list');

/** Figma's Two ticked: a third tick drops the oldest pick. */
export const TwoTicked = story('picked');

/** Figma's Compare: the word diff with counts. */
export const Compare = story('compare');

/** Figma's Restored: v12 is live again, Undo brings v14 back. */
export const Restored = story('restored');

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    props: { a: reply('picked'), b: reply('compare') },
    template: `
      <div style="display: grid;">
        <div data-ds-brand="theme-1" data-ds-scheme="light" style="background: var(--ds-background); padding: 24px; display: grid; grid-template-columns: repeat(2, 600px); gap: 40px; align-items: start;">${card('a')}${card('b')}</div>
        <div data-ds-brand="theme-1" data-ds-scheme="dark" style="background: var(--ds-background); padding: 24px; display: grid; grid-template-columns: repeat(2, 600px); gap: 40px; align-items: start;">${card('a')}${card('b')}</div>
      </div>`,
  }),
};
