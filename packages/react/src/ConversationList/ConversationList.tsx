import { conversationGroups, conversationMatches, titlePieces, undoSecondsLeft } from '@helloantek/ds-core';
import { RiArrowGoBackLine, RiChatNewLine, RiDeleteBinLine, RiPencilLine, RiPushpinLine, RiSearchLine, RiUnpinLine } from '@remixicon/react';
import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Button } from '../Button';
import { Input } from '../Input';
import { Spinner } from '../Spinner';
import { useControlled } from '../internal/useControlled';

// Styles live in @helloantek/ds-css (classes ds-conversation-list*); this component renders the chat history. The
// chats are yours: it asks to open, pin, rename and delete them, and deletes only after the Undo window has passed.

export interface ConversationListChat {
  id: string;
  /** A string, as it can be renamed and searched. */
  title: string;
  /** The model that answered, shown at the row's end: "Opus 5.5". */
  model?: ReactNode;
  /** The model's logo, 16 px. */
  icon?: ReactNode;
  /** Pinned chats come first, under Pinned. */
  pinned?: boolean;
  /** The day it belongs to: "Today", "Yesterday", "Previous 7 days". */
  group?: string;
  /** A new chat that is naming itself: a spinner and "Naming this chat…". */
  naming?: boolean;
}

export interface ConversationListLabels {
  title: string;
  newChat: string;
  search: string;
  pinned: string;
  /** The heading of chats without a group. */
  other: string;
  naming: string;
  pin: string;
  unpin: string;
  rename: string;
  /** The rename field's name: "Rename Q1 budget plan". */
  renameField: (title: string) => string;
  delete: string;
  deleted: string;
  /** "4 s". */
  seconds: (left: number) => string;
  undo: string;
  /** "2 chats". */
  results: (count: number) => string;
  /** "No chats match “invoice”". */
  noMatch: (query: string) => string;
  noMatchHint: string;
  clear: string;
}

const LABELS: ConversationListLabels = {
  title: 'Chats',
  newChat: 'New chat',
  search: 'Search chats',
  pinned: 'Pinned',
  other: 'Earlier',
  naming: 'Naming this chat…',
  pin: 'Pin',
  unpin: 'Unpin',
  rename: 'Rename',
  renameField: (title) => `Rename ${title}`,
  delete: 'Delete',
  deleted: 'Chat deleted',
  seconds: (left) => `${left} s`,
  undo: 'Undo',
  results: (n) => (n === 1 ? '1 chat' : `${n} chats`),
  noMatch: (q) => `No chats match “${q}”`,
  noMatchHint: 'Try another word, or start a new chat.',
  clear: 'Clear search',
};

export interface ConversationListProps {
  chats: ConversationListChat[];
  /** The open chat: raised (secondary), its title Medium. */
  activeId?: string | null;
  onSelect?: (id: string) => void;
  onNewChat?: () => void;
  onPinChange?: (id: string, pinned: boolean) => void;
  /** Enter in the rename field (with a changed, non-empty title). */
  onRename?: (id: string, title: string) => void;
  /** The Undo window has passed: delete it for good. */
  onDelete?: (id: string) => void;
  /** The search; leave out for uncontrolled. */
  query?: string;
  defaultQuery?: string;
  onQueryChange?: (query: string) => void;
  /** The chat whose row is a rename field. */
  defaultRenaming?: string | null;
  /** The chat whose row offers Undo (Delete was pressed); leave out for uncontrolled. */
  deleting?: string | null;
  defaultDeleting?: string | null;
  onDeletingChange?: (id: string | null) => void;
  /** How long Undo is offered, in seconds. */
  undoSeconds?: number;
  /** Seconds left to undo, to show a fixed moment (no countdown then). */
  remaining?: number;
  /** A row drawn as if hovered (Figma's Hover state). */
  defaultHover?: string | null;
  labels?: Partial<ConversationListLabels>;
  className?: string;
}

/**
 * Figma pattern "Conversation List": the chat history beside a conversation. A search, pinned chats, then chats by
 * day; each row shows its title and the model that answered, and on hover offers Pin, Rename and Delete in the
 * model's place. Rename turns the row into a field (Enter saves, Esc cancels); Delete offers Undo for 5 seconds before
 * it asks to delete; a new chat shows a spinner until it is named. The search filters as you type and marks the match.
 */
