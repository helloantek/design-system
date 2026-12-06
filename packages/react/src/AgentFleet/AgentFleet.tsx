import { fleetPaths, fleetRollup, measureFleetLinks, sameFleetLinks, type FleetLinks, type FleetRollupLabels } from '@helloantek/ds-core';
import { RiCheckLine, RiCloseLine, RiTeamLine } from '@remixicon/react';
import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Button } from '../Button';
import { Spinner } from '../Spinner';

// Styles live in @helloantek/ds-css (classes ds-agent-fleet*); this component only renders the markup.

/** Where an agent stands: it runs, it is done, it failed or it waits for you. */
export type AgentFleetStatus = 'running' | 'done' | 'failed' | 'needs-you';

/** The connectors from an opened agent to its sub-agents (see `measureFleetLinks` in `@helloantek/ds-core`). */
export type AgentFleetLinks = FleetLinks;

/** A tool an agent uses, shown as a 12 px logo. */
export interface AgentFleetTool {
  /** Its name, read out instead of the logo: "Slack". */
  label: string;
  /** Its 12 px logo, in `currentColor`. */
  icon: ReactNode;
}

/** A sub-agent a lead agent started. */
export interface AgentFleetSubAgent {
  id: string;
  name: string;
  /** Its model: "Sonnet 5.5". */
  model?: string;
  /** Its 16 px logo, in `currentColor`. */
  icon?: ReactNode;
  status: AgentFleetStatus;
  tools?: AgentFleetTool[];
  /** What it works on, on one line. */
  task?: string;
  /** A short note under the task: "3 tasks", "Certificate expired". */
  note?: string;
  /** What it cost so far: "$0.09". */
  cost?: string;
  /** How long it ran: "4m 00s". */
  time?: string;
}

/** A lead agent; its footer sums up its sub-agents. */
export interface AgentFleetAgent extends AgentFleetSubAgent {
  subAgents?: AgentFleetSubAgent[];
}

export interface AgentFleetLabels {
  title: string;
  agents: (count: number) => string;
  subAgents: (count: number) => string;
  running: (count: number) => string;
  needYou: (count: number) => string;
  failed: (count: number) => string;
  runningOf: (running: number, total: number) => string;
  allDone: (total: number) => string;
  status: Record<AgentFleetStatus, string>;
  /** The name of an opened agent's list of sub-agents. */
  subAgentsOf: (agent: string) => string;
  resolve: string;
  review: string;
  emptyTitle: string;
  emptyText: string;
}

const LABELS: AgentFleetLabels = {
  title: 'Fleet',
  agents: (n) => `${n} ${n === 1 ? 'agent' : 'agents'}`,
  subAgents: (n) => `${n} ${n === 1 ? 'sub-agent' : 'sub-agents'}`,
  running: (n) => `${n} running`,
  needYou: (n) => `${n} ${n === 1 ? 'needs' : 'need'} you`,
  failed: (n) => `${n} failed`,
  runningOf: (r, t) => `${r} of ${t} running`,
  allDone: (t) => `All ${t} done`,
  status: { running: 'Running', done: 'Done', failed: 'Failed', 'needs-you': 'Needs you' },
  subAgentsOf: (agent) => `${agent}’s sub-agents`,
  resolve: 'Resolve',
  review: 'Review',
  emptyTitle: 'No agents running',
  emptyText: 'Agents you start show up here with their sub-agents.',
};

/** What a lead agent's footer says about its sub-agents (see `fleetRollup` in `@helloantek/ds-core`). */
export function agentFleetRollup(agent: AgentFleetAgent, labels: FleetRollupLabels = LABELS) {
  return fleetRollup(agent.subAgents ?? [], labels);
}

export interface AgentFleetProps {
  /** The lead agents, each with its sub-agents. */
  agents?: AgentFleetAgent[];
  /** What the fleet cost so far: "$4.80". */
  cost?: string;
  /** The agent opened to its sub-agents (its id); controlled. */
  opened?: string | null;
  defaultOpened?: string | null;
  onOpenedChange?: (id: string | null) => void;
  /** A failed sub-agent's Resolve. */
  onResolve?: (subAgent: string, agent: string) => void;
  /** Review what a sub-agent that needs you asks for. */
  onReview?: (subAgent: string, agent: string) => void;
  labels?: Partial<Omit<AgentFleetLabels, 'status'>> & { status?: Partial<AgentFleetLabels['status']> };
  className?: string;
}

