import { useEffect, useRef, useState } from 'react';
import type { SelectOption } from '../Select';
import { BulkGeneration, type BulkGenerationRow, type BulkGenerationStatus, type BulkRowStatus } from './BulkGeneration';

// Shared by the stories, the Figma visual renderer and (copied) the Angular stories: Figma's Bulk Generation frames.
const NAMES = [
  'Oak shelf unit', 'Desk lamp, black', 'Linen cushion', 'Rattan basket', 'Ceramic vase', 'Cotton rug', 'Walnut side table', 'Brass hook',
  'Jute doormat', 'Pine bench', 'Wall clock', 'Stoneware mug', 'Bamboo tray', 'Velvet armchair', 'Floor lamp', 'Marble coaster',
  'Teak stool', 'Wool runner', 'Glass carafe', 'Wool throw', 'Oak mirror', 'Cotton duvet', 'Copper kettle', 'Linen napkins',
  'Ash coat rack', 'Clay planter', 'Steel shelf', 'Cane chair', 'Wicker lamp', 'Felt pouf', 'Cedar box', 'Silk cushion',
  'Iron candle holder', 'Beech chopping board', 'Hemp tote', 'Glass jar', 'Tin lantern', 'Cork board', 'Maple tray', 'Mohair blanket',
];

const DETAIL: Record<number, Omit<BulkGenerationRow, 'id' | 'status'>> = {
  0: { name: 'Oak shelf unit', meta: 'SKU 1042 · Furniture', before: 'Solid oak shelving unit with four shelves.', after: 'A sturdy four-shelf unit in solid oak that fits books, plants and baskets.' },
  1: { name: 'Desk lamp, black', meta: 'SKU 2210 · Lighting', before: 'Black metal desk lamp, adjustable arm.', after: 'A black metal lamp with an arm that bends to light exactly where you work.' },
  2: { name: 'Linen cushion', meta: 'SKU 3307 · Textiles', before: 'Cushion cover, linen, 50×50.', after: 'A soft washed-linen cover, 50 × 50 cm, that gets nicer with every wash.' },
  18: { name: 'Glass carafe', meta: 'SKU 4120 · Kitchen', before: '1 litre glass carafe with lid.', after: 'A clear one-litre carafe with a snug lid, for water or lemonade on the table.' },
  19: { name: 'Wool throw', meta: 'SKU 3311 · Textiles', before: 'Wool blanket, grey.', after: 'A cosy grey wool throw that keeps you warm on long evenings.' },
};

/** Every row with its text; `status` for each comes from the moment. */
export const ROWS: Omit<BulkGenerationRow, 'status'>[] = NAMES.map((name, i) => ({
  id: `p${i + 1}`,
  ...(DETAIL[i] ?? { name, meta: `SKU ${5000 + i * 7} · Home`, before: `${name}.`, after: `A ${name.toLowerCase()} made to last, simple to care for and easy to place.` }),
}));

export const ROW_SETS: SelectOption[] = [
  { value: 'selected', label: '40 selected products', selectedLabel: '40 selected products · Spring catalogue', description: 'Spring catalogue' },
  { value: 'catalogue', label: 'Whole catalogue', selectedLabel: 'Whole catalogue · 412 products', description: '412 products' },
];
export const TARGETS: SelectOption[] = [
  { value: 'description', label: 'Description', selectedLabel: 'Description · replaces the current text', description: 'Replaces the current text' },
  { value: 'short', label: 'Short description', selectedLabel: 'Short description · empty in 31 of 40 rows', description: 'Empty in 31 of 40 rows' },
  { value: 'seo', label: 'SEO title', selectedLabel: 'SEO title · replaces the current text', description: 'Replaces the current text' },
  { value: 'care', label: 'Care notes', selectedLabel: 'Care notes · empty in all rows', description: 'Empty in all rows' },
  { value: 'price', label: 'Price', description: 'Numbers only, AI can’t write here', disabled: true },
  { value: 'new', label: 'New column', selectedLabel: 'New column · keeps the current text', description: 'Keeps the current text, adds a column beside it' },
];
export const COLUMNS = ['Name', 'Material', 'Size', 'Category', 'Price'];
export const INSTRUCTION = 'Rewrite the description in under 30 words, warm and plain, from {Name}, {Material} and {Size}. Keep the current facts, add no prices.';
/** Figma's running frames show the instruction as it reads without marks. */
export const RUN_INSTRUCTION = 'Rewrite the description in under 30 words, warm and plain, and keep the size and material.';
export const ESTIMATE = '40 rows · about $0.80 and 3 min';
const PREVIEW = ['p1', 'p2', 'p3'];
const LABELS = { saved: (n: number) => `${n} descriptions saved` };

