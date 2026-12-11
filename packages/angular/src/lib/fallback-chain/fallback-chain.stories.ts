import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { riClaudeFill, riGeminiFill, riOpenaiFill, riRobotLine } from '../internal/remix';
import { DsFallbackChain, DsFallbackChainIcon, type FallbackModel } from './fallback-chain';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6393-5988';

const meta = {
  title: 'Patterns/Fallback Chain',
  decorators: [moduleMetadata({ imports: [DsFallbackChain, DsFallbackChainIcon] })],
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Fallback Chain** ([open in Figma](${FIGMA_URL})) for Angular: \`<section dsFallbackChain>\` with the same markup and \`ds-fallback-chain\` classes as the React FallbackChain. Give it a \`[title]\`, the \`[route]\` and the \`[models]\` in fallback order (logos as named \`<ng-template dsFallbackChainIcon="…">\`s); \`[responseTokens]\` once a model answered. When no model answered, Retry emits \`(retry)\`.`,
      },
    },
  },
} satisfies Meta;

export default meta;

// The request drawn in Figma (Fallback Chain, 6393:5988); the React stories' fixtures, with icons by name.
const ICONS = `<ng-template dsFallbackChainIcon="claude">${riClaudeFill}</ng-template><ng-template dsFallbackChainIcon="openai">${riOpenaiFill}</ng-template><ng-template dsFallbackChainIcon="gemini">${riGeminiFill}</ng-template><ng-template dsFallbackChainIcon="robot">${riRobotLine}</ng-template>`;

const TITLE = 'Summarize support ticket';
const ROUTE = 'openrouter/auto';

const claude = (status: FallbackModel['status'], time?: number, cost?: number, error?: string): FallbackModel => ({
  id: 'claude',
  name: 'Claude Opus 5.5',
  provider: 'AWS Bedrock',
  icon: 'claude',
  status,
  time,
  cost,
  error,
});
const gpt = (status: FallbackModel['status'], time?: number, cost?: number, error?: string): FallbackModel => ({
  id: 'gpt',
  name: 'GPT-6',
  provider: 'Azure OpenAI',
  icon: 'openai',
  status,
  time,
  cost,
  error,
});
const gemini = (status: FallbackModel['status'], time?: number, cost?: number, error?: string): FallbackModel => ({
  id: 'gemini',
  name: 'Gemini 3.8 Pro',
  provider: 'Google Vertex',
  icon: 'gemini',
  status,
  time,
  cost,
  error,
});
const grok = (status: FallbackModel['status'], time?: number, cost?: number, error?: string): FallbackModel => ({
  id: 'grok',
  name: 'Grok 4',
  provider: 'xAI',
  icon: 'robot',
  status,
  time,
  cost,
  error,
});

const RATE_LIMITED = 'Rate limited · 429';
const TIMED_OUT = 'Timed out · 5s';

/** Trying the next model: two failed, the third is being tried. */
const TRYING: FallbackModel[] = [claude('failed', 1.6, 0, RATE_LIMITED), gpt('failed', 5, 0.0006, TIMED_OUT), gemini('trying', 0.3), grok('waiting')];

/** Answered by a fallback: the third model answered. */
const FALLBACK: FallbackModel[] = [claude('failed', 1.6, 0, RATE_LIMITED), gpt('failed', 5, 0.0006, TIMED_OUT), gemini('answered', 1.9, 0.0021), grok('waiting')];

/** First model answered: the others were not needed. */
const FIRST: FallbackModel[] = [claude('answered', 1.4, 0.0031), gpt('waiting'), gemini('waiting'), grok('waiting')];

/** No model answered. */
const NONE: FallbackModel[] = [
  claude('failed', 1.6, 0, RATE_LIMITED),
  gpt('failed', 5, 0.0006, TIMED_OUT),
  gemini('failed', 0.8, 0, 'Server error · 503'),
  grok('failed', 0.4, 0, RATE_LIMITED),
];

const story = (props: Record<string, unknown>, attrs = ''): StoryObj => ({
  render: () => ({
    props: { TITLE, ROUTE, ...props },
    template: `<div style="width: 640px;"><section dsFallbackChain [title]="TITLE" [route]="ROUTE" [models]="models" ${attrs}>${ICONS}</section></div>`,
  }),
});

/** No model answered; Retry runs the request again. */
export const Playground: StoryObj = {
  render: () => ({
    props: { TITLE, ROUTE, models: NONE, again() { this['models'] = TRYING; } },
    template: `<div style="width: 640px;"><section dsFallbackChain [title]="TITLE" [route]="ROUTE" [models]="models" (retry)="again()">${ICONS}</section></div>`,
  }),
};

/** Figma's Trying the next model. */
export const TryingTheNextModel = story({ models: TRYING });

/** Figma's Answered by a fallback. */
export const AnsweredByAFallback = story({ models: FALLBACK }, '[responseTokens]="412"');

/** Figma's First model answered. */
export const FirstModelAnswered = story({ models: FIRST }, '[responseTokens]="398"');

/** Figma's No model answered. */
export const NoModelAnswered = story({ models: NONE });

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    props: { TITLE, ROUTE, TRYING, FALLBACK },
    template: `<div style="display: grid;">
      @for (scheme of ['light', 'dark']; track scheme) {
        <div data-ds-brand="theme-1" [attr.data-ds-scheme]="scheme" style="background: var(--ds-background); padding: 24px; display: grid; grid-template-columns: repeat(2, 640px); gap: 40px; align-items: start;">
          <section dsFallbackChain [title]="TITLE + ' (' + scheme + ')'" [route]="ROUTE" [models]="TRYING">${ICONS}</section>
          <section dsFallbackChain [title]="TITLE + ' (' + scheme + ', answered)'" [route]="ROUTE" [models]="FALLBACK" [responseTokens]="412">${ICONS}</section>
        </div>
      }
    </div>`,
  }),
};
