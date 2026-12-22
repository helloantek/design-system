import { SlackSettings } from '../../../packages/react/src/IntegrationSettings/IntegrationSettings.fixtures';
import type { Renderer } from './types';

const START = { Saved: 'saved', Changed: 'changed', 'Wrong value': 'invalid', Paused: 'paused' } as const;

// Maps the Sort UI 2.0 pattern "Integration Settings" (6736:12241) to code: the four state cards, 520 px wide.
export const renderIntegrationSettings: Renderer = (p) => (
  <div id="target" style={{ display: 'inline-block', padding: 8, background: 'var(--ds-background)' }}>
    <div style={{ width: 520 }}>
      <SlackSettings start={START[p.State as keyof typeof START]} />
    </div>
  </div>
);
