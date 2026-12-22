import { WorkspaceSetup } from '../../../packages/react/src/StepperForm/StepperForm.fixtures';
import type { Renderer } from './types';

// Maps the Sort UI 2.0 pattern "Stepper Form" (6702:10018) to code: the six state cards, 480 px wide.
export const renderStepperForm: Renderer = (p) => (
  <div id="target" style={{ display: 'inline-block', padding: 8, background: 'var(--ds-background)' }}>
    <div style={{ width: 480 }}>
      {p.State === 'Invalid' ? (
        <WorkspaceSetup name="Northwind" />
      ) : p.State === 'Step 2' ? (
        <WorkspaceSetup start={1} />
      ) : p.State === 'Step 3' ? (
        <WorkspaceSetup start={2} />
      ) : p.State === 'Review' ? (
        <WorkspaceSetup start={3} />
      ) : p.State === 'Done' ? (
        <WorkspaceSetup start="done" />
      ) : (
        <WorkspaceSetup />
      )}
    </div>
  </div>
);
