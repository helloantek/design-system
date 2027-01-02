import { RiClaudeFill } from '@remixicon/react';
import { useState } from 'react';
import { Button } from '../Button';
import { PinnedContext, type ContextPin, type PinFact } from './PinnedContext';

// Figma's Pinned Context sample (8480:20677): three days in Lisbon, with a budget, a party of two and a taste.

export const MESSAGE = 'Plan three days in Lisbon for two of us. Budget €900, we love food and walking.';
export const FACTS: PinFact[] = [
  { id: 'budget', label: 'Budget €900', text: 'Budget is €900' },
  { id: 'two', label: 'For two' },
  { id: 'food', label: 'Food and walking' },
];
export const PLAN = 'Day 1: Alfama on foot, lunch at a tasca, sunset at Senhora do Monte. Day 2: Belém and pastéis, dinner in Cais do Sodré. Day 3: LX Factory and a food market.';
export const SWAP = 'Day 3 swap: skip the taxi to LX Factory and walk the river from Cais do Sodré, about 40 minutes, with lunch at Time Out Market. It keeps the trip at €860 for two.';

const FOOD: ContextPin = { id: 'food', text: 'Food and walking', uses: 1 };
const TWO: ContextPin = { id: 'two', text: 'For two', uses: 2 };
const BUDGET: ContextPin = { id: 'budget', text: 'Budget is €900', uses: 2 };

export type PinnedMoment = 'empty' | 'pinned' | 'used' | 'editing' | 'unpinned';

const PINS: Record<PinnedMoment, ContextPin[]> = {
  empty: [],
  pinned: [{ ...BUDGET, uses: 0 }],
  used: [FOOD, TWO, BUDGET],
  editing: [FOOD, TWO, BUDGET],
  unpinned: [FOOD, BUDGET],
};

/** Figma's states, as they are drawn. */
export function Pinned({ moment = 'used' }: { moment?: PinnedMoment }) {
  return (
    <PinnedContext
      message={MESSAGE}
      facts={FACTS}
      defaultPins={PINS[moment]}
      answer={moment === 'used' ? SWAP : PLAN}
      used={moment === 'used' ? ['Budget is €900', 'Food and walking'] : undefined}
      defaultLit={moment === 'pinned' ? 'budget' : null}
      defaultEditing={moment === 'editing' ? 'budget' : null}
      defaultDraft={moment === 'editing' ? 'Budget is €1,100' : undefined}
      assistant="Claude"
      assistantIcon={<RiClaudeFill />}
    />
  );
}

/** Pin facts, edit or unpin them, then ask again: the reply uses what is pinned. */
export function LivePinned() {
  const [pins, setPins] = useState<ContextPin[]>([]);
  const [used, setUsed] = useState<string[] | null>(null);
  return (
    <div style={{ display: 'grid', gap: 12, justifyItems: 'start' }}>
      <div style={{ width: '100%' }}>
        <PinnedContext message={MESSAGE} facts={FACTS} pins={pins} onPinsChange={setPins} answer={used ? SWAP : PLAN} used={used ?? undefined} assistant="Claude" assistantIcon={<RiClaudeFill />} />
      </div>
      <Button
        variant="outline"
        size="sm"
        onClick={() => {
          setUsed(pins.map((p) => p.text));
          setPins(pins.map((p) => ({ ...p, uses: p.uses + 1 })));
        }}
      >
        Ask for another day 3
      </Button>
    </div>
  );
}
