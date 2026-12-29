import { RiLockLine, RiPauseLine, RiRobot2Line } from '@remixicon/react';
import { agentTakesWork, type AgentStatus } from '@helloantek/ds-core';
import { useId, type ReactNode } from 'react';
import { Badge } from '../Badge';
import { Button } from '../Button';
import { Spinner } from '../Spinner';

// Styles live in @helloantek/ds-css (classes ds-agent-card*); this component only renders the markup.

export type { AgentStatus };

/** An app the agent can use: "Calendar", with its logo. */
export interface AgentCardTool {
  id: string;
  name: string;
  /** A 16 px icon in `currentColor`. */
  icon?: ReactNode;
}

/** One of the three numbers from the last 30 days: "Approved", "96%". */
export interface AgentCardFigure {
  label: string;
  value: string;
}

export interface AgentCardLabels {
  /** The badge beside the name. */
  agent: string;
  canUse: string;
  ready: string;
  working: (tasks: number) => string;
  paused: (by?: string) => string;
  offline: string;
  viewActivity: string;
  assign: string;
  /** The small card shows three apps and this for the rest. */
  more: (count: number) => string;
}

const LABELS: AgentCardLabels = {
  agent: 'Agent',
  canUse: 'Can use',
  ready: 'Ready for work',
  working: (tasks) => `Working on ${tasks} ${tasks === 1 ? 'task' : 'tasks'}`,
  paused: (by) => (by ? `Paused by ${by}` : 'Paused'),
  offline: 'Offline',
  viewActivity: 'View activity',
  assign: 'Assign task',
  more: (count) => `+${count}`,
};

/** How many apps the small card shows. */
const SMALL_TOOLS = 3;

export interface AgentCardProps {
  name: string;
  /** What it does: "Books visits and answers patient questions". */
  role: string;
  /** The agent's picture on its tile, 20 px (16 px in the small card); a robot by default. */
  icon?: ReactNode;
  status?: AgentStatus;
  /** While working: how many tasks it has. */
  tasks?: number;
  /** While paused: who paused it. */
  pausedBy?: string;
  /** Says the state in other words: "Offline since 6:00 PM". */
  statusText?: string;
  /** Beside the state: "Last run 12 min ago", "Back at 8:00 AM". */
  note?: string;
  /** The apps it can use; they dim while it is offline. */
  tools?: AgentCardTool[];
  /** Three numbers from the last 30 days. */
  figures?: AgentCardFigure[];
  /** The one thing it checks with a person first: "Asks a person before it cancels a visit". */
  asksFirst?: string;
  /** `sm`: the hover card of an @mention, without the numbers and the buttons. */
  size?: 'default' | 'sm';
  /** Shows View activity. */
  onViewActivity?: () => void;
  /** Shows Assign task, which waits while the agent is paused or offline. */
  onAssign?: () => void;
  labels?: Partial<AgentCardLabels>;
  className?: string;
}

/**
 * Figma pattern "Agent Card": who an agent is before you give it work. Its tile and name, what it does, its state, the
 * apps it can use, three numbers from the last 30 days and what it asks a person first; Assign task waits while it is
 * paused or offline. `size="sm"` is the hover card of an @mention.
 */
export function AgentCard({ name, role, icon, status = 'ready', tasks = 1, pausedBy, statusText, note, tools = [], figures = [], asksFirst, size = 'default', onViewActivity, onAssign, labels, className }: AgentCardProps) {
  const t = { ...LABELS, ...labels };
  const id = useId();
  const small = size === 'sm';
  const state = statusText ?? (status === 'ready' ? t.ready : status === 'working' ? t.working(tasks) : status === 'paused' ? t.paused(pausedBy) : t.offline);
  const indicator = status === 'working' ? <Spinner size="sm" decorative /> : status === 'paused' ? <RiPauseLine aria-hidden /> : <span className="ds-agent-card__dot" />;

  const shown = small ? tools.slice(0, SMALL_TOOLS) : tools;
  const rest = tools.slice(shown.length);
  const toolList = tools.length > 0 && (
    <ul className="ds-agent-card__tools" aria-label={small ? t.canUse : undefined} aria-labelledby={small ? undefined : `${id}-tools`}>
      {shown.map((tool) => (
        <li key={tool.id}>
          <Badge border icon={tool.icon} className="ds-agent-card__tool">
            {tool.name}
          </Badge>
        </li>
      ))}
      {rest.length > 0 && (
        <li>
          <Badge border className="ds-agent-card__tool" title={rest.map((tool) => tool.name).join(', ')}>
            <span aria-hidden>{t.more(rest.length)}</span>
            <span className="ds-agent-card__hidden">{rest.map((tool) => tool.name).join(', ')}</span>
          </Badge>
        </li>
      )}
    </ul>
  );

  return (
    <section aria-labelledby={`${id}-name`} className={['ds-agent-card', `ds-agent-card--${status}`, small && 'ds-agent-card--sm', className].filter(Boolean).join(' ')}>
      <div className="ds-agent-card__header">
        <span className="ds-agent-card__tile" aria-hidden>
          {icon ?? <RiRobot2Line />}
        </span>
        <div className="ds-agent-card__name">
          <div className="ds-agent-card__title">
            <h3 id={`${id}-name`} className="ds-agent-card__heading">
              {name}
            </h3>
            <Badge variant="tint">{t.agent}</Badge>
          </div>
          {small ? (
            <p className="ds-agent-card__state">
              <span className="ds-agent-card__dot" />
              {state}
            </p>
          ) : (
            <p className="ds-agent-card__role">{role}</p>
          )}
        </div>
      </div>
      <div className="ds-agent-card__body">
        {small ? (
          <p className="ds-agent-card__role">{role}</p>
        ) : (
          <div className="ds-agent-card__status" role="status">
            <span className="ds-agent-card__indicator" aria-hidden>
              {indicator}
            </span>
            <span className="ds-agent-card__state">{state}</span>
            {note !== undefined && <span className="ds-agent-card__note">{note}</span>}
          </div>
        )}
        {small
          ? toolList
          : tools.length > 0 && (
              <div className="ds-agent-card__can-use">
                <span id={`${id}-tools`} className="ds-agent-card__label">
                  {t.canUse}
                </span>
                {toolList}
              </div>
            )}
        {!small && figures.length > 0 && (
          <dl className="ds-agent-card__figures">
            {figures.map((f) => (
              <div key={f.label} className="ds-agent-card__figure">
                <dt>{f.label}</dt>
                <dd>{f.value}</dd>
              </div>
            ))}
          </dl>
        )}
        {!small && asksFirst !== undefined && (
          <p className="ds-agent-card__asks">
            <RiLockLine aria-hidden />
            {asksFirst}
          </p>
        )}
      </div>
      {!small && (onViewActivity || onAssign) && (
        <div className="ds-agent-card__footer">
          {onViewActivity && (
            <Button variant="outline" size="sm" onClick={onViewActivity}>
              {t.viewActivity}
            </Button>
          )}
          {onAssign && (
            <Button size="sm" disabled={!agentTakesWork(status)} onClick={onAssign}>
              {t.assign}
            </Button>
          )}
        </div>
      )}
    </section>
  );
}
