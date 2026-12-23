import { TomekMenu } from '../../../packages/react/src/ProfileMenu/ProfileMenu.fixtures';
import type { Renderer } from './types';

const START = { Setup: 'setup', Complete: 'complete', Dismissed: 'dismissed', Closed: 'closed' } as const;

// Maps the Sort UI 2.0 pattern "Profile Menu" (6760:12964) to code: the trigger (216 px) with the menu open under it.
export const renderProfileMenu: Renderer = (p) => (
  <div id="target" style={{ display: 'inline-block', padding: 8, background: 'var(--ds-background)' }}>
    <div style={{ width: 216, height: p.State === 'Closed' ? 32 : 360 }}>
      <TomekMenu start={START[p.State as keyof typeof START]} />
    </div>
  </div>
);