const at = (statuses: (i: number) => BulkRowStatus, edit: (row: BulkGenerationRow, i: number) => BulkGenerationRow = (r) => r): BulkGenerationRow[] =>
  ROWS.map((r, i) => edit({ ...r, status: statuses(i) }, i));

/** Running: 18 done, the carafe failed, three write, the rest wait. */
export const RUNNING = at(
  (i) => (i < 18 ? 'done' : i === 18 ? 'failed' : i < 22 ? 'running' : 'queued'),
  (r, i) => (i === 18 ? { ...r, after: undefined, error: 'No answer in 60 s' } : i === 19 ? { ...r, after: 'A cosy grey wool throw that' } : r),
);
/** Paused: the three that were writing finished; nothing new starts. */
export const PAUSED = at(
  (i) => (i === 18 ? 'failed' : i < 22 ? 'done' : 'queued'),
  (r, i) => (i === 18 ? { ...r, after: undefined, error: 'No answer in 60 s' } : r),
);
/** Review: 39 written, the carafe failed. */
export const REVIEW = at(
  (i) => (i === 18 ? 'failed' : 'done'),
  (r, i) => (i === 18 ? { ...r, after: undefined, error: 'No answer in 60 s' } : r),
);
export const SETUP = at(() => 'queued');

export type BulkMoment = 'setup' | 'write-into' | 'running' | 'paused' | 'review' | 'applied';
const noop = () => {};

/** Figma's Bulk Generation frames, as still moments. */
export function Bulk({ moment }: { moment: BulkMoment }) {
  const meta = '40 products · Spring catalogue';
  if (moment === 'setup' || moment === 'write-into')
    return (
      <BulkGeneration
        status="setup"
        title="Product descriptions"
        meta="New bulk run · 40 products selected in Catalogue"
        rows={SETUP}
        visible={PREVIEW}
        rowSets={ROW_SETS}
        defaultRowSet="selected"
        targets={TARGETS}
        defaultTarget="description"
        defaultTargetOpen={moment === 'write-into'}
        defaultInstruction={INSTRUCTION}
        columns={COLUMNS}
        estimate={ESTIMATE}
        onTryAgain={noop}
        onGenerate={noop}
      />
    );
  if (moment === 'running' || moment === 'paused')
    return (
      <BulkGeneration
        status={moment}
        title="Product descriptions"
        meta={meta}
        rows={moment === 'running' ? RUNNING : PAUSED}
        visible={['p1', 'p3', 'p20', 'p19']}
        costPerRow={0.02}
        eta={moment === 'running' ? 'about 2 min left' : 'paused at 11:20'}
        instruction={RUN_INSTRUCTION}
        onPause={noop}
        onResume={noop}
        onCancel={noop}
        onRetry={noop}
      />
    );
  return (
    <BulkGeneration
      status={moment}
      title="Product descriptions"
      meta={meta}
      rows={REVIEW}
      visible={PREVIEW}
      defaultDropped={['p2']}
      onRetryFailed={noop}
      onDiscard={noop}
      onApply={noop}
      onUndo={noop}
      appliedMeta="$0.78 · 3 min 40 s"
      labels={LABELS}
    />
  );
}

/** Every row is fresh in set up; a row that writes shows its text a few words at a time. */
const fresh = (): BulkGenerationRow[] => ROWS.map((r) => ({ ...r, status: 'queued' }));
const PARALLEL = 3;

/**
 * The run live: Generate writes three rows at a time (the carafe fails the first time), Pause lets the rows that write
 * finish and starts no new ones, Cancel skips the rest, review keeps or drops each row, Apply saves and Undo goes back.
 */
