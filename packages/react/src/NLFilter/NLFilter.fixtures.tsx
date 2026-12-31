import { findPhrase } from '@helloantek/ds-core';
import { useEffect, useMemo, useRef, useState } from 'react';
import { NLFilter, NLFilterList, type NLFilterCondition, type NLFilterField, type NLFilterUnread } from './NLFilter';

// Figma's NL Filter sample (8379:18943): 128 deals, and the sentence "Deals over $10k closing this month owned by me
// that are hot".

export const DEAL_COLUMNS = [{ width: 302 }, { width: 72, muted: true }, { width: 64, align: 'end' as const }, { width: 48, muted: true, align: 'end' as const }, { width: 72, muted: true }];

export const DEAL_FIELDS: NLFilterField[] = [
  { field: 'Amount', operators: ['is over', 'is under'], values: ['$5,000', '$10,000', '$25,000', '$50,000'] },
  { field: 'Close date', operators: ['is'], values: ['This month', 'Next 14 days', 'Next month'] },
  { field: 'Owner', operators: ['is', 'is not'], values: ['Me', 'Ana Silva', 'Leo Park'] },
  { field: 'Stage', operators: ['is', 'is not'], values: ['Lead', 'Proposal', 'Negotiation', 'Won'] },
];

interface Deal {
  id: string;
  name: string;
  company: string;
  amount: number;
  /** Day of the year: 1 = Jan 1. */
  close: number;
  owner: string;
  stage: string;
}

const MONTHS = ['Jan', 'Feb', 'Mar'];
const dateOf = (day: number) => (day <= 31 ? `Jan ${day}` : day <= 59 ? `Feb ${day - 31}` : `${MONTHS[2]} ${day - 59}`);
const money = (n: number) => `$${n.toLocaleString('en-US')}`;
const ME = 'Riley Park';
/** Figma's "today": January 10. */
const TODAY = 10;

const NAMED: Deal[] = [
  { id: 'harbour', name: 'Harbour Lights refit', company: 'Fabrikam', amount: 48000, close: 22, owner: ME, stage: 'Negotiation' },
  { id: 'spring', name: 'Spring catalogue print', company: 'Northwind', amount: 12400, close: 30, owner: ME, stage: 'Proposal' },
  { id: 'fleet', name: 'Fleet tracking pilot', company: 'Adatum', amount: 18900, close: 14, owner: ME, stage: 'Negotiation' },
];

// The other 125, made up the same way every time.
const COMPANIES = ['Contoso', 'Litware', 'Proseware', 'Tailspin', 'Wingtip', 'Fabrikam', 'Northwind', 'Adatum'];
const THINGS = ['renewal', 'pilot', 'upgrade', 'rollout', 'support plan', 'licences', 'training', 'migration'];
const OWNERS = [ME, 'Ana Silva', 'Leo Park', 'Mia Chen'];
const STAGES = ['Lead', 'Proposal', 'Negotiation', 'Won'];
export const DEALS: Deal[] = [
  ...NAMED,
  ...Array.from({ length: 125 }, (_, i) => {
    const r = (k: number) => ((i + 1) * 2654435761 * (k + 1)) % 1000;
    const company = COMPANIES[i % COMPANIES.length];
    return { id: `d${i}`, name: `${company} ${THINGS[(i * 3) % THINGS.length]}`, company, amount: 1000 + (r(1) % 60) * 1000, close: 1 + (r(2) % 75), owner: OWNERS[r(3) % 4], stage: STAGES[r(4) % 4] };
  }),
];

const amount = (v: string) => Number(v.replace(/[^0-9]/g, ''));
const matches = (deal: Deal, c: NLFilterCondition) => {
  switch (c.field) {
    case 'Amount':
      return c.operator === 'is over' ? deal.amount > amount(c.value) : deal.amount < amount(c.value);
    case 'Close date':
      return c.value === 'This month' ? deal.close <= 31 : c.value === 'Next 14 days' ? deal.close >= TODAY && deal.close <= TODAY + 14 : deal.close > 31 && deal.close <= 59;
    case 'Owner': {
      const is = deal.owner === (c.value === 'Me' ? ME : c.value);
      return c.operator === 'is' ? is : !is;
    }
    case 'Stage':
      return c.operator === 'is' ? deal.stage === c.value : deal.stage !== c.value;
    default:
      return true;
  }
};

export const dealRows = (deals: Deal[]) => deals.slice(0, 3).map((d) => ({ id: d.id, cells: [d.name, d.company, money(d.amount), dateOf(d.close), d.owner] }));

