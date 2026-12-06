import { delegateBusyUntil, delegateKeyTarget } from '@helloantek/ds-core';
import { RiCheckLine, RiDraggable, RiLockLine, RiTeamLine } from '@remixicon/react';
import { useEffect, useId, useRef, useState, type DragEvent, type KeyboardEvent, type ReactNode } from 'react';
import { Badge } from '../Badge';
import { Spinner } from '../Spinner';
import { Switch } from '../Switch';

// Styles live in @helloantek/ds-css (classes ds-delegate-board*); this component only renders the markup.

/** A task: waiting to be handed out, or in an agent's queue. */
export interface DelegateTask {
  id: string;
  label: string;
  /** Its 12 px icon (the tool it needs), in `currentColor`. */
  icon?: ReactNode;
  /** How long it takes, in minutes: what it adds to an agent's "busy until". */
  minutes?: number;
  /** In a queue: the agent runs it now. */
  running?: boolean;
  /** Unassigned: why no agent can take it ("No agent has Figma access…"); it cannot be dragged. */
  blocked?: string;
}

/** An agent tasks are handed to. */
export interface DelegateAgent {
  id: string;
  name: string;
  /** Its model: "Opus 5.5". */
  model?: string;
  /** What it costs: "$0.08/min". */
  rate?: string;
  /** Its 16 px logo, in `currentColor`. */
  icon?: ReactNode;
  /** When its queue runs out, a clock time: "13:08". None: it is free. */
  busyUntil?: string;
  /** Its queue, the running task first. */
  queue?: DelegateTask[];
}

export interface DelegateBoardLabels {
  title: string;
  /** What the header says by hand and with Auto on. */
  manual: string;
  automatic: string;
  auto: string;
  unassigned: string;
  agents: string;
  /** The cost of everything queued: "$4.80 in queues". */
  inQueues: (cost: string) => string;
  busyUntil: string;
  busyUntilAt: (time: string) => string;
  free: string;
  allHandedOut: string;
  running: string;
  queueOf: (agent: string) => string;
  /** Read out with each task that can be handed out. */
  howTo: string;
  /** Announced while a task is moved with the keyboard. */
  pickedUp: (task: string) => string;
  over: (task: string, agent: string, until?: string) => string;
  handedTo: (task: string, agent: string) => string;
  putBack: (task: string) => string;
}

const LABELS: DelegateBoardLabels = {
  title: 'Delegate',
  manual: 'Drag a task onto an agent',
  automatic: 'New tasks go to whoever is free first',
  auto: 'Auto',
  unassigned: 'Unassigned',
  agents: 'Agents',
  inQueues: (cost) => `${cost} in queues`,
  busyUntil: 'Busy until',
  busyUntilAt: (time) => `Busy until ${time}`,
  free: 'Free',
  allHandedOut: 'Everything is handed out',
  running: 'Running',
  queueOf: (agent) => `${agent}’s queue`,
  howTo: 'Drag it onto an agent, or press Enter to pick it up, choose an agent with the arrow keys and press Enter.',
  pickedUp: (task) => `${task} picked up. Choose an agent with the arrow keys, Enter hands it over, Escape puts it back.`,
  over: (task, agent, until) => `${task} to ${agent}${until ? `, busy until ${until}` : ''}`,
  handedTo: (task, agent) => `${task} handed to ${agent}.`,
  putBack: (task) => `${task} put back.`,
};

/** A task being moved: by pointer (dragged) or by keyboard (picked up), and the agent it is over. */
export interface DelegatePicked {
  task: string;
  agent: string | null;
}

