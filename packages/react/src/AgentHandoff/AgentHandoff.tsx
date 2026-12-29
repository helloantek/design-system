import { handoffColumns, handoffTargets } from '@helloantek/ds-core';
import { RiAddLine, RiAlertFill, RiArrowRightLine, RiFileTextLine } from '@remixicon/react';
import { useEffect, useId, useRef, useState, type CSSProperties, type HTMLAttributes, type KeyboardEvent, type PointerEvent, type ReactNode, type Ref } from 'react';
import { Badge } from '../Badge';
import { Button } from '../Button';
import { Spinner } from '../Spinner';
import { withRef } from '../internal/withRef';

// Styles live in @helloantek/ds-css (classes ds-agent-handoff*); this component only renders the markup.

/** What an agent works on now, or does next. */
export interface HandoffAgentTask {
  /** "Pricing page copy". */
  label: string;
  /** Its 12 px icon, in `currentColor` (up next). */
  icon?: ReactNode;
  /** The step it is on while working: "Drafting". */
  detail?: string;
  /** How many more are up next after it. */
  more?: number;
}

/** One agent in the relay. */
export interface HandoffAgent {
  id: string;
  /** Its role: "Researcher". */
  name: string;
  /** "Claude Sonnet". */
  model: string;
  /** Its 16 px logo, in `currentColor`. */
  icon?: ReactNode;
  /** What it has cost: "$1.12". */
  cost?: string;
  status: 'idle' | 'working';
  /** What it does: "Finds the sources, pulls the facts and decides the angle." */
  description?: string;
  /** What it works on (working) or does next (idle); without one, "Ready for a task". */
  task?: HandoffAgentTask;
}

/** Something that went along with a handoff. */
export interface HandoffItem {
  id: string;
  /** "refund-policy.md". */
  label: string;
  /** Its 12 px icon, in `currentColor`; a file by default. */
  icon?: ReactNode;
  /** Why it was lost on the way: "Over the writer's context budget". It can be added back. */
  lost?: string;
}

/** Work handed on from one agent to the next. */
export interface Handoff {
  id: string;
  /** The agent it is handed to; it comes from the agent before it in the relay. */
  to: string;
  /** The task: "Refund reply macro". */
  task: string;
  /** Its 14 px icon, in `currentColor`. */
  icon?: ReactNode;
  /** What went along, in a line: "50 good replies, refund-policy.md". */
  summary?: string;
  /** How it went: handing on (a spinner), a warning, or good (a green dot). */
  status: 'handing' | 'warning' | 'good';
  /** In words: "1 item lost". */
  note: string;
  /** What went along, shown when the card is opened. */
  items?: HandoffItem[];
  /** Already passed on further: faded, and it cannot be moved. */
  past?: boolean;
}

export interface AgentHandoffLabels {
  /** The region's name. */
  title: string;
  status: Record<HandoffAgent['status'], string>;
  drop: string;
  give: (task: string) => string;
  upNext: string;
  ready: string;
  more: (count: number) => string;
  /** A handoff column's name: "Researcher to Writer". */
  route: (from: string, to: string) => string;
  addBack: string;
  /** Announced when a handoff is given on by keyboard. */
  given: (task: string, agent: string) => string;
}

const defaultLabels: AgentHandoffLabels = {
  title: 'Agent handoff',
  status: { idle: 'Idle', working: 'Working' },
  drop: 'Drop to give',
  give: (task) => `Give “${task}”`,
  upNext: 'Up next',
  ready: 'Ready for a task',
  more: (count) => `+${count}`,
  route: (from, to) => `${from} to ${to}`,
  addBack: 'Add back',
  given: (task, agent) => `${task} given to ${agent}`,
};

export interface AgentHandoffProps extends HTMLAttributes<HTMLElement> {
  ref?: Ref<HTMLElement>;
  /** The agents, in relay order. */
  agents: HandoffAgent[];
  /** What was handed on, latest first; each goes in the column before the agent it is handed to. */
  handoffs: Handoff[];
  /** The handoff opened (controlled); one at a time. */
  opened?: string | null;
  defaultOpened?: string | null;
  onOpenedChange?: (id: string | null) => void;
  /**
   * A handoff dropped on an agent further down the relay (or moved there with Alt+→): its id and the agent's. Without
   * it, handoffs cannot be moved. ds-core's `giveHandoff` gives the new list.
   */
  onGive?: (handoff: string, agent: string) => void;
  /** Add back a lost item: the handoff's id and the item's. */
  onAddBack?: (handoff: string, item: string) => void;
  /** An agent, its handoffs and the next agent, one under the other. */
  narrow?: boolean;
  /** Texts, for other languages. */
  labels?: Partial<AgentHandoffLabels>;
}

