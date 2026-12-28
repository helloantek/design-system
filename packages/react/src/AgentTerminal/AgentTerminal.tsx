import { agentTerminalState, type AgentTerminalState, type TerminalCommandStatus } from '@helloantek/ds-core';
import { RiCheckLine, RiCloseLine, RiCornerDownLeftLine, RiSparkling2Fill, RiTerminalBoxLine } from '@remixicon/react';
import { useEffect, useId, useRef, type KeyboardEvent, type ReactNode } from 'react';
import { Button } from '../Button';
import { Checkbox } from '../Checkbox';
import { Kbd } from '../Kbd';
import { Spinner } from '../Spinner';

// Styles live in @helloantek/ds-css (classes ds-agent-terminal*); this component renders the markup. The commands are
// yours: `onRun`, `onDeny` and `onStop` report the buttons (and Enter and Esc), `onAllowAlwaysChange` the box.

export type { AgentTerminalState, TerminalCommandStatus };

/** A line of a command's output; `error` lines are red. */
export type TerminalOutputLine = string | { text: string; error?: boolean };

/** One command the agent runs, ran or wants to run. */
export interface TerminalCommand {
  id: string;
  /** The command as typed: "npm run migrate -- --env=production" (shown after "$ "). */
  command: string;
  status: TerminalCommandStatus;
  /** How long it took or runs: "0.8 s". */
  time?: string;
  /** What it printed. */
  output?: TerminalOutputLine[];
  /** Waiting only: why the agent wants to run it. */
  reason?: ReactNode;
  /** Failed only: its exit code. */
  exitCode?: number;
}

export interface AgentTerminalLabels {
  title: string;
  /** The header's state. */
  state: (state: AgentTerminalState, waiting: number) => string;
  run: string;
  deny: string;
  stop: string;
  allowAlways: string;
  deniedBy: string;
  exitCode: (code: number) => string;
  /** The marks' names for screen readers. */
  mark: Record<TerminalCommandStatus, string>;
}

const LABELS: AgentTerminalLabels = {
  title: 'Terminal',
  state: (state, waiting) => (state === 'waiting' ? `${waiting} waiting` : { running: 'Running', denied: 'Denied', failed: 'Failed', idle: 'Done' }[state]),
  run: 'Run',
  deny: 'Deny',
  stop: 'Stop',
  allowAlways: 'Don’t ask again for this command',
  deniedBy: 'Denied by you',
  exitCode: (code) => `Exit code ${code}`,
  mark: { done: 'Done', running: 'Running', waiting: 'Waiting for you', denied: 'Denied', failed: 'Failed' },
};

export interface AgentTerminalProps {
  /** Where it runs: "~/billing-api". */
  cwd?: string;
  commands: TerminalCommand[];
  /** The agent's reply after a denied or failed command. */
  reply?: ReactNode;
  /** The waiting command's "Don't ask again" box. */
  allowAlways?: boolean;
  onAllowAlwaysChange?: (allow: boolean) => void;
  /** Run (or Enter) on the waiting command. */
  onRun?: (id: string) => void;
  /** Deny (or Esc) on the waiting command. */
  onDeny?: (id: string) => void;
  /** Stop on the running command. */
  onStop?: (id: string) => void;
  labels?: Partial<AgentTerminalLabels>;
  className?: string;
}

const Mark = ({ status, label }: { status: TerminalCommandStatus; label: string }) =>
  status === 'running' ? (
    <Spinner size="sm" label={label} />
  ) : (
    <span className="ds-agent-terminal__mark" role="img" aria-label={label}>
      {status === 'done' && <RiCheckLine aria-hidden />}
      {status === 'failed' && <RiCloseLine aria-hidden />}
      {status === 'waiting' && (
        <svg viewBox="0 0 14 14" aria-hidden>
          <circle cx="7" cy="7" r="6.25" />
        </svg>
      )}
    </span>
  );

/**
 * The shell an agent works in, where every command waits behind Run or Deny. Finished commands show their status,
 * time and output; the waiting one stands in a well with the agent's reason, Run (Enter), Deny (Esc) and a box to
 * stop asking for that exact command. A running command has Stop; a denied or failed one is followed by the agent's
 * reply. Focus follows the decision.
 */
