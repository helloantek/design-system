import { IntegrationPicker } from '@helloantek/ds-react';
import { APP, INTEGRATIONS } from '../../../packages/react/src/IntegrationPicker/IntegrationPicker.fixtures';
import type { Renderer } from './types';

const noop = () => {};

// Maps the Sort UI 2.0 pattern "Integration Picker" (6734:12138) to code: the three state cards, 680 px wide.
export const renderIntegrationPicker: Renderer = (p) => (
  <div id="target" style={{ display: 'inline-block', padding: 8, background: 'var(--ds-background)' }}>
    <div style={{ width: 680 }}>
      <IntegrationPicker
        {...APP}
        integrations={INTEGRATIONS}
        defaultActive={p.State === 'One not connected yet' ? 'figma' : 'notion'}
        defaultQuery={p.State === 'No match' ? 'zap' : ''}
        onBack={noop}
        onExplore={noop}
        onRequest={noop}
      />
    </div>
  </div>
);
