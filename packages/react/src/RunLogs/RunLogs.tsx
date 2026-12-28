import { filterLogs, LOG_LEVELS, logCounts, logKeyTarget, logLinesSince, logMatches, logText, type LogFilter, type LogLevel, type LogLineLike } from '@helloantek/ds-core';
import { RiArrowDownSLine, RiArrowRightSLine, RiDownloadLine, RiFileCopyLine, RiPauseLine, RiTerminalBoxLine } from '@remixicon/react';
import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import { Badge } from '../Badge';
import { Button } from '../Button';
import { Input } from '../Input';
import { Spinner } from '../Spinner';
import { ToggleGroup, ToggleGroupItem } from '../ToggleGroup';
import { useControlled } from '../internal/useControlled';

// Styles live in @helloantek/ds-css (classes ds-run-logs*); this component renders the markup. The lines are yours:
// append them as they arrive. Following, filtering, moving between lines and copying happen here.

export type { LogFilter, LogLevel };

/** One line of the log; `details` (a stack, for example) open under it in the level filters. */
export type LogLine = LogLineLike;

export type RunLogsStatus = 'running' | 'done' | 'failed';

export interface RunLogsLabels {
  title: string;
  status: Record<RunLogsStatus, string>;
  /** The level switch's name for screen readers. */
  levels: string;
  level: Record<LogFilter, string>;
  /** The search field's placeholder and name. */
  search: string;
  following: string;
  paused: (time: string, newLines: number) => string;
  shown: (shown: string, total: string) => string;
  matching: (shown: string, total: string) => string;
  pause: string;
  jump: string;
  copy: string;
  download: string;
  copied: string;
  /** Read out after a copy. */
  copiedStatus: (lines: number) => string;
  emptyTitle: (level: LogFilter, query: string) => string;
  emptyText: (level: LogFilter, count: string) => string;
  clear: string;
}

const LABELS: RunLogsLabels = {
  title: 'Logs',
  status: { running: 'Running', done: 'Done', failed: 'Failed' },
  levels: 'Level',
  level: { all: 'All', debug: 'Debug', info: 'Info', warn: 'Warn', error: 'Error' },
  search: 'Filter lines',
  following: 'Following the newest line',
  paused: (time, newLines) => `Paused at ${time} · ${newLines} new ${newLines === 1 ? 'line' : 'lines'}`,
  shown: (shown, total) => `${shown} of ${total} lines`,
  matching: (shown, total) => `${shown} of ${total} lines match · Esc clears`,
  pause: 'Pause',
  jump: 'Jump to latest',
  copy: 'Copy',
  download: 'Download',
  copied: 'Copied',
  copiedStatus: (lines) => (lines === 1 ? 'Line copied' : `${lines} lines copied`),
  emptyTitle: (level, query) => `No ${level === 'all' ? '' : `${level} `}lines${query ? ` match “${query}”` : ' yet'}`,
  emptyText: (level, count) => `${count} ${level === 'all' ? '' : `${level} `}lines in this run. Try another word or level.`,
  clear: 'Clear filters',
};

export interface RunLogsProps {
  /** The run: "nightly-sync · run 4821". */
  run?: string;
  status?: RunLogsStatus;
  /** The lines so far, oldest first. */
  lines: LogLine[];
  /** How many lines each level has in the whole run, when `lines` holds only the latest. Counted from `lines` by default. */
  counts?: Record<LogFilter, number>;
  /** While it runs: what the next line waits for ("waiting for page 43…"). */
  waiting?: string;
  level?: LogFilter;
  defaultLevel?: LogFilter;
  onLevelChange?: (level: LogFilter) => void;
  query?: string;
  defaultQuery?: string;
  onQueryChange?: (query: string) => void;
  /** The line the view stopped at, by its id; `null` follows the newest line. */
  pausedAt?: string | null;
  defaultPausedAt?: string | null;
  onPausedAtChange?: (id: string | null) => void;
  /** The line that is open to its details. */
  openId?: string | null;
  defaultOpenId?: string | null;
  onOpenIdChange?: (id: string | null) => void;
  /** The line that starts as copied. */
  defaultCopiedId?: string | null;
  /** After a line, or all the lines shown, went to the clipboard. */
  onCopy?: (text: string) => void;
  onDownload?: () => void;
  /** The tallest the log gets before it scrolls, in px (default 320). */
  height?: number;
  labels?: Partial<RunLogsLabels>;
  className?: string;
}

const count = (n: number) => n.toLocaleString('en-US');
const FILTERS: LogFilter[] = ['all', ...LOG_LEVELS];
const TONE = { running: 'blue', done: 'green', failed: 'red' } as const;
/** How close to the end (in px) still counts as the newest line. */
const END = 8;

