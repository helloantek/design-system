import { docPending, docSuggestions } from '@helloantek/ds-core';
import { RiCursorFill, RiFileTextLine } from '@remixicon/react';
import { Fragment, useId, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Badge } from '../Badge';
import { Button } from '../Button';

// Styles live in @helloantek/ds-css (classes ds-agent-cursors*); this component only renders the markup.

/** An agent's colour: its pointer, its name tag, and its selection when it resizes an image. */
export type AgentCursorColor = 'red' | 'orange' | 'amber' | 'lime' | 'green' | 'teal' | 'cyan' | 'blue' | 'violet' | 'fuchsia' | 'pink';

/** An agent in the document. */
export interface CursorAgent {
  id: string;
  name: string;
  /** Its 12 px logo, in `currentColor`. */
  icon?: ReactNode;
  color: AgentCursorColor;
}

/** A suggested edit: words to strike (`remove`), words to add (`add`), or both. */
export interface DocSuggestion {
  kind: 'suggestion';
  id: string;
  /** The agent suggesting it. */
  agent: string;
  remove?: string;
  add?: string;
  /** Why, shown when it is open. */
  reason?: string;
  /** What it cost: "$0.02". */
  cost?: string;
  /** Still being typed, letter by letter: it cannot be opened yet. */
  typing?: boolean;
}

/** Text with suggestions in it. */
export type DocRun = string | DocSuggestion;

export type DocBlock =
  | { kind: 'title' | 'paragraph' | 'heading'; id: string; text: DocRun[] }
  /** An image `width` × `height` px, with `text` beside it. `resizing`: the agent resizing it now. */
  | { kind: 'image'; id: string; alt: string; icon?: ReactNode; width: number; height: number; resizing?: string; text?: DocRun[] }
  | { kind: 'code'; id: string; lines: DocRun[][] };

/** Where an agent's pointer is, in px from the top left of the page. */
export interface DocCursor {
  agent: string;
  x: number;
  y: number;
}

/** A comment an agent leaves beside a block. */
export interface DocComment {
  id: string;
  agent: string;
  /** The block it is about. */
  block: string;
  text: string;
  /** It waits for your answer (tagged Needs you; the block is outlined). */
  needsYou?: boolean;
  /** Answers, as buttons, before Reply. */
  answers?: string[];
}

export interface AgentCursorsLabels {
  title: string;
  path: string;
  agents: string;
  pending: (suggestions: number, comments: number) => string;
  acceptAll: string;
  done: string;
  removed: string;
  added: string;
  suggestedBy: (name: string) => string;
  typing: (name: string) => string;
  suggestionOf: (name: string) => string;
  accept: string;
  reject: string;
  resizing: (name: string, width: number, height: number) => string;
  size: (width: number, height: number) => string;
  commentFrom: (name: string) => string;
  needsYou: string;
  reply: string;
}

const LABELS: AgentCursorsLabels = {
  title: 'Shared document',
  path: 'Document',
  agents: 'In this document',
  pending: docPending,
  acceptAll: 'Accept all',
  done: 'Agents left · all suggestions accepted',
  removed: 'removed',
  added: 'added',
  suggestedBy: (name) => `suggested by ${name}`,
  typing: (name) => `${name} is typing`,
  suggestionOf: (name) => `${name}’s suggestion`,
  accept: 'Accept',
  reject: 'Reject',
  resizing: (name, width, height) => `${name} is resizing it to ${width} × ${height}`,
  size: (width, height) => `${width} × ${height}`,
  commentFrom: (name) => `Comment from ${name}`,
  needsYou: 'Needs you',
  reply: 'Reply',
};

export interface AgentCursorsProps {
  /** Where the document is: ["Product", "Launches"]; the last is the document. */
  path: string[];
  /** The agents in the document, in the order of the bar. */
  agents: CursorAgent[];
  /** The document, top to bottom, with the agents' suggestions in it. */
  blocks: DocBlock[];
  /** The agents' pointers. */
  cursors?: DocCursor[];
  /** Comments beside the page. */
  comments?: DocComment[];
  /** What the agents' work cost so far: "$1.00". */
  cost?: string;
  /** The agents finished and left: the bar says so, in green. */
  done?: boolean;
  /** The suggestion whose card is open (an id), or null. Controlled. */
  openSuggestion?: string | null;
  defaultOpenSuggestion?: string | null;
  onOpenSuggestionChange?: (id: string | null) => void;
  onAccept?: (suggestion: string) => void;
  onReject?: (suggestion: string) => void;
  onAcceptAll?: () => void;
  /** One of a comment's answers was chosen. */
  onAnswer?: (comment: string, answer: string) => void;
  onReply?: (comment: string) => void;
  labels?: Partial<AgentCursorsLabels>;
  className?: string;
}