export interface DelegateBoardProps {
  /** The tasks no agent has yet. */
  tasks: DelegateTask[];
  agents: DelegateAgent[];
  /** What everything queued costs: "$4.80". */
  queuedCost?: string;
  /** New tasks go to whoever is free first. Controlled. */
  auto?: boolean;
  defaultAuto?: boolean;
  onAutoChange?: (auto: boolean) => void;
  /** A task was dropped on an agent (or handed over with the keyboard). */
  onAssign?: (task: string, agent: string) => void;
  /** Start with a task picked up over an agent, as if moved with the keyboard (Figma's Dragging onto Writer). */
  defaultPicked?: DelegatePicked | null;
  labels?: Partial<DelegateBoardLabels>;
  className?: string;
}

/**
 * Hand work to your agents by dragging it onto them. Unassigned tasks wait on the left; each agent shows its rate, its
 * queue (the running task first) and when it will be free. While a task is over an agent, that agent previews its new
 * "busy until". With the keyboard, Enter picks a task up, the arrow keys choose an agent and Enter hands it over.
 * Auto says new tasks go to whoever is free first; a task no agent can take says why.
 */
export function DelegateBoard({ tasks, agents, queuedCost, auto: autoProp, defaultAuto = false, onAutoChange, onAssign, defaultPicked = null, labels, className }: DelegateBoardProps) {
  const t = { ...LABELS, ...labels };
  const [ownAuto, setOwnAuto] = useState(defaultAuto);
  const auto = autoProp ?? ownAuto;
  const [picked, setPicked] = useState<(DelegatePicked & { keyboard: boolean }) | null>(defaultPicked ? { ...defaultPicked, keyboard: true } : null);
  const [live, setLive] = useState('');
  const pendingFocus = useRef<string | null>(null);
  const root = useRef<HTMLElement>(null);
  const id = useId();
  const titleId = `${id}-title`;

  useEffect(() => {
    const selector = pendingFocus.current;
    if (selector === null) return;
    pendingFocus.current = null;
    root.current?.querySelector<HTMLElement>(selector)?.focus();
  });

  const task = picked ? tasks.find((x) => x.id === picked.task) : undefined;
  const waiting = tasks.filter((x) => x.id !== picked?.task);
  const nameOf = (agentId: string) => agents.find((a) => a.id === agentId)?.name ?? agentId;
  const untilFor = (agent: DelegateAgent) => (task && agent.busyUntil !== undefined ? delegateBusyUntil(agent.busyUntil, task.minutes ?? 0) : undefined);

  const pickUp = (taskId: string) => {
    const first = agents[0];
    const label = tasks.find((x) => x.id === taskId)?.label ?? taskId;
    setPicked({ task: taskId, agent: first?.id ?? null, keyboard: true });
    setLive(t.pickedUp(label));
    if (first) pendingFocus.current = `[data-agent="${first.id}"]`;
  };
  const putBack = () => {
    if (!picked || !task) return setPicked(null);
    setPicked(null);
    setLive(t.putBack(task.label));
    pendingFocus.current = `[data-task="${picked.task}"] button`;
  };
  const assign = (agentId: string) => {
    if (!picked || !task) return;
    const keyboard = picked.keyboard;
    setPicked(null);
    setLive(t.handedTo(task.label, nameOf(agentId)));
    onAssign?.(task.id, agentId);
    if (keyboard) {
      const next = waiting.find((x) => !x.blocked);
      pendingFocus.current = next ? `[data-task="${next.id}"] button` : `[data-agent="${agentId}"]`;
    }
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (!picked?.keyboard || !task) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      putBack();
      return;
    }
    const index = agents.findIndex((a) => a.id === picked.agent);
    if ((event.key === 'Enter' || event.key === ' ') && picked.agent !== null) {
      event.preventDefault();
      assign(picked.agent);
      return;
    }
    const next = delegateKeyTarget(Math.max(0, index), event.key, agents.length);
    if (next === null) return;
    event.preventDefault();
    const agent = agents[next];
    setPicked({ ...picked, agent: agent.id });
    setLive(t.over(task.label, agent.name, untilFor(agent)));
    pendingFocus.current = `[data-agent="${agent.id}"]`;
  };

  const dragOver = (event: DragEvent, agentId: string) => {
    if (!picked || picked.keyboard) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
    if (picked.agent !== agentId) setPicked({ ...picked, agent: agentId });
  };
  const dragLeave = (event: DragEvent, agentId: string) => {
    if (!picked || picked.agent !== agentId || event.currentTarget.contains(event.relatedTarget as Node | null)) return;
    setPicked({ ...picked, agent: null });
  };

  return (
    <section
      ref={root}
      className={['ds-delegate-board', picked && 'ds-delegate-board--moving', className].filter(Boolean).join(' ')}
      aria-labelledby={titleId}
      onKeyDown={onKeyDown}
      onBlur={(event) => {
        if (picked?.keyboard && !event.currentTarget.contains(event.relatedTarget as Node | null) && event.relatedTarget !== null) setPicked(null);
      }}
    >
      <header className="ds-delegate-board__header">
        <RiTeamLine aria-hidden />
        <h3 className="ds-delegate-board__title" id={titleId}>
          {t.title}
        </h3>
        <span className="ds-delegate-board__hint">{auto ? t.automatic : t.manual}</span>
        <span className="ds-delegate-board__auto">
          <span id={`${id}-auto`}>{t.auto}</span>
          <Switch
            size="sm"
            aria-labelledby={`${id}-auto`}
            checked={auto}
            onCheckedChange={(checked) => {
              if (autoProp === undefined) setOwnAuto(checked);
              onAutoChange?.(checked);
            }}
          />
        </span>
      </header>
      <div className="ds-delegate-board__body">
        <div className="ds-delegate-board__unassigned">
          <div className="ds-delegate-board__column-title">
            <h4 className="ds-delegate-board__heading" id={`${id}-unassigned`}>
              {t.unassigned}
            </h4>
            <Badge className="ds-delegate-board__count">{waiting.length}</Badge>
          </div>
          {waiting.length === 0 && !picked ? (
            <div className="ds-delegate-board__empty">
              <RiCheckLine aria-hidden />
              <p>{t.allHandedOut}</p>
            </div>
          ) : (
            <ul className="ds-delegate-board__tasks" aria-labelledby={`${id}-unassigned`}>
              {tasks.map((item) => {
                const lifted = item.id === picked?.task;
                if (lifted && picked?.keyboard) return null;
                return item.blocked !== undefined ? (
                  <li key={item.id} className="ds-delegate-board__task" data-task={item.id}>
                    <span className="ds-delegate-board__task-button ds-delegate-board__task-button--blocked">
                      {item.icon !== undefined && (
                        <span className="ds-delegate-board__icon" aria-hidden="true">
                          {item.icon}
                        </span>
                      )}
                      <span className="ds-delegate-board__label">{item.label}</span>
                      <RiLockLine aria-hidden />
                    </span>
                    <p className="ds-delegate-board__why">{item.blocked}</p>
                  </li>
                ) : (
                  <li
                    key={item.id}
                    className={`ds-delegate-board__task${lifted ? ' ds-delegate-board__task--lifted' : ''}`}
                    data-task={item.id}
                    draggable
                    onDragStart={(event) => {
                      event.dataTransfer.setData('text/plain', item.id);
                      event.dataTransfer.effectAllowed = 'move';
                      setPicked({ task: item.id, agent: null, keyboard: false });
                    }}
                    onDragEnd={() => setPicked(null)}
                  >
                    <button type="button" className="ds-delegate-board__task-button" aria-describedby={`${id}-how`} onClick={() => pickUp(item.id)}>
                      <RiDraggable aria-hidden />
                      {item.icon !== undefined && (
                        <span className="ds-delegate-board__icon" aria-hidden="true">
                          {item.icon}
                        </span>
                      )}
                      <span className="ds-delegate-board__label">{item.label}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
        <div className="ds-delegate-board__agents">
          <div className="ds-delegate-board__column-title">
            <h4 className="ds-delegate-board__heading" id={`${id}-agents`}>
              {t.agents}
            </h4>
            {queuedCost !== undefined && <span className="ds-delegate-board__cost">{t.inQueues(queuedCost)}</span>}
          </div>
          <ul className="ds-delegate-board__agent-list" aria-labelledby={`${id}-agents`}>
            {agents.map((agent) => {
              const over = picked !== null && picked.agent === agent.id && task !== undefined;
              const until = over ? untilFor(agent) : undefined;
              const queue = agent.queue ?? [];
              return (
                <li
                  key={agent.id}
                  className={`ds-delegate-board__agent${over ? ' ds-delegate-board__agent--over' : ''}`}
                  data-agent={agent.id}
                  tabIndex={picked?.keyboard ? -1 : undefined}
                  onDragOver={(event) => dragOver(event, agent.id)}
                  onDragLeave={(event) => dragLeave(event, agent.id)}
                  onDrop={(event) => {
                    event.preventDefault();
                    assign(agent.id);
                  }}
                  onClick={() => picked?.keyboard && assign(agent.id)}
                >
                  <div className="ds-delegate-board__head">
                    <span className="ds-delegate-board__tile" aria-hidden="true">
                      {agent.icon}
                    </span>
                    <span className="ds-delegate-board__who">
                      <span className="ds-delegate-board__name">{agent.name}</span>
                      {(agent.model !== undefined || agent.rate !== undefined) && (
                        <span className="ds-delegate-board__meta">
                          {agent.model !== undefined && <span>{agent.model}</span>}
                          {agent.rate !== undefined && <span>{agent.rate}</span>}
                        </span>
                      )}
                    </span>
                    {until !== undefined ? (
                      <span className="ds-delegate-board__busy">
                        <span>{t.busyUntil}</span>
                        <s>{agent.busyUntil}</s>
                        <Badge variant="tint" color="blue">
                          {until}
                        </Badge>
                      </span>
                    ) : (
                      <Badge className="ds-delegate-board__until">{agent.busyUntil !== undefined ? t.busyUntilAt(agent.busyUntil) : t.free}</Badge>
                    )}
                  </div>
                  {(queue.length > 0 || over) && (
                    <ul className="ds-delegate-board__queue" aria-label={t.queueOf(agent.name)}>
                      {queue.map((item) => (
                        <li key={item.id} className={`ds-delegate-board__chip${item.running ? ' ds-delegate-board__chip--running' : ''}`} data-task={item.id}>
                          {item.running ? (
                            <Spinner size="sm" decorative />
                          ) : (
                            item.icon !== undefined && (
                              <span className="ds-delegate-board__icon" aria-hidden="true">
                                {item.icon}
                              </span>
                            )
                          )}
                          {item.running && <span className="ds-delegate-board__sr">{t.running}: </span>}
                          <span className="ds-delegate-board__label">{item.label}</span>
                        </li>
                      ))}
                      {over && task && (
                        <li className="ds-delegate-board__slot" aria-hidden="true">
                          <span className="ds-delegate-board__chip ds-delegate-board__chip--ghost">
                            {task.icon !== undefined && <span className="ds-delegate-board__icon">{task.icon}</span>}
                            <span className="ds-delegate-board__label">{task.label}</span>
                          </span>
                          {picked?.keyboard && (
                            <span className="ds-delegate-board__lifted">
                              <RiDraggable aria-hidden />
                              {task.icon !== undefined && <span className="ds-delegate-board__icon">{task.icon}</span>}
                              <span className="ds-delegate-board__label">{task.label}</span>
                            </span>
                          )}
                        </li>
                      )}
                    </ul>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </div>
      <p className="ds-delegate-board__sr" id={`${id}-how`}>
        {t.howTo}
      </p>
      <p className="ds-delegate-board__sr" aria-live="polite">
        {live}
      </p>
    </section>
  );
}
