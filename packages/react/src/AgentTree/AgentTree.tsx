import { measureTreeLinks, sameTreeLinks, treeAncestors, treeBelow, treeCost, treeFailed, treeRootFailure, treeTotals, type TreeLinks } from '@helloantek/ds-core';
import { RiArrowDownSLine, RiArrowRightSLine, RiCheckLine, RiCloseLine, RiNodeTree, RiRefreshLine } from '@remixicon/react';
import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { Button } from '../Button';
import { Spinner } from '../Spinner';

// Styles live in @helloantek/ds-css (classes ds-agent-tree*); this component only renders the markup.

export type AgentTreeStatus = 'running' | 'done' | 'failed' | 'needs-you' | 'idle';

/** An agent and the sub-agents it started. */
export interface AgentTreeAgent {
  id: string;
  name: string;
  /** The model it runs on ("Opus 5.5"). */
  model?: string;
  /** Its 14 px logo, in `currentColor`. */
  icon?: ReactNode;
  /** What it was asked to do, or why it failed. */
  task: string;
  status: AgentTreeStatus;
  /** What it spent itself, without its sub-agents; the card shows the branch's total. */
  cost?: number;
  /** How long it has run, already formatted ("1m 38s"). */
  time?: string;
  children?: AgentTreeAgent[];
}

export interface AgentTreeLabels {
  title: string;
  agents: (n: number) => string;
  running: (n: number) => string;
  needsYou: (n: number) => string;
  failed: (n: number) => string;
  allDone: string;
  money: (amount: number) => string;
  status: Record<AgentTreeStatus, string>;
  /** The fold toggle's name: how many sub-agents it shows or hides. */
  subAgents: (n: number) => string;
  /** A folded branch: "2 agents · $0.08". */
  folded: (agents: number, cost: string) => string;
  retry: string;
}

const LABELS: AgentTreeLabels = {
  title: 'Agents',
  agents: (n) => (n === 1 ? '1 agent' : `${n} agents`),
  running: (n) => `${n} running`,
  needsYou: (n) => `${n} needs you`,
  failed: (n) => `${n} failed`,
  allDone: 'All done',
  money: (amount) => `$${amount.toFixed(2)}`,
  status: { running: 'Running', done: 'Done', failed: 'Failed', 'needs-you': 'Needs you', idle: 'Not started' },
  subAgents: (n) => (n === 1 ? '1 sub-agent' : `${n} sub-agents`),
  folded: (agents, cost) => `${agents === 1 ? '1 agent' : `${agents} agents`} · ${cost}`,
  retry: 'Retry',
};

export interface AgentTreeProps {
  /** The orchestrator, with the sub-agents it started (and theirs). */
  root: AgentTreeAgent;
  /** The folded branches (agent ids). Controlled. */
  folded?: string[];
  /** Folded at first. A failed agent's branches open anyway, and open again when one fails later. */
  defaultFolded?: string[];
  onFoldedChange?: (folded: string[]) => void;
  /** Retry, with the failed agent's id (shown on a failure none of its sub-agents caused). */
  onRetry?: (id: string) => void;
  labels?: Partial<AgentTreeLabels>;
  className?: string;
}

function Mark({ status, label }: { status: AgentTreeStatus; label: string }) {
  if (status === 'running') return <Spinner label={label} className="ds-agent-tree__spinner" />;
  return (
    <span className={`ds-agent-tree__mark ds-agent-tree__mark--${status}`} role="img" aria-label={label}>
      {status === 'done' && <RiCheckLine aria-hidden />}
      {status === 'failed' && <RiCloseLine aria-hidden />}
    </span>
  );
}

/**
 * Who started whom: an orchestrator and its sub-agents as a live tree. Each card shows the agent's status, model,
 * task, the cost of its branch and its time; a branch folds to one line with what it hides. A failed sub-agent opens
 * its branch and offers Retry.
 */
