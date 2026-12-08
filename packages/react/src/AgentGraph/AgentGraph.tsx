import { graphDetailPlace, graphKeyTarget, graphLabelRoom, graphRoutes, graphTileHalf, graphTotals, pulseDash, roundedPath, routeLength, type PlacedNode, type Point } from '@helloantek/ds-core';
import { RiCheckLine, RiCloseLine, RiGitForkLine } from '@remixicon/react';
import { useId, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react';
import { Spinner } from '../Spinner';

// Styles live in @helloantek/ds-css (classes ds-agent-graph*); this component only renders the markup.

export type AgentGraphNodeKind = 'person' | 'agent' | 'tool';
export type AgentGraphStatus = 'running' | 'done' | 'needs-you' | 'failed' | 'idle';

/** A person, an agent or a tool, placed by its tile's centre in the graph. */
export interface AgentGraphNode {
  id: string;
  kind: AgentGraphNodeKind;
  name: string;
  /** An agent's model ("Opus 5.5"). */
  model?: string;
  /** Its logo, in `currentColor` (sized by the tile). */
  icon?: ReactNode;
  /** The centre of its tile, in pixels from the graph's top left corner. */
  x: number;
  y: number;
  status?: AgentGraphStatus;
  /** The agent that leads the others: a larger tile. */
  lead?: boolean;
  /** What an agent did in the last minute, shown when it is clicked: its calls per tool and its cost. */
  detail?: { calls: { tool: string; count: number }[]; cost: number };
}

/** A link between two nodes; `from` is the caller. */
export interface AgentGraphLink {
  from: string;
  to: string;
  /** `'elbow'` (default) or `'corner'` (across, then down or up into `to`). */
  route?: 'elbow' | 'corner';
  /** A call running from `from` to `to`, or its answer coming back. */
  activity?: 'call' | 'answer';
  /** The link turns amber when the agent on it needs you, red when the call failed. */
  alert?: 'needs-you' | 'failed';
}

export interface AgentGraphLabels {
  title: string;
  agents: (n: number) => string;
  tools: (n: number) => string;
  callsPerMinute: (n: number) => string;
  needsYou: (n: number) => string;
  failed: (n: number) => string;
  money: (amount: number) => string;
  status: Record<AgentGraphStatus, string>;
  calls: (n: number) => string;
  lastMinute: string;
  legend: { call: string; answer: string; needsYou: string; failed: string };
  /** What a screen reader hears about a link. */
  link: (from: string, to: string, state: 'call' | 'answer' | 'needs-you' | 'failed' | null) => string;
  links: string;
}

const LABELS: AgentGraphLabels = {
  title: 'Agent graph',
  agents: (n) => (n === 1 ? '1 agent' : `${n} agents`),
  tools: (n) => (n === 1 ? '1 tool' : `${n} tools`),
  callsPerMinute: (n) => `${n} calls/min`,
  needsYou: (n) => `${n} needs you`,
  failed: (n) => `${n} failed`,
  money: (amount) => `$${amount.toFixed(2)}`,
  status: { running: 'Running', done: 'Done', 'needs-you': 'Needs you', failed: 'Failed', idle: 'Idle' },
  calls: (n) => (n === 1 ? '1 call' : `${n} calls`),
  lastMinute: 'Last minute',
  legend: { call: 'Call', answer: 'Answer', needsYou: 'Needs you', failed: 'Failed' },
  link: (from, to, state) =>
    `${from} to ${to}${state === 'call' ? ', calling' : state === 'answer' ? ', answering' : state === 'needs-you' ? ', needs you' : state === 'failed' ? ', failed' : ''}`,
  links: 'Links',
};

export interface AgentGraphProps {
  nodes: AgentGraphNode[];
  links: AgentGraphLink[];
  /** Calls in the last minute, for the header. */
  callsPerMinute?: number;
  /** What the run cost so far, for the header. */
  cost?: number;
  /** The graph's size: the nodes are placed in it. A narrower card scrolls it sideways. */
  width?: number;
  height?: number;
  /** The agent whose detail is open (an id), or null. Controlled. */
  selected?: string | null;
  defaultSelected?: string | null;
  onSelectedChange?: (id: string | null) => void;
  labels?: Partial<AgentGraphLabels>;
  className?: string;
}

const LEGEND = ['call', 'answer', 'needs-you', 'failed'] as const;

/**
 * Agents and the tools they call as a living network, routed like a circuit with rounded corners. A call runs along
 * its link as a short blue stroke and its answer comes back green; an agent at work has a soft pulse around it, one
 * that needs you is ringed amber and its link turns amber, a failed call turns its link red. Clicking an agent shows
 * what it is doing: its calls in the last minute and its cost. Arrow keys move between agents, Escape closes.
 */
export function AgentGraph({
  nodes,
  links,
  callsPerMinute,
  cost,
  width = 640,
  height = 470,
  selected: selectedProp,
  defaultSelected = null,
  onSelectedChange,
  labels,
  className,
}: AgentGraphProps) {
  const t = { ...LABELS, ...labels, status: { ...LABELS.status, ...labels?.status }, legend: { ...LABELS.legend, ...labels?.legend } };
  const id = useId();
  const [own, setOwn] = useState(defaultSelected);
  const selected = selectedProp === undefined ? own : selectedProp;
  const setSelected = (next: string | null) => {
    if (selectedProp === undefined) setOwn(next);
    onSelectedChange?.(next);
  };

  const placed: Record<string, PlacedNode> = {};
  for (const node of nodes) placed[node.id] = { x: node.x, y: node.y, half: graphTileHalf(node), below: graphLabelRoom(node) };
  const routes = graphRoutes(placed, links);
  const totals = graphTotals(nodes);
  const alerts = totals.needsYou + totals.failed > 0;
  const nameOf = (node: string) => nodes.find((n) => n.id === node)?.name ?? node;

  const agents = nodes.filter((node) => node.kind === 'agent');
  const graph = useRef<HTMLDivElement>(null);
  const focusAgent = (agent: string) => graph.current?.querySelector<HTMLElement>(`[data-node="${CSS.escape(agent)}"]`)?.focus();
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const current = agents.findIndex((agent) => agent.id === (event.target as HTMLElement).getAttribute?.('data-node'));
    if (event.key === 'Escape' && selected !== null) {
      event.preventDefault();
      const back = selected;
      setSelected(null);
      focusAgent(back);
      return;
    }
    if (current < 0) return;
    const next = graphKeyTarget(
      agents.map((agent) => [agent.x, agent.y] as Point),
      current,
      event.key,
    );
    if (next === null) return;
    event.preventDefault();
    focusAgent(agents[next].id);
  };

  const open = nodes.find((node) => node.id === selected && node.kind === 'agent' && node.detail);
  const place = open ? graphDetailPlace({ x: open.x, y: open.y, half: graphTileHalf(open) }, { width, height }) : null;
  const detailId = `${id}-detail`;

  return (
    <section className={['ds-agent-graph', className].filter(Boolean).join(' ')} aria-label={t.title}>
      <div className="ds-agent-graph__header">
        <RiGitForkLine aria-hidden />
        <span className="ds-agent-graph__title">{t.title}</span>
        <span className="ds-agent-graph__counts">
          <span>{t.agents(totals.agents)}</span>
          {alerts ? (
            <>
              {totals.needsYou > 0 && <span className="ds-agent-graph__needs-you">{t.needsYou(totals.needsYou)}</span>}
              {totals.failed > 0 && <span className="ds-agent-graph__failed">{t.failed(totals.failed)}</span>}
            </>
          ) : (
            <>
              {callsPerMinute !== 0 && <span>{t.tools(totals.tools)}</span>}
              {callsPerMinute !== undefined && <span>{t.callsPerMinute(callsPerMinute)}</span>}
            </>
          )}
          {cost !== undefined && <span className="ds-agent-graph__total">{t.money(cost)}</span>}
        </span>
      </div>
      <div className="ds-agent-graph__body">
        <div className="ds-agent-graph__scroll">
          <div className="ds-agent-graph__graph" style={{ width, height }} ref={graph} onKeyDown={onKeyDown}>
            <svg className="ds-agent-graph__links" aria-hidden="true">
              {links.map((link, index) => {
                const route = routes[index];
                if (!route) return null;
                return <path key={`l${index}`} className={`ds-agent-graph__link${link.alert ? ` ds-agent-graph__link--${link.alert}` : ''}`} d={roundedPath(route)} />;
              })}
              {links.map((link, index) => {
                const route = routes[index];
                if (!route || !link.activity) return null;
                const points: Point[] = link.activity === 'answer' ? [...route].reverse() : route;
                const dash = pulseDash(routeLength(points));
                return (
                  <path
                    key={`p${index}`}
                    className={`ds-agent-graph__pulse ds-agent-graph__pulse--${link.activity}`}
                    d={roundedPath(points)}
                    strokeDasharray={dash.dasharray}
                    strokeDashoffset={dash.rest}
                    style={{ '--ds-pulse-from': dash.from, '--ds-pulse-to': dash.to } as CSSProperties}
                  />
                );
              })}
            </svg>
            <ul className="ds-agent-graph__nodes">
              {nodes.map((node) => {
                const classes = [
                  'ds-agent-graph__node',
                  `ds-agent-graph__node--${node.kind}`,
                  node.lead && 'ds-agent-graph__node--lead',
                  node.status && node.status !== 'idle' && `ds-agent-graph__node--${node.status}`,
                ]
                  .filter(Boolean)
                  .join(' ');
                const inner = (
                  <>
                    <span className="ds-agent-graph__tile" aria-hidden="true">
                      {node.icon}
                      {(node.status === 'done' || (node.status === 'failed' && node.kind === 'agent')) && (
                        <span className={`ds-agent-graph__mark ds-agent-graph__mark--${node.status}`}>{node.status === 'done' ? <RiCheckLine /> : <RiCloseLine />}</span>
                      )}
                    </span>
                    <span className="ds-agent-graph__name">{node.name}</span>
                    {node.model && <span className="ds-agent-graph__model">{node.model}</span>}
                    {node.status && node.status !== 'idle' && <span className="ds-agent-graph__sr">, {t.status[node.status]}</span>}
                  </>
                );
                return (
                  <li key={node.id} className="ds-agent-graph__item" style={{ left: node.x, top: node.y }}>
                    {node.kind === 'agent' ? (
                      <button
                        type="button"
                        className={classes}
                        data-node={node.id}
                        aria-expanded={node.detail ? node.id === selected : undefined}
                        aria-controls={node.detail && node.id === selected ? detailId : undefined}
                        onClick={() => setSelected(node.id === selected ? null : node.id)}
                      >
                        {inner}
                      </button>
                    ) : (
                      <span className={classes}>{inner}</span>
                    )}
                  </li>
                );
              })}
            </ul>
            {open?.detail && place && (
              <div className="ds-agent-graph__detail" id={detailId} role="group" aria-label={open.name} style={place}>
                <div className="ds-agent-graph__detail-head">
                  <span className="ds-agent-graph__detail-name">{open.name}</span>
                  {open.model && <span className="ds-agent-graph__model">{open.model}</span>}
                  {open.status === 'running' && <Spinner label={t.status.running} />}
                </div>
                {open.detail.calls.map((call) => {
                  const tool = nodes.find((node) => node.id === call.tool);
                  return (
                    <div key={call.tool} className="ds-agent-graph__row">
                      {tool?.icon}
                      <span className="ds-agent-graph__row-name">{tool?.name ?? call.tool}</span>
                      <span>{t.calls(call.count)}</span>
                    </div>
                  );
                })}
                <div className="ds-agent-graph__row">
                  <span>{t.lastMinute}</span>
                  <span className="ds-agent-graph__cost">{t.money(open.detail.cost)}</span>
                </div>
              </div>
            )}
            <ul className="ds-agent-graph__sr" aria-label={t.links}>
              {links.map((link, index) => (
                <li key={index}>{t.link(nameOf(link.from), nameOf(link.to), link.alert ?? link.activity ?? null)}</li>
              ))}
            </ul>
          </div>
        </div>
        <ul className="ds-agent-graph__legend" aria-hidden="true">
          {LEGEND.map((kind) => (
            <li key={kind}>
              <span className={`ds-agent-graph__swatch ds-agent-graph__swatch--${kind}`} />
              {kind === 'call' ? t.legend.call : kind === 'answer' ? t.legend.answer : kind === 'needs-you' ? t.legend.needsYou : t.legend.failed}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
