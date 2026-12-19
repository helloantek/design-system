import { SetupGuide } from '@helloantek/ds-react';
import { ALL_TASKS, GROUP_DONE, GROUPS, GUIDE_LABELS, ONE_DONE } from '../../../packages/react/src/SetupGuide/SetupGuide.fixtures';
import type { Renderer } from './types';

// Maps the Sort UI 2.0 pattern "Setup Guide" (6711:10320) to code: the five state cards, 320 px wide.
export const renderSetupGuide: Renderer = (p) => {
  const base = { title: 'Setup guide', groups: GROUPS, labels: GUIDE_LABELS };
  return (
    <div id="target" style={{ display: 'inline-block', padding: 16, background: 'var(--ds-background)' }}>
      {p.State === 'A group done' ? (
        <SetupGuide {...base} defaultDone={GROUP_DONE} />
      ) : p.State === 'Edit' ? (
        <SetupGuide {...base} defaultDone={ONE_DONE} defaultHidden={['account']} defaultEditing />
      ) : p.State === 'Folded' ? (
        <SetupGuide {...base} defaultDone={GROUP_DONE} defaultFolded />
      ) : p.State === 'All done' ? (
        <SetupGuide {...base} defaultDone={ALL_TASKS} />
      ) : (
        <SetupGuide {...base} />
      )}
    </div>
  );
};
