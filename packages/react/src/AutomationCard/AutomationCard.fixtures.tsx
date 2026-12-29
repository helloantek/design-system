import { RiDriveFill, RiMailLine, RiSlackFill } from '@remixicon/react';
import { useEffect, useRef, useState } from 'react';
import { Button } from '../Button';
import { AutomationCard, type AutomationStatus, type AutomationStep } from './AutomationCard';

// Figma's Automation Card sample (8300:17683): an invoice collector that files invoices and posts them to Slack.

export const INVOICE_STEPS: AutomationStep[] = [
  { id: 'mail', kind: 'when', icon: <RiMailLine />, title: 'An invoice arrives at billing@acme.com', description: 'Any sender, with a PDF attached' },
  { id: 'drive', kind: 'then', icon: <RiDriveFill />, title: 'Save the PDF to Finance › Invoices', description: 'Named by supplier and date' },
  { id: 'slack', kind: 'then', icon: <RiSlackFill />, title: 'Post a summary to #finance', description: 'Supplier, amount and due date', error: 'Slack signed out on Tuesday; reconnect it to post again' },
];

const TEXT: Record<AutomationStatus, string> = {
  on: '14 runs today · last at 09:42',
  running: 'Run 15 · started 10:03',
  paused: 'Paused by Riley Park at 11:20',
  error: 'Stopped at 10:05 · 3 invoices waiting',
};

/** Figma's four states, as they are drawn. */
export function InvoiceCollector({ status = 'on' }: { status?: AutomationStatus }) {
  return (
    <AutomationCard
      name="Invoice collector"
      subtitle="Acme Books · made by Riley Park"
      status={status}
      statusText={TEXT[status]}
      steps={INVOICE_STEPS}
      running={1}
      failed={2}
      reconnectLabel="Reconnect Slack"
      reconnectIcon={<RiSlackFill />}
    />
  );
}

const clock = () => new Date().toTimeString().slice(0, 5);

/**
 * The automation live: Send an invoice runs it step by step; the switch pauses it; Sign Slack out makes the next run
 * stop at the Slack step, and Reconnect Slack sends what waited.
 */
export function LiveAutomationCard({ stepMs = 1200 }: { stepMs?: number }) {
  const [status, setStatus] = useState<AutomationStatus>('on');
  const [runs, setRuns] = useState(14);
  const [running, setRunning] = useState(0);
  const [text, setText] = useState(TEXT.on);
  const [slackOut, setSlackOut] = useState(false);
  const [waiting, setWaiting] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const step = (index: number, run: number) => {
    if (index === 2 && slackOut) {
      setWaiting((n) => n + 1);
      setStatus('error');
      setText(`Stopped at ${clock()} · invoices waiting for Slack`);
      return;
    }
    if (index === INVOICE_STEPS.length) {
      setRuns(run);
      setStatus('on');
      setText(`${run} runs today · last at ${clock()}`);
      return;
    }
    setRunning(index);
    timer.current = setTimeout(() => step(index + 1, run), stepMs);
  };
  const send = () => {
    const run = runs + 1;
    setStatus('running');
    setText(`Run ${run} · started ${clock()}`);
    step(0, run);
  };
  const toggle = (on: boolean) => {
    clearTimeout(timer.current);
    setStatus(on ? 'on' : 'paused');
    setText(on ? `${runs} runs today · last at 09:42` : `Paused by you at ${clock()}`);
  };
  const reconnect = () => {
    setSlackOut(false);
    setRuns(runs + waiting);
    setWaiting(0);
    setStatus('on');
    setText(`${runs + waiting} runs today · last at ${clock()}`);
  };

  return (
    <div style={{ display: 'grid', gap: 12 }}>
      <AutomationCard
        name="Invoice collector"
        subtitle="Acme Books · made by Riley Park"
        status={status}
        statusText={text}
        steps={INVOICE_STEPS}
        running={running}
        failed={2}
        on={status !== 'paused'}
        onOnChange={toggle}
        reconnectLabel="Reconnect Slack"
        reconnectIcon={<RiSlackFill />}
        onReconnect={reconnect}
      />
      <div style={{ display: 'flex', gap: 8 }}>
        <Button variant="outline" size="sm" disabled={status !== 'on'} onClick={send}>
          Send an invoice
        </Button>
        <Button variant="ghost" size="sm" disabled={slackOut || status === 'error'} onClick={() => setSlackOut(true)}>
          Sign Slack out
        </Button>
      </div>
    </div>
  );
}
