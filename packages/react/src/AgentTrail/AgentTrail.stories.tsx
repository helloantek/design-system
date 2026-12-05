import type { Meta, StoryObj } from '@storybook/react-vite';
import { useEffect, useState, type CSSProperties } from 'react';
import { AgentTrail, type AgentStep } from './AgentTrail';
import { DONE, FAILED, LONG, STARTING, WAITING, WORKING } from './AgentTrail.fixtures';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6150-2956';

const meta = {
  title: 'Patterns/Agent Trail',
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Agent Trail** ([open in Figma](${FIGMA_URL})): the steps of one agent run as a quiet trail. A line joins the \`steps\`; done ones turn green with their \`time\`, the one at work (\`running\`) shows what it is doing (\`activity\`), its \`substeps\` and a live timer, a step that needs you (\`waiting\`) asks in amber with Decline (Esc) and its default button (Enter), a failure is red with Retry step and Skip. A step not started that will ask is marked \`needsYou\`. Long runs fold their earlier done steps (\`foldDone\`) and the steps far ahead (\`foldAhead\`); a finished run (\`status="done"\`) folds into one line that opens back into the trail. The app counts the time.

**When to use:** following one agent run step by step as it happens: what is done, what it is doing now, and its sub-steps.
**When not to use:** time and cost per step matter most (use Trace Waterfall), or many agents run at once (use Agent Fleet or Agent Lanes).`,
      },
    },
  },
} satisfies Meta;

export default meta;

const WIDTH: CSSProperties = { width: 'min(400px, calc(100vw - 32px))' };
const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

/** A run that plays itself: the timer counts, sub-steps go by, then it waits for you; Send email or Decline. */
export const Playground: StoryObj = {
  render: function Run() {
    const [tick, setTick] = useState(0);
    const [answer, setAnswer] = useState<'sent' | 'declined' | null>(null);
    const waiting = tick >= 8 && answer === null;
    useEffect(() => {
      if (waiting || tick > 12) return;
      const t = setTimeout(() => setTick((n) => n + 1), 1000);
      return () => clearTimeout(t);
    }, [tick, waiting]);
    const issuing = tick < 5;
    const steps: AgentStep[] = [
      { label: 'Found the order', status: 'done', time: '4s' },
      { label: 'Checked the refund policy', status: 'done', time: '6s' },
      issuing
        ? {
            label: 'Issuing the refund',
            status: 'running',
            activity: 'Issuing',
            time: clock(tick + 7),
            substeps: [{ label: 'Created the refund', detail: 're_1Q8x…' }, { label: 'Waiting for the bank', status: 'running', time: clock(tick + 5) }],
          }
        : { label: 'Issued the refund', status: 'done', time: '12s' },
      answer === 'sent'
        ? { label: 'Emailed Ana', status: 'done', time: '1s' }
        : answer === 'declined'
          ? { label: 'Email Ana', status: 'failed', activity: 'Declined', description: 'You declined: no email went out.' }
          : waiting
            ? { label: 'Email Ana', status: 'waiting', description: 'Sends the refund confirmation to ana.silva@mail.pt. Nothing goes out until you say so.' }
            : { label: 'Email Ana', status: issuing ? 'pending' : 'running', activity: 'Writing', needsYou: issuing, time: issuing ? undefined : clock(tick - 5) },
      answer === 'sent' && tick > 10 ? { label: 'Closed the ticket', status: 'done', time: '2s' } : answer === 'sent' ? { label: 'Closing the ticket', status: 'running', activity: 'Closing', time: clock(tick - 8) } : { label: 'Close the ticket', status: 'pending' },
    ];
    const allDone = steps.every((s) => s.status === 'done');
    return (
      <AgentTrail
        title={allDone ? 'Refunded Ana Silva’s order' : 'Refund Ana Silva’s order'}
        meta={allDone ? '5 steps · 1:32' : `${steps.filter((s) => s.status === 'done').length + 1} / 5`}
        status={allDone ? 'done' : waiting ? 'needs-you' : answer === 'declined' ? 'failed' : 'working'}
        steps={steps}
        approveLabel="Send email"
        onApprove={() => setAnswer('sent')}
        onDecline={() => setAnswer('declined')}
        style={WIDTH}
      />
    );
  },
};

/** Figma "Working": step 3 of 5, its sub-steps and a live timer. */
export const Working: StoryObj = {
  render: () => <AgentTrail title="Refund Ana Silva’s order" meta="3 / 5" steps={WORKING} style={WIDTH} />,
};

/** Figma "Needs you": the run waits at a step that asks for your OK. Esc or Decline declines, Enter or Send email sends. */
export const NeedsYou: StoryObj = {
  render: function Ask() {
    const [answer, setAnswer] = useState<'sent' | 'declined' | null>(null);
    const steps: AgentStep[] =
      answer === null
        ? WAITING
        : [
            WAITING[0],
            answer === 'sent' ? { label: 'Emailed Ana', status: 'done', time: '1s' } : { label: 'Email Ana', status: 'failed', activity: 'Declined', description: 'You declined: no email went out.' },
            WAITING[2],
          ];
    return (
      <AgentTrail
        title="Refund Ana Silva’s order"
        status={answer === null ? 'needs-you' : answer === 'sent' ? 'working' : 'failed'}
        steps={steps}
        approveLabel="Send email"
        onApprove={() => setAnswer('sent')}
        onDecline={() => setAnswer('declined')}
        style={WIDTH}
      />
    );
  },
};

/** Figma "Failed": what went wrong, and Retry from that step. */
export const Failed: StoryObj = {
  render: () => <AgentTrail title="Refund Ana Silva’s order" status="failed" steps={FAILED} onRetry={() => {}} onSkip={() => {}} style={WIDTH} />,
};

/** Figma "Long run": done steps fold, so the current one stays in view; open the earlier ones. */
export const LongRun: StoryObj = {
  render: () => <AgentTrail title="Migrate the billing tables" meta="9 / 12" steps={LONG} foldDone={2} foldAhead={1} style={WIDTH} />,
};

/** Figma "Starting": no plan yet, only the first step. */
export const Starting: StoryObj = {
  render: () => <AgentTrail title="Refund Ana Silva’s order" meta="Planning…" steps={STARTING} style={WIDTH} />,
};

/** Figma "Done": folds to one line, opens back into the trail. */
export const Done: StoryObj = {
  render: () => <AgentTrail title="Refunded Ana Silva’s order" meta="5 steps · 1:32" status="done" steps={DONE} style={WIDTH} />,
};

/** Light and Dark, driven only by tokens. */
export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))' }}>
      {(['light', 'dark'] as const).map((scheme) => (
        <div key={scheme} data-ds-brand="theme-1" data-ds-scheme={scheme} style={{ background: 'var(--ds-background)', padding: 24, display: 'grid', gap: 16, justifyItems: 'start' }}>
          <AgentTrail title={`Refund Ana Silva’s order (${scheme})`} meta="3 / 5" steps={WORKING} style={WIDTH} />
          <AgentTrail title={`Refund Ana Silva’s order (${scheme}, failed)`} status="failed" steps={FAILED} onRetry={() => {}} onSkip={() => {}} style={WIDTH} />
        </div>
      ))}
    </div>
  ),
};
