import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { computed, signal } from '@angular/core';
import { DsVoiceInput, DsVoiceInputIcon, type VoiceInputState } from './voice-input';
import { DsComposerLeading, DsComposerModel } from '../ai-chat-composer/ai-chat-composer';
import { DsButton } from '../button/button';
import { DsIcon, DsTrailingIcon } from '../slots/slots';
import { riAddLineIcon, riArrowDownSLineTrail, riClaudeFill } from '../internal/remix';
import { sampleVoice } from '../internal/sample-voice';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=8474-19772';

const meta = {
  title: 'Patterns/Voice Input',
  decorators: [moduleMetadata({ imports: [DsVoiceInput, DsVoiceInputIcon, DsComposerLeading, DsComposerModel, DsButton, DsIcon, DsTrailingIcon] })],
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Voice Input** ([open in Figma](${FIGMA_URL})) for Angular: \`<section dsVoiceInput>\` with the same markup and \`ds-voice-input\` classes as the React VoiceInput. Pass the \`state\`, the words heard (\`transcript\`, and \`pending\` while they may still change), the \`seconds\` and the \`levels\`; it emits \`(start)\`, \`(mutedChange)\`, \`(cancel)\`, \`(stop)\`, \`(submit)\` and \`(stopReading)\`. The microphone, the speech recognition and the voice are yours. The assistant's logo is marked \`dsVoiceInputIcon\`, the composer's buttons \`dsComposerLeading\` and \`dsComposerModel\`.`,
      },
    },
  },
} satisfies Meta;

export default meta;

// Figma's sample, as ds-react's VoiceInput.fixtures has it.
const QUESTION = 'Sure. What should the reminder say, and when?';
const ANSWER = 'Done. I’ll remind you on Thursday at 4:00 PM to send the Q1 plan to Maya.';
const WORDS = 'Remind me on Thursday at 4 PM to send the Q1 plan to Maya'.split(' ');
const TICK = 100;
const props = { question: QUESTION, answer: ANSWER, reading: { at: 4, total: 11 } };

const content = `${riClaudeFill.replace('<svg ', '<svg dsVoiceInputIcon ')}
  <button dsButton dsComposerLeading variant="ghost" size="sm" aria-label="Add files or tools">${riAddLineIcon}</button>
  <button dsButton dsComposerModel variant="ghost" size="sm">Sonnet 5.6${riArrowDownSLineTrail}</button>`;
const card = (attrs: string) => `<section dsVoiceInput assistant="Claude" ${attrs}>${content}</section>`;
const box = (node: string) => `<div style="width: min(500px, -32px + 100vw);">${node}</div>`;

const ATTRS: Record<VoiceInputState, string> = {
  idle: '[message]="question"',
  listening: '[message]="question" transcript="Remind me on Thursday at 4 PM to send" [pending]="\' the Q1 plan\'" seconds="7"',
  muted: '[message]="question" transcript="Remind me on Thursday at 4 PM to send the Q1 plan" seconds="5"',
  transcribing: '[message]="question" transcript="Remind me on Thursday at 4 PM to send the Q1 plan" [pending]="\' to Maya\'" seconds="9"',
  speaking: '[message]="answer" [reading]="reading"',
  blocked: '[message]="question"',
};
const voice = (moment: VoiceInputState) => card(`state="${moment}" ${ATTRS[moment]}`);
const state = (moment: VoiceInputState): StoryObj => ({ render: () => ({ props, template: box(voice(moment)) }) });

/** A pretend microphone: tap the mic, watch the words arrive, then Stop, Cancel or Send. */
export const Playground: StoryObj = {
  render: () => {
    const state = signal<VoiceInputState>('idle');
    const ms = signal(0);
    const levels = signal<number[]>(Array(64).fill(0));
    const value = signal('');
    const message = signal(QUESTION);
    // A new word every 0.4 s; the last two are still settling.
    const words = computed(() => Math.min(WORDS.length, Math.floor(ms() / 400)));
    const settled = computed(() => (state() === 'muted' ? words() : Math.max(0, words() - 2)));
    setInterval(() => {
      if (state() !== 'listening' && state() !== 'speaking') return;
      ms.update((t) => t + TICK);
      if (state() === 'listening') levels.update((l) => [...l.slice(1), sampleVoice(ms() / TICK)]);
      else if (ms() >= 11000) state.set('idle');
    }, TICK);
    return {
      props: {
        state,
        levels,
        value,
        message,
        transcript: computed(() => WORDS.slice(0, settled()).join(' ')),
        pending: computed(() => (settled() < words() ? `${settled() ? ' ' : ''}${WORDS.slice(settled(), words()).join(' ')}` : '')),
        seconds: computed(() => Math.floor(ms() / 1000)),
        reading: computed(() => ({ at: Math.floor(ms() / 1000), total: 11 })),
        start: () => {
          ms.set(0);
          levels.set(Array(64).fill(0));
          state.set('listening');
        },
        stop: () => {
          state.set('transcribing');
          setTimeout(() => {
            if (state() !== 'transcribing') return;
            value.set(WORDS.slice(0, words()).join(' '));
            state.set('idle');
          }, 900);
        },
        send: () => {
          message.set(ANSWER);
          ms.set(0);
          state.set('speaking');
        },
      },
      template: box(
        card(`[state]="state()" [message]="message()" [transcript]="transcript()" [pending]="pending()" [seconds]="seconds()" [reading]="reading()" [levels]="levels()" [(value)]="value"
          (start)="start()" (mutedChange)="state.set($event ? 'muted' : 'listening')" (cancel)="state.set('idle')" (stop)="stop()" (submit)="send()" (stopReading)="state.set('idle')"`),
      ),
    };
  },
};

/** Figma's Idle: the mic in the composer starts talking. */
export const Idle = state('idle');
/** Figma's Listening: waveform and timer, the newest words still settle. */
export const Listening = state('listening');
/** Figma's Muted: the mic is off, the words heard so far stay. */
export const Muted = state('muted');
/** Figma's Transcribing: the last words are read after Stop. */
export const Transcribing = state('transcribing');
/** Figma's Speaking: the answer is read aloud, Stop ends it. */
export const Speaking = state('speaking');
/** Figma's Blocked: no microphone access, a way to fix it. */
export const Blocked = state('blocked');

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => {
    const scheme = (name: string) => `
      <div data-ds-brand="theme-1" data-ds-scheme="${name}" style="background: var(--ds-background); padding: 24px; display: grid; grid-template-columns: 500px 500px; gap: 40px; align-items: start;">
        ${voice('listening')}
        ${voice('blocked')}
      </div>`;
    return { props, template: `<div style="display: grid;">${scheme('light')}${scheme('dark')}</div>` };
  },
};
