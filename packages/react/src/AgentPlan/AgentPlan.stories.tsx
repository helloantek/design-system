import type { Meta, StoryObj } from '@storybook/react-vite';
import { useEffect, useState, type CSSProperties } from 'react';
import { AgentPlan, type AgentPlanStatus, type AgentPlanStep } from './AgentPlan';
import { DONE_PLAN, FAILED_PLAN, IMPORT, PLAN, RUNNING_PLAN, TITLE } from './AgentPlan.fixtures';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6150-3487';

const meta = {
  title: 'Patterns/Agent Plan',
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Agent Plan** ([open in Figma](${FIGMA_URL})): the steps an agent means to take, to review before it starts and to follow while it runs. What it is for (\`title\`), how many steps and where it stands (\`summary\`, in the status's colour); each step with what it covers and the tool it uses. In review (\`status="review"\`) a double-click (or Enter) on a step's name renames it (Enter saves, Esc cancels), its grip moves it (drag it, or ArrowUp / ArrowDown on it), Remove takes it out and Add step adds one; \`onStepsChange\` gets the new steps, and Run plan (⌘↵) starts it. Running, each step is done, running (with what it is doing) or still to do, with its time; failed, the step that stopped it says why, with Retry from here (\`onRetry\`) and a second action (\`stepAction\`); done, one line per step.

**When to use:** the agent proposes several steps and people should see, and may change, them before it runs; then follow them.
**When not to use:** one step that needs an OK (use Approval Card), or a log of what an agent already did (use Agent Trail).`,
      },
    },
  },
} satisfies Meta;

export default meta;

const WIDTH: CSSProperties = { width: 'min(420px, calc(100vw - 32px))' };
const clock = (s: number) => (s < 60 ? `${s}s` : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`);

/**
 * Review the plan, change it, then Run plan (⌘↵): each step runs for a few seconds; "Check for broken links" fails the
 * first time, and Retry from here goes on from it.
 */
export const Playground: StoryObj = {
  render: function Run() {
    const [steps, setSteps] = useState<AgentPlanStep[]>(PLAN);
    const [status, setStatus] = useState<AgentPlanStatus>('review');
    const [current, setCurrent] = useState(0);
    const [tick, setTick] = useState(0);
    const [times, setTimes] = useState<number[]>([]);
    const [failedOnce, setFailedOnce] = useState(false);
    useEffect(() => {
      if (status !== 'running') return;
      const timer = setTimeout(() => {
        const step = steps[current];
        if (step?.id === 'check' && !failedOnce && tick >= 1) {
          setFailedOnce(true);
          setStatus('failed');
          return;
        }
        if (tick < 2) {
          setTick(tick + 1);
          return;
        }
        setTimes([...times, tick + 1]);
        setTick(0);
        if (current + 1 >= steps.length) setStatus('done');
        setCurrent(current + 1);
      }, 1000);
      return () => clearTimeout(timer);
    }, [status, tick, current, steps, times, failedOnce]);

    const start = (from = 0) => {
      setCurrent(from);
      setTimes(times.slice(0, from));
      setTick(0);
      setStatus('running');
    };
    const total = times.reduce((a, b) => a + b, 0) + (status === 'done' ? 0 : tick);
    const shown: AgentPlanStep[] =
      status === 'review'
        ? steps
        : steps.map((step, index) =>
            index < current || status === 'done'
              ? { ...step, status: 'done', time: clock(times[index] ?? 0) }
              : index === current && status === 'running'
              ? {
                  ...step,
                  status: 'running',
                  activity: 'Working',
                  time: clock(tick),
                }
              : index === current && status === 'failed'
              ? {
                  ...step,
                  status: 'failed',
                  time: clock(tick),
                  error: '14 links still point to help.old.io.',
                }
              : step
          );
    const summary =
      status === 'review' ? `~${steps.length} min` : status === 'running' ? `Running · ${clock(total)}` : status === 'failed' ? `Stopped at step ${current + 1}` : `Done in ${clock(total)}`;
    return (
      <AgentPlan
        title={TITLE}
        status={status}
        summary={summary}
        steps={shown}
        onStepsChange={setSteps}
        onRun={() => start()}
        onCancel={() => setStatus('review')}
        onPause={() => setStatus('review')}
        onRetry={() => start(current)}
        onEdit={() => setStatus('review')}
        stepAction="Show links"
        onRunAgain={() => {
          setFailedOnce(false);
          start();
        }}
        style={WIDTH}
      />
    );
  },
};

/** Figma "Review": the plan before it runs; hover a step for its grip and Remove. */
export const Review: StoryObj = {
  render: () => <AgentPlan title={TITLE} summary="~6 min" defaultSteps={PLAN} style={WIDTH} />,
};

/** Figma "Edit": a step's name in an Input; Enter saves, Esc cancels. */
export const Edit: StoryObj = {
  render: () => (
    <AgentPlan title={TITLE} summary="~6 min" defaultSteps={PLAN.map((s) => (s === IMPORT ? { ...s, label: 'Import into support.acme.com' } : s))} defaultRenaming="import" style={WIDTH} />
  ),
};

/** Figma "Running": done, running with what it is doing, still to do; each with its time. */
export const Running: StoryObj = {
  render: () => <AgentPlan title={TITLE} status="running" summary="Running · 2:02" steps={RUNNING_PLAN} style={WIDTH} />,
};

/** Figma "Failed": the step that stopped it says why, with Retry from here. */
export const Failed: StoryObj = {
  render: () => <AgentPlan title={TITLE} status="failed" summary="Stopped at step 4" steps={FAILED_PLAN} onRetry={() => {}} stepAction="Show links" style={WIDTH} />,
};

/** Figma "Done": one line per step, with its time. */
export const Done: StoryObj = {
  render: () => <AgentPlan title={TITLE} status="done" summary="Done in 5:13" steps={DONE_PLAN} style={WIDTH} />,
};

/** Light and Dark, driven only by tokens. */
export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))',
      }}
    >
      {(['light', 'dark'] as const).map((scheme) => (
        <div
          key={scheme}
          data-ds-brand="theme-1"
          data-ds-scheme={scheme}
          style={{
            background: 'var(--ds-background)',
            padding: 24,
            display: 'grid',
            gap: 16,
            justifyItems: 'start',
          }}
        >
          <AgentPlan title={`${TITLE} (${scheme})`} summary="~6 min" defaultSteps={PLAN} style={WIDTH} />
          <AgentPlan title={`${TITLE} (${scheme}, running)`} status="running" summary="Running · 2:02" steps={RUNNING_PLAN} style={WIDTH} />
          <AgentPlan title={`${TITLE} (${scheme}, failed)`} status="failed" summary="Stopped at step 4" steps={FAILED_PLAN} onRetry={() => {}} stepAction="Show links" style={WIDTH} />
          <AgentPlan title={`${TITLE} (${scheme}, done)`} status="done" summary="Done in 5:13" steps={DONE_PLAN} style={WIDTH} />
        </div>
      ))}
    </div>
  ),
};
