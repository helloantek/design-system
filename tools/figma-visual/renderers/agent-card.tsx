import { FrontDesk, MentionThread } from '../../../packages/react/src/AgentCard/AgentCard.fixtures';
import type { Renderer } from './types';

const STATE = { Ready: 'ready', Working: 'working', Paused: 'paused', Offline: 'offline' } as const;

// Maps the Sort UI 2.0 pattern "Agent Card" (8294:16718) to code: the four state cards, 380 px wide, and the small card
// that an @mention opens.
export const renderAgentCard: Renderer = (p) => (
  <div id="target" style={{ display: 'inline-block', padding: 8, background: 'var(--ds-background)' }}>
    <div style={{ width: 380 }}>{p.State === 'Hover card' ? <MentionThread open /> : <FrontDesk state={STATE[p.State as keyof typeof STATE]} />}</div>
  </div>
);
