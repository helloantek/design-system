import { PricingPageWarning } from '../../../packages/react/src/InjectionWarning/InjectionWarning.fixtures';
import type { Renderer } from './types';

const START = { 'In chat': 'needs-you', Skipped: 'skipped', 'Read anyway': 'read', Blocked: 'blocked' } as const;

// Maps the Sort UI 2.0 pattern "Injection Warning" (8095:15295) to code: the four state cards, 460 px wide.
export const renderInjectionWarning: Renderer = (p) => (
  <div id="target" style={{ display: 'inline-block', padding: 8, background: 'var(--ds-background)' }}>
    <div style={{ width: 460 }}>
      <PricingPageWarning start={START[p.State as keyof typeof START]} />
    </div>
  </div>
);
