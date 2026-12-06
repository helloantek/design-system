import { laneBlockPlace, laneHandoffs, lanesSummary, laneStatus, type LaneBlockStatus, type LaneStatus } from '@helloantek/ds-core';
import { RiErrorWarningLine, RiLayoutColumnLine, RiRefreshLine } from '@remixicon/react';
import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Badge } from '../Badge';
import { Button } from '../Button';

// Styles live in @helloantek/ds-css (classes ds-agent-lanes*); this component only renders the markup.

/** Where a block stands: done, still running, waiting for you, or failed. */
export type AgentLaneBlockStatus = LaneBlockStatus;
/** Where a lane stands, from its blocks. */
export type AgentLaneStatus = LaneStatus;

/** A tool a block uses, shown as a 12 px icon. */
export interface AgentLaneTool {
  /** Its name, read out instead of the icon: "Notion". */
  label: string;
  icon: ReactNode;
}

/** A stretch of work on an agent's lane. */
export interface AgentLaneBlock {
  id: string;
  label: string;
  status: AgentLaneBlockStatus;
  /** When it started, in minutes ago. */
  start: number;
  /** When it ended, in minutes ago; none: it is still going (running, or waiting for you). */
  end?: number;
  /** The block it took over from (its id): a dashed hand-off links the two. */
  from?: string;
  tools?: AgentLaneTool[];
  /** What a block that needs you asks: opening it shows this with Approve and Reject. */
  question?: { title: string; text?: string };
}

/** An agent and its work over the last minutes. */
export interface AgentLane {
  id: string;
  name: string;
  /** Its model: "Opus 5.5". */
  model?: string;
  /** Its 14 px logo, in `currentColor`. */
  icon?: ReactNode;
  blocks: AgentLaneBlock[];
}

export interface AgentLanesLabels {
  title: string;
  running: (count: number) => string;
  needYou: (count: number) => string;
  failed: (count: number) => string;
  allIdle: string;
  /** The window, in the header: "Last 30m". */
  range: (minutes: number) => string;
  /** A tick on the time axis: "-25m". */
  tick: (minutesAgo: number) => string;
  now: string;
  /** What a lane says next to its agent's name (running says nothing). */
  status: Record<Exclude<AgentLaneStatus, 'running'>, string>;
  /** Read out on a running block's edge and a failed block's icon. */
  runningBlock: string;
  failedBlock: string;
  /** The name of a lane's list of blocks. */
  work: (agent: string) => string;
  approve: string;
  reject: string;
  retry: string;
}

const LABELS: AgentLanesLabels = {
  title: 'Agents',
  running: (n) => `${n} running`,
  needYou: (n) => `${n} ${n === 1 ? 'needs' : 'need'} you`,
  failed: (n) => `${n} failed`,
  allIdle: 'All idle',
  range: (m) => `Last ${m}m`,
  tick: (m) => `-${m}m`,
  now: 'now',
  status: { 'needs-you': 'Needs you', failed: 'Failed', idle: 'Idle' },
  runningBlock: 'Running',
  failedBlock: 'Failed',
  work: (agent) => `${agent}’s work`,
  approve: 'Approve',
  reject: 'Reject',
  retry: 'Retry',
};

export interface AgentLanesProps {
  /** One lane per agent, top to bottom. */
  lanes: AgentLane[];
  /** The minutes the time axis covers, up to now. */
  span?: number;
  /** Minutes between two ticks. */
  step?: number;
  /** The block that needs you whose question is open (its id). Controlled. */
  opened?: string | null;
  defaultOpened?: string | null;
  onOpenedChange?: (block: string | null) => void;
  /** Answers to an opened block's question. */
  onApprove?: (block: string, lane: string) => void;
  onReject?: (block: string, lane: string) => void;
  /** A failed block's Retry. */
  onRetry?: (block: string, lane: string) => void;
  labels?: Partial<Omit<AgentLanesLabels, 'status'>> & { status?: Partial<AgentLanesLabels['status']> };
  className?: string;
}

const pct = (v: number) => `${v}%`;

