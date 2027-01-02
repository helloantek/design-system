import { Variants } from '../../../packages/react/src/ResponseVariants/ResponseVariants.fixtures';
import type { Renderer } from './types';

const STATE = { Writing: 'writing', Undecided: 'undecided', Picked: 'picked', Narrow: 'undecided' } as const;

// Maps the Sort UI 2.0 pattern "Response Variants" (8477:20305) to code: 640 px cards, and Narrow in 380 px.
export const renderResponseVariants: Renderer = (p) => (
  <div id="target" style={{ display: 'inline-block', padding: 8, background: 'var(--ds-background)' }}>
    <div style={{ width: p.State === 'Narrow' ? 380 : 640 }}>
      <Variants moment={STATE[p.State as keyof typeof STATE]} />
    </div>
  </div>
);
