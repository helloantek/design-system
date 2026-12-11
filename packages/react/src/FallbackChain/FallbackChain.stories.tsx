import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState, type ReactNode } from 'react';
import { FallbackChain } from './FallbackChain';
import { FALLBACK, FIRST, NONE, ROUTE, TITLE, TRYING } from './FallbackChain.fixtures';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6393-5988';

const meta = {
  title: 'Patterns/Fallback Chain',
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Fallback Chain** ([open in Figma](${FIGMA_URL})): one request finding a model that answers. The request (\`route\`) branches out to each model in its fallback order (\`models\`); the branch being tried is lit, a failed branch breaks off red with its reason (\`error\`), and the model that answers runs on to the response (\`responseTokens\`). Models after it are not needed. Each model shows its time, against the \`timeout\` in 24 marks, and its cost; the header sums up the outcome. When no model answers, Retry (\`onRetry\`) runs the request again.

**When to use:** one request may fall back through several models or providers, and people need to see which failed, why, and which answered.
**When not to use:** there is only one model, or attempts run at the same time (use Parallel Attempts).`,
      },
    },
  },
} satisfies Meta;

export default meta;

const box = (node: ReactNode) => <div style={{ width: 640 }}>{node}</div>;

function Live() {
  const [models, setModels] = useState(NONE);
  return <FallbackChain title={TITLE} route={ROUTE} models={models} onRetry={() => setModels(TRYING)} />;
}

/** No model answered; Retry runs the request again. */
export const Playground: StoryObj = {
  render: () => box(<Live />),
};

/** Figma's Trying the next model. */
export const TryingTheNextModel: StoryObj = {
  render: () => box(<FallbackChain title={TITLE} route={ROUTE} models={TRYING} />),
};

/** Figma's Answered by a fallback. */
export const AnsweredByAFallback: StoryObj = {
  render: () => box(<FallbackChain title={TITLE} route={ROUTE} models={FALLBACK} responseTokens={412} />),
};

/** Figma's First model answered. */
export const FirstModelAnswered: StoryObj = {
  render: () => box(<FallbackChain title={TITLE} route={ROUTE} models={FIRST} responseTokens={398} />),
};

/** Figma's No model answered. */
export const NoModelAnswered: StoryObj = {
  render: () => box(<FallbackChain title={TITLE} route={ROUTE} models={NONE} />),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ display: 'grid' }}>
      {(['light', 'dark'] as const).map((scheme) => (
        <div key={scheme} data-ds-brand="theme-1" data-ds-scheme={scheme} style={{ background: 'var(--ds-background)', padding: 24, display: 'grid', gridTemplateColumns: 'repeat(2, 640px)', gap: 40, alignItems: 'start' }}>
          <FallbackChain title={`${TITLE} (${scheme})`} route={ROUTE} models={TRYING} />
          <FallbackChain title={`${TITLE} (${scheme}, answered)`} route={ROUTE} models={FALLBACK} responseTokens={412} />
        </div>
      ))}
    </div>
  ),
};