export function AgentTerminal({ cwd, commands, reply, allowAlways = false, onAllowAlwaysChange, onRun, onDeny, onStop, labels, className }: AgentTerminalProps) {
  const t = { ...LABELS, ...labels };
  const titleId = useId();
  const { state, waiting } = agentTerminalState(commands);
  const running = commands.find((c) => c.status === 'running');
  const ref = useRef<HTMLElement>(null);
  // The command last run or denied, until it no longer waits.
  const decided = useRef<string | null>(null);
  // Focus follows the decision: to Stop once a command runs, else to the next waiting command's well, else to the card,
  // so the keyboard is never left on a button that is gone.
  useEffect(() => {
    const id = decided.current;
    if (id === null || commands.some((c) => c.id === id && c.status === 'waiting')) return;
    decided.current = null;
    const card = ref.current;
    (card?.querySelector<HTMLElement>('.ds-agent-terminal__header .ds-button') ?? card?.querySelector<HTMLElement>('.ds-agent-terminal__command--waiting') ?? card)?.focus();
  }, [commands]);
  const decide = (callback: ((id: string) => void) | undefined, id: string) => {
    decided.current = id;
    callback?.(id);
  };
  // Enter runs and Esc denies the command whose well has focus (Enter on a control is the control's).
  const handleKeyDown = (event: KeyboardEvent<HTMLLIElement>, id: string) => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      decide(onDeny, id);
    } else if (event.key === 'Enter' && !(event.target as HTMLElement).closest('button, input, a')) {
      event.preventDefault();
      decide(onRun, id);
    }
  };

  return (
    <section ref={ref} aria-labelledby={titleId} tabIndex={-1} className={['ds-agent-terminal', `ds-agent-terminal--${state}`, className].filter(Boolean).join(' ')}>
      <div className="ds-agent-terminal__header">
        <RiTerminalBoxLine aria-hidden />
        <h3 id={titleId} className="ds-agent-terminal__title">
          {t.title}
        </h3>
        {cwd !== undefined && <span className="ds-agent-terminal__cwd">{cwd}</span>}
        <span className="ds-agent-terminal__state">{t.state(state, waiting)}</span>
        {running && (
          <Button variant="outline" size="xs" onClick={() => onStop?.(running.id)}>
            {t.stop}
          </Button>
        )}
      </div>
      <div className="ds-agent-terminal__commands">
        <ol className="ds-agent-terminal__list">
          {commands.map((c) =>
            c.status === 'waiting' ? (
              // A click anywhere in the well focuses it, so Enter and Esc answer it; Tab still goes to its controls only.
              <li key={c.id} className="ds-agent-terminal__command ds-agent-terminal__command--waiting" tabIndex={-1} onKeyDown={(event) => handleKeyDown(event, c.id)}>
                <div className="ds-agent-terminal__line">
                  <Mark status="waiting" label={t.mark.waiting} />
                  <code className="ds-agent-terminal__text">$ {c.command}</code>
                </div>
                {c.reason !== undefined && (
                  <p className="ds-agent-terminal__why">
                    <RiSparkling2Fill aria-hidden />
                    <span>{c.reason}</span>
                  </p>
                )}
                <div className="ds-agent-terminal__actions">
                  <Checkbox label={t.allowAlways} checked={allowAlways} onCheckedChange={onAllowAlwaysChange} />
                  <Button variant="ghost" size="sm" trailingIcon={<Kbd size="sm">Esc</Kbd>} aria-keyshortcuts="Escape" onClick={() => decide(onDeny, c.id)}>
                    {t.deny}
                  </Button>
                  <Button size="sm" trailingIcon={<Kbd size="sm" variant="inverted" icon={<RiCornerDownLeftLine />} label="Enter" />} aria-keyshortcuts="Enter" onClick={() => decide(onRun, c.id)}>
                    {t.run}
                  </Button>
                </div>
              </li>
            ) : (
              <li key={c.id} className={`ds-agent-terminal__command ds-agent-terminal__command--${c.status}`}>
                <div className="ds-agent-terminal__line">
                  <Mark status={c.status} label={t.mark[c.status]} />
                  <code className="ds-agent-terminal__text">$ {c.command}</code>
                  {c.status === 'denied' ? (
                    <span className="ds-agent-terminal__time">{t.deniedBy}</span>
                  ) : c.status === 'failed' && c.exitCode !== undefined ? (
                    <span className="ds-agent-terminal__time">{t.exitCode(c.exitCode)}</span>
                  ) : (
                    c.time !== undefined && <span className="ds-agent-terminal__time">{c.time}</span>
                  )}
                </div>
                {c.output !== undefined && c.output.length > 0 && (
                  <samp className="ds-agent-terminal__output">
                    {c.output.map((line, i) => {
                      const { text, error } = typeof line === 'string' ? { text: line, error: false } : line;
                      return (
                        <span key={i} className={error ? 'ds-agent-terminal__output-line ds-agent-terminal__output-line--error' : 'ds-agent-terminal__output-line'}>
                          {text}
                        </span>
                      );
                    })}
                  </samp>
                )}
              </li>
            ),
          )}
        </ol>
        {reply !== undefined && (
          <p className="ds-agent-terminal__reply" role="status">
            <RiSparkling2Fill aria-hidden />
            <span>{reply}</span>
          </p>
        )}
      </div>
    </section>
  );
}