/**
 * Several agents side by side on one time axis: a lane per agent with its blocks of work over the last minutes, the
 * hand-offs between them, what runs now, what waits for you and what failed. Open a block that needs you to answer
 * its question; Retry a failed one.
 */
export function AgentLanes({ lanes, span = 30, step = 5, opened: openedProp, defaultOpened = null, onOpenedChange, onApprove, onReject, onRetry, labels, className }: AgentLanesProps) {
  const t: AgentLanesLabels = { ...LABELS, ...labels, status: { ...LABELS.status, ...labels?.status } };
  const id = useId();
  const [ownOpened, setOwnOpened] = useState<string | null>(defaultOpened);
  const opened = openedProp === undefined ? ownOpened : openedProp;
  const setOpened = (block: string | null) => {
    if (openedProp === undefined) setOwnOpened(block);
    onOpenedChange?.(block);
  };

  const summary = lanesSummary(lanes);
  const ticks: number[] = [];
  for (let ago = span - step; ago > 0; ago -= step) ticks.push(ago);
  const handoffs = laneHandoffs(lanes, { span });

  // Escape closes the question and puts focus back on its block; an answer that takes the block's button away puts it
  // on the lane.
  const section = useRef<HTMLElement>(null);
  const refocus = useRef<{ lane: string; block: string } | null>(null);
  useEffect(() => {
    const target = refocus.current;
    if (target === null) return;
    refocus.current = null;
    if (section.current?.contains(document.activeElement) && document.activeElement !== document.body) return;
    (document.getElementById(`${id}-b-${target.block}`) ?? document.getElementById(`${id}-l-${target.lane}`))?.focus();
  });
  const answer = (handler: AgentLanesProps['onApprove'], block: string, lane: string) => {
    refocus.current = { lane, block };
    setOpened(null);
    handler?.(block, lane);
  };
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== 'Escape' || opened === null) return;
    const lane = lanes.find((l) => l.blocks.some((b) => b.id === opened));
    if (!lane) return;
    event.preventDefault();
    (document.activeElement as HTMLElement | null)?.blur();
    refocus.current = { lane: lane.id, block: opened };
    setOpened(null);
  };

  return (
    <section className={['ds-agent-lanes', className].filter(Boolean).join(' ')} aria-labelledby={`${id}-title`} onKeyDown={onKeyDown} ref={section}>
      <header className="ds-agent-lanes__header">
        <RiLayoutColumnLine aria-hidden />
        <h3 className="ds-agent-lanes__title" id={`${id}-title`}>
          {t.title}
        </h3>
        <p className="ds-agent-lanes__summary">
          {summary.running > 0 && <span className="ds-agent-lanes__running">{t.running(summary.running)}</span>}
          {summary.needs > 0 && <span className="ds-agent-lanes__needs">{t.needYou(summary.needs)}</span>}
          {summary.failed > 0 && <span className="ds-agent-lanes__failed">{t.failed(summary.failed)}</span>}
          {summary.running + summary.needs + summary.failed === 0 && <span>{t.allIdle}</span>}
        </p>
        <Badge>{t.range(span)}</Badge>
      </header>
      <div className="ds-agent-lanes__body">
        <div className="ds-agent-lanes__scale" aria-hidden="true">
          {ticks.map((ago) => (
            <span key={ago} className="ds-agent-lanes__tick" style={{ left: pct(((span - ago) / span) * 100) }}>
              {t.tick(ago)}
            </span>
          ))}
          <Badge variant="tint" color="blue" className="ds-agent-lanes__now">
            {t.now}
          </Badge>
        </div>
        <div className="ds-agent-lanes__grid" aria-hidden="true">
          {ticks.map((ago) => (
            <span key={ago} className="ds-agent-lanes__line" style={{ left: pct(((span - ago) / span) * 100) }}></span>
          ))}
          <span className="ds-agent-lanes__line ds-agent-lanes__line--now"></span>
          {handoffs.length > 0 && (
            <svg className="ds-agent-lanes__handoffs" viewBox={`0 0 440 ${lanes.length * 40}`} preserveAspectRatio="none">
              {handoffs.map((d) => (
                <path key={d} d={d} />
              ))}
            </svg>
          )}
        </div>
        <ol className="ds-agent-lanes__lanes">
          {lanes.map((lane) => {
            const status = laneStatus(lane.blocks);
            return (
              <li key={lane.id} id={`${id}-l-${lane.id}`} className={`ds-agent-lanes__lane ds-agent-lanes__lane--${status}`} data-lane={lane.id} tabIndex={-1}>
                <div className="ds-agent-lanes__agent">
                  <span className="ds-agent-lanes__tile" aria-hidden="true">
                    {lane.icon}
                  </span>
                  <span className="ds-agent-lanes__who">
                    <span className="ds-agent-lanes__top">
                      <span className="ds-agent-lanes__name">{lane.name}</span>
                      {status !== 'running' && <span className={`ds-agent-lanes__status ds-agent-lanes__status--${status}`}>{t.status[status]}</span>}
                    </span>
                    {lane.model !== undefined && <span className="ds-agent-lanes__model">{lane.model}</span>}
                  </span>
                </div>
                <ul className="ds-agent-lanes__track" aria-label={t.work(lane.name)}>
                  {lane.blocks.map((block) => {
                    const place = laneBlockPlace(block, span);
                    const open = opened === block.id && block.status === 'needs-you' && block.question !== undefined;
                    const asks = block.status === 'needs-you' && block.question !== undefined;
                    return (
                      <li
                        key={block.id}
                        className={`ds-agent-lanes__block ds-agent-lanes__block--${block.status}${open ? ' ds-agent-lanes__block--opened' : ''}`}
                        data-block={block.id}
                        style={{ left: pct(place.left), width: pct(place.width) }}
                      >
                        {block.status === 'failed' ? (
                          <span className="ds-agent-lanes__tools" role="img" aria-label={t.failedBlock}>
                            <RiErrorWarningLine aria-hidden />
                          </span>
                        ) : (
                          (block.tools?.length ?? 0) > 0 && (
                            <span className="ds-agent-lanes__tools" role="img" aria-label={block.tools!.map((tool) => tool.label).join(', ')}>
                              {block.tools!.map((tool) => (
                                <span key={tool.label} className="ds-agent-lanes__tool">
                                  {tool.icon}
                                </span>
                              ))}
                            </span>
                          )
                        )}
                        {asks ? (
                          <button
                            type="button"
                            id={`${id}-b-${block.id}`}
                            className="ds-agent-lanes__label"
                            aria-expanded={open}
                            aria-controls={open ? `${id}-q-${block.id}` : undefined}
                            onClick={() => setOpened(open ? null : block.id)}
                          >
                            {block.label}
                          </button>
                        ) : (
                          <span className="ds-agent-lanes__label">{block.label}</span>
                        )}
                        {block.status === 'needs-you' && (
                          <Badge variant="tint" color="amber" className="ds-agent-lanes__ask">
                            {t.status['needs-you']}
                          </Badge>
                        )}
                        {block.status === 'running' && place.open && <span className="ds-agent-lanes__edge" role="img" aria-label={t.runningBlock}></span>}
                        {block.status === 'failed' && (
                          <Button variant="outline" size="sm" leadingIcon={<RiRefreshLine />} className="ds-agent-lanes__retry" onClick={() => onRetry?.(block.id, lane.id)}>
                            {t.retry}
                          </Button>
                        )}
                        {open && (
                          <div className="ds-agent-lanes__question" id={`${id}-q-${block.id}`} role="group" aria-labelledby={`${id}-q-${block.id}-title`}>
                            <p className="ds-agent-lanes__question-title" id={`${id}-q-${block.id}-title`}>
                              {block.question!.title}
                            </p>
                            {block.question!.text !== undefined && <p className="ds-agent-lanes__question-text">{block.question!.text}</p>}
                            <div className="ds-agent-lanes__actions">
                              <Button size="sm" onClick={() => answer(onApprove, block.id, lane.id)}>
                                {t.approve}
                              </Button>
                              <Button variant="outline" size="sm" onClick={() => answer(onReject, block.id, lane.id)}>
                                {t.reject}
                              </Button>
                            </div>
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
