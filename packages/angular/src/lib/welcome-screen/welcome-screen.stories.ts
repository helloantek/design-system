import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { computed, signal } from '@angular/core';
import { DsWelcomeScreen, DsWelcomeScreenIcon, DsWelcomeStarterIcon, type WelcomeStarter } from './welcome-screen';
import { DsComposerLeading, DsComposerModel } from '../ai-chat-composer/ai-chat-composer';
import { DsButton } from '../button/button';
import { DsIcon, DsTrailingIcon } from '../slots/slots';
import { riAddLineIcon, riArrowDownSLineTrail, riCalendarLine, riClaudeFill, riCodeSSlashLine, riFileTextLine, riMailLine } from '../internal/remix';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=8472-19465';

const meta = {
  title: 'Patterns/Welcome Screen',
  decorators: [moduleMetadata({ imports: [DsWelcomeScreen, DsWelcomeScreenIcon, DsWelcomeStarterIcon, DsComposerLeading, DsComposerModel, DsButton, DsIcon, DsTrailingIcon] })],
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Welcome Screen** ([open in Figma](${FIGMA_URL})) for Angular: \`<section dsWelcomeScreen>\` with the same markup and \`ds-welcome-screen\` classes as the React WelcomeScreen. The greeting follows the time of day (\`now\`) and the \`name\`; picking one of the \`starters\` types its \`prompt\` into the composer (\`[(value)]\`, \`[(picked)]\`, \`typeMs\`), typing yourself stops it, Enter completes it. \`paused\` says why nothing can be sent and turns everything off. The logo is marked \`dsWelcomeScreenIcon\`, the starters' icons are \`<ng-template dsWelcomeStarterIcon="…">\`, the composer's buttons \`dsComposerLeading\` and \`dsComposerModel\`.`,
      },
    },
  },
} satisfies Meta;

export default meta;

// Figma's sample, as ds-react's WelcomeScreen.fixtures has it.
const STARTERS: WelcomeStarter[] = [
  { id: 'email', icon: 'mail', title: 'Reply to an email', description: 'Paste an email and say how you want to answer', prompt: 'Write a short, friendly reply to the email below. Say yes to the meeting, but ask to move it to Thursday afternoon.' },
  { id: 'week', icon: 'calendar', title: 'Plan my week', description: 'Turn my calendar and to-dos into a plan', prompt: 'Look at my calendar and to-dos and plan my week: one big thing a day, meetings grouped together, Friday afternoon free.' },
  { id: 'document', icon: 'file', title: 'Summarize a document', description: 'Drop a PDF and get the key points', prompt: 'Summarize the key points of the PDF I attach, in five bullets, and list any dates or numbers it mentions.' },
  { id: 'code', icon: 'code', title: 'Explain some code', description: 'Paste a snippet and ask what it does', prompt: 'Explain what the code below does, step by step, and point out anything that could break.' },
];
const props = { starters: STARTERS, now: new Date(2027, 0, 1, 19, 0), ready: STARTERS[2].prompt, hold: Infinity, paused: 'You’ve used today’s messages. They come back at 6:00 PM.' };

const logo = riClaudeFill.replace('<svg ', '<svg dsWelcomeScreenIcon ');
const icon = (name: string, svg: string) => `<ng-template dsWelcomeStarterIcon="${name}">${svg}</ng-template>`;
const ICONS = icon('mail', riMailLine) + icon('calendar', riCalendarLine) + icon('file', riFileTextLine) + icon('code', riCodeSSlashLine);
const buttons = (off: boolean) => `
  <button dsButton dsComposerLeading variant="ghost" size="sm" aria-label="Add files or tools"${off ? ' disabled' : ''}>${riAddLineIcon}</button>
  <button dsButton dsComposerModel variant="ghost" size="sm"${off ? ' disabled' : ''}>Sonnet 5.6${riArrowDownSLineTrail}</button>`;
const card = (attrs: string, off = false) => `<section dsWelcomeScreen name="Tomek" [now]="now" [starters]="starters" ${attrs}>${logo}${ICONS}${buttons(off)}</section>`;
const box = (node: string, width = 640) => `<div style="width: min(${width}px, -32px + 100vw);">${node}</div>`;

type Moment = 'empty' | 'picked' | 'ready' | 'paused';
const ATTRS: Record<Moment, string> = {
  empty: '',
  picked: 'value="Summarize the key points of the PDF I" picked="document" [typeMs]="hold"',
  ready: '[value]="ready"',
  paused: '[paused]="paused"',
};
const welcome = (moment: Moment) => card(ATTRS[moment], moment === 'paused');
const state = (moment: Moment, width?: number): StoryObj => ({ render: () => ({ props, template: box(welcome(moment), width) }) });

/** Pick a card and watch its prompt type in; type to stop it, Enter to complete and send. */
export const Playground: StoryObj = {
  render: () => {
    const sent = signal(false);
    const value = signal('');
    const labels = computed(() => (sent() ? { subtitle: 'Sent. Your chat would start here.' } : {}));
    const send = () => {
      value.set('');
      sent.set(true);
      setTimeout(() => sent.set(false), 2500);
    };
    return { props: { ...props, value, labels, send }, template: box(card('[(value)]="value" [labels]="labels()" (submit)="send()"')) };
  },
};

/** Figma's Empty: greeting, composer, four starter cards. */
export const Empty = state('empty');
/** Figma's Picked: the card stays marked while its prompt types in. */
export const Picked = state('picked');
/** Figma's Ready: the full prompt is in the composer, Enter sends. */
export const Ready = state('ready');
/** Figma's Paused: the daily limit is reached, the composer and the cards are off. */
export const Paused = state('paused');
/** In 380 px the cards stack. */
export const Narrow = state('empty', 380);

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => {
    const scheme = (name: string) => `
      <div data-ds-brand="theme-1" data-ds-scheme="${name}" style="background: var(--ds-background); padding: 24px; display: grid; grid-template-columns: 640px 640px; gap: 40px; align-items: start;">
        ${welcome('picked')}
        ${welcome('paused')}
      </div>`;
    return { props, template: `<div style="display: grid;">${scheme('light')}${scheme('dark')}</div>` };
  },
};
