import { Chats } from '../../../packages/react/src/ConversationList/ConversationList.fixtures';
import type { Renderer } from './types';

const STATE = { 'At rest': 'rest', Hover: 'hover', Rename: 'rename', Deleted: 'deleted', 'New chat': 'naming', Search: 'search', 'No match': 'empty' } as const;

// Maps the Sort UI 2.0 pattern "Conversation List" (8469:19213) to code: the seven state cards, 300 px wide.
export const renderConversationList: Renderer = (p) => (
  <div id="target" style={{ display: 'inline-block', padding: 8, background: 'var(--ds-background)' }}>
    <div style={{ width: 300 }}>
      <Chats moment={STATE[p.State as keyof typeof STATE]} />
    </div>
  </div>
);
