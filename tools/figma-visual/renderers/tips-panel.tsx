import { TipsPanel } from '@helloantek/ds-react';
import { ALL_TAKEN, SOME_TAKEN, TIPS } from '../../../packages/react/src/TipsPanel/TipsPanel.fixtures';
import type { Renderer } from './types';

// Maps the Sort UI 2.0 pattern "Tips Panel" (6721:10510) to code: the three state cards, 640 px wide.
export const renderTipsPanel: Renderer = (p) => (
  <div id="target" style={{ display: 'inline-block', padding: 8, background: 'var(--ds-background)' }}>
    <div style={{ width: 640 }}>
      {p.State === 'Some taken' ? <TipsPanel title="Tips" tips={TIPS} defaultTaken={SOME_TAKEN} /> : p.State === 'All taken' ? <TipsPanel title="Tips" tips={TIPS} defaultTaken={ALL_TAKEN} /> : <TipsPanel title="Tips" tips={TIPS} />}
    </div>
  </div>
);
