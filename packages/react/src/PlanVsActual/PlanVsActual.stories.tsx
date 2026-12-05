import type { Meta, StoryObj } from '@storybook/react-vite';
import { useEffect, useState, type CSSProperties } from 'react';
import { PlanVsActual } from './PlanVsActual';
import { AHEAD, BEHIND, FINISHED, run, TASK, TOOK } from './PlanVsActual.fixtures';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6155-3862';

const meta = {
  title: 'Patterns/Plan vs Actual',
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Plan vs Actual** ([open in Figma](${FIGMA_URL})): a run's \`steps\` on a timeline, each with the seconds it was \`planned\` and, done, the seconds it took (\`actual\`). The plan is a dashed bar, what a step took is blue and the time over its plan amber; lines mark \`now\`, the planned finish and the ETA. The header compares time and \`cost\` with the plan, and the badge says how far behind or ahead the run is. The layout comes from \`planTimeline\` in \`@helloantek/ds-core\`.

**When to use:** a run with a plan whose steps have time estimates, to show where it slips.
**When not to use:** steps without estimates (use Agent Plan or Agent Trail), or a run too short for a timeline to matter.`,
      },
    },
  },
} satisfies Meta;

export default meta;

const WIDTH: CSSProperties = { width: 'min(760px, calc(100vw - 32px))' };

/** A run at 8× speed: each step takes the time it does, and the ETA moves with it. */
export const Playground: StoryObj = {
  render: function Run() {
    const [now, setNow] = useState(0);
    const took: number[] = [];
    let left = now;
    for (const seconds of TOOK) {
      if (left < seconds) break;
      took.push(seconds);
      left -= seconds;
    }
    const done = took.length === TOOK.length;
    useEffect(() => {
      if (done) return;
      const timer = setTimeout(() => setNow((s) => s + 1), 125);
      return () => clearTimeout(timer);
    }, [now, done]);
    return <PlanVsActual style={WIDTH} task={TASK} steps={run(took)} now={now} cost={{ spent: `$${(now * 0.0027).toFixed(2)}`, budget: '$0.60' }} />;
  },
};

/** Behind: the copy ran 18 s over, so the ETA is past the plan. */
export const Behind: StoryObj = {
  render: () => <PlanVsActual style={WIDTH} task={TASK} steps={BEHIND} now={108} cost={{ spent: '$0.21', budget: '$0.60' }} />,
};

/** Ahead: the steps so far were quicker than planned. */
export const Ahead: StoryObj = {
  render: () => <PlanVsActual style={WIDTH} task={TASK} steps={AHEAD} now={70} cost={{ spent: '$0.12', budget: '$0.60' }} />,
};

/** Finished: no now or ETA; the badge says how far over plan it ended. */
export const Finished: StoryObj = {
  render: () => <PlanVsActual style={WIDTH} task={TASK} steps={FINISHED} cost={{ spent: '$0.58', budget: '$0.60' }} />,
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(800px, 1fr))' }}>
      {(['light', 'dark'] as const).map((scheme) => (
        <div key={scheme} data-ds-brand="theme-1" data-ds-scheme={scheme} style={{ background: 'var(--ds-background)', padding: 24, display: 'grid', gap: 16, justifyItems: 'start' }}>
          <PlanVsActual style={WIDTH} task={`${TASK} (${scheme})`} steps={BEHIND} now={108} cost={{ spent: '$0.21', budget: '$0.60' }} />
          <PlanVsActual style={WIDTH} task={`${TASK} (${scheme}, ahead)`} steps={AHEAD} now={70} cost={{ spent: '$0.12', budget: '$0.60' }} />
          <PlanVsActual style={WIDTH} task={`${TASK} (${scheme}, finished)`} steps={FINISHED} cost={{ spent: '$0.58', budget: '$0.60' }} />
        </div>
      ))}
    </div>
  ),
};