export function AgentTree({ root, folded: foldedProp, defaultFolded = [], onFoldedChange, onRetry, labels, className }: AgentTreeProps) {
  const t = { ...LABELS, ...labels, status: { ...LABELS.status, ...labels?.status } };
  const id = useId();
  const [own, setOwn] = useState(() => {
    const open = new Set(treeAncestors(root, treeFailed(root)));
    return defaultFolded.filter((agent) => !open.has(agent));
  });
  const folded = foldedProp ?? own;
  const setFolded = (next: string[]) => {
    if (foldedProp === undefined) setOwn(next);
    onFoldedChange?.(next);
  };

  // A failure that shows up later opens every branch above it.
  const failedKey = treeFailed(root).join('\n');
  const foldedRef = useRef(folded);
  foldedRef.current = folded;
  const seen = useRef(failedKey);
  useEffect(() => {
    if (seen.current === failedKey) return;
    seen.current = failedKey;
    const open = new Set(treeAncestors(root, failedKey ? failedKey.split('\n') : []));
    const now = foldedRef.current;
    const next = now.filter((agent) => !open.has(agent));
    if (next.length !== now.length) setFolded(next);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [failedKey]);

  const isOpen = (agent: AgentTreeAgent) => (agent.children?.length ?? 0) > 0 && !folded.includes(agent.id);
  const toggle = (agent: string) => setFolded(folded.includes(agent) ? folded.filter((f) => f !== agent) : [...folded, agent]);

  const body = useRef<HTMLDivElement>(null);
  const [links, setLinks] = useState<Record<string, TreeLinks> | null>(null);
  useLayoutEffect(() => {
    const el = body.current;
    if (!el) return;
    const measure = () => {
      const next = measureTreeLinks(el, root);
      setLinks((now) => (sameTreeLinks(now, next) ? now : next));
    };
    measure();
    const observer = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(measure);
    observer?.observe(el);
    el.querySelectorAll('.ds-agent-tree__agent').forEach((card) => observer?.observe(card));
    return () => observer?.disconnect();
  }, [root, folded]);

  const totals = treeTotals(root);
  const listId = (agent: string) => `${id}-subs-${agent}`;

  const card = (agent: AgentTreeAgent, isRoot: boolean) => {
    const count = agent.children?.length ?? 0;
    const open = isOpen(agent);
    return (
      <div
        className={['ds-agent-tree__agent', isRoot && 'ds-agent-tree__agent--root', agent.status === 'failed' && 'ds-agent-tree__agent--failed'].filter(Boolean).join(' ')}
        data-agent={agent.id}
      >
        <div className="ds-agent-tree__head">
          <span className="ds-agent-tree__tile" aria-hidden="true">
            {agent.icon}
          </span>
          <span className="ds-agent-tree__who">
            <span className="ds-agent-tree__name">{agent.name}</span>
            {agent.model && <span className="ds-agent-tree__model">{agent.model}</span>}
          </span>
          <Mark status={agent.status} label={t.status[agent.status]} />
        </div>
        <p className="ds-agent-tree__task">{agent.task}</p>
        <div className="ds-agent-tree__footer">
          <span className="ds-agent-tree__cost">{t.money(treeCost(agent))}</span>
          {agent.time && <span className="ds-agent-tree__time">· {agent.time}</span>}
          {count > 0 && (
            <button
              type="button"
              className="ds-agent-tree__toggle"
              aria-expanded={open}
              aria-controls={open ? listId(agent.id) : undefined}
              aria-label={t.subAgents(count)}
              onClick={() => toggle(agent.id)}
            >
              {count}
              {open ? <RiArrowDownSLine aria-hidden /> : <RiArrowRightSLine aria-hidden />}
            </button>
          )}
        </div>
        {treeRootFailure(agent) && (
          <div className="ds-agent-tree__actions">
            <Button variant="outline" size="sm" leadingIcon={<RiRefreshLine />} onClick={() => onRetry?.(agent.id)}>
              {t.retry}
            </Button>
          </div>
        )}
      </div>
    );
  };

  const more = (agent: AgentTreeAgent) => {
    const below = treeBelow(agent);
    return (
      <button type="button" className="ds-agent-tree__more" aria-expanded={false} onClick={() => toggle(agent.id)}>
        <RiArrowRightSLine aria-hidden />
        {t.folded(below.agents, t.money(below.cost))}
      </button>
    );
  };

  const branch = (agent: AgentTreeAgent): ReactNode => (
    <li key={agent.id} className="ds-agent-tree__branch">
      {card(agent, false)}
      {isOpen(agent) ? (
        <div className="ds-agent-tree__subs">
          <div className="ds-agent-tree__rail" data-links={agent.id} aria-hidden="true">
            {links?.[agent.id] && (
              <svg>
                <path d={links[agent.id].d} />
              </svg>
            )}
          </div>
          <ul className="ds-agent-tree__sublist" id={listId(agent.id)} aria-label={agent.name}>
            {agent.children!.map(branch)}
          </ul>
        </div>
      ) : (
        (agent.children?.length ?? 0) > 0 && more(agent)
      )}
    </li>
  );

  const rootLinks = links?.[root.id];
  return (
    <section className={['ds-agent-tree', className].filter(Boolean).join(' ')} aria-label={t.title}>
      <div className="ds-agent-tree__header">
        <RiNodeTree aria-hidden />
        <span className="ds-agent-tree__title">{t.title}</span>
        <span className="ds-agent-tree__counts">
          <span>{t.agents(totals.agents)}</span>
          {totals.done ? (
            <span className="ds-agent-tree__done">{t.allDone}</span>
          ) : (
            <>
              {totals.running > 0 && <span className="ds-agent-tree__running">{t.running(totals.running)}</span>}
              {totals.needsYou > 0 && <span className="ds-agent-tree__needs-you">{t.needsYou(totals.needsYou)}</span>}
              {totals.failed > 0 && <span className="ds-agent-tree__failed">{t.failed(totals.failed)}</span>}
            </>
          )}
          <span className="ds-agent-tree__total">{t.money(totals.cost)}</span>
        </span>
      </div>
      <div className="ds-agent-tree__body" ref={body}>
        {card(root, true)}
        {isOpen(root) ? (
          <>
            <div className="ds-agent-tree__links" data-links={root.id} aria-hidden="true">
              {rootLinks && (
                <svg>
                  <path d={rootLinks.d} />
                  {rootLinks.dot && <circle cx={rootLinks.dot[0]} cy={rootLinks.dot[1]} r="3.5" />}
                </svg>
              )}
            </div>
            <ul className="ds-agent-tree__children" id={listId(root.id)} aria-label={root.name}>
              {root.children!.map(branch)}
            </ul>
          </>
        ) : (
          (root.children?.length ?? 0) > 0 && more(root)
        )}
      </div>
    </section>
  );
}
