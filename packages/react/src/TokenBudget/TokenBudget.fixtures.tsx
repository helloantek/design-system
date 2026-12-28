import { useState } from 'react';
import { Button } from '../Button';
import { TokenBudget, type TokenBudgetItem, type TokenBudgetView } from './TokenBudget';

// Figma's Token Budget sample (8136:16462): four agents of three teams share 5.5M tokens in December.

const agents = (research: number, support: number, invoice: number, nightly: number): TokenBudgetItem[] => [
  { id: 'research-agent', name: 'research-agent', team: 'Research', used: research, share: 2_000_000 },
  { id: 'support-bot', name: 'support-bot', team: 'Support', used: support, share: 2_000_000 },
  { id: 'invoice-agent', name: 'invoice-agent', team: 'Finance', used: invoice, share: 1_000_000 },
  { id: 'nightly-sync', name: 'nightly-sync', team: 'Finance', used: nightly, share: 500_000 },
];
const DAY_25 = agents(1_840_000, 1_200_000, 460_000, 210_000);
const DAY_24_OVER = agents(1_970_000, 1_330_000, 510_000, 620_000);
/** What each agent uses on a day like the last ones. */
const A_DAY = [40_000, 190_000, 90_000, 70_000];

const noop = () => {};

export type DecemberState = 'agents' | 'alert-55' | 'over' | 'teams';

/** Figma's states of the month. */
export function December({ state = 'agents' }: { state?: DecemberState }) {
  const over = state === 'over';
  return <Month items={over ? DAY_24_OVER : DAY_25} day={over ? 24 : 25} alert={state === 'alert-55' ? 55 : undefined} view={state === 'teams' ? 'teams' : 'agents'} />;
}

function Month({ items, day, alert: initial = 80, view }: { items: TokenBudgetItem[]; day: number; alert?: number; view?: TokenBudgetView }) {
  // The slider's mark stays at 80%, the default, wherever the alert starts.
  const [alert, setAlert] = useState(initial);
  return <TokenBudget budget={5_500_000} items={items} month="December" day={day} daysInMonth={31} end="Dec 31" resets="Jan 1" defaultView={view} alert={alert} onAlertChange={setAlert} onEditShares={noop} />;
}

/** The month live: each day adds tokens; the pace, the bars and the order follow. */
export function LiveMonth() {
  const [day, setDay] = useState(25);
  const [items, setItems] = useState(DAY_25);
  const next = () => {
    setDay(day + 1);
    setItems(items.map((item, i) => ({ ...item, used: item.used + A_DAY[i] })));
  };
  const share = () => setItems(items.map((item) => (item.used > item.share ? { ...item, share: Math.ceil(item.used / 250_000) * 250_000 } : item)));
  const reset = () => {
    setDay(25);
    setItems(DAY_25);
  };
  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <TokenBudget budget={5_500_000} items={items} month="December" day={day} daysInMonth={31} end="Dec 31" resets="Jan 1" onEditShares={share} />
      <div style={{ display: 'flex', gap: 8 }}>
        <Button variant="outline" size="sm" disabled={day === 31} onClick={next}>
          Next day
        </Button>
        <Button variant="ghost" size="sm" onClick={reset}>
          Start over
        </Button>
      </div>
    </div>
  );
}
