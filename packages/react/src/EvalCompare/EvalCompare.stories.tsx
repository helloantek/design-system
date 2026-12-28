import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';
import { SupportCompare } from './EvalCompare.fixtures';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=8138-16184';

const meta = {
  title: 'Patterns/Eval Compare',
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Eval Compare** ([open in Figma](${FIGMA_URL})): two runs of the same eval side by side. Each case has a score and a \`pass\` in the baseline (\`before\`) and the candidate (\`after\`); the component says what became of it: Fixed, Regressed, or pass and fail when it did not move. All, Changed and Failing carry their counts, and a row opens in place to show both outputs under what was expected.

One case is open at a time. \`visibleRows\` limits the list; Show more reveals the rest and moves focus to its first row. Screen readers hear each score with its version, so the columns are not the only sign.

**When to use:** before replacing a live prompt or model, to see what the new version wins and what it breaks.
**When not to use:** the result of one version on its own (use Eval Scorecard).`,
      },
    },
  },
} satisfies Meta;

export default meta;

const box = (node: ReactNode) => <div style={{ width: 640 }}>{node}</div>;

/** Filter the cases, open a row to compare the outputs, show the rest. */
export const Playground: StoryObj = {
  render: () => box(<SupportCompare />),
};

/** Figma's All: every case, the changes marked. */
export const All: StoryObj = {
  render: () => box(<SupportCompare state="all" />),
};

/** Figma's Changed: only cases whose verdict moved. */
export const Changed: StoryObj = {
  render: () => box(<SupportCompare state="changed" />),
};

/** Figma's Open row: both outputs in place, with scores. */
export const OpenRow: StoryObj = {
  render: () => box(<SupportCompare state="open" />),
};

/** Figma's Failing: what still fails in v14. */
export const Failing: StoryObj = {
  render: () => box(<SupportCompare state="failing" />),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ display: 'grid' }}>
      {(['light', 'dark'] as const).map((scheme) => (
        <div key={scheme} data-ds-brand="theme-1" data-ds-scheme={scheme} style={{ background: 'var(--ds-background)', padding: 24, display: 'grid', gridTemplateColumns: 'repeat(2, 640px)', gap: 40, alignItems: 'start' }}>
          <SupportCompare state="open" />
          <SupportCompare state="failing" />
        </div>
      ))}
    </div>
  ),
};
