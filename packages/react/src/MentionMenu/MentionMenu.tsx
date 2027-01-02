import {
  insertMentionItem,
  MENTION_TONES,
  mentionChips,
  mentionGroups,
  mentionMove,
  mentionTrigger,
  removeMentionBefore,
  revealInList,
  type MentionKind,
} from '@helloantek/ds-core';
import { RiFileTextLine, RiRobot2Line, RiSlashCommands2 } from '@remixicon/react';
import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react';
import { AIChatComposer } from '../AIChatComposer';
import { Avatar } from '../Avatar';
import { useControlled } from '../internal/useControlled';

// Styles live in @helloantek/ds-css (classes ds-mention-menu*); this component opens the list for an @ or / in the
// composer, puts the pick into the text and removes it whole. What a mention does once sent is yours.

export type { MentionKind };

export interface MentionItem {
  id: string;
  /** People and agents read as "@Name" in the text, files as their name, commands as "/name". */
  kind: MentionKind;
  /** "Maya Chen", "Q1-research.pdf"; a command without its slash, "summarize". */
  name: string;
  /** The muted text after the name: "Design · online". */
  hint?: ReactNode;
  /** A person's initials: "MC". */
  initials?: string;
  /** An agent's, file's or command's icon, 14 px; each kind has its own by default. */
  icon?: ReactNode;
}

export interface MentionMenuLabels {
  placeholder: string;
  mentions: string;
  commands: string;
  /** The heading of each kind. */
  groups: Record<MentionKind, string>;
  noMatch: (query: string) => string;
  noMatchHint: string;
  noCommand: (query: string) => string;
  noCommandHint: string;
}

const LABELS: MentionMenuLabels = {
  placeholder: 'Message, @ to mention, / for commands',
  mentions: 'Mention',
  commands: 'Commands',
  groups: { person: 'People', agent: 'Agents', file: 'Files', command: 'Commands' },
  noMatch: (q) => `No one matches “${q}”`,
  noMatchHint: 'Try a name, an agent or a file.',
  noCommand: (q) => `No command matches “${q}”`,
  noCommandHint: 'Type / alone to see them all.',
};

const ICONS: Record<MentionKind, ReactNode> = { person: undefined, agent: <RiRobot2Line />, file: <RiFileTextLine />, command: <RiSlashCommands2 /> };

export interface MentionMenuProps {
  /** Who and what can be mentioned: people, agents and files after @, commands after /. */
  items: MentionItem[];
  /** The message; leave out for uncontrolled. */
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Enter or the send button, with the mentions the message holds. The field then empties. */
  onSubmit?: (value: string, mentions: MentionItem[]) => void;
  onDictate?: () => void;
  /** The last answer, above the composer, and who gave it. */
  message?: ReactNode;
  assistant?: ReactNode;
  /** Its logo, 16 px. */
  assistantIcon?: ReactNode;
  /** The composer's leading button (`+`) and model picker. */
  leading?: ReactNode;
  model?: ReactNode;
  labels?: Partial<MentionMenuLabels>;
  className?: string;
  style?: CSSProperties;
}

/**
 * Figma pattern "Mention Menu": a composer where @ lists people, agents and files and / lists commands. Arrow keys
 * move, Enter or Tab puts the pick into the text as a chip, Backspace after a chip removes it whole, Escape closes the
 * list. The text stays plain text: a chip is a name the list knows.
 */
