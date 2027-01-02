import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { signal } from '@angular/core';
import { DsResponseVariants, DsResponseVariantsIcon, type ResponseVariant } from './response-variants';
import { riClaudeFill } from '../internal/remix';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=8477-20305';

const meta = {
  title: 'Patterns/Response Variants',
  decorators: [moduleMetadata({ imports: [DsResponseVariants, DsResponseVariantsIcon] })],
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Response Variants** ([open in Figma](${FIGMA_URL})) for Angular: \`<section dsResponseVariants>\` with the same markup and \`ds-response-variants\` classes as the React ResponseVariants. Two \`variants\` of an answer, each \`thinking\`, \`writing\` or \`done\`; "I prefer this" waits until both are written, keeps one (\`[(picked)]\`) and folds the other away, Undo brings both back. Narrower than 480 px they stack. The assistant's logo is \`<ng-template dsResponseVariantsIcon>\`.`,
      },
    },
  },
} satisfies Meta;

export default meta;

// Figma's sample, as ds-react's ResponseVariants.fixtures has it.
const MESSAGE = 'How should we change our daily standup?';
const FIRST = 'Move the standup to 9:30 and keep it to 15 minutes. Post blockers in the channel before it starts, so the call is only for what needs talking through.';
const SECOND = 'Keep 9:00 but make it async three days a week: everyone writes yesterday, today and blockers in the thread by 9:15, and the call happens Tuesday and Thursday only.';
const DONE: ResponseVariant[] = [
  { id: 'a', state: 'done', text: FIRST },
  { id: 'b', state: 'done', text: SECOND },
];
const WRITING: ResponseVariant[] = [
  { id: 'a', state: 'writing', text: 'Move the standup to 9:30 and keep it to 15 minutes. Post block…' },
  { id: 'b', state: 'thinking' },
];

const ICON = `<ng-template dsResponseVariantsIcon>${riClaudeFill}</ng-template>`;
const card = (attrs: string) => `<section dsResponseVariants [message]="message" assistant="Claude" ${attrs}>${ICON}</section>`;
const box = (node: string, width = 640) => `<div style="width: ${width}px;">${node}</div>`;
const variants = (moment: 'writing' | 'undecided' | 'picked') => card(moment === 'writing' ? '[variants]="writing"' : moment === 'picked' ? '[variants]="done" picked="b"' : '[variants]="done"');
const props = { message: MESSAGE, done: DONE, writing: WRITING };

/** Both answers think and write; pick one, then Undo. */
export const Playground: StoryObj = {
  render: () => {
    const words = signal(-12);
    const first = FIRST.split(' ');
    const second = SECOND.split(' ');
    const total = Math.max(first.length, second.length + 6);
    const tick = setInterval(() => (words() >= total ? clearInterval(tick) : words.update((w) => w + 1)), 60);
    const variant = (id: string, all: string[], n: number): ResponseVariant =>
      n <= 0 ? { id, state: 'thinking' } : n >= all.length ? { id, state: 'done', text: all.join(' ') } : { id, state: 'writing', text: `${all.slice(0, n).join(' ')}…` };
    return { props: { message: MESSAGE, live: () => [variant('a', first, words()), variant('b', second, words() - 6)] }, template: box(card('[variants]="live()"')) };
  },
};

/** Figma's Writing: one answer writes, the other thinks; the pick waits. */
export const Writing: StoryObj = { render: () => ({ props, template: box(variants('writing')) }) };
/** Figma's Undecided: both written, either can be kept. */
export const Undecided: StoryObj = { render: () => ({ props, template: box(variants('undecided')) }) };
/** Figma's Picked: Response 2 kept, Response 1 folded away with Undo. */
export const Picked: StoryObj = { render: () => ({ props, template: box(variants('picked')) }) };
/** Figma's Narrow: in 380 px the answers stack. */
export const Narrow: StoryObj = { render: () => ({ props, template: box(variants('undecided'), 380) }) };

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => {
    const scheme = (name: string) => `
      <div data-ds-brand="theme-1" data-ds-scheme="${name}" style="background: var(--ds-background); padding: 24px; display: grid; grid-template-columns: 640px 380px; gap: 40px; align-items: start;">
        ${variants('undecided')}
        ${variants('picked')}
      </div>`;
    return { props, template: `<div style="display: grid;">${scheme('light')}${scheme('dark')}</div>` };
  },
};
