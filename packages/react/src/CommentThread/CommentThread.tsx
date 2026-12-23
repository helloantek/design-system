import { insertMention, mentionMove, mentionOptions, mentionQuery } from '@helloantek/ds-core';
import { RiArrowDownSLine, RiArrowGoBackLine, RiArrowUpSLine, RiCheckLine, RiCloseLine, RiSendPlaneLine, RiSparkling2Fill } from '@remixicon/react';
import { useId, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode } from 'react';
import { Avatar } from '../Avatar';
import { Badge } from '../Badge';
import { Button } from '../Button';
import { Input } from '../Input';
import { Spinner } from '../Spinner';

// Styles live in @helloantek/ds-css (classes ds-comment-thread*); this component renders the markup. The messages are
// yours: `onSend` hands over a reply, `onUndo` an assistant's change to take back.

/** Someone in the thread: a person, or an assistant that can make the change asked for. */
export interface CommentPerson {
  id: string;
  name: string;
  /** A person's initials in the Avatar: "LL". */
  initials?: string;
  /** An assistant: its tile (`icon`, sparkles by default) and an Assistant badge. */
  assistant?: boolean;
  /** An assistant's 14 px mark, in `currentColor`. */
  icon?: ReactNode;
  /** What the @ list says about them: "Product", "Assistant – can make the edit". */
  role?: ReactNode;
}

/** One message of the thread. */
export interface CommentThreadMessage {
  id: string;
  /** Who wrote it: a person's id. */
  author: string;
  /** A command it carries, in a Badge after the name: "/edit". */
  badge?: ReactNode;
  /** "3 min ago". */
  time: ReactNode;
  text?: ReactNode;
  /** The assistant is still at it: a spinner and what it is doing ("Editing the pricing page…"). */
  working?: ReactNode;
  /** What the assistant did: one line ("Edit completed") that folds open to the changes, with Undo. */
  result?: { title: ReactNode; changes?: ReactNode[] };
}

export interface CommentThreadLabels {
  title: string;
  messages: (count: number) => string;
  resolve: string;
  reopen: string;
  close: string;
  assistant: string;
  undo: string;
  reply: string;
  placeholder: (assistant?: string) => string;
  send: string;
  mentions: string;
}

const LABELS: CommentThreadLabels = {
  title: 'Comment',
  messages: (count) => `${count} ${count === 1 ? 'message' : 'messages'}`,
  resolve: 'Resolve',
  reopen: 'Reopen',
  close: 'Close',
  assistant: 'Assistant',
  undo: 'Undo edit',
  reply: 'Reply',
  placeholder: (assistant) => (assistant ? `Reply, or ask @${assistant}…` : 'Reply…'),
  send: 'Send',
  mentions: 'People to ask',
};

export interface CommentThreadProps {
  /** Everyone who wrote in the thread or can be asked with @, in the order the @ list shows them. */
  people: CommentPerson[];
  /** The messages, oldest first. */
  messages: CommentThreadMessage[];
  /** The thread is resolved: its messages fade back and Resolve becomes Reopen. */
  resolved?: boolean;
  onResolvedChange?: (resolved: boolean) => void;
  /** Shows Close (×) in the header. */
  onClose?: () => void;
  /** The messages whose result is folded open. Controlled. */
  open?: string[];
  defaultOpen?: string[];
  onOpenChange?: (ids: string[]) => void;
  /** Undo edit under a result was pressed. */
  onUndo?: (message: string) => void;
  /** The reply being written. Controlled. */
  draft?: string;
  defaultDraft?: string;
  onDraftChange?: (draft: string) => void;
  /** A reply was sent (Enter or Send); the draft empties. */
  onSend?: (text: string) => void;
  /** Focus the reply when the thread opens. */
  autoFocus?: boolean;
  labels?: Partial<CommentThreadLabels>;
  className?: string;
}

const sparkles = <RiSparkling2Fill />;

/**
 * One comment with its replies, pinned to a selection. A person asks, an assistant answers in the same thread and says
 * what it did; its result folds open to the changes, with Undo. Typing @ in the reply suggests who to ask (arrows,
 * Enter or Tab, Escape), and the thread can be resolved.
 */
