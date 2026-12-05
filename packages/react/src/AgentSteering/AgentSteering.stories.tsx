import type { Meta, StoryObj } from '@storybook/react-vite';
import { useEffect, useState, type CSSProperties } from 'react';
import { AgentSteering, type AgentSteeringNote, type AgentSteeringStatus, type AgentSteeringStep } from './AgentSteering';
import { DONE, DRAFTING, INTERRUPTED, NOTE, PAUSED, PICKED_UP, QUEUED, TITLE } from './AgentSteering.fixtures';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6155-3326';

const meta = {
  title: 'Patterns/Agent Steering',
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Agent Steering** ([open in Figma](${FIGMA_URL})): steer an agent while it works. What it works on (\`title\`, \`meta\`), where it stands (\`status\`, \`statusText\`) and its \`steps\`. Write a note and **Queue for next step** (Enter, \`onQueue\`) or **Interrupt now** (Ctrl+Enter or ⌘+Enter, \`onInterrupt\`). A queued note (\`queued\`) waits under the step it will join, with Now (\`onSendNow\`) and Remove (\`onRemove\`); picked up, it becomes part of that step (\`note\` on the step). Pause and Resume sit in the header (\`onPause\`, \`onResume\`); done, the field goes and the header offers \`doneAction\`.

**When to use:** giving an agent new instructions while it works, either for its next step or as an interruption now.
**When not to use:** the agent is done or idle: a normal message is enough. Use Agent Plan to change steps before the run starts.`,
      },
    },
  },
} satisfies Meta;

export default meta;

const WIDTH: CSSProperties = { width: 'min(440px, calc(100vw - 32px))' };
const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

const PLAN: { id: string; label: string; activity: string }[] = [
  { id: 'read', label: 'Read the current pricing page', activity: 'Reading' },
  { id: 'draft', label: 'Draft the new plan table', activity: 'Drafting' },
  { id: 'faq', label: 'Update the FAQ', activity: 'Editing' },
  { id: 'mobile', label: 'Check the page on mobile', activity: 'Checking' },
  { id: 'pr', label: 'Open a pull request', activity: 'Opening' },
];

/**
 * A run that steps on every 5 seconds. Queue a note (Enter) and the next step picks it up; Interrupt now (Ctrl+Enter)
 * stops the step and runs your note first; Pause holds it.
 */
export const Playground: StoryObj = {
  render: function Run() {
    const [steps, setSteps] = useState<AgentSteeringStep[]>(() => PLAN.map((step, index) => ({ id: step.id, label: step.label, status: index === 0 ? 'running' : 'pending', activity: index === 0 ? step.activity : undefined, time: index === 0 ? '0:00' : undefined })));
    const [queued, setQueued] = useState<AgentSteeringNote[]>([]);
    const [status, setStatus] = useState<AgentSteeringStatus>('running');
    const [elapsed, setElapsed] = useState(0);
    const [tick, setTick] = useState(0);
    const current = steps.findIndex((step) => step.status === 'running' || step.status === 'paused');

    useEffect(() => {
      if (status === 'paused' || status === 'done') return;
      const timer = setTimeout(() => {
        setElapsed((s) => s + 1);
        if (status === 'replanning') {
          setStatus('running');
          return;
        }
        if (tick < 4) {
          setTick(tick + 1);
          setSteps((all) => all.map((step, index) => (index === current ? { ...step, time: clock(tick + 1) } : step)));
          return;
        }
        setTick(0);
        setSteps((all) => {
          const next = all.findIndex((step, index) => index > current && step.status === 'pending');
          return all.map((step, index) => {
            if (index === current) return { ...step, status: 'done', activity: undefined, description: undefined, time: `${tick + 1}s`, note: step.note && { ...step.note, state: 'used' } };
            if (index === next) {
              const plan = PLAN.find((p) => p.id === step.id);
              return { ...step, status: 'running', activity: plan?.activity ?? 'Working', time: '0:00', note: queued.length ? { text: queued.map((q) => q.text).join(' · '), state: 'picked-up' } : undefined };
            }
            return step;
          });
        });
        setQueued([]);
        if (current === steps.length - 1) setStatus('done');
      }, 1000);
      return () => clearTimeout(timer);
    }, [status, tick, current, steps.length, queued]);

    const interrupt = (text: string) => {
      setTick(0);
      setStatus('replanning');
      setSteps((all) => {
        const at = all.findIndex((step) => step.status === 'running' || step.status === 'paused');
        const stopped = all.map((step, index) => (index === at ? { ...step, status: 'stopped' as const, activity: 'Stopped' } : step));
        stopped.splice(at + 1, 0, { id: `note-${Date.now()}`, label: text, status: 'running', activity: 'Replanning', time: '0:00', description: 'Your note, sent as an interrupt' });
        return stopped;
      });
    };

    const done = steps.filter((step) => step.status === 'done').length;
    return (
      <AgentSteering
        style={WIDTH}
        title={TITLE}
        meta={status === 'done' ? `Sonnet · ${steps.length} steps · ${clock(elapsed)}` : status === 'replanning' ? 'Sonnet · interrupted' : `Sonnet · step ${done + 1} of ${steps.length}`}
        status={status}
        statusText={status === 'replanning' ? 'Replanning' : `${status === 'paused' ? 'Paused' : 'Running'} · ${clock(elapsed)}`}
        steps={steps}
        queued={queued}
        onQueue={(text) => setQueued((all) => [...all, { id: `q-${Date.now()}`, text }])}
        onInterrupt={interrupt}
        onSendNow={(id) => {
          const item = queued.find((q) => q.id === id);
          setQueued((all) => all.filter((q) => q.id !== id));
          if (item) interrupt(String(item.text));
        }}
        onRemove={(id) => setQueued((all) => all.filter((q) => q.id !== id))}
        onPause={() => {
          setStatus('paused');
          setSteps((all) => all.map((step) => (step.status === 'running' ? { ...step, status: 'paused', activity: 'Paused', time: undefined } : step)));
        }}
        onResume={() => {
          setStatus('running');
          setSteps((all) => all.map((step) => (step.status === 'paused' ? { ...step, status: 'running', activity: PLAN.find((p) => p.id === step.id)?.activity ?? 'Working' } : step)));
        }}
        doneAction="Open pull request"
      />
    );
  },
};

