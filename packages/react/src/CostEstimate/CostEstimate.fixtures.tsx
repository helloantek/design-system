import { useEffect, useState } from 'react';
import { Button } from '../Button';
import { CostEstimate, type CostEstimateModel } from './CostEstimate';

// Figma's Cost Estimate sample (8136:15990): summarising the support inbox, on a small, a medium or a large model.

const TICKETS: CostEstimateModel[] = [
  { id: 'small', name: 'Small', tokens: 3_200_000, cost: 1.05, seconds: 360, hint: 'Small scored 82% on the last eval of this prompt, Large 91%.' },
  { id: 'medium', name: 'Medium', tokens: 3_200_000, cost: 2.3, seconds: 540, hint: 'Medium scored 87% on the last eval of this prompt, Large 91%.' },
  { id: 'large', name: 'Large', tokens: 3_200_000, cost: 4.4, seconds: 720 },
];
/** Ten times the tickets: the large model costs more than the credits left. */
const MANY = TICKETS.map((m) => ({ ...m, tokens: m.tokens * 10, cost: Math.round(m.cost * 1000) / 100, seconds: m.seconds * 10 }));

const TASK = 'Summarise 1,240 support tickets';
const PROGRESS = 'Counting tokens in 1,240 tickets…';
const LABELS = { advice: 'Top up, pick a smaller model or fewer tickets.' };
const noop = () => {};

export type TicketsEstimateState = 'estimating' | 'ready' | 'another' | 'over';

/** Figma's states of the estimate. */
export function TicketsEstimate({ state = 'ready' }: { state?: TicketsEstimateState }) {
  return (
    <CostEstimate
      task={TASK}
      models={state === 'over' ? MANY : TICKETS}
      defaultModel={state === 'another' ? 'small' : 'large'}
      credits={42}
      estimating={state === 'estimating'}
      progress={PROGRESS}
      labels={LABELS}
      onRun={noop}
      onCancel={noop}
      onTopUp={noop}
    />
  );
}

/** The estimate live: pick a model, ask for ten times the tickets, top up; Run takes its price from the credits. */
export function LiveEstimate() {
  const [many, setMany] = useState(false);
  const [estimating, setEstimating] = useState(false);
  const [credits, setCredits] = useState(42);
  useEffect(() => {
    if (!estimating) return;
    const timer = setTimeout(() => setEstimating(false), 1500);
    return () => clearTimeout(timer);
  }, [estimating]);
  const models = many ? MANY : TICKETS;
  const count = many ? '12,400' : '1,240';
  const change = () => {
    setMany(!many);
    setEstimating(true);
  };
  const reset = () => {
    setMany(false);
    setEstimating(false);
    setCredits(42);
  };
  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <CostEstimate
        task={`Summarise ${count} support tickets`}
        models={models}
        defaultModel="large"
        credits={credits}
        estimating={estimating}
        progress={`Counting tokens in ${count} tickets…`}
        labels={LABELS}
        onRun={(id) => setCredits((left) => Math.round((left - models.find((m) => m.id === id)!.cost) * 100) / 100)}
        onCancel={reset}
        onTopUp={() => setCredits((left) => left + 50)}
      />
      <div style={{ display: 'flex', gap: 8 }}>
        <Button variant="outline" size="sm" onClick={change}>
          {many ? 'Back to 1,240 tickets' : 'Ten times the tickets'}
        </Button>
        <Button variant="ghost" size="sm" onClick={reset}>
          Start over
        </Button>
      </div>
    </div>
  );
}