/**
 * Agents working in a document like multiplayer teammates: live pointers with names, suggestions typed in place (struck
 * words in red, new words in green) that open a card with Accept and Reject, an image resized in place, code fixed in
 * place and comments beside the page. The bar says who is in, what waits for you and what it cost, with Accept all.
 */
export function AgentCursors({
  path,
  agents,
  blocks,
  cursors = [],
  comments = [],
  cost,
  done = false,
  openSuggestion: openProp,
  defaultOpenSuggestion = null,
  onOpenSuggestionChange,
  onAccept,
  onReject,
  onAcceptAll,
  onAnswer,
  onReply,
  labels,
  className,
}: AgentCursorsProps) {
  const t = { ...LABELS, ...labels };
  const id = useId();
  const [ownOpen, setOwnOpen] = useState(defaultOpenSuggestion);
  const open = openProp === undefined ? ownOpen : openProp;
  const setOpen = (next: string | null) => {
    if (openProp === undefined) setOwnOpen(next);
    onOpenSuggestionChange?.(next);
  };

  const agentOf = (who: string) => agents.find((a) => a.id === who);
  const nameOf = (who: string) => agentOf(who)?.name ?? who;
  const suggestions = docSuggestions<DocSuggestion>(blocks);
  const pending = done ? '' : t.pending(suggestions.length, comments.length);
  const toggleId = (s: string) => `${id}-suggestion-${s}`;

  const closeOn = (s: string) => (event: KeyboardEvent) => {
    if (event.key !== 'Escape') return;
    event.preventDefault();
    setOpen(null);
    document.getElementById(toggleId(s))?.focus();
  };

  const decide = (s: string, accept: boolean) => {
    setOpen(null);
    (accept ? onAccept : onReject)?.(s);
  };

  const run = (part: DocRun, index: number) => {
    if (typeof part === 'string') return <Fragment key={index}>{part}</Fragment>;
    const edit = (
      <>
        {part.remove && (
          <del>
            <span className="ds-agent-cursors__sr">{t.removed} </span>
            {part.remove}
          </del>
        )}
        {part.add && (
          <ins>
            <span className="ds-agent-cursors__sr"> {t.added} </span>
            {part.add}
          </ins>
        )}
      </>
    );
    if (part.typing) {
      return (
        <span key={part.id} className="ds-agent-cursors__suggestion ds-agent-cursors__suggestion--typing" data-suggestion={part.id}>
          {edit}
          <span className="ds-agent-cursors__sr"> ({t.typing(nameOf(part.agent))})</span>
        </span>
      );
    }
    const isOpen = open === part.id;
    const popoverId = `${id}-popover-${part.id}`;
    const agent = agentOf(part.agent);
    return (
      <span key={part.id} className="ds-agent-cursors__suggestion" data-suggestion={part.id}>
        <button
          type="button"
          id={toggleId(part.id)}
          className="ds-agent-cursors__suggestion-toggle"
          aria-expanded={isOpen}
          aria-controls={isOpen ? popoverId : undefined}
          onClick={() => setOpen(isOpen ? null : part.id)}
          onKeyDown={isOpen ? closeOn(part.id) : undefined}
        >
          {edit}
          <span className="ds-agent-cursors__sr">, {t.suggestedBy(nameOf(part.agent))}</span>
        </button>
        {isOpen && (
          <span className="ds-agent-cursors__popover" id={popoverId} role="group" aria-label={t.suggestionOf(nameOf(part.agent))} onKeyDown={closeOn(part.id)}>
            <span className="ds-agent-cursors__who">
              <span className="ds-agent-cursors__tile" aria-hidden="true">
                {agent?.icon}
              </span>
              <span className="ds-agent-cursors__name">{nameOf(part.agent)}</span>
              {part.cost && <span className="ds-agent-cursors__muted">{part.cost}</span>}
            </span>
            {part.reason && <span className="ds-agent-cursors__reason">{part.reason}</span>}
            <span className="ds-agent-cursors__actions">
              <Button size="sm" onClick={() => decide(part.id, true)}>
                {t.accept}
              </Button>
              <Button variant="outline" size="sm" onClick={() => decide(part.id, false)}>
                {t.reject}
              </Button>
            </span>
          </span>
        )}
      </span>
    );
  };

  const block = (b: DocBlock) => {
    if (b.kind === 'code') {
      return (
        <pre className="ds-agent-cursors__code">
          {b.lines.map((line, i) => (
            <span key={i} className="ds-agent-cursors__line">
              {line.map(run)}
            </span>
          ))}
        </pre>
      );
    }
    if (b.kind !== 'image') return <p className={`ds-agent-cursors__${b.kind}`}>{b.text.map(run)}</p>;
    const resizer = b.resizing === undefined ? undefined : agentOf(b.resizing);
    return (
      <div className="ds-agent-cursors__figure">
        <div
          className={`ds-agent-cursors__image${resizer ? ` ds-agent-cursors__tone--${resizer.color}` : ''}`}
          role="img"
          aria-label={resizer ? `${b.alt}, ${t.resizing(resizer.name, b.width, b.height)}` : b.alt}
          style={{ width: b.width, height: b.height }}
        >
          {b.icon}
          {resizer && (
            <>
              <span className="ds-agent-cursors__selection" />
              <span className="ds-agent-cursors__handle ds-agent-cursors__handle--nw" />
              <span className="ds-agent-cursors__handle ds-agent-cursors__handle--ne" />
              <span className="ds-agent-cursors__handle ds-agent-cursors__handle--sw" />
              <span className="ds-agent-cursors__handle ds-agent-cursors__handle--se" />
              <span className="ds-agent-cursors__size">{t.size(b.width, b.height)}</span>
            </>
          )}
        </div>
        {b.text && b.text.length > 0 && <p className="ds-agent-cursors__paragraph">{b.text.map(run)}</p>}
      </div>
    );
  };

  return (
    <section className={['ds-agent-cursors', className].filter(Boolean).join(' ')} aria-label={t.title}>
      <div className="ds-agent-cursors__bar">
        <RiFileTextLine aria-hidden />
        <nav className="ds-agent-cursors__path" aria-label={t.path}>
          <ol>
            {path.map((step, i) => (
              <li key={i} aria-current={i === path.length - 1 ? 'page' : undefined}>
                {step}
              </li>
            ))}
          </ol>
        </nav>
        <ul className="ds-agent-cursors__agents" aria-label={t.agents}>
          {agents.map((agent) => (
            <li key={agent.id} className="ds-agent-cursors__agent">
              {agent.icon}
              <span className="ds-agent-cursors__sr">{agent.name}</span>
            </li>
          ))}
        </ul>
        {done ? (
          <span className="ds-agent-cursors__done">{t.done}</span>
        ) : (
          <>
            {pending && <span className="ds-agent-cursors__pending">{pending}</span>}
            {cost && <span className="ds-agent-cursors__cost">{cost}</span>}
            {suggestions.length > 0 && (
              <Button size="sm" onClick={() => onAcceptAll?.()}>
                {t.acceptAll}
              </Button>
            )}
          </>
        )}
      </div>
      <div className="ds-agent-cursors__page">
        {blocks.map((b) => {
          const comment = comments.find((c) => c.block === b.id);
          return (
            <div key={b.id} className={`ds-agent-cursors__block${comment?.needsYou ? ' ds-agent-cursors__block--commented' : ''}`} data-block={b.id}>
              {block(b)}
              {comment && (
                <div className="ds-agent-cursors__comment" role="note" aria-label={t.commentFrom(nameOf(comment.agent))} data-comment={comment.id}>
                  <div className="ds-agent-cursors__who">
                    <span className="ds-agent-cursors__tile" aria-hidden="true">
                      {agentOf(comment.agent)?.icon}
                    </span>
                    <span className="ds-agent-cursors__name">{nameOf(comment.agent)}</span>
                    {comment.needsYou && (
                      <Badge variant="tint" color="amber">
                        {t.needsYou}
                      </Badge>
                    )}
                  </div>
                  <p className="ds-agent-cursors__comment-text">{comment.text}</p>
                  <div className="ds-agent-cursors__actions">
                    {(comment.answers ?? []).map((answer) => (
                      <Button key={answer} variant="outline" size="sm" onClick={() => onAnswer?.(comment.id, answer)}>
                        {answer}
                      </Button>
                    ))}
                    <Button variant="ghost" size="sm" onClick={() => onReply?.(comment.id)}>
                      {t.reply}
                    </Button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
        {cursors.length > 0 && (
          <div className="ds-agent-cursors__cursors" aria-hidden="true">
            {cursors.map((cursor) => {
              const agent = agentOf(cursor.agent);
              return (
                <span
                  key={cursor.agent}
                  className={`ds-agent-cursors__cursor ds-agent-cursors__tone--${agent?.color ?? 'blue'}`}
                  style={{ left: cursor.x, top: cursor.y }}
                >
                  <RiCursorFill />
                  <span className="ds-agent-cursors__cursor-name">{agent?.name ?? cursor.agent}</span>
                </span>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
