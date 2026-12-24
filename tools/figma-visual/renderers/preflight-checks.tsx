import { DeployPreflight } from '../../../packages/react/src/PreflightChecks/PreflightChecks.fixtures';
import type { Renderer } from './types';

const START = { Checking: 'checking', 'All clear': 'passed', Warning: 'warning', Failed: 'failed' } as const;

// Maps the Sort UI 2.0 pattern "Preflight Checks" (8091:14974) to code: the four state cards, 500 px wide.
export const renderPreflightChecks: Renderer = (p) => (
  <div id="target" style={{ display: 'inline-block', padding: 8, background: 'var(--ds-background)' }}>
    <div style={{ width: 500 }}>
      <DeployPreflight start={START[p.State as keyof typeof START]} />
    </div>
  </div>
);
