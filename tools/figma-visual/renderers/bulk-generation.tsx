import { useEffect, useRef } from 'react';
import { Bulk, type BulkMoment } from '../../../packages/react/src/BulkGeneration/BulkGeneration.fixtures';
import type { Renderer } from './types';

const STATE: Record<string, BulkMoment> = { 'Set up': 'setup', 'Write into': 'write-into', Running: 'running', Paused: 'paused', Review: 'review', Applied: 'applied' };

/** Figma's Write into: the trigger has focus and the pointer rests on SEO title, two items down from Description. */
function WriteInto() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const trigger = ref.current?.querySelectorAll<HTMLElement>('.ds-select__trigger')[1];
    if (!trigger) return;
    trigger.focus({ focusVisible: true } as FocusOptions);
    // One key per render: React reads the highlighted item from state.
    const down = () => trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    down();
    const timer = setTimeout(down, 50);
    return () => clearTimeout(timer);
  }, []);
  return (
    <div ref={ref}>
      <Bulk moment="write-into" />
    </div>
  );
}

// Maps the Sort UI 2.0 pattern "Bulk Generation" (8378:18846) to code: the six state cards, 560 px wide; Write into
// with its Select menu open over the card.
export const renderBulkGeneration: Renderer = (p) => (
  <div id="target" style={{ display: 'inline-block', padding: 8, background: 'var(--ds-background)' }}>
    {p.State === 'Write into' ? <WriteInto /> : <Bulk moment={STATE[p.State]} />}
  </div>
);
