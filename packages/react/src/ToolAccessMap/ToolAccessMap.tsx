import { measureToolAccessLinks, sameToolAccessLinks, toolAccessSides, toolAccessTotals, type ToolAccessLinks } from '@helloantek/ds-core';
import { RiCheckLine, RiCloseLine, RiLockLine, RiRefreshLine, RiToolsLine } from '@remixicon/react';
import { useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { Button } from '../Button';
import { Spinner } from '../Spinner';
import { ToggleGroup, ToggleGroupItem } from '../ToggleGroup';

// Styles live in @helloantek/ds-css (classes ds-tool-access-map*); this component only renders the markup.

export type ToolAccessKind = 'granted' | 'available' | 'denied';
export type ToolAccessAgentStatus = 'running' | 'done' | 'failed' | 'idle';

/** One call to a tool. */
export interface ToolAccessCall {
  id: string;
  /** What it called, as code: `commit 4 files`. */
  text: string;
  /** How long it took, already formatted ("3.8s"). */
  time: string;
  failed?: boolean;
}

/** A tool the agent can reach, may reach or cannot. */
export interface ToolAccessTool {
  id: string;
  name: string;
  /** Its 14 px icon, in `currentColor`. */
  icon?: ReactNode;
  /** `granted` (left): given to the agent for its task; `available` (right): it may use it; `denied` (right, dashed). */
  access: ToolAccessKind;
  /** How many times the agent called it. */
  calls?: number;
  /** How long ago it last called it, already formatted ("10s"). */
  lastCall?: string;
  /** It is being called right now, or its last call failed (`error` says why). */
  state?: 'calling' | 'failed';
  error?: string;
  /** Its calls, newest last: an opened tool lists them and can replay the last one. */
  log?: ToolAccessCall[];
}

export interface ToolAccessAgent {
  id: string;
  name: string;
  model?: string;
  /** Its 16 px logo, in `currentColor`. */
  icon?: ReactNode;
  task: string;
  status: ToolAccessAgentStatus;
  tools: ToolAccessTool[];
}

export interface ToolAccessMapLabels {
  title: string;
  agents: string;
  tools: (reachable: number, total: number) => string;
  calls: (n: number) => string;
  calling: (n: number) => string;
  failed: (n: number) => string;
  count: (n: number) => string;
  callingNow: string;
  lastCall: (ago: string) => string;
  notUsed: string;
  noAccess: string;
  replay: string;
  status: Record<ToolAccessAgentStatus, string>;
  callFailed: string;
  given: string;
  other: string;
}

const LABELS: ToolAccessMapLabels = {
  title: 'Tool access',
  agents: 'Agents',
  tools: (reachable, total) => `${reachable} of ${total} tools`,
  calls: (n) => (n === 1 ? '1 call' : `${n} calls`),
  calling: (n) => `${n} calling now`,
  failed: (n) => `${n} failed`,
  count: (n) => `${n}×`,
  callingNow: 'Calling now',
  lastCall: (ago) => `Last call ${ago}`,
  notUsed: 'Not used yet',
  noAccess: 'No access',
  replay: 'Replay last call',
  status: { running: 'Running', done: 'Done', failed: 'Failed', idle: 'Not started' },
  callFailed: 'Failed',
  given: 'Tools it was given',
  other: 'Other tools',
};

export interface ToolAccessMapProps {
  /** The agents to switch between, each with its tools. */
  agents: ToolAccessAgent[];
  /** The agent shown (an id). Controlled. */
  agent?: string;
  defaultAgent?: string;
  onAgentChange?: (agent: string) => void;
  /** The tool opened to its calls (an id), or null. Controlled. */
  openTool?: string | null;
  defaultOpenTool?: string | null;
  onOpenToolChange?: (tool: string | null) => void;
  /** Replay last call, with the agent, the tool and the call. */
  onReplay?: (agent: string, tool: string, call: string) => void;
  labels?: Partial<ToolAccessMapLabels>;
  className?: string;
}

function Status({ status, label }: { status: ToolAccessAgentStatus; label: string }) {
  if (status === 'running') return <Spinner label={label} />;
  return (
    <span className={`ds-tool-access-map__status ds-tool-access-map__status--${status}`} role="img" aria-label={label}>
      {status === 'done' && <RiCheckLine aria-hidden />}
      {status === 'failed' && <RiCloseLine aria-hidden />}
    </span>
  );
}

/**
 * One agent in the middle with every tool it can reach around it. Tools it was given sit on the left with their call
 * count and last call, the one it calls right now pulses; tools it may use but has not, and tools it has no access to,
 * sit on the right, the last behind dashed links. Opening a tool lists its calls, and the last one can be replayed.
 * Switch agents at the top.
 */
export function ToolAccessMap({
  agents,
  agent: agentProp,
  defaultAgent,
  onAgentChange,
  openTool: openProp,
  defaultOpenTool = null,
  onOpenToolChange,
  onReplay,
  labels,
  className,
}: ToolAccessMapProps) {
  const t = { ...LABELS, ...labels, status: { ...LABELS.status, ...labels?.status } };
  const id = useId();
  const [ownAgent, setOwnAgent] = useState(defaultAgent ?? agents[0]?.id ?? '');
  const agentId = agentProp ?? ownAgent;
  const setAgent = (next: string) => {
    if (!next) return;
    if (agentProp === undefined) setOwnAgent(next);
    onAgentChange?.(next);
  };
  const [ownOpen, setOwnOpen] = useState(defaultOpenTool);
  const open = openProp === undefined ? ownOpen : openProp;
  const setOpen = (next: string | null) => {
    if (openProp === undefined) setOwnOpen(next);
    onOpenToolChange?.(next);
  };

  const current = agents.find((a) => a.id === agentId) ?? agents[0];
  const tools = current?.tools ?? [];
  const sides = toolAccessSides(tools);
  const totals = toolAccessTotals(tools);

  const map = useRef<HTMLDivElement>(null);
  const [links, setLinks] = useState<ToolAccessLinks | null>(null);
  useLayoutEffect(() => {
    const el = map.current;
    if (!el) return;
    const measure = () => {
      const card = (tool: string) => el.querySelector(`[data-tool="${CSS.escape(tool)}"]`);
      const next = measureToolAccessLinks(
        { used: el.querySelector('[data-side="used"]'), unused: el.querySelector('[data-side="unused"]') },
        el.querySelector('.ds-tool-access-map__agent'),
        sides.used.map((tool) => card(tool.id)).filter((x): x is Element => x !== null),
        sides.unused.flatMap((tool) => {
          const found = card(tool.id);
          return found ? [{ el: found, denied: tool.access === 'denied' }] : [];
        }),
      );
      setLinks((now) => (sameToolAccessLinks(now, next) ? now : next));
    };
    measure();
    const observer = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(measure);
    observer?.observe(el);
    el.querySelectorAll('.ds-tool-access-map__tool').forEach((tool) => observer?.observe(tool));
    return () => observer?.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [agents, agentId, open]);

  const tool = (item: ToolAccessTool) => {
    const denied = item.access === 'denied';
    const canOpen = !denied && (item.log?.length ?? 0) > 0;
    const isOpen = canOpen && open === item.id;
    const note = denied
      ? t.noAccess
      : item.state === 'calling'
        ? t.callingNow
        : item.state === 'failed' && item.error
          ? item.error
          : item.calls && item.lastCall
            ? t.lastCall(item.lastCall)
            : t.notUsed;
    const content = (
      <>
        <span className="ds-tool-access-map__head">
          {item.icon}
          <span className="ds-tool-access-map__name">{item.name}</span>
          {item.state === 'calling' ? <Spinner size="sm" decorative /> : denied ? <RiLockLine aria-hidden /> : item.calls ? <span className="ds-tool-access-map__count">{t.count(item.calls)}</span> : null}
        </span>
        <span className="ds-tool-access-map__note">{note}</span>
      </>
    );
    const detailId = `${id}-calls-${item.id}`;
    return (
      <li
        key={item.id}
        className={['ds-tool-access-map__tool', item.state && `ds-tool-access-map__tool--${item.state}`, denied && 'ds-tool-access-map__tool--denied', isOpen && 'ds-tool-access-map__tool--open']
          .filter(Boolean)
          .join(' ')}
        data-tool={item.id}
      >
        {canOpen ? (
          <button type="button" className="ds-tool-access-map__toggle" aria-expanded={isOpen} aria-controls={isOpen ? detailId : undefined} onClick={() => setOpen(isOpen ? null : item.id)}>
            {content}
          </button>
        ) : (
          <div className="ds-tool-access-map__static">{content}</div>
        )}
        {isOpen && item.log && (
          <div className="ds-tool-access-map__detail" id={detailId}>
            <ol className="ds-tool-access-map__calls">
              {item.log.map((call) => (
                <li key={call.id} className="ds-tool-access-map__call">
                  <span className={`ds-tool-access-map__mark ds-tool-access-map__mark--${call.failed ? 'failed' : 'done'}`} role="img" aria-label={call.failed ? t.callFailed : t.status.done}>
                    {call.failed ? <RiCloseLine aria-hidden /> : <RiCheckLine aria-hidden />}
                  </span>
                  <code>{call.text}</code>
                  <span>{call.time}</span>
                </li>
              ))}
            </ol>
            <div className="ds-tool-access-map__replay">
              <Button variant="outline" size="sm" leadingIcon={<RiRefreshLine />} onClick={() => current && onReplay?.(current.id, item.id, item.log![item.log!.length - 1].id)}>
                {t.replay}
              </Button>
            </div>
          </div>
        )}
      </li>
    );
  };

  const used = links?.used;
  const unused = links?.unused;
  return (
    <section className={['ds-tool-access-map', className].filter(Boolean).join(' ')} aria-label={t.title}>
      <div className="ds-tool-access-map__header">
        <RiToolsLine aria-hidden />
        <span className="ds-tool-access-map__title">{t.title}</span>
        <span className="ds-tool-access-map__counts">
          <span>{t.tools(totals.reachable, totals.total)}</span>
          <span>{t.calls(totals.calls)}</span>
          {totals.calling > 0 && <span className="ds-tool-access-map__calling">{t.calling(totals.calling)}</span>}
          {totals.failed > 0 && <span className="ds-tool-access-map__failed">{t.failed(totals.failed)}</span>}
        </span>
      </div>
      <div className="ds-tool-access-map__agents">
        <ToggleGroup type="single" size="sm" spacing={1} value={current?.id ?? ''} onValueChange={setAgent} aria-label={t.agents}>
          {agents.map((a) => (
            <ToggleGroupItem key={a.id} value={a.id}>
              {a.name}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>
      {current && (
        <div className="ds-tool-access-map__map" ref={map}>
          <ul className="ds-tool-access-map__used" aria-label={t.given}>
            {sides.used.map(tool)}
          </ul>
          <div className="ds-tool-access-map__links" data-side="used" aria-hidden="true">
            {used && (
              <svg>
                <path d={used.d} />
                {sides.used.map((item, i) =>
                  item.state && used.at[i] ? (
                    <path key={item.id} className={item.state === 'calling' ? 'ds-tool-access-map__live' : 'ds-tool-access-map__broken'} d={`M${used.at[i][0]} ${used.at[i][1]}H${used.at[i][0] + 22}`} />
                  ) : null,
                )}
                {sides.used.map((item, i) => (item.state === 'calling' && used.at[i] ? <circle key={item.id} cx={used.at[i][0] + 11} cy={used.at[i][1]} r="3.5" /> : null))}
              </svg>
            )}
          </div>
          <div className="ds-tool-access-map__agent">
            <div className="ds-tool-access-map__agent-head">
              <span className="ds-tool-access-map__tile" aria-hidden="true">
                {current.icon}
              </span>
              <span className="ds-tool-access-map__who">
                <span className="ds-tool-access-map__agent-name">{current.name}</span>
                {current.model && <span>{current.model}</span>}
              </span>
              <Status status={current.status} label={t.status[current.status]} />
            </div>
            <p className="ds-tool-access-map__task">{current.task}</p>
          </div>
          <div className="ds-tool-access-map__links" data-side="unused" aria-hidden="true">
            {unused && (
              <svg>
                <path d={unused.d} />
                {unused.dashed && <path className="ds-tool-access-map__dashed" d={unused.dashed} />}
              </svg>
            )}
          </div>
          <ul className="ds-tool-access-map__unused" aria-label={t.other}>
            {sides.unused.map(tool)}
          </ul>
        </div>
      )}
    </section>
  );
}
