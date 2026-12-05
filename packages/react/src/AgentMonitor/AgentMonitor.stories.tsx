import type { Meta, StoryObj } from '@storybook/react-vite';
import { useEffect, useState, type CSSProperties } from 'react';
import { AgentMonitor, type AgentMonitorStatus } from './AgentMonitor';
import { AGENT, ASK, ASK_NOW, ASK_STEPS, FAILED_NOW, FINISHED_NOW, FINISHED_STEPS, PAUSED_NOW, RUNNING_NOW, RUNNING_STEPS } from './AgentMonitor.fixtures';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6150-3218';

const meta = {
  title: 'Patterns/Agent Monitor',
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Agent Monitor** ([open in Figma](${FIGMA_URL})): one agent at work, as a compact card. Who it is (\`name\`, \`description\`), the bill so far (\`cost\`) and a status badge (\`status\`: running, needs-you, paused, finished, failed); a well with the step it is on and its clock (\`now\`), or the outcome, or why it failed; a time strip, one segment per finished step (its length after the square root of \`seconds\`) and the current one; the last \`shownSteps\` finished steps with the logo of each tool, each opening its details (tool, \`description\`, \`detail\`). When it needs your OK (\`ask\`) the well becomes the exact command with Decline (Esc) and Allow (Enter). The footer has Pause / Resume / Cancel / Retry / Run again, how far it is (\`progress\`) and the log. The chevron folds it into one bar (\`open\`).

**When to use:** a compact card for one running agent: status, the step it is on and the bill so far, for a sidebar or dashboard.
**When not to use:** people need the full step list (use Agent Trail), or there are many agents to compare (use Agent Fleet).`,
      },
    },
  },
} satisfies Meta;

export default meta;

const WIDTH: CSSProperties = { width: 'min(380px, calc(100vw - 32px))' };
const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

/** A run that plays itself: the clock counts, then it asks to publish. Pause, Resume, Cancel, Allow or Decline. */
export const Playground: StoryObj = {
  render: function Run() {
    const [tick, setTick] = useState(36);
    const [status, setStatus] = useState<AgentMonitorStatus>('running');
    useEffect(() => {
      if (status !== 'running') return;
      if (tick >= 46) {
        setStatus('needs-you');
        return;
      }
      const t = setTimeout(() => setTick((n) => n + 1), 1000);
      return () => clearTimeout(t);
    }, [tick, status]);
    const now =
      status === 'finished'
        ? FINISHED_NOW
        : status === 'failed'
          ? { label: 'Cancelled: nothing was published.', seconds: tick }
          : status === 'paused'
            ? { ...PAUSED_NOW, label: 'Paused while drafting the release notes', clock: clock(tick) }
            : { ...RUNNING_NOW, clock: clock(tick), seconds: tick };
    return (
      <AgentMonitor
        {...AGENT}
        cost={status === 'finished' ? '$0.06' : '$0.04'}
        status={status}
        now={now}
        ask={ASK}
        allowLabel="Publish"
        steps={status === 'finished' ? FINISHED_STEPS : RUNNING_STEPS}
        progress={status === 'finished' ? '6 / 6' : '4 / 6'}
        onPause={() => setStatus('paused')}
        onResume={() => setStatus('running')}
        onCancel={() => setStatus('failed')}
        onDecline={() => setStatus('failed')}
        onAllow={() => setStatus('finished')}
        onRetry={() => {
          setTick(36);
          setStatus('running');
        }}
        onRunAgain={() => {
          setTick(36);
          setStatus('running');
        }}
        style={WIDTH}
      />
    );
  },
};

/** Figma "Running": the step it is on, its clock, where the time went. */
export const Running: StoryObj = {
  render: () => <AgentMonitor {...AGENT} cost="$0.04" now={RUNNING_NOW} steps={RUNNING_STEPS} progress="4 / 6" style={WIDTH} />,
};

/** Figma "Needs you": the exact command; Esc or Decline declines, Enter or Allow allows. */
export const NeedsYou: StoryObj = {
  render: function Ask() {
    const [answer, setAnswer] = useState<'allowed' | 'declined' | null>(null);
    return (
      <AgentMonitor
        {...AGENT}
        cost="$0.05"
        status={answer === null ? 'needs-you' : answer === 'allowed' ? 'running' : 'failed'}
        now={answer === 'declined' ? { label: 'You declined: nothing was published.', seconds: 30 } : { ...ASK_NOW, clock: '0:01' }}
        ask={ASK}
        steps={ASK_STEPS}
        progress="5 / 6"
        onAllow={() => setAnswer('allowed')}
        onDecline={() => setAnswer('declined')}
        style={WIDTH}
      />
    );
  },
};

/** Figma "Paused": the clock shows how long it has waited. */
export const Paused: StoryObj = {
  render: () => <AgentMonitor {...AGENT} cost="$0.04" status="paused" now={PAUSED_NOW} steps={RUNNING_STEPS} progress="4 / 6" style={WIDTH} />,
};

/** Figma "Finished": the outcome in one line and the total time. */
export const Finished: StoryObj = {
  render: () => <AgentMonitor {...AGENT} cost="$0.06" status="finished" now={FINISHED_NOW} steps={FINISHED_STEPS} progress="6 / 6" style={WIDTH} />,
};

/** Figma "Failed": why, in words, and Retry. */
export const Failed: StoryObj = {
  render: () => <AgentMonitor {...AGENT} cost="$0.05" status="failed" now={FAILED_NOW} steps={RUNNING_STEPS} progress="5 / 6" style={WIDTH} />,
};

/** Figma "Step details": a click on a step (or its segment of the strip) opens what it did. */
export const StepDetails: StoryObj = {
  render: () => <AgentMonitor {...AGENT} cost="$0.04" now={RUNNING_NOW} steps={RUNNING_STEPS} progress="4 / 6" defaultOpenStep={1} style={WIDTH} />,
};

/** Figma "Folded": a bar with the step, the tools it has used, its clock and the bill; the chevron opens it. */
export const Folded: StoryObj = {
  render: () => <AgentMonitor {...AGENT} cost="$0.04" now={RUNNING_NOW} steps={RUNNING_STEPS} progress="4 / 6" defaultOpen={false} style={WIDTH} />,
};

/** Light and Dark, driven only by tokens. */
export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))' }}>
      {(['light', 'dark'] as const).map((scheme) => (
        <div key={scheme} data-ds-brand="theme-1" data-ds-scheme={scheme} style={{ background: 'var(--ds-background)', padding: 24, display: 'grid', gap: 16, justifyItems: 'start' }}>
          <AgentMonitor {...AGENT} name={`Release agent (${scheme})`} cost="$0.05" status="needs-you" ask={ASK} steps={ASK_STEPS} progress="5 / 6" style={WIDTH} />
          <AgentMonitor {...AGENT} name={`Release agent (${scheme}, finished)`} cost="$0.06" status="finished" now={FINISHED_NOW} steps={FINISHED_STEPS} progress="6 / 6" style={WIDTH} />
          <AgentMonitor {...AGENT} name={`Release agent (${scheme}, failed)`} cost="$0.05" status="failed" now={FAILED_NOW} steps={RUNNING_STEPS} progress="5 / 6" style={WIDTH} />
        </div>
      ))}
    </div>
  ),
};
