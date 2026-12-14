import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState, type ReactNode } from 'react';
import { ExperimentCard, type ExperimentPhase } from './ExperimentCard';
import { EARLY, METRICS, RUNNING, WINNER } from './ExperimentCard.fixtures';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6459-7725';

const meta = {
  title: 'Patterns/Experiment Card',
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Experiment Card** ([open in Figma](${FIGMA_URL})): an A/B test at a glance. Its \`name\`, \`phase\` and \`when\`, the \`leader\` and its lift; a switch between the \`metrics\`; a row per variant (\`variants\`) with its letter, rate, lift against the base (green up, red down) and a bar in its own colour (\`experimentBars\` in ds-core). When the result is clear the \`winner\` is marked and can be shipped (\`action\`); early on (\`phase="early"\`) it says it is too soon and the lifts stay grey.

**When to use:** an A/B test at a glance: its status, the leading variant, lift and confidence per metric.
**When not to use:** there is only one variant, or the analysis needs full statistics (link to the experiment report).`,
      },
    },
  },
} satisfies Meta;

export default meta;

const box = (node: ReactNode) => <div style={{ width: 380 }}>{node}</div>;
const base = { name: 'Signup button copy', metrics: METRICS };

function Live() {
  const [phase, setPhase] = useState<ExperimentPhase>('done');
  return phase === 'shipped' ? (
    <ExperimentCard {...base} phase="shipped" when="Mar 24" leader="B +12.4%" variants={WINNER} winner="b" note={'"Try it free" is live for everyone since Mar 24.'} action="Undo" onAction={() => setPhase('done')} />
  ) : (
    <ExperimentCard {...base} phase="done" when="14 of 14 days" leader="B +12.4%" variants={WINNER} winner="b" note="B wins with 97% confidence." action="Ship B" onAction={() => setPhase('shipped')} />
  );
}

/** Ship the winner, then undo it. */
export const Playground: StoryObj = {
  render: () => box(<Live />),
};

/** Figma's Running. */
export const Running: StoryObj = {
  render: () => box(<ExperimentCard {...base} phase="running" when="Day 9 of 14" leader="B +11.9%" variants={RUNNING} note="B leads with 88% confidence. 5 days to go." action="Stop test" />),
};

/** Figma's A clear winner. */
export const AClearWinner: StoryObj = {
  render: () => box(<ExperimentCard {...base} phase="done" when="14 of 14 days" leader="B +12.4%" variants={WINNER} winner="b" note="B wins with 97% confidence." action="Ship B" />),
};

/** Figma's Too early to tell. */
export const TooEarlyToTell: StoryObj = {
  render: () => box(<ExperimentCard {...base} phase="early" when="Day 2 of 14" variants={EARLY} note="Too early to tell: 412 of 3,000 visitors needed." />),
};

/** Figma's Shipped. */
export const Shipped: StoryObj = {
  render: () => box(<ExperimentCard {...base} phase="shipped" when="Mar 24" leader="B +12.4%" variants={WINNER} winner="b" note={'"Try it free" is live for everyone since Mar 24.'} action="Undo" />),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ display: 'grid' }}>
      {(['light', 'dark'] as const).map((scheme) => (
        <div key={scheme} data-ds-brand="theme-1" data-ds-scheme={scheme} style={{ background: 'var(--ds-background)', padding: 24, display: 'grid', gridTemplateColumns: 'repeat(2, 380px)', gap: 40, alignItems: 'start' }}>
          <ExperimentCard {...base} name={`Signup button copy (${scheme})`} phase="running" when="Day 9 of 14" leader="B +11.9%" variants={RUNNING} note="B leads with 88% confidence. 5 days to go." action="Stop test" />
          <ExperimentCard {...base} name={`Signup button copy (${scheme}, done)`} phase="done" when="14 of 14 days" leader="B +12.4%" variants={WINNER} winner="b" note="B wins with 97% confidence." action="Ship B" />
        </div>
      ))}
    </div>
  ),
};
