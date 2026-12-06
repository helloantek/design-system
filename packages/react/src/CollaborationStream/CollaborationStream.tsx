import { streamShows, streamTarget } from '@helloantek/ds-core';
import { RiArrowDownSLine, RiArrowGoBackLine, RiAtLine, RiCloseLine, RiFileTextLine, RiUserLine } from '@remixicon/react';
import { useId, useRef, useState, type ReactNode } from 'react';
import { Badge } from '../Badge';
import { Button } from '../Button';
import { Spinner } from '../Spinner';
import { Toggle } from '../Toggle';

// Styles live in @helloantek/ds-css (classes ds-collaboration-stream*); this component only renders the markup.

/** An agent in the conversation (you are always there too, as `you`). */
export interface StreamAgent {
  id: string;
  name: string;
  /** Its 13 px logo, in `currentColor`. */
  icon?: ReactNode;
}

/** A message one participant sends another. */
export interface StreamMessage {
  id: string;
  /** Who sends it: an agent's id or `you`. */
  from: string;
  /** Who it is for: an agent's id, `you` or `everyone`. */
  to: string;
  /** A clock time: "14:06". */
  time: string;
  text?: string;
  /** The sender is still writing it: a spinner and "Writing…" instead of the text. */
  writing?: boolean;
  /** It hands work over (tagged Handoff). */
  handoff?: boolean;
  /** A question for you (tagged Needs you): its answers, as buttons, then Reply. `quote` is what Reply quotes. */
  question?: { answers: string[]; quote?: string };
  /** Files it carries: chips that open a preview (`onOpenFile`). */
  files?: string[];
  /** What Details shows: model, tokens, cost, tools, how long it took… */
  details?: { label: string; value: string }[];
}

/** A line between the messages: "Orchestrator started Researcher and Writer". */
export interface StreamEvent {
  id: string;
  kind: 'event';
  text: string;
  /** Its 12 px icon, in `currentColor`. */
  icon?: ReactNode;
}

export type StreamItem = StreamMessage | StreamEvent;

export interface CollaborationStreamLabels {
  title: string;
  filters: string;
  everyone: string;
  you: string;
  live: string;
  messages: string;
  to: string;
  toYou: string;
  toEveryone: string;
  handoff: string;
  needsYou: string;
  writing: string;
  details: string;
  reply: string;
  answering: (name: string) => string;
  stopAnswering: string;
  writesTo: (name: string) => string;
}

const LABELS: CollaborationStreamLabels = {
  title: 'Agent conversation',
  filters: 'Show messages of',
  everyone: 'Everyone',
  you: 'You',
  live: 'Live',
  messages: 'Messages',
  to: 'to',
  toYou: 'to you',
  toEveryone: 'to everyone',
  handoff: 'Handoff',
  needsYou: 'Needs you',
  writing: 'Writing…',
  details: 'Details',
  reply: 'Reply',
  answering: (name) => `Answering ${name}:`,
  stopAnswering: 'Stop answering',
  writesTo: (name) => `to ${name}`,
};

export interface CollaborationStreamProps {
  /** The agents taking part, in the order of the filters. */
  agents: StreamAgent[];
  /** Messages and events, oldest first. */
  items: StreamItem[];
  /** "Live": the conversation is still going. */
  live?: boolean;
  /** Whose messages show: `everyone`, `you` or an agent's id. Controlled. */
  filter?: string;
  defaultFilter?: string;
  onFilterChange?: (filter: string) => void;
  /** The messages whose details are open. Controlled. */
  openDetails?: string[];
  defaultOpenDetails?: string[];
  onOpenDetailsChange?: (ids: string[]) => void;
  /** The question you answer in the composer (a message id), or null. Controlled. */
  answering?: string | null;
  defaultAnswering?: string | null;
  onAnsweringChange?: (id: string | null) => void;
  /** One of a question's answers was chosen. */
  onAnswer?: (message: string, answer: string) => void;
  /** A file chip was opened. */
  onOpenFile?: (message: string, file: string) => void;
  /** The composer at the bottom, usually `<AIChatComposer />`; under it the stream says who it writes to (`streamTarget`). */
  composer?: ReactNode;
  labels?: Partial<CollaborationStreamLabels>;
  className?: string;
}