/** A small stand-in for the model: the phrases it knows, and words it does not. */
export function readSentence(sentence: string): { conditions: NLFilterCondition[]; unread?: { words: string; suggestion: NLFilterCondition } } {
  const conditions: NLFilterCondition[] = [];
  const over = /\b(over|under|above|below) \$?(\d+)k\b/i.exec(sentence);
  if (over) {
    const op = /over|above/i.test(over[1]) ? 'is over' : 'is under';
    conditions.push({ id: 'amount', field: 'Amount', operator: op, value: money(Number(over[2]) * 1000), from: [over.index, over.index + over[0].length] });
  }
  for (const [phrase, value] of [
    ['closing this month', 'This month'],
    ['closing next month', 'Next month'],
    ['closing in the next 14 days', 'Next 14 days'],
    ['closing in two weeks', 'Next 14 days'],
  ] as const) {
    const from = findPhrase(sentence, phrase);
    if (from) conditions.push({ id: 'close', field: 'Close date', operator: 'is', value, from });
  }
  const mine = findPhrase(sentence, 'owned by me') ?? findPhrase(sentence, 'my deals');
  if (mine) conditions.push({ id: 'owner', field: 'Owner', operator: 'is', value: 'Me', from: mine });
  for (const stage of STAGES) {
    const from = findPhrase(sentence, `in ${stage.toLowerCase()}`);
    if (from) conditions.push({ id: 'stage', field: 'Stage', operator: 'is', value: stage, from });
  }
  const hot = /\bhot\b/i.exec(sentence);
  const unread = hot && !conditions.some((c) => c.field === 'Stage') ? { words: hot[0], suggestion: { id: 'stage', field: 'Stage', operator: 'is', value: 'Negotiation' } } : undefined;
  return { conditions, unread };
}

export const SENTENCE = 'Deals over $10k closing this month owned by me that are hot';
const READ = readSentence(SENTENCE);

export type NLFilterMoment = 'empty' | 'reading' | 'read' | 'edit';

/** Figma's four states, as they are drawn. */
export function Deals({ moment = 'empty' }: { moment?: NLFilterMoment }) {
  const edit = moment === 'edit';
  const conditions = edit ? READ.conditions.map((c) => (c.id === 'close' ? { ...c, value: 'Next 14 days' } : c)) : READ.conditions;
  const unread: NLFilterUnread | undefined = moment === 'read' && READ.unread ? { words: READ.unread.words, suggestion: 'Stage is Negotiation', onAdd: () => {} } : undefined;
  return (
    <NLFilter
      name="Deals"
      total={128}
      count={moment === 'read' ? 14 : edit ? 11 : undefined}
      before={moment === 'read' ? 128 : edit ? 14 : undefined}
      noun="deals"
      defaultValue={moment === 'empty' ? '' : SENTENCE}
      reading={moment === 'reading'}
      read={SENTENCE}
      conditions={moment === 'read' || edit ? conditions : []}
      unread={unread}
      fields={DEAL_FIELDS}
      onRemove={() => {}}
      defaultEditing={edit ? 'close' : null}
      labels={{ placeholder: 'Describe the deals you want, e.g. over $10k closing this month', input: 'Describe the deals you want' }}
    >
      <NLFilterList rows={dealRows(NAMED)} columns={DEAL_COLUMNS} aria-label="Deals" />
    </NLFilter>
  );
}

/**
 * The filter live: type a sentence and press Enter; it reads for a moment, the chips drop in and the count rolls.
 * "hot" is not a field: Add takes the suggestion. Open a chip to change it, × or Clear to take it away.
 */
export function LiveNLFilter({ readMs = 900 }: { readMs?: number }) {
  const [value, setValue] = useState(SENTENCE);
  const [reading, setReading] = useState(false);
  const [read, setRead] = useState<string | undefined>();
  const [conditions, setConditions] = useState<NLFilterCondition[]>([]);
  const [unread, setUnread] = useState<{ words: string; suggestion: NLFilterCondition }>();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const matching = useMemo(() => DEALS.filter((d) => conditions.every((c) => matches(d, c))), [conditions]);
  const filtered = read !== undefined;

  return (
    <NLFilter
      name="Deals"
      total={DEALS.length}
      count={filtered ? matching.length : undefined}
      noun="deals"
      value={value}
      onValueChange={setValue}
      reading={reading}
      read={read}
      conditions={conditions}
      unread={unread && { words: unread.words, suggestion: `${unread.suggestion.field} ${unread.suggestion.operator} ${unread.suggestion.value}`, onAdd: () => {
        setConditions((cs) => [...cs, unread.suggestion]);
        setUnread(undefined);
      } }}
      fields={DEAL_FIELDS}
      onSubmit={(sentence) => {
        setReading(true);
        timer.current = setTimeout(() => {
          const result = readSentence(sentence);
          setConditions(result.conditions);
          setUnread(result.unread);
          setRead(sentence);
          setReading(false);
        }, readMs);
      }}
      onChange={(c) => setConditions((cs) => cs.map((x) => (x.id === c.id ? c : x)))}
      onRemove={(id) => setConditions((cs) => cs.filter((c) => c.id !== id))}
      onClear={() => {
        setConditions([]);
        setUnread(undefined);
        setRead(undefined);
        setValue('');
      }}
      labels={{ placeholder: 'Describe the deals you want, e.g. over $10k closing this month', input: 'Describe the deals you want' }}
    >
      <NLFilterList rows={dealRows(filtered ? matching : DEALS)} columns={DEAL_COLUMNS} aria-label="Deals" empty="No deals match." />
    </NLFilter>
  );
}
