import { RiCalendarLine, RiMailLine, RiNotionFill, RiSlackFill } from '@remixicon/react';
import { useEffect, useState } from 'react';
import { Avatar } from '../Avatar';
import { Button } from '../Button';
import { HoverCard } from '../HoverCard';
import { AgentCard, type AgentCardFigure, type AgentCardProps, type AgentCardTool } from './AgentCard';

// Figma's Agent Card sample (8294:16718): Front Desk, the agent of a clinic that books visits.

const TOOLS: AgentCardTool[] = [
  { id: 'calendar', name: 'Calendar', icon: <RiCalendarLine /> },
  { id: 'gmail', name: 'Gmail', icon: <RiMailLine /> },
  { id: 'slack', name: 'Slack', icon: <RiSlackFill /> },
  { id: 'notion', name: 'Notion', icon: <RiNotionFill /> },
];

const figures = (runs: number): AgentCardFigure[] => [
  { label: 'Runs, 30 days', value: runs.toLocaleString('en-US') },
  { label: 'Approved', value: '96%' },
  { label: 'Average run', value: '42 s' },
];

const FRONT_DESK = { name: 'Front Desk', role: 'Books visits and answers patient questions', tools: TOOLS, asksFirst: 'Asks a person before it cancels a visit' };
const noop = () => {};

export type FrontDeskState = 'ready' | 'working' | 'paused' | 'offline';

const STATES: Record<FrontDeskState, Partial<AgentCardProps>> = {
  ready: { status: 'ready', note: 'Last run 12 min ago' },
  working: { status: 'working', tasks: 3, note: 'Since 09:14' },
  paused: { status: 'paused', pausedBy: 'Priya Raman', note: 'Since 11:20' },
  offline: { status: 'offline', statusText: 'Offline since 6:00 PM', note: 'Back at 8:00 AM' },
};

/** Figma's states of the card. */
export function FrontDesk({ state = 'ready' }: { state?: FrontDeskState }) {
  return <AgentCard {...FRONT_DESK} {...STATES[state]} figures={figures(1284)} onViewActivity={noop} onAssign={noop} />;
}

/** The small card, as the hover card of an @mention shows it. */
export function FrontDeskSmall() {
  return <AgentCard {...FRONT_DESK} size="sm" />;
}

/** Figma's Hover card: a message that @mentions the agent; the mention opens its small card. */
export function MentionThread({ open }: { open?: boolean }) {
  return (
    <div style={{ display: 'grid', gap: 4 }}>
      <div style={{ display: 'flex', gap: 12, padding: '12px 16px', borderRadius: 12, background: 'var(--ds-card)', boxShadow: 'inset 0 0 0 1px var(--ds-border)' }}>
        <Avatar size="sm" initials="PR" />
        <div style={{ display: 'grid', gap: 2, fontSize: 14, lineHeight: '20px' }}>
          <div style={{ display: 'flex', gap: 8 }}>
            <strong style={{ fontWeight: 500 }}>Priya Raman</strong>
            <span style={{ color: 'var(--ds-muted-foreground)', fontSize: 13 }}>10:42</span>
          </div>
          <p style={{ margin: 0 }}>
            Can{' '}
            <HoverCard
              trigger={
                <a href="#front-desk" className="ds-agent-card__mention" onClick={(e) => e.preventDefault()}>
                  @Front Desk
                </a>
              }
              side="bottom"
              align="start"
              className="ds-agent-card__popover"
              defaultOpen={open}
            >
              <FrontDeskSmall />
            </HoverCard>{' '}
            move Mrs. Novak to Thursday?
          </p>
        </div>
      </div>
    </div>
  );
}

/**
 * The card live: Assign task gives it work, which it finishes a few seconds later (the runs count up); pause it or take
 * it offline and Assign task waits.
 */
export function LiveAgentCard() {
  const [tasks, setTasks] = useState(0);
  const [runs, setRuns] = useState(1284);
  const [paused, setPaused] = useState(false);
  const [offline, setOffline] = useState(false);
  useEffect(() => {
    if (tasks === 0 || paused || offline) return;
    const timer = setTimeout(() => {
      setTasks((n) => n - 1);
      setRuns((n) => n + 1);
    }, 3000);
    return () => clearTimeout(timer);
  }, [tasks, paused, offline]);
  const state: Partial<AgentCardProps> = offline
    ? STATES.offline
    : paused
      ? { status: 'paused', pausedBy: 'you', note: 'Since just now' }
      : tasks > 0
        ? { status: 'working', tasks, note: 'Since just now' }
        : { status: 'ready', note: runs > 1284 ? 'Last run just now' : 'Last run 12 min ago' };
  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <AgentCard {...FRONT_DESK} {...state} figures={figures(runs)} onViewActivity={noop} onAssign={() => setTasks((n) => n + 1)} />
      <div style={{ display: 'flex', gap: 8 }}>
        <Button variant="outline" size="sm" disabled={offline} onClick={() => setPaused(!paused)}>
          {paused ? 'Resume' : 'Pause'}
        </Button>
        <Button variant="ghost" size="sm" onClick={() => setOffline(!offline)}>
          {offline ? 'Bring online' : 'Take offline'}
        </Button>
      </div>
    </div>
  );
}