const isEvent = (item: StreamItem): item is StreamEvent => 'kind' in item && item.kind === 'event';

/**
 * What agents actually say to each other: a quiet chat where every message shows who it is from and who it is for.
 * Handoffs and questions for you are tagged; a question offers its answers and Reply, which answers it in the
 * composer. Files are chips that open a preview, and Details shows what a message cost. Filter by agent at the top.
 */
export function CollaborationStream({
  agents,
  items,
  live = false,
  filter: filterProp,
  defaultFilter = 'everyone',
  onFilterChange,
  openDetails: openProp,
  defaultOpenDetails = [],
  onOpenDetailsChange,
  answering: answeringProp,
  defaultAnswering = null,
  onAnsweringChange,
  onAnswer,
  onOpenFile,
  composer,
  labels,
  className,
}: CollaborationStreamProps) {
  const t = { ...LABELS, ...labels };
  const id = useId();
  const root = useRef<HTMLElement>(null);
  const [ownFilter, setOwnFilter] = useState(defaultFilter);
  const filter = filterProp ?? ownFilter;
  const [ownOpen, setOwnOpen] = useState(defaultOpenDetails);
  const open = openProp ?? ownOpen;
  const [ownAnswering, setOwnAnswering] = useState(defaultAnswering);
  const answeringId = answeringProp === undefined ? ownAnswering : answeringProp;

  const setFilter = (next: string) => {
    if (filterProp === undefined) setOwnFilter(next);
    onFilterChange?.(next);
  };
  const setOpen = (next: string[]) => {
    if (openProp === undefined) setOwnOpen(next);
    onOpenDetailsChange?.(next);
  };
  const setAnswering = (next: string | null) => {
    if (answeringProp === undefined) setOwnAnswering(next);
    onAnsweringChange?.(next);
  };

  const nameOf = (who: string) => (who === 'you' ? t.you : (agents.find((a) => a.id === who)?.name ?? who));
  const iconOf = (who: string) => (who === 'you' ? <RiUserLine /> : agents.find((a) => a.id === who)?.icon);
  const answering = items.find((item): item is StreamMessage => !isEvent(item) && item.id === answeringId);
  const target = streamTarget(filter, answering?.from);
  const shown = items.filter((item) => streamShows(isEvent(item) ? null : item, filter));

  const reply = (message: string) => {
    setAnswering(message);
    requestAnimationFrame(() => root.current?.querySelector<HTMLElement>('.ds-collaboration-stream__composer textarea')?.focus());
  };

  const filters = [
    { id: 'everyone', name: t.everyone },
    { id: 'you', name: t.you },
    ...agents,
  ];

  return (
    <section ref={root} className={['ds-collaboration-stream', className].filter(Boolean).join(' ')} aria-label={t.title}>
      <div className="ds-collaboration-stream__filters">
        <div className="ds-collaboration-stream__filter-group" role="group" aria-label={t.filters}>
          {filters.map((f) => (
            <Toggle key={f.id} size="sm" pressed={f.id === filter} onPressedChange={() => setFilter(f.id)} data-filter={f.id}>
              {f.name}
            </Toggle>
          ))}
        </div>
        {live && (
          <span className="ds-collaboration-stream__live">
            <span className="ds-collaboration-stream__dot" aria-hidden="true" />
            {t.live}
          </span>
        )}
      </div>
      <ol className="ds-collaboration-stream__stream" aria-label={t.messages}>
        {shown.map((item) => {
          if (isEvent(item)) {
            return (
              <li key={item.id} className="ds-collaboration-stream__event" data-item={item.id}>
                {item.icon !== undefined && (
                  <span className="ds-collaboration-stream__event-icon" aria-hidden="true">
                    {item.icon}
                  </span>
                )}
                <span>{item.text}</span>
              </li>
            );
          }
          const detailsOpen = open.includes(item.id);
          const detailsId = `${id}-details-${item.id}`;
          return (
            <li key={item.id} className={`ds-collaboration-stream__message${item.question ? ' ds-collaboration-stream__message--question' : ''}`} data-item={item.id}>
              <span className="ds-collaboration-stream__tile" aria-hidden="true">
                {iconOf(item.from)}
              </span>
              <div className="ds-collaboration-stream__content">
                <div className="ds-collaboration-stream__head">
                  <span className="ds-collaboration-stream__from">{nameOf(item.from)}</span>
                  {item.to === 'you' || item.to === 'everyone' ? (
                    <span className="ds-collaboration-stream__to">{item.to === 'you' ? t.toYou : t.toEveryone}</span>
                  ) : (
                    <span className="ds-collaboration-stream__to">
                      {t.to}
                      <span className="ds-collaboration-stream__sr"> {nameOf(item.to)}</span>
                      <span className="ds-collaboration-stream__to-icon" aria-hidden="true">
                        {iconOf(item.to)}
                      </span>
                    </span>
                  )}
                  {item.handoff && (
                    <Badge variant="tint" color="violet">
                      {t.handoff}
                    </Badge>
                  )}
                  {item.question && (
                    <Badge variant="tint" color="amber">
                      {t.needsYou}
                    </Badge>
                  )}
                  <time className="ds-collaboration-stream__time">{item.time}</time>
                </div>
                {item.writing ? (
                  <p className="ds-collaboration-stream__writing">
                    <Spinner size="sm" decorative />
                    {t.writing}
                  </p>
                ) : (
                  <p className="ds-collaboration-stream__text">{item.text}</p>
                )}
                {item.files && item.files.length > 0 && (
                  <ul className="ds-collaboration-stream__files">
                    {item.files.map((file) => (
                      <li key={file}>
                        <button type="button" className="ds-collaboration-stream__file" onClick={() => onOpenFile?.(item.id, file)}>
                          <RiFileTextLine aria-hidden />
                          {file}
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
                {item.question && (
                  <div className="ds-collaboration-stream__actions">
                    {item.question.answers.map((answer) => (
                      <Button key={answer} variant="outline" size="sm" onClick={() => onAnswer?.(item.id, answer)}>
                        {answer}
                      </Button>
                    ))}
                    <Button variant="ghost" size="sm" onClick={() => reply(item.id)}>
                      {t.reply}
                    </Button>
                  </div>
                )}
                {item.details && item.details.length > 0 && (
                  <div className={`ds-collaboration-stream__details${detailsOpen ? ' ds-collaboration-stream__details--open' : ''}`}>
                    <button
                      type="button"
                      className="ds-collaboration-stream__details-toggle"
                      aria-expanded={detailsOpen}
                      aria-controls={detailsOpen ? detailsId : undefined}
                      onClick={() => setOpen(detailsOpen ? open.filter((x) => x !== item.id) : [...open, item.id])}
                    >
                      {t.details}
                      <RiArrowDownSLine aria-hidden />
                    </button>
                    {detailsOpen && (
                      <dl className="ds-collaboration-stream__rows" id={detailsId}>
                        {item.details.map((row) => (
                          <div key={row.label} className="ds-collaboration-stream__row">
                            <dt>{row.label}</dt>
                            <dd>{row.value}</dd>
                          </div>
                        ))}
                      </dl>
                    )}
                  </div>
                )}
              </div>
            </li>
          );
        })}
      </ol>
      {composer != null && (
        <div className="ds-collaboration-stream__composer">
          {answering && (
            <div className="ds-collaboration-stream__answering">
              <RiArrowGoBackLine aria-hidden />
              <span>{t.answering(nameOf(answering.from))}</span>
              <q className="ds-collaboration-stream__quote">{answering.question?.quote ?? answering.text}</q>
              <button type="button" className="ds-collaboration-stream__stop" aria-label={t.stopAnswering} onClick={() => setAnswering(null)}>
                <RiCloseLine aria-hidden />
              </button>
            </div>
          )}
          {composer}
          <p className="ds-collaboration-stream__target">
            <RiAtLine aria-hidden />
            {target === 'everyone' ? t.toEveryone : t.writesTo(nameOf(target))}
          </p>
        </div>
      )}
    </section>
  );
}
