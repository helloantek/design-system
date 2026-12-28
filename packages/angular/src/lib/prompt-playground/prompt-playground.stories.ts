import { ChangeDetectionStrategy, Component, effect, signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import type { PromptValues } from '../prompt-library/prompt-library';
import { DsPromptPlayground, type PromptRun } from './prompt-playground';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=8138-17337';

const TEMPLATE = 'You answer customers of {company}. Reply in {language}.\nCustomer wrote: {message}\nKeep it under {max_words} words and sign as {agent_name}.';
const VALUES = { company: 'Acme Cloud', language: 'Polish', message: 'Can I still get a refund after 34 days?', max_words: '80', agent_name: 'Ola' };
const PLACEHOLDERS = { message: 'What the customer wrote' };
const MODELS = [
  { value: 'large', label: 'Large · best quality' },
  { value: 'medium', label: 'Medium · balanced' },
  { value: 'small', label: 'Small · fastest' },
];
const ANSWER = 'Dzień dobry! Niestety zwrot jest możliwy tylko w ciągu 30 dni od zakupu. Mogę za to od razu przyznać Panu kredyt za 11 niewykorzystanych miesięcy. Czy mam to zrobić? Ola';
const DONE: PromptRun = { status: 'done', output: ANSWER, seconds: 2.4, tokensIn: 412, tokensOut: 61, cost: 0.002, note: 'Run 3 · same values as run 2' };

type SupportAnswerState = 'ready' | 'thinking' | 'streaming' | 'done' | 'missing';
const RUNS: Partial<Record<SupportAnswerState, PromptRun>> = {
  thinking: { status: 'thinking', seconds: 0.4 },
  streaming: { status: 'streaming', output: 'Dzień dobry! Niestety zwrot jest możliwy tylko w ciągu 30 dni', seconds: 1.2, tokensOut: 46 },
  done: DONE,
};

/** Figma's states of the try. */
const answer = (state: SupportAnswerState) => ({ template: TEMPLATE, placeholders: PLACEHOLDERS, models: MODELS, values: state === 'missing' ? { ...VALUES, message: '' } : VALUES, run: RUNS[state] });

const WORDS = ANSWER.split(' ');

/** The try live: it thinks for 0.8 s, then streams a word every 80 ms. */
@Component({
  selector: 'ds-live-answer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsPromptPlayground],
  styles: ':host { display: contents; }',
  template: `<section dsPromptPlayground prompt="support-answers · v13" [template]="template" [placeholders]="placeholders" [models]="models" nextVersion="v14" saveButton [(values)]="values" [run]="run()" (start)="start($event.prompt)" (stop)="stop()"></section>`,
})
class LiveAnswer {
  protected readonly template = TEMPLATE;
  protected readonly placeholders = PLACEHOLDERS;
  protected readonly models = MODELS;
  protected readonly values = signal<PromptValues>({ ...VALUES, message: '' });
  protected readonly run = signal<PromptRun | null>(null);
  private runs: string[] = [];

  constructor() {
    effect((onCleanup) => {
      const run = this.run();
      if (!run || run.status === 'done') return;
      const timer = setTimeout(() => this.run.set(this.next(run)), 80);
      onCleanup(() => clearTimeout(timer));
    });
  }

  private next(run: PromptRun): PromptRun {
    const seconds = run.seconds + 0.08;
    const words = Math.max(0, Math.round((seconds - 0.8) / 0.08));
    const count = this.runs.length;
    if (words >= WORDS.length) return { ...DONE, seconds, note: count > 1 && this.runs.at(-1) === this.runs.at(-2) ? `Run ${count} · same values as run ${count - 1}` : `Run ${count}` };
    return words > 0 ? { status: 'streaming', output: WORDS.slice(0, words).join(' '), seconds, tokensOut: Math.round((words / WORDS.length) * 61) } : { status: 'thinking', seconds };
  }

  protected start(prompt: string) {
    this.runs = [...this.runs, prompt];
    this.run.set({ status: 'thinking', seconds: 0 });
  }

  protected stop() {
    this.run.update((run) => (run?.output ? { ...run, status: 'done', note: `Run ${this.runs.length}, stopped` } : null));
  }
}

const meta = {
  title: 'Patterns/Prompt Playground',
  decorators: [moduleMetadata({ imports: [DsPromptPlayground, LiveAnswer] })],
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Prompt Playground** ([open in Figma](${FIGMA_URL})) for Angular: \`<section dsPromptPlayground>\` with the same markup and \`ds-prompt-playground\` classes as the React PromptPlayground. Every variable in braces of \`template\` becomes a field of \`[(values)]\`. Run, or ⌘ ↵, sends \`(start)\` with the prompt filled in; pass the answer back in \`[run]\` as it streams, and end it on \`(stop)\`. \`saveButton\` shows Save as version (\`(save)\`).`,
      },
    },
  },
} satisfies Meta;

export default meta;

const card = (s: string) => `
  <section dsPromptPlayground prompt="support-answers · v13" [template]="${s}.template" [placeholders]="${s}.placeholders" [models]="${s}.models" nextVersion="v14" saveButton [values]="${s}.values" [run]="${s}.run"></section>`;
const story = (state: SupportAnswerState): StoryObj => ({
  render: () => ({ props: { a: answer(state) }, template: `<div style="width: 640px;">${card('a')}</div>` }),
});

/** Fill in the message, run it, stop it or let it finish, then press a chip to change a value and run again. */
export const Playground: StoryObj = {
  render: () => ({ template: `<div style="width: 640px;"><ds-live-answer /></div>` }),
};

/** Figma's Ready: every {variable} is a field, its chip shows the value. */
export const Ready = story('ready');

/** Figma's Thinking: waiting for the first token. */
export const Thinking = story('thinking');

/** Figma's Streaming: the answer comes in with a caret, Stop ends it. */
export const Streaming = story('streaming');

/** Figma's Done: tokens, time and cost. */
export const Done = story('done');

/** Figma's Missing value: Run waits, the footer names the variable. */
export const MissingValue = story('missing');

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    props: { a: answer('missing'), b: answer('done') },
    template: `
      <div style="display: grid;">
        <div data-ds-brand="theme-1" data-ds-scheme="light" style="background: var(--ds-background); padding: 24px; display: grid; grid-template-columns: repeat(2, 640px); gap: 40px; align-items: start;">${card('a')}${card('b')}</div>
        <div data-ds-brand="theme-1" data-ds-scheme="dark" style="background: var(--ds-background); padding: 24px; display: grid; grid-template-columns: repeat(2, 640px); gap: 40px; align-items: start;">${card('a')}${card('b')}</div>
      </div>`,
  }),
};