/** Writing a note: queue it for the next step, or interrupt now. */
export const Writing: StoryObj = {
  render: () => <AgentSteering style={WIDTH} title={TITLE} meta="Sonnet · step 2 of 5" statusText="Running · 1:24" steps={DRAFTING('0:41')} defaultNote={NOTE} />,
};

/** Queued: the note waits under the step it will join. */
export const Queued: StoryObj = {
  render: () => <AgentSteering style={WIDTH} title={TITLE} meta="Sonnet · step 2 of 5" statusText="Running · 1:31" steps={DRAFTING('0:48')} queued={QUEUED} />,
};

/** Picked up: the note becomes part of the step. */
export const PickedUp: StoryObj = {
  name: 'Picked up',
  render: () => <AgentSteering style={WIDTH} title={TITLE} meta="Sonnet · step 3 of 5" statusText="Running · 2:05" steps={PICKED_UP} />,
};

/** Interrupted: the step stops, your note runs first. */
export const Interrupted: StoryObj = {
  render: () => <AgentSteering style={WIDTH} title={TITLE} meta="Sonnet · interrupted" status="replanning" steps={INTERRUPTED} />,
};

/** Paused: notes still queue; Resume in the header. */
export const Paused: StoryObj = {
  render: () => <AgentSteering style={WIDTH} title={TITLE} meta="Sonnet · step 2 of 5" status="paused" statusText="Paused · 3:10" steps={PAUSED} />,
};

/** Done: no field; the notes it used stay with their steps. */
export const Done: StoryObj = {
  render: () => <AgentSteering style={WIDTH} title={TITLE} meta="Sonnet · 5 steps · 4:12" status="done" steps={DONE} doneAction="Open pull request" />,
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(480px, 1fr))' }}>
      {(['light', 'dark'] as const).map((scheme) => (
        <div key={scheme} data-ds-brand="theme-1" data-ds-scheme={scheme} style={{ background: 'var(--ds-background)', padding: 24, display: 'grid', gap: 16, justifyItems: 'start' }}>
          <AgentSteering style={WIDTH} title={`${TITLE} (${scheme})`} meta="Sonnet · step 2 of 5" statusText="Running · 1:31" steps={DRAFTING('0:48')} queued={QUEUED} />
          <AgentSteering style={WIDTH} title={`${TITLE} (${scheme}, picked up)`} meta="Sonnet · step 3 of 5" statusText="Running · 2:05" steps={PICKED_UP} />
          <AgentSteering style={WIDTH} title={`${TITLE} (${scheme}, paused)`} meta="Sonnet · step 2 of 5" status="paused" statusText="Paused · 3:10" steps={PAUSED} />
          <AgentSteering style={WIDTH} title={`${TITLE} (${scheme}, done)`} meta="Sonnet · 5 steps · 4:12" status="done" steps={DONE} doneAction="Open pull request" />
        </div>
      ))}
    </div>
  ),
};
