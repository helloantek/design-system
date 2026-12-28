import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';
import { LiveEval, SupportEval } from './EvalScorecard.fixtures';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=8136-17029';

const meta = {
  title: 'Patterns/Eval Scorecard',
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Eval Scorecard** ([open in Figma](${FIGMA_URL})): the result of one eval run. With \`done\` it runs, with \`score\` it has finished, with neither no eval has run yet. The overall score and each metric have a pass mark (the tick on the bar); the run passed when all of them reach theirs. A change since the \`baseline\` is green when it helped and red when it hurt.

A metric with failing \`cases\` is a button that opens them, with what was expected and what came back; those below their mark start open. The changes say "better" or "worse" to screen readers, so colour is not the only sign.

**When to use:** after a prompt, model or tool change, to decide whether the new version is good enough to ship.
**When not to use:** two versions case by case (use Eval Compare), or a single answer rated by a person (use Message Actions).`,
      },
    },
  },
} satisfies Meta;

export default meta;

const box = (node: ReactNode) => <div style={{ width: 560 }}>{node}</div>;

/** Run the eval: the scores settle as the cases come in, then it passes or regresses. Fold and open the failing metric. */
export const Playground: StoryObj = {
  render: () => box(<LiveEval />),
};

/** Figma's Running: scores so far. */
export const Running: StoryObj = {
  render: () => box(<SupportEval state="running" />),
};

/** Figma's Passed: every metric is above its mark. */
export const Passed: StoryObj = {
  render: () => box(<SupportEval state="passed" />),
};

/** Figma's Failed: a metric below its mark lists its cases. */
export const Regressed: StoryObj = {
  render: () => box(<SupportEval state="regressed" />),
};

/** Figma's Empty: no eval has run for this version. */
export const Empty: StoryObj = {
  render: () => box(<SupportEval state="empty" />),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ display: 'grid' }}>
      {(['light', 'dark'] as const).map((scheme) => (
        <div key={scheme} data-ds-brand="theme-1" data-ds-scheme={scheme} style={{ background: 'var(--ds-background)', padding: 24, display: 'grid', gridTemplateColumns: 'repeat(2, 560px)', gap: 40, alignItems: 'start' }}>
          <SupportEval state="passed" />
          <SupportEval state="regressed" />
        </div>
      ))}
    </div>
  ),
};
