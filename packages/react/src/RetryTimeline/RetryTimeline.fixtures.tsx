import { useEffect, useState } from 'react';
import { Button } from '../Button';
import { ToggleGroup, ToggleGroupItem } from '../ToggleGroup';
import { RetryTimeline, type RetryAttempt } from './RetryTimeline';

// Figma's Retry Timeline sample (8135:16471): sending an invoice to the tax office's API, which limits calls and then
// stops answering.

const TIMED_OUT = { status: 'failed' as const, error: 'Timed out', details: ['POST api.ksef.mf.gov.pl/invoices', 'no answer after 30 s'] };
const FAILED: RetryAttempt[] = [
  { status: 'failed', at: 0, error: '429 Too Many Requests', details: ['retry-after: 2', 'api.ksef.mf.gov.pl limits 10 calls a second'] },
  { ...TIMED_OUT, at: 2 },
  { ...TIMED_OUT, at: 36 },
  { ...TIMED_OUT, at: 74 },
  { ...TIMED_OUT, at: 120, details: ['POST api.ksef.mf.gov.pl/invoices', 'no answer after 30 s, 5 times in 2 min 30 s'] },
];
const WORKED: RetryAttempt = { status: 'success', at: 74, details: ['200 OK in 1.9 s', '1 min 14 s after the first try'] };

export type SendInvoiceStart = 'counting' | 'held' | 'trying' | 'recovered' | 'gave-up';

const ATTEMPTS: Record<SendInvoiceStart, RetryAttempt[]> = {
  counting: FAILED.slice(0, 2),
  held: FAILED.slice(0, 2),
  trying: [...FAILED.slice(0, 2), { status: 'running', at: 36 }],
  recovered: [...FAILED.slice(0, 3), WORKED],
  'gave-up': FAILED,
};

const noop = () => {};

/** Figma's states of the step, each one still. */
export function SendInvoice({ start = 'counting' }: { start?: SendInvoiceStart }) {
  return <RetryTimeline step="send-invoice · step 4" attempts={ATTEMPTS[start]} remaining={4} defaultHeld={start === 'held'} defaultSelected={start === 'trying' ? 0 : undefined} onRetry={noop} onUseFallback={noop} onOpenStep={noop} />;
}

/** The step live: Resume starts the countdown, each try takes 1.5 s, and the fourth works or none does. */
export function LiveInvoice() {
  const [attempts, setAttempts] = useState(FAILED.slice(0, 2));
  const [held, setHeld] = useState(true);
  const [works, setWorks] = useState(true);
  const tries = attempts.length;
  const running = attempts[tries - 1].status === 'running';
  useEffect(() => {
    if (!running) return;
    const timer = setTimeout(() => setAttempts((list) => [...list.slice(0, -1), works && tries === 4 ? WORKED : FAILED[tries - 1]]), 1500);
    return () => clearTimeout(timer);
  }, [running, tries, works]);
  const retry = () => setAttempts((list) => (list.length < 5 ? [...list, { status: 'running', at: FAILED[list.length].at }] : [{ status: 'running', at: 0 }]));
  const reset = () => {
    setAttempts(FAILED.slice(0, 2));
    setHeld(true);
  };
  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <RetryTimeline step="send-invoice · step 4" attempts={attempts} held={held} onHeldChange={setHeld} onRetry={retry} onUseFallback={reset} onOpenStep={noop} />
      <div style={{ display: 'flex', gap: 8 }}>
        <ToggleGroup type="single" size="sm" variant="outline" aria-label="The next tries" value={works ? 'works' : 'fails'} onValueChange={(v) => v && setWorks(v === 'works')}>
          <ToggleGroupItem value="works">Attempt 4 works</ToggleGroupItem>
          <ToggleGroupItem value="fails">Every try fails</ToggleGroupItem>
        </ToggleGroup>
        <Button variant="ghost" size="sm" onClick={reset}>
          Start over
        </Button>
      </div>
    </div>
  );
}

/** The countdown ends, but the app starts the try only later: the line waits at 0 s and asks for the try once. */
export function SlowStartInvoice() {
  const [asked, setAsked] = useState(0);
  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <RetryTimeline step="send-invoice · step 4" attempts={FAILED.slice(0, 2)} onRetry={() => setAsked((n) => n + 1)} onUseFallback={noop} onOpenStep={noop} />
      <p style={{ margin: 0, color: 'var(--ds-muted-foreground)', font: '13px/20px var(--ds-font-sans)' }}>
        Tries asked for: {asked}
      </p>
    </div>
  );
}