export function LiveBulkGeneration() {
  const [status, setStatus] = useState<BulkGenerationStatus>('setup');
  const [rows, setRows] = useState<BulkGenerationRow[]>(fresh);
  const [instruction, setInstruction] = useState(INSTRUCTION);
  const [dropped, setDropped] = useState<string[]>([]);
  const [seconds, setSeconds] = useState(0);
  const failedOnce = useRef(new Set<string>());

  useEffect(() => {
    if (status !== 'running' && status !== 'paused') return;
    const timer = setInterval(() => {
      if (status === 'running') setSeconds((s) => s + 0.4);
      setRows((list) => {
        let next = list.map((row, i): BulkGenerationRow => {
          if (row.status !== 'running') return row;
          const full = ROWS[i].after ?? '';
          const words = (row.after ?? '').split(' ').filter(Boolean).length;
          if (row.id === 'p19' && !failedOnce.current.has(row.id) && words >= 2) {
            failedOnce.current.add(row.id);
            return { ...row, status: 'failed', after: undefined, error: 'No answer in 60 s' };
          }
          const text = full.split(' ').slice(0, words + 3).join(' ');
          return text === full ? { ...row, status: 'done', after: full } : { ...row, after: text };
        });
        if (status === 'running') {
          let free = PARALLEL - next.filter((r) => r.status === 'running').length;
          next = next.map((row) => (free > 0 && row.status === 'queued' ? (free--, { ...row, status: 'running', after: '', error: undefined }) : row));
        }
        return next;
      });
    }, 400);
    return () => clearInterval(timer);
  }, [status]);

  // Once nothing writes or waits, the run goes to review; paused, once the last row that was writing is done.
  useEffect(() => {
    if (status === 'running' && rows.every((r) => r.status === 'done' || r.status === 'failed')) setStatus('review');
  }, [rows, status]);

  const progress = rows.filter((r) => r.status === 'done').length;
  const left = Math.max(1, Math.round((rows.length - progress) * 0.7));
  const writing = rows.filter((r) => r.status === 'running' || r.status === 'failed').map((r) => r.id);
  const done = rows.filter((r) => r.status === 'done').map((r) => r.id);
  const visible = status === 'setup' ? PREVIEW : status === 'review' ? [...PREVIEW, ...rows.filter((r) => r.status === 'failed').map((r) => r.id)] : [...done.slice(-Math.max(1, 4 - writing.length)), ...writing].slice(0, 4);

  const meta = status === 'setup' ? 'New bulk run · 40 products selected in Catalogue' : '40 products · Spring catalogue';
  const minutes = Math.floor(seconds / 60);
  return (
    <BulkGeneration
      status={status}
      title="Product descriptions"
      meta={meta}
      rows={rows}
      visible={visible.filter((id, i, all) => all.indexOf(id) === i)}
      costPerRow={0.02}
      eta={status === 'paused' ? 'paused' : `about ${left} s left`}
      rowSets={ROW_SETS}
      defaultRowSet="selected"
      targets={TARGETS}
      defaultTarget="description"
      instruction={instruction}
      onInstructionChange={setInstruction}
      columns={COLUMNS}
      estimate={ESTIMATE}
      onTryAgain={() => setRows(fresh())}
      onGenerate={() => {
        failedOnce.current.clear();
        setSeconds(0);
        setRows(fresh());
        setDropped([]);
        setStatus('running');
      }}
      onPause={() => setStatus('paused')}
      onResume={() => setStatus('running')}
      onCancel={() => {
        setRows((list) => list.map((r) => (r.status === 'running' || r.status === 'queued' ? { ...r, status: 'queued', after: undefined } : r)));
        setStatus('review');
      }}
      onRetry={(id) => {
        setRows((list) => list.map((r) => (r.id === id ? { ...r, status: 'queued', error: undefined } : r)));
        setStatus('running');
      }}
      onRetryFailed={() => {
        setRows((list) => list.map((r) => (r.status === 'failed' ? { ...r, status: 'queued', error: undefined } : r)));
        setStatus('running');
      }}
      dropped={dropped}
      onDroppedChange={setDropped}
      onApply={() => setStatus('applied')}
      onDiscard={() => {
        setRows(fresh());
        setStatus('setup');
      }}
      onUndo={() => setStatus('review')}
      appliedMeta={`$${(progress * 0.02).toFixed(2)} · ${minutes ? `${minutes} min ` : ''}${Math.round(seconds % 60)} s`}
      labels={LABELS}
    />
  );
}
