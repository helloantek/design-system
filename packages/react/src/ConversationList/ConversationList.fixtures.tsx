import { RiClaudeFill, RiGeminiFill, RiOpenaiFill } from '@remixicon/react';
import { useEffect, useRef, useState } from 'react';
import { ConversationList, type ConversationListChat } from './ConversationList';

// Figma's Conversation List sample (8469:19213): nine chats, one pinned, the rest by day, answered by four models.

const claude = <RiClaudeFill />;
const openai = <RiOpenaiFill />;
const gemini = <RiGeminiFill />;

export const CHATS: ConversationListChat[] = [
  { id: 'budget', title: 'Q1 budget plan', model: 'Opus 5.5', icon: claude, pinned: true, group: 'Today' },
  { id: 'release', title: 'Release notes for v2.81', model: 'Sonnet 5.6', icon: claude, group: 'Today' },
  { id: 'onboarding', title: 'Onboarding email draft', model: 'GPT-5', icon: openai, group: 'Today' },
  { id: 'churn', title: 'SQL for the churn report', model: 'Gemini 3', icon: gemini, group: 'Today' },
  { id: 'lisbon', title: 'Trip to Lisbon in May', model: 'Haiku 5.5', icon: claude, group: 'Yesterday' },
  { id: 'flaky', title: 'Fix the flaky login test', model: 'Opus 5.5', icon: claude, group: 'Yesterday' },
  { id: 'pricing', title: 'Pricing page copy', model: 'GPT-5', icon: openai, group: 'Previous 7 days' },
  { id: 'review', title: 'Budget review notes', model: 'Gemini 3', icon: gemini, group: 'Previous 7 days' },
];

const NAMING: ConversationListChat = { id: 'new', title: '', icon: claude, group: 'Today', naming: true };

export type ConversationListMoment = 'rest' | 'hover' | 'rename' | 'deleted' | 'naming' | 'search' | 'empty';

/** Figma's seven states, as they are drawn. */
export function Chats({ moment = 'rest' }: { moment?: ConversationListMoment }) {
  return (
    <ConversationList
      chats={moment === 'naming' ? [CHATS[0], NAMING, ...CHATS.slice(1)] : CHATS}
      activeId="release"
      defaultHover={moment === 'hover' ? 'onboarding' : null}
      defaultRenaming={moment === 'rename' ? 'release' : null}
      defaultDeleting={moment === 'deleted' ? 'churn' : null}
      remaining={moment === 'deleted' ? 4 : undefined}
      defaultQuery={moment === 'search' ? 'budget' : moment === 'empty' ? 'invoice' : ''}
    />
  );
}

/**
 * The history live: a row opens its chat; Pin, Rename and Delete on hover (Delete offers Undo for 5 s, then the chat
 * goes); New chat adds a chat that names itself and types its title in; the search filters as you type.
 */
export function LiveConversationList({ typeMs = 40 }: { typeMs?: number }) {
  const [chats, setChats] = useState(CHATS);
  const [active, setActive] = useState<string | null>('release');
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const later = (fn: () => void, ms: number) => timers.current.push(setTimeout(fn, ms));

  const newChat = () => {
    const id = `chat-${Date.now().toString(36)}`;
    const title = 'Standup agenda for Monday';
    setChats((c) => [{ id, title: '', model: 'Sonnet 5.6', icon: claude, group: 'Today', naming: true }, ...c]);
    setActive(id);
    later(() => {
      // The title types in, a letter at a time.
      for (let i = 1; i <= title.length; i++) later(() => setChats((c) => c.map((chat) => (chat.id === id ? { ...chat, naming: false, title: title.slice(0, i) } : chat))), i * typeMs);
    }, 1200);
  };

  return (
    <ConversationList
      chats={chats}
      activeId={active}
      onSelect={setActive}
      onNewChat={newChat}
      onPinChange={(id, pinned) => setChats((c) => c.map((chat) => (chat.id === id ? { ...chat, pinned } : chat)))}
      onRename={(id, title) => setChats((c) => c.map((chat) => (chat.id === id ? { ...chat, title } : chat)))}
      onDelete={(id) => setChats((c) => c.filter((chat) => chat.id !== id))}
    />
  );
}
