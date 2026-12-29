import { RiAddLine, RiArrowDownSLine, RiArrowRightSLine, RiServerLine } from '@remixicon/react';
import { useId, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { Badge } from '../Badge';
import { Button } from '../Button';
import { Checkbox } from '../Checkbox';
import { Input } from '../Input';
import { Spinner } from '../Spinner';
import { Switch } from '../Switch';
import { useControlled } from '../internal/useControlled';

// Styles live in @helloantek/ds-css (classes ds-mcp-servers*); this component renders the servers, opens one to its
// tools and runs the Add server form. Connecting, signing in and retrying are yours.

/** A tool a server offers: "Search issues"; `readOnly` marks one that only reads. */
export interface McpTool {
  id: string;
  name: string;
  readOnly?: boolean;
}

/** Connected (with its tools and a switch), waiting for a sign-in, or not reachable (with why). */
export type McpServerStatus = 'connected' | 'signin' | 'error';

export interface McpServer {
  id: string;
  name: string;
  /** 16 px, on its tile. */
  icon?: ReactNode;
  status: McpServerStatus;
  /** Why it could not connect: "Couldn’t connect: no answer in 10 s". */
  error?: string;
  tools?: McpTool[];
}

/** What Add server sends: a name and a URL or a command. */
export interface McpServerDraft {
  name: string;
  url: string;
}

/** The Add server form: what is typed, and whether it is connecting or failed (with why). */
export interface McpAddState extends McpServerDraft {
  status?: 'connecting' | 'error';
  error?: string;
}

export interface McpServersLabels {
  title: string;
  subtitle: string;
  /** The badge: how many of the connected servers are on. */
  on: (on: number, total: number) => string;
  addServer: string;
  name: string;
  url: string;
  cancel: string;
  connect: string;
  connecting: string;
  tryAgain: string;
  tools: (count: number, off: number) => string;
  signInNeeded: string;
  signIn: string;
  retry: string;
  readOnly: string;
  /** Names a server's tools for the button that opens them. */
  toolsOf: (server: string) => string;
  /** Read out once a server is added. */
  announceAdded: (name: string) => string;
}

const LABELS: McpServersLabels = {
  title: 'MCP servers',
  subtitle: 'Tools the agent can use',
  on: (on, total) => `${on} of ${total} on`,
  addServer: 'Add server',
  name: 'Name',
  url: 'URL or command',
  cancel: 'Cancel',
  connect: 'Connect',
  connecting: 'Connecting…',
  tryAgain: 'Try again',
  tools: (count, off) => `${count} ${count === 1 ? 'tool' : 'tools'}${off ? ` · ${off} off` : ''}`,
  signInNeeded: 'Needs sign-in',
  signIn: 'Sign in',
  retry: 'Retry',
  readOnly: 'Read only',
  toolsOf: (server) => `${server} tools`,
  announceAdded: (name) => `${name} added`,
};

export interface McpServersProps {
  servers: McpServer[];
  /** The ids of the connected servers that are switched on. */
  on?: string[];
  defaultOn?: string[];
  onOnChange?: (on: string[]) => void;
  /** The tools switched off, by server id. */
  toolsOff?: Record<string, string[]>;
  defaultToolsOff?: Record<string, string[]>;
  onToolsOffChange?: (off: Record<string, string[]>) => void;
  /** The server whose tools are open, or null. */
  open?: string | null;
  defaultOpen?: string | null;
  onOpenChange?: (open: string | null) => void;
  onSignIn?: (id: string) => void;
  onRetry?: (id: string) => void;
  /** Add server: connect to it. Throw (or reject) with the reason to show it under the field. */
  onAdd?: (server: McpServerDraft) => void | Promise<void>;
  /** Starts with the Add server form open, as typed. */
  defaultAdding?: McpAddState;
  labels?: Partial<McpServersLabels>;
  className?: string;
}

/**
 * Figma pattern "MCP Servers": the servers an agent can reach and what it may do with them. A row per server with its
 * logo, its state (connected with a tool count, needs sign-in, couldn’t connect) and a switch; a connected row opens
 * its tools, each with a checkbox, marking the ones that only read. Add server connects a new one and says why it could
 * not, under the field.
 */
export function McpServers({ servers, on: onProp, defaultOn, onOnChange, toolsOff: offProp, defaultToolsOff = {}, onToolsOffChange, open: openProp, defaultOpen = null, onOpenChange, onSignIn, onRetry, onAdd, defaultAdding, labels, className }: McpServersProps) {
  const t = { ...LABELS, ...labels };
  const id = useId();
  const connected = servers.filter((s) => s.status === 'connected');
  const [on, setOn] = useControlled(onProp, defaultOn ?? connected.map((s) => s.id), onOnChange);
  const [off, setOff] = useControlled(offProp, defaultToolsOff, onToolsOffChange);
  const [open, setOpen] = useControlled<string | null>(openProp, defaultOpen, onOpenChange);
  const [adding, setAdding] = useState<McpAddState | null>(defaultAdding ?? null);
  const [announce, setAnnounce] = useState('');
  const rootRef = useRef<HTMLElement>(null);
  const focus = (selector: string) => requestAnimationFrame(() => rootRef.current?.querySelector<HTMLElement>(selector)?.focus());

  const connecting = adding?.status === 'connecting';
  const failed = adding?.status === 'error';
  const startAdding = () => {
    setAdding(adding ?? { name: '', url: '' });
    focus('.ds-mcp-servers__add input');
  };
  const closeAdding = () => {
    setAdding(null);
    focus('.ds-mcp-servers__header .ds-button');
  };
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!adding || connecting || !adding.name.trim() || !adding.url.trim()) return;
    const draft = { name: adding.name.trim(), url: adding.url.trim() };
    setAdding({ ...draft, status: 'connecting' });
    try {
      await onAdd?.(draft);
      setAdding(null);
      setAnnounce(t.announceAdded(draft.name));
      focus('.ds-mcp-servers__header .ds-button');
    } catch (error) {
      setAdding({ ...draft, status: 'error', error: error instanceof Error ? error.message : String(error) });
      focus('.ds-mcp-servers__add input[aria-invalid="true"]');
    }
  };
  // The error stays until the next try, so the field keeps saying what went wrong while it is being fixed.
  const edit = (field: keyof McpServerDraft, text: string) => adding && setAdding({ ...adding, [field]: text });

  return (
    <section ref={rootRef} aria-labelledby={`${id}-title`} className={['ds-mcp-servers', className].filter(Boolean).join(' ')}>
      <div className="ds-mcp-servers__header">
        <RiServerLine aria-hidden />
        <h3 id={`${id}-title`} className="ds-mcp-servers__title">
          {t.title}
        </h3>
        <span className="ds-mcp-servers__subtitle">{t.subtitle}</span>
        <Badge className="ds-mcp-servers__on">{t.on(connected.filter((s) => on.includes(s.id)).length, connected.length)}</Badge>
        <Button variant="outline" size="xs" leadingIcon={<RiAddLine />} aria-expanded={adding !== null} onClick={adding ? closeAdding : startAdding}>
          {t.addServer}
        </Button>
      </div>
      {adding && (
        <form className="ds-mcp-servers__add" aria-label={t.addServer} aria-busy={connecting || undefined} onSubmit={submit} noValidate>
          <Input label={t.name} value={adding.name} disabled={connecting} onChange={(e) => edit('name', e.target.value)} />
          <Input label={t.url} value={adding.url} disabled={connecting} error={failed ? adding.error : undefined} onChange={(e) => edit('url', e.target.value)} />
          <div className="ds-mcp-servers__actions">
            <Button variant="ghost" size="sm" onClick={closeAdding}>
              {t.cancel}
            </Button>
            {connecting ? (
              <Button size="sm" disabled leadingIcon={<Spinner size="sm" decorative />}>
                {t.connecting}
              </Button>
            ) : (
              <Button type="submit" size="sm" disabled={!adding.name.trim() || !adding.url.trim()}>
                {failed ? t.tryAgain : t.connect}
              </Button>
            )}
          </div>
        </form>
      )}
      <ul className="ds-mcp-servers__list">
        {servers.map((server) => {
          const nameId = `${id}-${server.id}`;
          const tools = server.tools ?? [];
          const offHere = off[server.id] ?? [];
          const isOpen = server.status === 'connected' && open === server.id;
          const head = (
            <>
              <span className="ds-mcp-servers__tile" aria-hidden>
                {server.icon}
              </span>
              <span className="ds-mcp-servers__text">
                <span id={nameId} className="ds-mcp-servers__name">
                  {server.name}
                </span>
                <span className={`ds-mcp-servers__status ds-mcp-servers__status--${server.status}`}>
                  <span className="ds-mcp-servers__dot" />
                  {server.status === 'connected' ? t.tools(tools.length, tools.filter((tool) => offHere.includes(tool.id)).length) : server.status === 'signin' ? t.signInNeeded : server.error}
                </span>
              </span>
            </>
          );
          return (
            <li key={server.id} className={['ds-mcp-servers__server', isOpen && 'ds-mcp-servers__server--open'].filter(Boolean).join(' ')}>
              <div className="ds-mcp-servers__row">
                {server.status === 'connected' ? (
                  <>
                    <button type="button" className="ds-mcp-servers__toggle" aria-expanded={isOpen} aria-controls={`${nameId}-tools`} aria-label={t.toolsOf(server.name)} onClick={() => setOpen(isOpen ? null : server.id)}>
                      {head}
                      {isOpen ? <RiArrowDownSLine aria-hidden /> : <RiArrowRightSLine aria-hidden />}
                    </button>
                    <Switch size="sm" aria-labelledby={nameId} checked={on.includes(server.id)} onCheckedChange={(checked) => setOn(checked ? [...on, server.id] : on.filter((x) => x !== server.id))} />
                  </>
                ) : (
                  <>
                    <span className="ds-mcp-servers__toggle">{head}</span>
                    <Button variant="outline" size="xs" aria-describedby={nameId} onClick={() => (server.status === 'signin' ? onSignIn : onRetry)?.(server.id)}>
                      {server.status === 'signin' ? t.signIn : t.retry}
                    </Button>
                  </>
                )}
              </div>
              {isOpen && (
                <ul id={`${nameId}-tools`} className="ds-mcp-servers__tools" aria-labelledby={nameId}>
                  {tools.map((tool) => {
                    const toolId = `${nameId}-tool-${tool.id}`;
                    const checked = !offHere.includes(tool.id);
                    return (
                      <li key={tool.id} className={['ds-mcp-servers__tool', !checked && 'ds-mcp-servers__tool--off'].filter(Boolean).join(' ')}>
                        <Checkbox id={toolId} aria-label={tool.name} checked={checked} onCheckedChange={(c) => setOff({ ...off, [server.id]: c ? offHere.filter((x) => x !== tool.id) : [...offHere, tool.id] })} />
                        <label htmlFor={toolId} className="ds-mcp-servers__tool-name">
                          {tool.name}
                        </label>
                        {tool.readOnly && <span className="ds-mcp-servers__read-only">{t.readOnly}</span>}
                      </li>
                    );
                  })}
                </ul>
              )}
            </li>
          );
        })}
      </ul>
      <span role="status" className="ds-mcp-servers__hidden">
        {announce}
      </span>
    </section>
  );
}