/**
 * The console of one run as it streams: each line has its time, level and source. The view follows the newest line
 * until you scroll up or press Pause; then new lines wait below. Filter by level or by text (matches are marked, Esc
 * clears). The log is one Tab stop: the arrow keys, Page Up, Page Down, Home and End move between lines, C copies one.
 */
export function RunLogs({ run, status = 'running', lines, counts, waiting, level: levelProp, defaultLevel = 'all', onLevelChange, query: queryProp, defaultQuery = '', onQueryChange, pausedAt: pausedProp, defaultPausedAt = null, onPausedAtChange, openId: openProp, defaultOpenId = null, onOpenIdChange, defaultCopiedId = null, onCopy, onDownload, height = 320, labels, className }: RunLogsProps) {
  const t = { ...LABELS, ...labels };
  const id = useId();
  const [level, setLevel] = useControlled(levelProp, defaultLevel, onLevelChange);
  const [query, setQuery] = useControlled(queryProp, defaultQuery, onQueryChange);
  const [pausedAt, setPausedAt] = useControlled<string | null>(pausedProp, defaultPausedAt, onPausedAtChange);
  const [openId, setOpenId] = useControlled<string | null>(openProp, defaultOpenId, onOpenIdChange);
  const [copiedId, setCopiedId] = useState(defaultCopiedId);
  const [copiedLines, setCopiedLines] = useState(0);
  const [tabId, setTabId] = useState<string | null>(null);
  const rootRef = useRef<HTMLElement>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  // Pause holds even at the end of the log; only scrolling up is undone by scrolling back down.
  const held = useRef(false);

  const total = counts ?? logCounts(lines);
  const words = query.trim();
  const shown = filterLogs(lines, level, query);
  const found = words ? shown.length : total[level];
  const running = status === 'running';
  const paused = running && pausedAt !== null;
  const stopLine = paused ? lines.find((l) => l.id === pausedAt) : undefined;
  // Only the level filters open lines: the whole log stays a plain list of lines.
  const opens = level !== 'all' && shown.some((l) => l.details?.length);
  const tabStop = shown.find((l) => l.id === tabId)?.id ?? shown[shown.length - 1]?.id;

  // An open line stays where it is read, also while new ones arrive.
  const reading = opens && shown.some((l) => l.id === openId);
  useLayoutEffect(() => {
    if (!paused && running && !reading && logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight;
  }, [lines, level, query, paused, running, reading, waiting]);
  useEffect(() => () => clearTimeout(timer.current), []);

  const pause = () => setPausedAt(lines[lines.length - 1]?.id ?? null);
  const handleScroll = () => {
    const log = logRef.current;
    if (!log || !running) return;
    const atEnd = log.scrollHeight - log.scrollTop - log.clientHeight <= END;
    if (!atEnd && !paused) pause();
    else if (atEnd && paused && !held.current && log.scrollHeight > log.clientHeight) setPausedAt(null);
  };
  const jump = () => {
    held.current = false;
    setPausedAt(null);
    rootRef.current?.querySelector<HTMLElement>('.ds-run-logs__line[tabindex="0"]')?.focus({ preventScroll: true });
  };
  const copy = (list: LogLine[], lineId: string | null) => {
    const text = logText(list);
    navigator.clipboard?.writeText(text).catch(() => {});
    onCopy?.(text);
    setCopiedId(lineId);
    setCopiedLines(list.length);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setCopiedId(null);
      setCopiedLines(0);
    }, 1500);
  };
  const press = (line: LogLine) => {
    if (opens && line.details?.length) setOpenId(openId === line.id ? null : line.id);
    else copy([line], line.id);
  };
  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const buttons = [...event.currentTarget.querySelectorAll<HTMLElement>('.ds-run-logs__line')];
    const at = buttons.indexOf(event.target as HTMLElement);
    if (at < 0 || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key.toLowerCase() === 'c') {
      event.preventDefault();
      copy([shown[at]], shown[at].id);
      return;
    }
    const to = logKeyTarget(event.key, at, shown.length);
    if (to === undefined) return;
    event.preventDefault();
    buttons[to].focus();
  };
  const clear = () => {
    setLevel('all');
    setQuery('');
    rootRef.current?.querySelector<HTMLElement>('.ds-run-logs__search input')?.focus();
  };

  const empty = shown.length === 0 && (words !== '' || level !== 'all');
  const note = paused && !empty && stopLine ? t.paused(stopLine.time.split('.')[0], logLinesSince(lines, stopLine.id)) : !empty && words ? t.matching(count(found), count(total.all)) : level === 'all' && !words && running ? t.following : t.shown(count(found), count(total.all));

  return (
    <section ref={rootRef} aria-labelledby={`${id}-title`} className={['ds-run-logs', className].filter(Boolean).join(' ')}>
      <div className="ds-run-logs__header">
        <RiTerminalBoxLine aria-hidden />
        <h3 id={`${id}-title`} className="ds-run-logs__title">
          {t.title}
        </h3>
        {run !== undefined && <span className="ds-run-logs__run">{run}</span>}
        <Badge variant="tint" color={TONE[status]}>
          {t.status[status]}
        </Badge>
      </div>
      <div className="ds-run-logs__toolbar">
        <ToggleGroup type="single" size="sm" aria-label={t.levels} value={level} onValueChange={(v) => v && setLevel(v as LogFilter)}>
          {FILTERS.map((f) => (
            <ToggleGroupItem key={f} value={f}>
              {`${t.level[f]} ${count(total[f])}`}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        <div className="ds-run-logs__search">
          <Input
            placeholder={t.search}
            aria-label={t.search}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key !== 'Escape' || query === '') return;
              event.preventDefault();
              setQuery('');
            }}
          />
        </div>
      </div>
      {empty ? (
        <div className="ds-run-logs__empty">
          <p className="ds-run-logs__empty-title">{t.emptyTitle(level, words)}</p>
          <p className="ds-run-logs__empty-text">{t.emptyText(level, count(total[level]))}</p>
          <Button variant="outline" size="sm" onClick={clear}>
            {t.clear}
          </Button>
        </div>
      ) : (
        // New lines are not read out one by one: a run writes faster than a screen reader speaks.
        <div ref={logRef} role="log" aria-live="off" aria-labelledby={`${id}-title`} className="ds-run-logs__log" style={{ maxHeight: height }} onScroll={handleScroll} onKeyDown={handleKeyDown}>
          <ol className={opens ? 'ds-run-logs__lines ds-run-logs__lines--open' : 'ds-run-logs__lines'}>
            {shown.map((line) => {
              const canOpen = opens && !!line.details?.length;
              const open = canOpen && openId === line.id;
              return (
                <li key={line.id} className="ds-run-logs__item">
                  <button
                    type="button"
                    tabIndex={line.id === tabStop ? 0 : -1}
                    aria-expanded={canOpen ? open : undefined}
                    aria-controls={open ? `${id}-${line.id}` : undefined}
                    className={['ds-run-logs__line', `ds-run-logs__line--${line.level}`, copiedId === line.id && 'ds-run-logs__line--copied'].filter(Boolean).join(' ')}
                    onFocus={() => setTabId(line.id)}
                    onClick={() => press(line)}
                  >
                    {opens && (
                      <span className="ds-run-logs__chevron" aria-hidden>
                        {canOpen && (open ? <RiArrowDownSLine /> : <RiArrowRightSLine />)}
                      </span>
                    )}
                    <span className="ds-run-logs__time">{line.time}</span>
                    <span className="ds-run-logs__level">{line.level.toUpperCase()}</span>
                    <span className="ds-run-logs__source">{line.source}</span>
                    <span className="ds-run-logs__message">
                      {logMatches(line.message, query).map((part, i) =>
                        part.match ? (
                          <mark key={i} className="ds-run-logs__match">
                            {part.text}
                          </mark>
                        ) : (
                          part.text
                        ),
                      )}
                    </span>
                    {copiedId === line.id && (
                      <Badge variant="tint" color="neutral">
                        {t.copied}
                      </Badge>
                    )}
                  </button>
                  {open && (
                    <div id={`${id}-${line.id}`} className="ds-run-logs__details">
                      {line.details?.map((detail, i) => (
                        <p key={i} className="ds-run-logs__detail">
                          {detail}
                        </p>
                      ))}
                    </div>
                  )}
                </li>
              );
            })}
          </ol>
          {running && !paused && waiting !== undefined && level === 'all' && !words && (
            <p className="ds-run-logs__waiting">
              <Spinner size="sm" decorative />
              <span>{waiting}</span>
            </p>
          )}
        </div>
      )}
      <div className="ds-run-logs__footer">
        <span className="ds-run-logs__note">{note}</span>
        {paused && !empty ? (
          <Button size="sm" leadingIcon={<RiArrowDownSLine />} onClick={jump}>
            {t.jump}
          </Button>
        ) : (
          <>
            {level !== 'all' && !empty ? (
              <Button variant="ghost" size="sm" leadingIcon={<RiFileCopyLine />} onClick={() => copy(shown, null)}>
                {t.copy}
              </Button>
            ) : (
              running &&
              !empty && (
                <Button
                  variant="ghost"
                  size="sm"
                  leadingIcon={<RiPauseLine />}
                  onClick={() => {
                    held.current = true;
                    pause();
                  }}
                >
                  {t.pause}
                </Button>
              )
            )}
            <Button variant="ghost" size="sm" leadingIcon={<RiDownloadLine />} onClick={onDownload}>
              {t.download}
            </Button>
          </>
        )}
      </div>
      <span role="status" className="ds-run-logs__status">
        {copiedLines > 0 ? t.copiedStatus(copiedLines) : ''}
      </span>
    </section>
  );
}