interface Drag {
  id: string;
  x: number;
  y: number;
  over?: string;
}

interface Press {
  id: string;
  x: number;
  y: number;
  dx: number;
  dy: number;
  moved: boolean;
}

// The wires from the two agents' bottom middles to the top of the column between them (Figma's vectors and dots).
const WIRES = (
  <svg className="ds-agent-handoff__wires" viewBox="0 0 268 56" aria-hidden="true">
    <path d="M0 0V20C0 25.33 2.67 28 8 28H112C117.33 28 120 30.67 120 36V56" />
    <path d="M268 0V20C268 25.33 265.33 28 260 28H156C150.67 28 148 30.67 148 36V56" />
    <circle cx="0" cy="0" r="2.75" />
    <circle cx="120" cy="56" r="2.75" />
    <circle cx="268" cy="0" r="2.75" />
    <circle cx="148" cy="56" r="2.75" />
  </svg>
);

function Status({ handoff }: { handoff: Handoff }) {
  return (
    <span className={`ds-agent-handoff__status ds-agent-handoff__status--${handoff.status}`}>
      {handoff.status === 'handing' ? <Spinner size="sm" decorative /> : handoff.status === 'warning' ? <RiAlertFill aria-hidden="true" /> : null}
      {handoff.note}
    </span>
  );
}

/**
 * Figma pattern "Agent Handoff": agents that hand work on to each other, in relay order. Each agent is a card with its
 * model, what it costs, whether it works and what it does next; between two agents a column lists what was handed on,
 * latest on top. Opening a handoff shows the items that went along; a lost one says why and can be added back. A
 * handoff can be dragged (or moved with Alt+→) only further down the relay, onto the agent that takes it.
 */
