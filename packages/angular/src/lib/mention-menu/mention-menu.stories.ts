import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { signal } from '@angular/core';
import { DsMentionMenu, DsMentionMenuAssistantIcon, DsMentionMenuIcon, type MentionItem } from './mention-menu';
import { DsComposerLeading, DsComposerModel } from '../ai-chat-composer/ai-chat-composer';
import { DsButton } from '../button/button';
import { DsIcon, DsTrailingIcon } from '../slots/slots';
import { riAddLineIcon, riArrowDownSLineTrail, riClaudeFill, riFilePdf2Line } from '../internal/remix';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=8473-19581';

const meta = {
  title: 'Patterns/Mention Menu',
  decorators: [moduleMetadata({ imports: [DsMentionMenu, DsMentionMenuAssistantIcon, DsMentionMenuIcon, DsComposerLeading, DsComposerModel, DsButton, DsIcon, DsTrailingIcon] })],
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Mention Menu** ([open in Figma](${FIGMA_URL})) for Angular: \`<section dsMentionMenu>\` with the same markup and \`ds-mention-menu\` classes as the React MentionMenu. @ lists the people, agents and files of \`items\`, / the commands; Arrow keys move, Enter or Tab picks, Escape closes, Backspace right after a chip removes it whole. \`[(value)]\` is plain text; \`(submit)\` emits the \`value\` and the \`mentions\` in it. An item's own icon is \`<ng-template dsMentionMenuIcon="…">\`, the assistant's logo is marked \`dsMentionMenuAssistantIcon\`, the composer's buttons \`dsComposerLeading\` and \`dsComposerModel\`.`,
      },
    },
  },
} satisfies Meta;

export default meta;

// Figma's sample, as ds-react's MentionMenu.fixtures has it.
const ITEMS: MentionItem[] = [
  { id: 'maya', kind: 'person', name: 'Maya Chen', initials: 'MC', hint: 'Design · online' },
  { id: 'marek', kind: 'person', name: 'Marek Nowak', initials: 'MN', hint: 'Engineering' },
  { id: 'market', kind: 'agent', name: 'Market research', hint: 'Agent · reads the web' },
  { id: 'mail', kind: 'agent', name: 'Mail agent', hint: 'Agent · drafts and sends' },
  { id: 'q1', kind: 'file', name: 'Q1-research.pdf', icon: 'pdf', hint: '2.4 MB · yesterday' },
  { id: 'summarize', kind: 'command', name: 'summarize', hint: 'Sum up this chat so far' },
  { id: 'share', kind: 'command', name: 'share', hint: 'Share the last answer' },
  { id: 'plan', kind: 'command', name: 'plan', hint: 'Turn the answer into steps' },
  { id: 'translate', kind: 'command', name: 'translate', hint: 'Translate the last answer' },
];
const MESSAGE = 'The Q1 research is done: 34 sources, 6 findings. Want me to share it or turn it into a plan?';
const props = { items: ITEMS, message: MESSAGE };

const content = `${riClaudeFill.replace('<svg ', '<svg dsMentionMenuAssistantIcon ')}<ng-template dsMentionMenuIcon="pdf">${riFilePdf2Line}</ng-template>
  <button dsButton dsComposerLeading variant="ghost" size="sm" aria-label="Add files or tools">${riAddLineIcon}</button>
  <button dsButton dsComposerModel variant="ghost" size="sm">Sonnet 5.6${riArrowDownSLineTrail}</button>`;
const card = (attrs: string, height?: number) => `<section dsMentionMenu [items]="items" assistant="Claude" ${attrs}${height ? ` style="height: ${height}px;"` : ''}>${content}</section>`;
const box = (node: string) => `<div style="width: min(520px, -32px + 100vw);">${node}</div>`;

type Moment = 'rest' | 'mention' | 'filtering' | 'commands' | 'empty' | 'picked';
const MOMENTS: Record<Moment, { value: string; height?: number }> = {
  rest: { value: '' },
  mention: { value: 'Share it with @', height: 441 },
  filtering: { value: 'Share it with @ma', height: 379 },
  commands: { value: '/', height: 349 },
  empty: { value: 'Share it with @zoe', height: 245 },
  picked: { value: 'Share it with @Maya Chen and ask @Mail agent to send Q1-research.pdf' },
};
const mentions = (moment: Moment) => card(`[message]="message" [value]="'${MOMENTS[moment].value.replace(/@/g, '&#64;')}'"`, MOMENTS[moment].height);
const state = (moment: Moment): StoryObj => ({ render: () => ({ props, template: box(mentions(moment)) }) });

/** Type @ or /, move with the arrows, pick with Enter or Tab, then send. */
export const Playground: StoryObj = {
  render: () => {
    const message = signal(MESSAGE);
    const send = (picked: MentionItem[]) => message.set(picked.length ? `On it, with ${picked.map((m) => m.name).join(', ')}.` : 'On it.');
    return { props: { items: ITEMS, message, send }, template: box(card('[message]="message()" (submit)="send($event.mentions)"', 441)) };
  },
};

/** Figma's At rest: the placeholder says what @ and / do. */
export const AtRest = state('rest');
/** Figma's @ typed: people, agents and files, the first is lit. */
export const Mention = state('mention');
/** Figma's Filtering: @ma keeps what matches. */
export const Filtering = state('filtering');
/** Figma's / typed: commands with what each does. */
export const Commands = state('commands');
/** Figma's No match: the list says so, Escape closes it. */
export const NoMatch = state('empty');
/** Figma's Picked: each pick is a chip in the text. */
export const Picked = state('picked');

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => {
    const scheme = (name: string) => `
      <div data-ds-brand="theme-1" data-ds-scheme="${name}" style="background: var(--ds-background); padding: 24px; display: grid; grid-template-columns: 520px 520px; gap: 40px; align-items: start;">
        ${mentions('mention')}
        ${mentions('picked')}
      </div>`;
    return { props, template: `<div style="display: grid;">${scheme('light')}${scheme('dark')}</div>` };
  },
};
