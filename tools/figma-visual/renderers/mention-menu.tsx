import { Mentions, type MentionMenuMoment } from '../../../packages/react/src/MentionMenu/MentionMenu.fixtures';
import type { Renderer } from './types';

// Maps the Sort UI 2.0 pattern "Mention Menu" (8473:19581) to code: 520 px cards.
export const renderMentionMenu: Renderer = (p) => (
  <div id="target" style={{ display: 'inline-block', padding: 8, background: 'var(--ds-background)' }}>
    <div style={{ width: 520 }}>
      <Mentions moment={p.State as MentionMenuMoment} />
    </div>
  </div>
);