export function ConversationList({
  chats,
  activeId = null,
  onSelect,
  onNewChat,
  onPinChange,
  onRename,
  onDelete,
  query: queryProp,
  defaultQuery = '',
  onQueryChange,
  defaultRenaming = null,
  deleting: deletingProp,
  defaultDeleting = null,
  onDeletingChange,
  undoSeconds = 5,
  remaining,
  defaultHover = null,
  labels,
  className,
}: ConversationListProps) {
  const t = { ...LABELS, ...labels };
  const id = useId();
  const [query, setQuery] = useControlled(queryProp, defaultQuery, onQueryChange);
  const [renaming, setRenaming] = useState<string | null>(defaultRenaming);
  const [deleting, setDeleting] = useControlled(deletingProp, defaultDeleting, onDeletingChange);
  const [deadline, setDeadline] = useState(() => Date.now() + undoSeconds * 1000);
  const [now, setNow] = useState(() => Date.now());
  const root = useRef<HTMLElement>(null);
  const refocus = useRef<string | null>(null);
  const del = useRef(onDelete);
  del.current = onDelete;

  // Focus follows a row that changed shape: Undo after Delete, the row after Undo or a rename.
  useEffect(() => {
    const target = refocus.current;
    if (target === null || !root.current) return;
    refocus.current = null;
    root.current.querySelector<HTMLElement>(target)?.focus();
  });

  // The Undo window counts down (not when `remaining` fixes a moment); at 0 the chat is deleted for good.
  useEffect(() => {
    if (deleting === null || remaining !== undefined) return;
    const tick = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(tick);
  }, [deleting, remaining]);
  const left = remaining ?? undoSecondsLeft(deadline, now);
  useEffect(() => {
    if (deleting === null || remaining !== undefined || left > 0) return;
    const gone = deleting;
    if (root.current?.querySelector(`[data-chat="${CSS.escape(gone)}"]`)?.contains(document.activeElement)) refocus.current = '.ds-conversation-list__search input';
    setDeleting(null);
    del.current?.(gone);
  }, [deleting, remaining, left, setDeleting]);

  const rowSelector = (chatId: string) => `[data-chat="${CSS.escape(chatId)}"] .ds-conversation-list__open`;

  const startDelete = (chatId: string) => {
    if (deleting !== null && deleting !== chatId) del.current?.(deleting);
    setDeadline(Date.now() + undoSeconds * 1000);
    setNow(Date.now());
    setDeleting(chatId);
    refocus.current = `[data-chat="${CSS.escape(chatId)}"] .ds-conversation-list__undo`;
  };

  const undo = (chatId: string) => {
    setDeleting(null);
    refocus.current = rowSelector(chatId);
  };

  const finishRename = (chat: ConversationListChat, value: string | null) => {
    setRenaming(null);
    const title = value?.trim();
    if (title && title !== chat.title) onRename?.(chat.id, title);
    refocus.current = rowSelector(chat.id);
  };

  const renameKeys = (event: KeyboardEvent<HTMLInputElement>, chat: ConversationListChat) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      finishRename(chat, event.currentTarget.value);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      finishRename(chat, null);
    }
  };

  const searching = query.trim() !== '';
  const found = searching ? conversationMatches(chats, query) : chats;
  const groups = searching ? (found.length ? [{ label: t.results(found.length), chats: found }] : []) : conversationGroups(chats, t.pinned, t.other);

  const row = (chat: ConversationListChat) => {
    if (deleting === chat.id)
      return (
        <li key={chat.id} data-chat={chat.id} className="ds-conversation-list__item">
          <div className="ds-conversation-list__row ds-conversation-list__row--deleted">
            <span className="ds-conversation-list__deleted" role="status">
              {t.deleted}
            </span>
            <span className="ds-conversation-list__left">{t.seconds(left)}</span>
            <Button variant="outline" size="xs" leadingIcon={<RiArrowGoBackLine />} className="ds-conversation-list__undo" onClick={() => undo(chat.id)}>
              {t.undo}
            </Button>
          </div>
        </li>
      );
    if (renaming === chat.id)
      return (
        <li key={chat.id} data-chat={chat.id} className="ds-conversation-list__item">
          <Input
            aria-label={t.renameField(chat.title)}
            defaultValue={chat.title}
            autoFocus={defaultRenaming !== chat.id}
            onKeyDown={(event) => renameKeys(event, chat)}
            onBlur={(event) => renaming === chat.id && finishRename(chat, event.currentTarget.value)}
          />
        </li>
      );
    if (chat.naming)
      return (
        <li key={chat.id} data-chat={chat.id} className="ds-conversation-list__item">
          <div className="ds-conversation-list__row ds-conversation-list__row--naming" aria-busy="true">
            <Spinner decorative />
            <span className="ds-conversation-list__naming">{t.naming}</span>
          </div>
        </li>
      );
    const active = chat.id === activeId;
    return (
      <li key={chat.id} data-chat={chat.id} className="ds-conversation-list__item">
        <div className={['ds-conversation-list__row', active && 'ds-conversation-list__row--active', defaultHover === chat.id && 'ds-conversation-list__row--hover'].filter(Boolean).join(' ')}>
          <button type="button" className="ds-conversation-list__open" aria-current={active ? 'page' : undefined} onClick={() => onSelect?.(chat.id)}>
            {chat.icon !== undefined && (
              <span className="ds-conversation-list__icon" aria-hidden="true">
                {chat.icon}
              </span>
            )}
            <span className="ds-conversation-list__title">
              {titlePieces(chat.title, searching ? query : '').map((piece, i) =>
                piece.match ? (
                  <b key={i} className="ds-conversation-list__match">
                    {piece.text}
                  </b>
                ) : (
                  piece.text
                ),
              )}
            </span>
          </button>
          {chat.model !== undefined && <span className="ds-conversation-list__model">{chat.model}</span>}
          <span className="ds-conversation-list__actions">
            <Button variant="ghost" size="xs" icon={chat.pinned ? <RiUnpinLine /> : <RiPushpinLine />} aria-label={chat.pinned ? t.unpin : t.pin} onClick={() => {
              refocus.current = rowSelector(chat.id);
              onPinChange?.(chat.id, !chat.pinned);
            }} />
            <Button variant="ghost" size="xs" icon={<RiPencilLine />} aria-label={t.rename} onClick={() => setRenaming(chat.id)} />
            <Button variant="ghost" size="xs" icon={<RiDeleteBinLine />} aria-label={t.delete} onClick={() => startDelete(chat.id)} />
          </span>
        </div>
      </li>
    );
  };

  return (
    <nav ref={root} aria-labelledby={`${id}-title`} className={['ds-conversation-list', className].filter(Boolean).join(' ')}>
      <div className="ds-conversation-list__header">
        <h2 id={`${id}-title`} className="ds-conversation-list__title-text">
          {t.title}
        </h2>
        <Button variant="ghost" size="xs" icon={<RiChatNewLine />} aria-label={t.newChat} onClick={onNewChat} />
      </div>
      <div className="ds-conversation-list__search">
        <Input type="search" leadIcon={<RiSearchLine />} placeholder={t.search} aria-label={t.search} value={query} onChange={(event) => setQuery(event.target.value)} />
      </div>
      <div className="ds-conversation-list__list">
        {groups.map((group, g) => (
          <div key={group.label} className="ds-conversation-list__group">
            <h3 id={`${id}-g${g}`} className="ds-conversation-list__heading">
              {group.label}
            </h3>
            <ul className="ds-conversation-list__chats" aria-labelledby={`${id}-g${g}`}>
              {group.chats.map(row)}
            </ul>
          </div>
        ))}
        {searching && !found.length && (
          <div className="ds-conversation-list__empty">
            <p className="ds-conversation-list__empty-title">{t.noMatch(query.trim())}</p>
            <p className="ds-conversation-list__empty-text">{t.noMatchHint}</p>
            <Button
              variant="outline"
              size="xs"
              onClick={() => {
                setQuery('');
                refocus.current = '.ds-conversation-list__search input';
              }}
            >
              {t.clear}
            </Button>
          </div>
        )}
      </div>
    </nav>
  );
}