export function MentionMenu({ items, value: valueProp, defaultValue = '', onValueChange, onSubmit, onDictate, message, assistant, assistantIcon, leading, model, labels, className, style }: MentionMenuProps) {
  const t = { ...LABELS, ...labels };
  const id = useId();
  const [value, setValue] = useControlled(valueProp, defaultValue, onValueChange);
  const input = useRef<HTMLTextAreaElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const [caret, setCaret] = useState(value.length);
  const [active, setActive] = useState(0);
  // The @ or / that Escape closed (its start), so the list stays shut until another one is typed.
  const [dismissed, setDismissed] = useState<number | null>(null);
  const nextCaret = useRef<number | null>(null);

  const chips = mentionChips(value, items);
  const trigger = mentionTrigger(value, caret, chips);
  const shown = trigger !== null && trigger.start !== dismissed ? trigger : null;
  const groups = shown ? mentionGroups(items, shown) : [];
  const options = groups.flatMap((g) => g.items);
  const activeIndex = Math.min(active, options.length - 1);
  const optionId = (index: number) => `${id}-option-${index}`;

  // The caret goes after a pick, or where a chip was, once the new text is in the field.
  useLayoutEffect(() => {
    if (nextCaret.current === null) return;
    input.current?.focus();
    input.current?.setSelectionRange(nextCaret.current, nextCaret.current);
    nextCaret.current = null;
  });

  useEffect(() => {
    const option = list.current?.querySelector<HTMLElement>('[aria-selected="true"]');
    if (list.current && option) revealInList(option);
  }, [activeIndex, value]);

  const change = (next: { text: string; caret: number }) => {
    nextCaret.current = next.caret;
    setCaret(next.caret);
    setActive(0);
    setValue(next.text);
  };
  const pick = (index: number) => {
    if (shown && options[index]) change(insertMentionItem(value, shown, options[index], chips));
  };

  // Before the composer sees the key, as Enter would send.
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.target !== input.current || event.nativeEvent.isComposing) return;
    const handled = () => {
      event.preventDefault();
      event.stopPropagation();
    };
    if (event.key === 'Backspace' && !event.altKey && !event.ctrlKey && !event.metaKey) {
      const { selectionStart, selectionEnd } = input.current;
      const next = selectionStart === selectionEnd ? removeMentionBefore(value, selectionStart, chips) : null;
      if (next) {
        handled();
        change(next);
      }
      return;
    }
    if (!shown) return;
    if (event.key === 'Escape') {
      handled();
      setDismissed(shown.start);
      return;
    }
    if (!options.length) return;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      handled();
      setActive(mentionMove(options.length, activeIndex, event.key) ?? 0);
    } else if ((event.key === 'Enter' || event.key === 'Tab') && !event.shiftKey) {
      handled();
      pick(activeIndex);
    }
  };

  let index = -1;
  return (
    <section className={['ds-mention-menu', className].filter(Boolean).join(' ')} style={style}>
      {message !== undefined && (
        <div className="ds-mention-menu__conversation">
          {assistant !== undefined && (
            <div className="ds-mention-menu__assistant">
              {assistantIcon !== undefined && (
                <span className="ds-mention-menu__assistant-icon" aria-hidden="true">
                  {assistantIcon}
                </span>
              )}
              {assistant}
            </div>
          )}
          <div className="ds-mention-menu__message">{message}</div>
        </div>
      )}
      <div
        className="ds-mention-menu__composer"
        onKeyDownCapture={onKeyDown}
        onSelect={() => setCaret(input.current?.selectionStart ?? value.length)}
        onFocus={(event) => (event.target as Element) === input.current && setDismissed(null)}
        onBlur={(event) => (event.target as Element) === input.current && setDismissed(trigger?.start ?? null)}
      >
        {shown && (
          <div className="ds-mention-menu__popup" onMouseDown={(event) => event.preventDefault()}>
            {options.length > 0 ? (
              <div ref={list} id={`${id}-list`} role="listbox" aria-label={shown.sign === '/' ? t.commands : t.mentions} className="ds-mention-menu__list">
                {groups.map((group) => (
                  <div key={group.kind} role="group" aria-labelledby={`${id}-${group.kind}`} className="ds-mention-menu__group">
                    <div id={`${id}-${group.kind}`} role="presentation" className="ds-mention-menu__heading">
                      {t.groups[group.kind]}
                    </div>
                    {group.items.map((item) => {
                      const at = ++index;
                      return (
                        <div
                          key={item.id}
                          id={optionId(at)}
                          role="option"
                          aria-selected={at === activeIndex}
                          className={['ds-mention-menu__option', at === activeIndex && 'ds-mention-menu__option--active'].filter(Boolean).join(' ')}
                          onMouseMove={() => at !== activeIndex && setActive(at)}
                          onClick={() => pick(at)}
                        >
                          {item.kind === 'person' ? (
                            <Avatar size="xs" initials={item.initials} aria-hidden />
                          ) : (
                            <span className={`ds-mention-menu__tile ds-mention-menu__tile--${item.kind}`} aria-hidden="true">
                              {item.icon ?? ICONS[item.kind]}
                            </span>
                          )}
                          <span className="ds-mention-menu__name">{item.kind === 'command' ? `/${item.name}` : item.name}</span>
                          {item.hint !== undefined && <span className="ds-mention-menu__hint">{item.hint}</span>}
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            ) : (
              <div className="ds-mention-menu__empty" role="status">
                <p className="ds-mention-menu__empty-title">{shown.sign === '/' ? t.noCommand(shown.query) : t.noMatch(shown.query)}</p>
                <p className="ds-mention-menu__empty-text">{shown.sign === '/' ? t.noCommandHint : t.noMatchHint}</p>
              </div>
            )}
          </div>
        )}
        <AIChatComposer
          variant="docked"
          layout="column"
          inputRef={input}
          placeholder={t.placeholder}
          value={value}
          onValueChange={(next) => {
            const at = input.current?.selectionStart ?? next.length;
            setCaret(at);
            setActive(0);
            if (dismissed !== null && mentionTrigger(next, at)?.start !== dismissed) setDismissed(null);
            setValue(next);
          }}
          onSubmit={(text) => {
            onSubmit?.(
              text,
              chips.map((c) => c.item).filter((item, i, all) => all.indexOf(item) === i),
            );
            setDismissed(null);
            setCaret(0);
            setValue('');
          }}
          onDictate={onDictate}
          tokens={chips.map((c) => ({ start: c.start, end: c.end, tone: MENTION_TONES[c.item.kind] }))}
          suggestions={{ id: `${id}-list`, open: options.length > 0, activeId: options.length > 0 ? optionId(activeIndex) : undefined }}
          leading={leading}
          model={model}
        />
      </div>
    </section>
  );
}
