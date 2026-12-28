import { useEffect, useState } from 'react';
import { Button } from '../Button';
import { ToggleGroup, ToggleGroupItem } from '../ToggleGroup';
import { EvalScorecard, type EvalMetric, type EvalScorecardProps } from './EvalScorecard';

// Figma's Eval Scorecard sample (8136:17029): version 13 of the support answers, judged on 200 cases.

const metric = (id: string, name: string, passMark: number, score: number, delta?: number): EvalMetric => ({ id, name, passMark, score, delta });

const PASSED: Partial<EvalScorecardProps> = {
  score: 87,
  delta: 2,
  metrics: [metric('accuracy', 'Accuracy', 85, 91, 3), metric('faithfulness', 'Faithfulness', 85, 88, 1), metric('tone', 'Tone', 80, 83, 2), metric('refusals', 'Refusals right', 90, 96, 0)],
  facts: [{ text: 'p95 latency 2.1 s', change: { text: '−0.3 s', better: true } }, { text: '$1.84' }],
};
const REGRESSED: Partial<EvalScorecardProps> = {
  score: 84,
  delta: -1,
  metrics: [
    metric('accuracy', 'Accuracy', 85, 90, 2),
    metric('faithfulness', 'Faithfulness', 85, 87, 0),
    {
      ...metric('tone', 'Tone', 80, 74, -9),
      failing: 26,
      cases: [
        { id: '#041', title: 'Refund after 30 days', detail: 'Expected an apology and the policy, got “That is not possible.”' },
        { id: '#118', title: 'Cancel my plan', detail: 'Expected an apology for the double charge, got a refund link only' },
        { id: '#173', title: 'Where is my order?', detail: 'Expected to own the delay, got “Please ask the courier.”' },
      ],
    },
  ],
};
const RUNNING: Partial<EvalScorecardProps> = {
  done: 64,
  remaining: 'about 4 min left',
  metrics: [metric('accuracy', 'Accuracy', 85, 90), metric('faithfulness', 'Faithfulness', 85, 87), metric('tone', 'Tone', 80, 81)],
};
const EMPTY: Partial<EvalScorecardProps> = { estimate: '200 cases in the set · about 6 min · about $1.80' };

const noop = () => {};
const RUN = { name: 'support-answers', version: 'v13', cases: 200, passMark: 85, baseline: 'v12' };

export type SupportEvalState = 'running' | 'passed' | 'regressed' | 'empty';
const STATES: Record<SupportEvalState, Partial<EvalScorecardProps>> = { running: RUNNING, passed: PASSED, regressed: REGRESSED, empty: EMPTY };

/** Figma's states of the eval. */
export function SupportEval({ state = 'passed' }: { state?: SupportEvalState }) {
  return <EvalScorecard {...RUN} {...STATES[state]} onRun={noop} onStop={noop} onCompare={noop} onOpenCases={noop} />;
}

/** The eval live: Run eval works through the 200 cases in 4 s, then passes or regresses. */
export function LiveEval() {
  const [done, setDone] = useState<number>();
  const [finished, setFinished] = useState(false);
  const [good, setGood] = useState(false);
  useEffect(() => {
    if (done === undefined) return;
    const timer = setTimeout(() => {
      if (done < 200) return setDone(done + 10);
      setDone(undefined);
      setFinished(true);
    }, 200);
    return () => clearTimeout(timer);
  }, [done]);
  const result = good ? PASSED : REGRESSED;
  const reset = () => {
    setDone(undefined);
    setFinished(false);
  };
  // The scores settle as the cases come in.
  const soFar = result.metrics!.map((m, i) => ({ ...m, score: Math.min(100, m.score + Math.round(((200 - (done ?? 200)) / 200) * [6, -5, 9, 3][i])) }));
  const left = Math.ceil(((200 - (done ?? 0)) / 200) * 6);
  const now = done !== undefined ? { done, remaining: left > 0 ? `about ${left} min left` : 'almost done', metrics: soFar } : finished ? result : EMPTY;
  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <EvalScorecard {...RUN} {...now} onRun={() => setDone(0)} onStop={reset} onCompare={noop} onOpenCases={noop} onOpenCase={noop} />
      <div style={{ display: 'flex', gap: 8 }}>
        <ToggleGroup type="single" size="sm" variant="outline" aria-label="The result" value={good ? 'passes' : 'regresses'} onValueChange={(v) => v && setGood(v === 'passes')}>
          <ToggleGroupItem value="regresses">Tone regresses</ToggleGroupItem>
          <ToggleGroupItem value="passes">Every metric passes</ToggleGroupItem>
        </ToggleGroup>
        <Button variant="ghost" size="sm" onClick={reset}>
          Start over
        </Button>
      </div>
    </div>
  );
}
