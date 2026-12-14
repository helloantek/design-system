import { ExperimentCard } from '@helloantek/ds-react';
import { EARLY, METRICS, RUNNING, WINNER } from '../../../packages/react/src/ExperimentCard/ExperimentCard.fixtures';
import type { Renderer } from './types';

// Maps the Sort UI 2.0 pattern "Experiment Card" (6459:7725) to code: the four state cards, 380 px wide.
export const renderExperimentCard: Renderer = (p) => {
  const base = { name: 'Signup button copy', metrics: METRICS };
  return (
    <div id="target" style={{ display: 'inline-block', padding: 8, background: 'var(--ds-background)' }}>
      <div style={{ width: 380 }}>
        {p.State === 'A clear winner' ? (
          <ExperimentCard {...base} phase="done" when="14 of 14 days" leader="B +12.4%" variants={WINNER} winner="b" note="B wins with 97% confidence." action="Ship B" />
        ) : p.State === 'Too early to tell' ? (
          <ExperimentCard {...base} phase="early" when="Day 2 of 14" variants={EARLY} note="Too early to tell: 412 of 3,000 visitors needed." />
        ) : p.State === 'Shipped' ? (
          <ExperimentCard {...base} phase="shipped" when="Mar 24" leader="B +12.4%" variants={WINNER} winner="b" note={'"Try it free" is live for everyone since Mar 24.'} action="Undo" />
        ) : (
          <ExperimentCard {...base} phase="running" when="Day 9 of 14" leader="B +11.9%" variants={RUNNING} note="B leads with 88% confidence. 5 days to go." action="Stop test" />
        )}
      </div>
    </div>
  );
};