export function CommentThread({
  people,
  messages,
  resolved = false,
  onResolvedChange,
  onClose,
  open: openProp,
  defaultOpen = [],
  onOpenChange,
  onUndo,
  draft: draftProp,
  defaultDraft = '',
  onDraftChange,
  onSend,
  autoFocus,
  labels,
  className,
}: CommentThreadProps) {
  const t = { ...LABELS, ...labels };
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [ownOpen, setOwnOpen] = useState(defaultOpen);
  const open = openProp ?? ownOpen;
  const [ownDraft, setOwnDraft] = useState(defaultDraft);
  const draft = draftProp ?? ownDraft;
  const [caret, setCaret] = useState(draft.length);
  const [active, setActive] = useState(0);
  // The @ that Escape closed (its start), so the list stays shut until another @ is typed.
  const [dismissed, setDismissed] = useState<number | null>(null);

  const person = (who: string) => people.find((p) => p.id === who);
  const assistant = people.find((p) => p.assistant);
  const mention = mentionQuery(draft, caret);
  const options = mention && mention.start !== dismissed ? mentionOptions(people, mention.query) : [];
  const listOpen = options.length > 0;
  const activeIndex = Math.min(active, options.length - 1);
  const optionId = (index: number) => `${id}-mention-${index}`;

  const setDraft = (next: string) => {
    if (draftProp === undefined) setOwnDraft(next);
    onDraftChange?.(next);
  };
  const toggle = (message: string) => {
    const next = open.includes(message) ? open.filter((m) => m !== message) : [...open, message];
    if (openProp === undefined) setOwnOpen(next);
    onOpenChange?.(next);
  };
  const pick = (index: number) => {
    const who = options[index];
    if (!who || !mention) return;
    const next = insertMention(draft, mention, caret, who.name);
    setDraft(next.text);
    setCaret(next.caret);
    setActive(0);
    requestAnimationFrame(() => {
      inputRef.current?.focus();
      inputRef.current?.setSelectionRange(next.caret, next.caret);
    });
  };
  const submit = (event: FormEvent) => {
    event.preventDefault();
    const text = draft.trim();
    if (!text) return;
    onSend?.(text);
    setDraft('');
    setCaret(0);
    setDismissed(null);
  };
  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (!listOpen) return;
    const next = mentionMove(options.length, activeIndex, event.key);
    if (next !== null) {
      event.preventDefault();
      setActive(next);
    } else if (event.key === 'Enter' || event.key === 'Tab') {
      event.preventDefault();
      pick(activeIndex);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      setDismissed(mention?.start ?? null);
    }
  };

  return (
    <section className={['ds-comment-thread', resolved && 'ds-comment-thread--resolved', className].filter(Boolean).join(' ')} aria-labelledby={`${id}-title`}>
      <div className="ds-comment-thread__header">
        <h3 className="ds-comment-thread__title" id={`${id}-title`}>
          {t.title}
        </h3>
        <span className="ds-comment-thread__count">{t.messages(messages.length)}</span>
        <Button variant="ghost" size="xs" leadingIcon={resolved ? <RiArrowGoBackLine /> : <RiCheckLine />} onClick={() => onResolvedChange?.(!resolved)}>
          {resolved ? t.reopen : t.resolve}
        </Button>
        {onClose && <Button variant="ghost" size="xs" icon={<RiCloseLine />} aria-label={t.close} onClick={onClose} />}
      </div>
      <ol className="ds-comment-thread__messages">
        {messages.map((message) => {
          const who = person(message.author);
          const isOpen = open.includes(message.id);
          return (
            <li key={message.id} className="ds-comment-thread__message">
              {who?.assistant ? (
                <span className="ds-comment-thread__tile" aria-hidden>
                  {who.icon ?? sparkles}
                </span>
              ) : (
                <Avatar size="sm" initials={who?.initials} aria-hidden />
              )}
              <div className="ds-comment-thread__body">
                <div className="ds-comment-thread__head">
                  <span className="ds-comment-thread__author">{who?.name ?? message.author}</span>
                  {who?.assistant && (
                    <Badge variant="tint" color="neutral">
                      {t.assistant}
                    </Badge>
                  )}
                  {message.badge !== undefined && (
                    <Badge variant="tint" color="neutral">
                      {message.badge}
                    </Badge>
                  )}
                  <span className="ds-comment-thread__time">{message.time}</span>
                </div>
                {message.text !== undefined && <p className="ds-comment-thread__text">{message.text}</p>}
                {message.working !== undefined && (
                  <p className="ds-comment-thread__working" role="status">
                    <Spinner size="sm" decorative />
                    {message.working}
                  </p>
                )}
                {message.result && (
                  <div className="ds-comment-thread__details">
                    <button type="button" className="ds-comment-thread__result" aria-expanded={isOpen} aria-controls={isOpen ? `${id}-${message.id}-changes` : undefined} onClick={() => toggle(message.id)}>
                      <span className="ds-comment-thread__done" aria-hidden>
                        <RiCheckLine />
                      </span>
                      {message.result.title}
                      {isOpen ? <RiArrowUpSLine aria-hidden /> : <RiArrowDownSLine aria-hidden />}
                    </button>
                    {isOpen && (
                      <>
                        {!!message.result.changes?.length && (
                          <ul className="ds-comment-thread__changes" id={`${id}-${message.id}-changes`}>
                            {message.result.changes.map((change, i) => (
                              <li key={i}>
                                <RiCheckLine aria-hidden />
                                <span>{change}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                        {onUndo && (
                          <Button variant="outline" size="xs" leadingIcon={<RiArrowGoBackLine />} onClick={() => onUndo(message.id)}>
                            {t.undo}
                          </Button>
                        )}
                      </>
                    )}
                  </div>
                )}
              </div>
            </li>
          );
        })}
      </ol>
      {listOpen && (
        <ul className="ds-comment-thread__mentions" id={`${id}-mentions`} role="listbox" aria-label={t.mentions}>
          {options.map((option, index) => (
            <li
              key={option.id}
              id={optionId(index)}
              role="option"
              aria-selected={index === activeIndex}
              className={['ds-comment-thread__mention', index === activeIndex && 'ds-comment-thread__mention--active'].filter(Boolean).join(' ')}
              onMouseDown={(event) => event.preventDefault()}
              onMouseMove={() => index !== activeIndex && setActive(index)}
              onClick={() => pick(index)}
            >
              {option.assistant ? (
                <span className="ds-comment-thread__tile ds-comment-thread__tile--small" aria-hidden>
                  {option.icon ?? sparkles}
                </span>
              ) : (
                <Avatar size="xs" initials={option.initials} aria-hidden />
              )}
              <span className="ds-comment-thread__mention-name">{option.name}</span>
              {option.role !== undefined && <span className="ds-comment-thread__mention-role">{option.role}</span>}
            </li>
          ))}
        </ul>
      )}
      <form className="ds-comment-thread__reply" onSubmit={submit}>
        <Input
          ref={inputRef}
          aria-label={t.reply}
          placeholder={t.placeholder(assistant?.name)}
          value={draft}
          autoFocus={autoFocus}
          autoComplete="off"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={listOpen}
          aria-controls={listOpen ? `${id}-mentions` : undefined}
          aria-activedescendant={listOpen ? optionId(activeIndex) : undefined}
          onChange={(event) => {
            setDraft(event.target.value);
            setCaret(event.target.selectionStart ?? event.target.value.length);
            setActive(0);
            if (dismissed !== null && mentionQuery(event.target.value, event.target.selectionStart ?? undefined)?.start !== dismissed) setDismissed(null);
          }}
          onSelect={(event) => setCaret(event.currentTarget.selectionStart ?? draft.length)}
          onKeyDown={onKeyDown}
          onBlur={() => setDismissed(mention?.start ?? null)}
          onFocus={() => setDismissed(null)}
        />
        <Button type="submit" size="sm" icon={<RiSendPlaneLine />} aria-label={t.send} />
      </form>
    </section>
  );
}
