import { useEffect, useState } from 'react';
import { PromptPlayground, type PromptRun } from './PromptPlayground';

// Figma's Prompt Playground sample (8138:17337): the support answers of Acme Cloud, tried on one message.

const TEMPLATE = 'You answer customers of {company}. Reply in {language}.\nCustomer wrote: {message}\nKeep it under {max_words} words and sign as {agent_name}.';
const VALUES = { company: 'Acme Cloud', language: 'Polish', message: 'Can I still get a refund after 34 days?', max_words: '80', agent_name: 'Ola' };
const PLACEHOLDERS = { message: 'What the customer wrote' };
const MODELS = [
  { value: 'large', label: 'Large · best quality' },
  { value: 'medium', label: 'Medium · balanced' },
  { value: 'small', label: 'Small · fastest' },
];
const ANSWER = 'Dzień dobry! Niestety zwrot jest możliwy tylko w ciągu 30 dni od zakupu. Mogę za to od razu przyznać Panu kredyt za 11 niewykorzystanych miesięcy. Czy mam to zrobić? Ola';
const DONE: PromptRun = { status: 'done', output: ANSWER, seconds: 2.4, tokensIn: 412, tokensOut: 61, cost: 0.002, note: 'Run 3 · same values as run 2' };

const noop = () => {};
const PROPS = { prompt: 'support-answers · v13', template: TEMPLATE, placeholders: PLACEHOLDERS, models: MODELS, nextVersion: 'v14', onSave: noop };

export type SupportAnswerState = 'ready' | 'thinking' | 'streaming' | 'done' | 'missing';
const RUNS: Partial<Record<SupportAnswerState, PromptRun>> = {
  thinking: { status: 'thinking', seconds: 0.4 },
  streaming: { status: 'streaming', output: 'Dzień dobry! Niestety zwrot jest możliwy tylko w ciągu 30 dni', seconds: 1.2, tokensOut: 46 },
  done: DONE,
};

/** Figma's states of the try. */
export function SupportAnswer({ state = 'ready' }: { state?: SupportAnswerState }) {
  return <PromptPlayground {...PROPS} defaultValues={state === 'missing' ? { ...VALUES, message: '' } : VALUES} run={RUNS[state]} onRun={noop} onStop={noop} />;
}

const WORDS = ANSWER.split(' ');

/** The try live: it thinks for 0.8 s, then streams a word every 80 ms. */
export function LiveAnswer() {
  const [run, setRun] = useState<PromptRun | null>(null);
  const [runs, setRuns] = useState<string[]>([]);
  useEffect(() => {
    if (!run || run.status === 'done') return;
    const timer = setTimeout(() => {
      const seconds = run.seconds + 0.08;
      const words = Math.max(0, Math.round((seconds - 0.8) / 0.08));
      const output = WORDS.slice(0, words).join(' ');
      const tokensOut = Math.round((words / WORDS.length) * 61);
      if (words >= WORDS.length) setRun({ ...DONE, seconds, note: runs.length > 1 && runs.at(-1) === runs.at(-2) ? `Run ${runs.length} · same values as run ${runs.length - 1}` : `Run ${runs.length}` });
      else setRun(words > 0 ? { status: 'streaming', output, seconds, tokensOut } : { status: 'thinking', seconds });
    }, 80);
    return () => clearTimeout(timer);
  }, [run, runs]);
  return (
    <PromptPlayground
      {...PROPS}
      defaultValues={{ ...VALUES, message: '' }}
      run={run}
      onRun={(prompt) => {
        setRuns([...runs, prompt]);
        setRun({ status: 'thinking', seconds: 0 });
      }}
      onStop={() => setRun(run?.output ? { ...run, status: 'done', note: `Run ${runs.length}, stopped` } : null)}
    />
  );
}
