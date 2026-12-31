import { aiColumnAdvance, aiColumnRetry, aiColumnStart, aiColumnStop, type AiCellState } from '@helloantek/ds-core';
import { useEffect, useRef, useState } from 'react';
import { AIColumn, type AIColumnCell, type AIColumnRow } from './AIColumn';

// Figma's AI Column sample (8374:18006): eight leads, and a column that says what each company does.

export const LEAD_COLUMNS = [
  { id: 'company', label: 'Company', width: 150 },
  { id: 'contact', label: 'Contact', width: 120 },
];

const LEADS = [
  { id: 'northwind', company: 'Northwind', contact: 'Mia Chen', answer: 'Wholesale food and drink for independent cafés.', site: 'northwind.com' },
  { id: 'fabrikam', company: 'Fabrikam', contact: 'Leo Park', answer: 'Payroll software for small manufacturers.', site: 'fabrikam.com' },
  { id: 'contoso', company: 'Contoso', contact: 'Ana Silva', answer: 'Cloud backup for law firms.', site: 'contoso.com' },
  { id: 'tailspin', company: 'Tailspin', contact: 'Noah Berg', answer: 'Flight-school scheduling and billing.', site: 'tailspin.aero' },
  { id: 'wingtip', company: 'Wingtip', contact: 'Ivy Ross', answer: 'Booking software for small hotels.', site: 'wingtip.travel' },
  { id: 'litware', company: 'Litware', contact: 'Omar Haddad', answer: 'Learning platform for retail staff training.', site: 'litware.io' },
  { id: 'proseware', company: 'Proseware', contact: 'Eva Novak', answer: 'Translation tools for support teams.', site: 'proseware.com' },
  { id: 'adatum', company: 'Adatum', contact: 'Sam Ortiz', answer: 'Fleet tracking for delivery vans.', site: 'adatum.com' },
];

export const LEAD_PROMPT = 'In one short sentence, what does this company sell and to whom? Use their website.';

const cellFor = (i: number, state: AiCellState): AIColumnCell =>
  state === 'done' ? { state, value: LEADS[i].answer, detail: `High confidence · ${LEADS[i].site}` } : state === 'failed' ? { state, error: "Site didn't load" } : { state };

export const leadRows = (states: readonly AiCellState[]): AIColumnRow[] => LEADS.map((l, i) => ({ id: l.id, values: { company: l.company, contact: l.contact }, cell: cellFor(i, states[i]) }));

export type AIColumnMoment = 'ready' | 'filling' | 'done' | 'prompt';

const STATES: Record<AIColumnMoment, AiCellState[]> = {
  ready: Array(8).fill('empty'),
  filling: ['done', 'done', 'done', 'filling', 'queued', 'queued', 'queued', 'queued'],
  done: ['done', 'done', 'done', 'done', 'failed', 'done', 'done', 'done'],
  prompt: Array(8).fill('done'),
};

/** Figma's four states, as they are drawn. */
export function Leads({ moment = 'ready' }: { moment?: AIColumnMoment }) {
  return (
    <AIColumn
      name="Leads · January outreach"
      meta="8 rows · Company, Contact"
      columns={LEAD_COLUMNS}
      column="What they do"
      prompt={LEAD_PROMPT}
      promptUses="Reads Company · Searches the web"
      rows={leadRows(STATES[moment])}
      defaultPromptOpen={moment === 'prompt'}
      defaultDetail={moment === 'done' ? 'fabrikam' : null}
    />
  );
}

/**
 * The column live: Run fills the cells from the top, one at a time; Wingtip's site does not load the first time,
 * and Retry fills it. Stop lets the cell that fills finish and clears the queue.
 */
export function LiveAIColumn({ stepMs = 700 }: { stepMs?: number }) {
  const [states, setStates] = useState<AiCellState[]>(STATES.ready);
  const tries = useRef(new Set<number>());
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  useEffect(() => {
    const filling = states.indexOf('filling');
    if (filling === -1) return;
    timer.current = setTimeout(() => {
      const fails = filling === 4 && !tries.current.has(filling);
      tries.current.add(filling);
      setStates((s) => aiColumnAdvance(s, filling, fails ? 'failed' : 'done'));
    }, stepMs);
    return () => clearTimeout(timer.current);
  }, [states, stepMs]);

  return (
    <AIColumn
      name="Leads · January outreach"
      meta="8 rows · Company, Contact"
      columns={LEAD_COLUMNS}
      column="What they do"
      prompt={LEAD_PROMPT}
      promptUses="Reads Company · Searches the web"
      rows={leadRows(states)}
      onRun={() => {
        tries.current.clear();
        setStates(aiColumnStart(LEADS.length));
      }}
      onStop={() => setStates((s) => aiColumnStop(s))}
      onRetry={(id) => setStates((s) => aiColumnRetry(s, LEADS.findIndex((l) => l.id === id)))}
    />
  );
}
