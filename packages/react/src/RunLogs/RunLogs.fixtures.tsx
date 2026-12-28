import { useEffect, useState } from 'react';
import { Toggle } from '../Toggle';
import { RunLogs, type LogFilter, type LogLine } from './RunLogs';

// Figma's Run Logs sample (8133:15709): a nightly contact sync, page after page. The stories, the visual check and the
// Angular build show the same run.

const LINES: LogLine[] = [
  { id: 'l1', time: '12:04:31.220', level: 'info', source: 'fetch', message: 'GET /contacts?page=41  200  182 ms' },
  { id: 'l2', time: '12:04:31.418', level: 'info', source: 'fetch', message: 'GET /contacts?page=42  200  171 ms' },
  { id: 'l3', time: '12:04:31.602', level: 'warn', source: 'rate', message: '429 from api.hubspot.com, retry in 2 s' },
  { id: 'l4', time: '12:04:33.640', level: 'info', source: 'fetch', message: 'GET /contacts?page=42  200  204 ms' },
  { id: 'l5', time: '12:04:33.851', level: 'info', source: 'map', message: '500 contacts mapped, 3 skipped (no email)' },
  {
    id: 'l6',
    time: '12:04:34.020',
    level: 'error',
    source: 'write',
    message: 'duplicate key contacts_email_key (anna@kowal.pl)',
    details: ['at upsertContacts (sync/write.ts:88)', 'at batch 42, row 311', 'contact id 88412, source hubspot', 'skipped; the run goes on'],
  },
  { id: 'l7', time: '12:04:34.112', level: 'info', source: 'write', message: 'batch 42 committed: 497 rows' },
  { id: 'l8', time: '12:04:34.300', level: 'info', source: 'fetch', message: 'GET /contacts?page=43  200  166 ms' },
];

/** The two later errors of the run. */
const ERRORS: LogLine[] = [
  { id: 'e1', time: '12:09:12.774', level: 'error', source: 'write', message: 'duplicate key contacts_email_key (j.nowak@firma.pl)', details: ['at upsertContacts (sync/write.ts:88)', 'at batch 71, row 12'] },
  { id: 'e2', time: '12:11:40.051', level: 'error', source: 'fetch', message: 'GET /contacts?page=97  503  after 3 tries', details: ['at fetchPage (sync/fetch.ts:41)', 'retry-after: none'] },
];

const COUNTS: Record<LogFilter, number> = { all: 1284, debug: 70, info: 1131, warn: 71, error: 12 };

/** The sync's line number `i` after the sample: map, commit, token check and fetch, a page every four lines. */
function syncLine(i: number): LogLine {
  const page = 43 + Math.floor(i / 4);
  const seconds = 34.5 + i * 0.22;
  const time = `12:${String(4 + Math.floor(seconds / 60)).padStart(2, '0')}:${(seconds % 60).toFixed(3).padStart(6, '0')}`;
  const line = { id: `s${i}`, time };
  if (i % 4 === 0) return { ...line, level: 'info', source: 'map', message: '500 contacts mapped' };
  if (i % 4 === 1 && page % 5 === 0) return { ...line, level: 'error', source: 'write', message: `duplicate key contacts_email_key (row ${page * 7})`, details: ['at upsertContacts (sync/write.ts:88)', `at batch ${page}, row ${page * 7}`] };
  if (i % 4 === 1) return { ...line, level: 'info', source: 'write', message: `batch ${page} committed: 500 rows` };
  if (i % 4 === 2) return { ...line, level: 'debug', source: 'auth', message: `token valid for ${900 - page} s` };
  return { ...line, level: 'info', source: 'fetch', message: `GET /contacts?page=${page + 1}  200  ${160 + (page % 7) * 6} ms` };
}

const more = (count: number) => Array.from({ length: count }, (_, i) => syncLine(i));

export type NightlySyncStart = 'streaming' | 'errors' | 'scrolled' | 'search' | 'empty';

/** Figma's states of the run, each one still. */
export function NightlySync({ start = 'streaming' }: { start?: NightlySyncStart }) {
  return (
    <RunLogs
      run="nightly-sync · run 4821"
      status={start === 'empty' ? 'done' : 'running'}
      lines={start === 'errors' ? [...LINES, ...ERRORS] : start === 'scrolled' ? [...LINES, ...more(44)] : LINES}
      counts={COUNTS}
      waiting="waiting for page 43…"
      defaultLevel={start === 'errors' || start === 'empty' ? 'error' : 'all'}
      defaultQuery={start === 'search' ? 'page=42' : start === 'empty' ? 'timeout' : ''}
      defaultPausedAt={start === 'scrolled' ? 'l6' : null}
      defaultOpenId={start === 'errors' ? 'l6' : null}
      defaultCopiedId={start === 'search' ? 'l4' : null}
      height={start === 'scrolled' ? 136 : undefined}
    />
  );
}

/** The run live: a line about every half second while it streams. */
export function LiveSync() {
  const [count, setCount] = useState(32);
  const [streaming, setStreaming] = useState(false);
  useEffect(() => {
    if (!streaming) return;
    const timer = setInterval(() => setCount((n) => n + 1), 500);
    return () => clearInterval(timer);
  }, [streaming]);
  return (
    <div style={{ display: 'grid', gap: 16, justifyItems: 'start' }}>
      <div style={{ width: '100%' }}>
        <RunLogs run="nightly-sync · run 4821" lines={[...LINES, ...more(count)]} waiting={`waiting for page ${44 + Math.floor(count / 4)}…`} height={240} />
      </div>
      <Toggle variant="outline" size="sm" pressed={streaming} onPressedChange={setStreaming}>
        Stream new lines
      </Toggle>
    </div>
  );
}
