import { ProjectCard } from '@helloantek/ds-react';
import { PEOPLE, SUBTASKS } from '../../../packages/react/src/ProjectCard/ProjectCard.fixtures';
import type { Renderer } from './types';

// Maps the Sort UI 2.0 pattern "Project Card" (6464:7762) to code: the six state cards, 380 px wide.
export const renderProjectCard: Renderer = (p) => {
  const base = { name: 'Onboarding flow', defaultStatus: 'progress' as const, due: 'Due Oct 24', people: PEOPLE, subtasks: SUBTASKS };
  return (
    <div id="target" style={{ display: 'inline-block', padding: 8, background: 'var(--ds-background)' }}>
      <div style={{ width: 380 }}>
        {p.State === 'Unfolded on hover' ? (
          <ProjectCard {...base} open />
        ) : p.State === 'Pointing at a person' ? (
          <ProjectCard {...base} open person="maya" />
        ) : p.State === 'Status picker open' ? (
          <ProjectCard {...base} defaultStatusOpen />
        ) : p.State === 'Overdue' ? (
          <ProjectCard {...base} due="2 days late" overdue />
        ) : p.State === 'Done' ? (
          <ProjectCard {...base} defaultStatus="done" due="Done Oct 22" subtasks={SUBTASKS.map((s) => ({ ...s, status: 'done' as const }))} />
        ) : (
          <ProjectCard {...base} />
        )}
      </div>
    </div>
  );
};