function Mark({ status, label, small }: { status: AgentFleetStatus; label?: string; small?: boolean }) {
  if (status === 'running') return label === undefined ? <Spinner decorative className="ds-agent-fleet__spinner" /> : <Spinner label={label} className="ds-agent-fleet__spinner" />;
  const semantics = label === undefined ? { 'aria-hidden': true } : { role: 'img', 'aria-label': label };
  return (
    <span {...semantics} className={`ds-agent-fleet__mark ds-agent-fleet__mark--${status}${small ? ' ds-agent-fleet__mark--sm' : ''}`}>
      {status === 'done' && <RiCheckLine aria-hidden />}
      {status === 'failed' && <RiCloseLine aria-hidden />}
    </span>
  );
}

/**
 * Several lead agents side by side, each summing up its sub-agents: their status, task, tools, cost and time. Open
 * an agent to see its sub-agents beside it, linked to it; a failed one offers Resolve, one that needs you Review.
 */
export function AgentFleet({
  agents = [],
  cost,
  opened: openedProp,
  defaultOpened = null,
  onOpenedChange,
  onResolve,
  onReview,
  labels,
  className,
}: AgentFleetProps) {
  const t: AgentFleetLabels = { ...LABELS, ...labels, status: { ...LABELS.status, ...labels?.status } };
  const id = useId();
  const [ownOpened, setOwnOpened] = useState(defaultOpened);
  const openedId = openedProp !== undefined ? openedProp : ownOpened;
  const lead = agents.find((agent) => agent.id === openedId && (agent.subAgents?.length ?? 0) > 0);
  const setOpened = (next: string | null) => {
    if (openedProp === undefined) setOwnOpened(next);
    onOpenedChange?.(next);
  };

  const subs = agents.flatMap((agent) => agent.subAgents ?? []);
  const all = [...agents, ...subs];
  const running = all.filter((agent) => agent.status === 'running').length;
  const needs = all.filter((agent) => agent.status === 'needs-you').length;

  const body = useRef<HTMLDivElement>(null);
  const [links, setLinks] = useState<AgentFleetLinks | null>(null);
  useLayoutEffect(() => {
    const root = body.current;
    if (!lead || !root) {
      setLinks(null);
      return;
    }
    const measure = () => {
      const next = measureFleetLinks(root.querySelector('.ds-agent-fleet__links'), root.querySelector(`[data-agent="${lead.id}"]`), root.querySelectorAll('[data-sub-agent]'));
      setLinks((now) => (sameFleetLinks(now, next) ? now : next));
    };
    measure();
    const observer = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(measure);
    observer?.observe(root);
    root.querySelectorAll('.ds-agent-fleet__agent').forEach((el) => observer?.observe(el));
    return () => observer?.disconnect();
  }, [lead, agents]);

  // Escape closes the opened agent and puts focus back on it; so does an answer (Resolve, Review) whose button goes.
  const section = useRef<HTMLElement>(null);
  const refocus = useRef<string | null>(null);
  useEffect(() => {
    if (refocus.current === null) return;
    if (!section.current?.contains(document.activeElement)) document.getElementById(`${id}-a-${refocus.current}`)?.focus();
    refocus.current = null;
  }, [openedId, agents, id]);
  const answer = (handler: ((subAgent: string, agent: string) => void) | undefined, subAgent: string, agent: string) => {
    refocus.current = agent;
    handler?.(subAgent, agent);
  };
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== 'Escape' || !lead) return;
    event.preventDefault();
    refocus.current = lead.id;
    (document.activeElement as HTMLElement | null)?.blur();
    setOpened(null);
  };

  const card = (agent: AgentFleetSubAgent, parent?: AgentFleetAgent) => {
    const rollup = parent ? undefined : agentFleetRollup(agent, t);
    const foot = rollup ?? (agent.note !== undefined ? { status: agent.status, note: agent.note } : undefined);
    const isLead = parent === undefined;
    const open = isLead && lead?.id === agent.id;
    const canOpen = isLead && ((agent as AgentFleetAgent).subAgents?.length ?? 0) > 0;
    const action = parent && agent.status === 'failed' ? 'resolve' : parent && agent.status === 'needs-you' ? 'review' : undefined;
    return (
      <>
        <div className="ds-agent-fleet__head">
          <span className="ds-agent-fleet__tile" aria-hidden="true">
            {agent.icon}
          </span>
          <span className="ds-agent-fleet__who">
            {canOpen ? (
              <button type="button" id={`${id}-a-${agent.id}`} className="ds-agent-fleet__name" aria-expanded={open} aria-controls={open ? `${id}-subs` : undefined} onClick={() => setOpened(open ? null : agent.id)}>
                {agent.name}
              </button>
            ) : (
              <span className="ds-agent-fleet__name">{agent.name}</span>
            )}
            {agent.model !== undefined && <span className="ds-agent-fleet__model">{agent.model}</span>}
          </span>
          <span className={`ds-agent-fleet__status ds-agent-fleet__status--${agent.status}`}>
            <Mark status={agent.status} />
            {t.status[agent.status]}
          </span>
        </div>
        {(agent.task !== undefined || (agent.tools?.length ?? 0) > 0) && (
          <p className="ds-agent-fleet__task">
            {(agent.tools?.length ?? 0) > 0 && (
              <span className="ds-agent-fleet__tools" role="img" aria-label={agent.tools!.map((tool) => tool.label).join(', ')}>
                {agent.tools!.map((tool) => (
                  <span key={tool.label} className="ds-agent-fleet__tool">
                    {tool.icon}
                  </span>
                ))}
              </span>
            )}
            {agent.task !== undefined && <span className="ds-agent-fleet__label">{agent.task}</span>}
          </p>
        )}
        {(foot !== undefined || agent.cost !== undefined || agent.time !== undefined) && (
          <p className={`ds-agent-fleet__footer${foot ? ` ds-agent-fleet__footer--${foot.status}` : ''}`}>
            {foot && (
              <>
                <Mark status={foot.status} small />
                <span className="ds-agent-fleet__note">{foot.note}</span>
              </>
            )}
            {agent.cost !== undefined && <span className="ds-agent-fleet__cost">{agent.cost}</span>}
            {agent.time !== undefined && <span className="ds-agent-fleet__time">· {agent.time}</span>}
          </p>
        )}
        {action && parent && (
          <div className="ds-agent-fleet__actions">
            {action === 'resolve' ? (
              <Button variant="outline" size="sm" onClick={() => answer(onResolve, agent.id, parent.id)}>
                {t.resolve}
              </Button>
            ) : (
              <Button size="sm" onClick={() => answer(onReview, agent.id, parent.id)}>
                {t.review}
              </Button>
            )}
          </div>
        )}
      </>
    );
  };

  return (
    <section className={['ds-agent-fleet', lead && 'ds-agent-fleet--opened', className].filter(Boolean).join(' ')} aria-labelledby={`${id}-title`} onKeyDown={onKeyDown} ref={section}>
      <header className="ds-agent-fleet__header">
        <RiTeamLine aria-hidden />
        <h3 className="ds-agent-fleet__title" id={`${id}-title`}>
          {t.title}
        </h3>
        <p className="ds-agent-fleet__summary">
          <span>
            {t.agents(agents.length)}
            {subs.length > 0 && ` · ${t.subAgents(subs.length)}`}
          </span>
          {running > 0 && <span className="ds-agent-fleet__running">{t.running(running)}</span>}
          {needs > 0 && <span className="ds-agent-fleet__needs">{t.needYou(needs)}</span>}
          {cost !== undefined && <span className="ds-agent-fleet__total">{cost}</span>}
        </p>
      </header>
      {agents.length === 0 ? (
        <div className="ds-agent-fleet__empty">
          <RiTeamLine aria-hidden />
          <p className="ds-agent-fleet__empty-title">{t.emptyTitle}</p>
          <p>{t.emptyText}</p>
        </div>
      ) : (
        <div className="ds-agent-fleet__body" ref={body}>
          <ul className="ds-agent-fleet__agents">
            {agents.map((agent) => (
              <li
                key={agent.id}
                className={['ds-agent-fleet__agent', `ds-agent-fleet__agent--${agent.status}`, lead?.id === agent.id && 'ds-agent-fleet__agent--open', lead && lead.id !== agent.id && 'ds-agent-fleet__agent--dimmed'].filter(Boolean).join(' ')}
                data-agent={agent.id}
              >
                {card(agent)}
              </li>
            ))}
          </ul>
          {lead && (
            <>
              <div className="ds-agent-fleet__links" aria-hidden="true">
                {links && (
                  <svg width={links.width} height="100%" fill="none">
                    {fleetPaths(links).map((d) => (
                      <path key={d} d={d} />
                    ))}
                    <circle cx="0" cy={links.from} r="3.5" />
                  </svg>
                )}
              </div>
              <ul className="ds-agent-fleet__subs" id={`${id}-subs`} aria-label={t.subAgentsOf(lead.name)}>
                {lead.subAgents!.map((sub) => (
                  <li key={sub.id} className={`ds-agent-fleet__agent ds-agent-fleet__agent--${sub.status}`} data-sub-agent={sub.id}>
                    {card(sub, lead)}
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      )}
    </section>
  );
}