export const AgentHandoff = withRef(function AgentHandoff({ ref, agents, handoffs, opened: openedProp, defaultOpened = null, onOpenedChange, onGive, onAddBack, narrow = false, labels: labelsProp = {}, className, style, ...rest }: AgentHandoffProps) {
  const t = { ...defaultLabels, ...labelsProp, status: { ...defaultLabels.status, ...labelsProp.status } };
  const id = useId();
  const root = useRef<HTMLElement | null>(null);
  const [uncontrolled, setUncontrolled] = useState<string | null>(defaultOpened);
  const opened = openedProp !== undefined ? openedProp : uncontrolled;
  const setOpened = (next: string | null) => {
    if (openedProp === undefined) setUncontrolled(next);
    onOpenedChange?.(next);
  };
  const [drag, setDragState] = useState<Drag | null>(null);
  const dragRef = useRef<Drag | null>(null);
  const setDrag = (next: Drag | null) => {
    dragRef.current = next;
    setDragState(next);
  };
  const press = useRef<Press | null>(null);
  const justDragged = useRef(false);
  const [announcement, setAnnouncement] = useState('');
  const refocus = useRef<string | null>(null);
  // A handoff given on by keyboard moves to another column: focus follows it.
  useEffect(() => {
    if (refocus.current === null) return;
    document.getElementById(`${id}-h-${refocus.current}`)?.focus();
    refocus.current = null;
  }, [handoffs, id]);

  const agentIds = agents.map((a) => a.id);
  const columns = handoffColumns(agentIds, handoffs);
  const dragged = drag ? handoffs.find((h) => h.id === drag.id) : undefined;
  const nameOf = (agent: string) => agents.find((a) => a.id === agent)?.name ?? agent;
  const targetsOf = (handoff: Handoff) => (onGive ? handoffTargets(agentIds, handoff) : []);

  const setRef = (el: HTMLElement | null) => {
    root.current = el;
    if (typeof ref === 'function') ref(el);
    else if (ref) ref.current = el;
  };

  const startPress = (event: PointerEvent<HTMLLIElement>, handoff: Handoff) => {
    if (event.button !== 0 || targetsOf(handoff).length === 0 || (event.target as Element).closest('.ds-button')) return;
    const box = event.currentTarget.getBoundingClientRect();
    press.current = { id: handoff.id, x: event.clientX, y: event.clientY, dx: event.clientX - box.left, dy: event.clientY - box.top, moved: false };
  };

  const movePress = (event: PointerEvent<HTMLLIElement>, handoff: Handoff) => {
    const p = press.current;
    if (!p || !root.current) return;
    if (!p.moved) {
      if (Math.hypot(event.clientX - p.x, event.clientY - p.y) < 4) return;
      // Captured only once it moves: a press that stays put is a click on the task.
      event.currentTarget.setPointerCapture(event.pointerId);
      p.moved = true;
    }
    const box = root.current.getBoundingClientRect();
    const agent = document
      .elementsFromPoint(event.clientX, event.clientY)
      .map((el) => el.closest<HTMLElement>('[data-agent]'))
      .find((el) => el && root.current?.contains(el))?.dataset.agent;
    setDrag({ id: p.id, x: event.clientX - box.left - p.dx, y: event.clientY - box.top - p.dy, over: agent !== undefined && targetsOf(handoff).includes(agent) ? agent : undefined });
  };

  const endPress = (cancelled: boolean) => {
    const p = press.current;
    press.current = null;
    if (!p?.moved) return;
    justDragged.current = true;
    const over = dragRef.current?.over;
    setDrag(null);
    if (!cancelled && over !== undefined) onGive?.(p.id, over);
  };

  const keyDown = (event: KeyboardEvent<HTMLButtonElement>, handoff: Handoff) => {
    if (!event.altKey || (event.key !== 'ArrowRight' && event.key !== 'ArrowDown')) return;
    const next = targetsOf(handoff)[0];
    if (next === undefined) return;
    event.preventDefault();
    refocus.current = handoff.id;
    onGive?.(handoff.id, next);
    setAnnouncement(t.given(handoff.task, nameOf(next)));
  };

  const agentCard = (agent: HandoffAgent) => {
    const drop = dragged !== undefined && drag?.over === agent.id;
    return (
      <article key={agent.id} data-agent={agent.id} className={['ds-agent-handoff__agent', drop && 'ds-agent-handoff__agent--drop'].filter(Boolean).join(' ')} aria-labelledby={`${id}-${agent.id}`}>
        <header className="ds-agent-handoff__head">
          {agent.icon !== undefined && (
            <span className="ds-agent-handoff__logo" aria-hidden="true">
              {agent.icon}
            </span>
          )}
          <span className="ds-agent-handoff__who">
            <h3 className="ds-agent-handoff__name" id={`${id}-${agent.id}`}>
              {agent.name}
            </h3>
            <span className="ds-agent-handoff__model">{agent.model}</span>
          </span>
          <span className="ds-agent-handoff__meta">
            {agent.cost !== undefined && <span>{agent.cost}</span>}
            {drop ? (
              <Badge variant="tint" color="blue">
                {t.drop}
              </Badge>
            ) : agent.status === 'working' ? (
              <Badge variant="tint" color="blue">
                {t.status.working}
              </Badge>
            ) : (
              <Badge variant="tint" color="neutral">
                {t.status.idle}
              </Badge>
            )}
          </span>
        </header>
        {agent.description !== undefined && <p className="ds-agent-handoff__role">{agent.description}</p>}
        {drop ? (
          <p className="ds-agent-handoff__task ds-agent-handoff__task--give">
            <span className="ds-agent-handoff__label">{t.give(dragged.task)}</span>
          </p>
        ) : agent.task === undefined ? (
          <p className="ds-agent-handoff__task">{t.ready}</p>
        ) : agent.status === 'working' ? (
          <p className="ds-agent-handoff__task">
            <Spinner size="sm" decorative />
            <span className="ds-agent-handoff__label">{agent.task.label}</span>
            {agent.task.detail !== undefined && <span>{agent.task.detail}</span>}
          </p>
        ) : (
          <p className="ds-agent-handoff__task">
            <span>{t.upNext}</span>
            {agent.task.icon}
            <span className="ds-agent-handoff__label">{agent.task.label}</span>
            {!!agent.task.more && <span>{t.more(agent.task.more)}</span>}
          </p>
        )}
      </article>
    );
  };

  const handoffCard = (handoff: Handoff) => {
    const open = opened === handoff.id && !handoff.past;
    const movable = targetsOf(handoff).length > 0;
    const classes = [
      'ds-agent-handoff__card',
      open && 'ds-agent-handoff__card--open',
      handoff.past && 'ds-agent-handoff__card--past',
      drag?.id === handoff.id && 'ds-agent-handoff__card--lifted',
    ];
    return (
      <li
        key={handoff.id}
        data-handoff={handoff.id}
        className={classes.filter(Boolean).join(' ')}
        onPointerDown={(event) => startPress(event, handoff)}
        onPointerMove={(event) => movePress(event, handoff)}
        onPointerUp={() => endPress(false)}
        onPointerCancel={() => endPress(true)}
      >
        <button
          type="button"
          className="ds-agent-handoff__title"
          id={`${id}-h-${handoff.id}`}
          aria-expanded={handoff.past ? undefined : open}
          aria-keyshortcuts={movable ? 'Alt+ArrowRight' : undefined}
          disabled={handoff.past}
          onClick={() => {
            if (justDragged.current) {
              justDragged.current = false;
              return;
            }
            setOpened(open ? null : handoff.id);
          }}
          onKeyDown={(event) => keyDown(event, handoff)}
        >
          {handoff.icon}
          <span className="ds-agent-handoff__label">{handoff.task}</span>
        </button>
        {open ? (
          <ul className="ds-agent-handoff__items">
            {(handoff.items ?? []).map((item) => (
              <li key={item.id} className={['ds-agent-handoff__item', item.lost !== undefined && 'ds-agent-handoff__item--lost'].filter(Boolean).join(' ')}>
                {item.icon ?? <RiFileTextLine aria-hidden="true" />}
                <span className="ds-agent-handoff__label" id={`${id}-i-${handoff.id}-${item.id}`}>
                  {item.label}
                </span>
                {item.lost !== undefined && (
                  <>
                    <span className="ds-agent-handoff__why">{item.lost}</span>
                    {onAddBack && (
                      <Button
                        variant="outline"
                        size="xs"
                        leadingIcon={<RiAddLine />}
                        aria-describedby={`${id}-i-${handoff.id}-${item.id}`}
                        onClick={() => {
                          // The button goes away once the item is back: focus stays on the card.
                          document.getElementById(`${id}-h-${handoff.id}`)?.focus();
                          onAddBack(handoff.id, item.id);
                        }}
                      >
                        {t.addBack}
                      </Button>
                    )}
                  </>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <>
            {handoff.summary !== undefined && <span className="ds-agent-handoff__summary">{handoff.summary}</span>}
            <Status handoff={handoff} />
          </>
        )}
      </li>
    );
  };

  return (
    <section {...rest} ref={setRef} className={['ds-agent-handoff', narrow && 'ds-agent-handoff--narrow', className].filter(Boolean).join(' ')} style={style} aria-label={t.title}>
      <div className="ds-agent-handoff__relay" style={{ '--agents': agents.length } as CSSProperties}>
        {agents.map((agent, index) => {
          const previous = agents[index - 1];
          const column = columns[index - 1];
          return [
            previous && column && (
              <section key={`${agent.id}-handoffs`} className="ds-agent-handoff__handoffs" style={{ '--column': index } as CSSProperties} aria-label={t.route(previous.name, agent.name)}>
                {WIRES}
                <header className="ds-agent-handoff__route">
                  {previous.icon}
                  <span>{previous.name}</span>
                  <RiArrowRightLine aria-hidden="true" />
                  {agent.icon}
                  <span className="ds-agent-handoff__to">{agent.name}</span>
                  <span className="ds-agent-handoff__count">{column.length}</span>
                </header>
                <ol className="ds-agent-handoff__cards">{column.map(handoffCard)}</ol>
              </section>
            ),
            agentCard(agent),
          ];
        })}
      </div>
      {drag && dragged && (
        <div className="ds-agent-handoff__card ds-agent-handoff__card--ghost" aria-hidden="true" style={{ left: drag.x, top: drag.y }}>
          <span className="ds-agent-handoff__title">
            {dragged.icon}
            <span className="ds-agent-handoff__label">{dragged.task}</span>
          </span>
          {dragged.summary !== undefined && <span className="ds-agent-handoff__summary">{dragged.summary}</span>}
          <Status handoff={dragged} />
        </div>
      )}
      <span className="ds-agent-handoff__hidden" role="status">
        {announcement}
      </span>
    </section>
  );
});
