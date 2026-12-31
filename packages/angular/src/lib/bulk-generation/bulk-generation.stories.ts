import { ChangeDetectionStrategy, Component, computed, effect, signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import type { SelectOption } from '../select/select';
import { DsBulkGeneration, type BulkGenerationRow, type BulkGenerationStatus, type BulkRowStatus } from './bulk-generation';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=8378-18846';

// Figma's Bulk Generation frames (copied from ds-react's BulkGeneration.fixtures.tsx).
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
const ROWS: Omit<BulkGenerationRow, 'status'>[] = NAMES.map((name, i) => ({
  id: `p${i + 1}`,
  ...(DETAIL[i] ?? { name, meta: `SKU ${5000 + i * 7} · Home`, before: `${name}.`, after: `A ${name.toLowerCase()} made to last, simple to care for and easy to place.` }),
}));
const ROW_SETS: SelectOption[] = [
  { value: 'selected', label: '40 selected products', selectedLabel: '40 selected products · Spring catalogue', description: 'Spring catalogue' },
  { value: 'catalogue', label: 'Whole catalogue', selectedLabel: 'Whole catalogue · 412 products', description: '412 products' },
];
const TARGETS: SelectOption[] = [
  { value: 'description', label: 'Description', selectedLabel: 'Description · replaces the current text', description: 'Replaces the current text' },
  { value: 'short', label: 'Short description', selectedLabel: 'Short description · empty in 31 of 40 rows', description: 'Empty in 31 of 40 rows' },
  { value: 'seo', label: 'SEO title', selectedLabel: 'SEO title · replaces the current text', description: 'Replaces the current text' },
  { value: 'care', label: 'Care notes', selectedLabel: 'Care notes · empty in all rows', description: 'Empty in all rows' },
  { value: 'price', label: 'Price', description: 'Numbers only, AI can’t write here', disabled: true },
  { value: 'new', label: 'New column', selectedLabel: 'New column · keeps the current text', description: 'Keeps the current text, adds a column beside it' },
];
const COLUMNS = ['Name', 'Material', 'Size', 'Category', 'Price'];
const INSTRUCTION = 'Rewrite the description in under 30 words, warm and plain, from {Name}, {Material} and {Size}. Keep the current facts, add no prices.';
const RUN_INSTRUCTION = 'Rewrite the description in under 30 words, warm and plain, and keep the size and material.';
const ESTIMATE = '40 rows · about $0.80 and 3 min';
const PREVIEW = ['p1', 'p2', 'p3'];
const LABELS = { saved: (n: number) => `${n} descriptions saved` };

const at = (statuses: (i: number) => BulkRowStatus, edit: (row: BulkGenerationRow, i: number) => BulkGenerationRow = (r) => r): BulkGenerationRow[] =>
  ROWS.map((r, i) => edit({ ...r, status: statuses(i) }, i));
const RUNNING = at(
  (i) => (i < 18 ? 'done' : i === 18 ? 'failed' : i < 22 ? 'running' : 'queued'),
  (r, i) => (i === 18 ? { ...r, after: undefined, error: 'No answer in 60 s' } : i === 19 ? { ...r, after: 'A cosy grey wool throw that' } : r),
);
const PAUSED = at(
  (i) => (i === 18 ? 'failed' : i < 22 ? 'done' : 'queued'),
  (r, i) => (i === 18 ? { ...r, after: undefined, error: 'No answer in 60 s' } : r),
);
const REVIEW = at(
  (i) => (i === 18 ? 'failed' : 'done'),
  (r, i) => (i === 18 ? { ...r, after: undefined, error: 'No answer in 60 s' } : r),
);
const SETUP = at(() => 'queued');

type BulkMoment = 'setup' | 'write-into' | 'running' | 'paused' | 'review' | 'applied';
const META = '40 products · Spring catalogue';
const props = { setupRows: SETUP, running: RUNNING, paused: PAUSED, review: REVIEW, preview: PREVIEW, runVisible: ['p1', 'p3', 'p20', 'p19'], rowSets: ROW_SETS, targets: TARGETS, columns: COLUMNS, labels: LABELS, instruction: INSTRUCTION, runInstruction: RUN_INSTRUCTION };
const bulk = (moment: BulkMoment) => {
  if (moment === 'setup' || moment === 'write-into')
    return `<section dsBulkGeneration status="setup" title="Product descriptions" meta="New bulk run · 40 products selected in Catalogue" [rows]="setupRows" [visible]="preview" [rowSets]="rowSets" rowSet="selected" [targets]="targets" target="description"${moment === 'write-into' ? ' [targetOpen]="true"' : ''} [instruction]="instruction" [columns]="columns" estimate="${ESTIMATE}"></section>`;
  if (moment === 'running' || moment === 'paused')
    return `<section dsBulkGeneration status="${moment}" title="Product descriptions" meta="${META}" [rows]="${moment}" [visible]="runVisible" [costPerRow]="0.02" eta="${moment === 'running' ? 'about 2 min left' : 'paused at 11:20'}" [instruction]="runInstruction"></section>`;
  return `<section dsBulkGeneration status="${moment}" title="Product descriptions" meta="${META}" [rows]="review" [visible]="preview" [dropped]="['p2']" appliedMeta="$0.78 · 3 min 40 s" [labels]="labels"></section>`;
};

const fresh = (): BulkGenerationRow[] => ROWS.map((r) => ({ ...r, status: 'queued' }));
const PARALLEL = 3;

/**
 * The run live: Generate writes three rows at a time (the carafe fails the first time), Pause lets the rows that write
 * finish and starts no new ones, Cancel skips the rest, review keeps or drops each row, Apply saves and Undo goes back.
 */
@Component({
  selector: 'ds-live-bulk-generation',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsBulkGeneration],
  styles: ':host { display: contents; }',
  template: `<section dsBulkGeneration [status]="status()" title="Product descriptions" [meta]="meta()" [rows]="rows()" [visible]="visible()" [costPerRow]="0.02" [eta]="eta()" [rowSets]="rowSets" rowSet="selected" [targets]="targets" target="description" [(instruction)]="instruction" [columns]="columns" estimate="${ESTIMATE}" [(dropped)]="dropped" [appliedMeta]="appliedMeta()" [labels]="labels" (tryAgain)="rows.set(fresh())" (generate)="generate()" (pause)="status.set('paused')" (resume)="status.set('running')" (cancel)="cancel()" (retry)="retry($event)" (retryFailed)="retryFailed()" (apply)="status.set('applied')" (discard)="discard()" (undo)="status.set('review')"></section>`,
})
class LiveBulkGeneration {
  protected readonly rowSets = ROW_SETS;
  protected readonly targets = TARGETS;
  protected readonly columns = COLUMNS;
  protected readonly labels = LABELS;
  protected readonly fresh = fresh;
  protected readonly status = signal<BulkGenerationStatus>('setup');
  protected readonly rows = signal<BulkGenerationRow[]>(fresh());
  protected readonly instruction = signal(INSTRUCTION);
  protected readonly dropped = signal<string[]>([]);
  private readonly seconds = signal(0);
  private readonly failedOnce = new Set<string>();

  protected readonly meta = computed(() => (this.status() === 'setup' ? 'New bulk run · 40 products selected in Catalogue' : META));
  private readonly done = computed(() => this.rows().filter((r) => r.status === 'done').length);
  protected readonly eta = computed(() => (this.status() === 'paused' ? 'paused' : `about ${Math.max(1, Math.round((this.rows().length - this.done()) * 0.7))} s left`));
  protected readonly appliedMeta = computed(() => {
    const s = this.seconds();
    const minutes = Math.floor(s / 60);
    return `$${(this.done() * 0.02).toFixed(2)} · ${minutes ? `${minutes} min ` : ''}${Math.round(s % 60)} s`;
  });
  protected readonly visible = computed(() => {
    const rows = this.rows();
    const status = this.status();
    if (status === 'setup') return PREVIEW;
    if (status === 'review') return [...PREVIEW, ...rows.filter((r) => r.status === 'failed').map((r) => r.id)].filter((id, i, all) => all.indexOf(id) === i);
    const writing = rows.filter((r) => r.status === 'running' || r.status === 'failed').map((r) => r.id);
    const done = rows.filter((r) => r.status === 'done').map((r) => r.id);
    return [...done.slice(-Math.max(1, 4 - writing.length)), ...writing].slice(0, 4).filter((id, i, all) => all.indexOf(id) === i);
  });

  constructor() {
    effect((onCleanup) => {
      const status = this.status();
      if (status !== 'running' && status !== 'paused') return;
      const timer = setInterval(() => this.tick(status), 400);
      onCleanup(() => clearInterval(timer));
    });
    // Once nothing writes or waits, the run goes to review.
    effect(() => {
      if (this.status() === 'running' && this.rows().every((r) => r.status === 'done' || r.status === 'failed')) this.status.set('review');
    });
  }

  private tick(status: BulkGenerationStatus) {
    if (status === 'running') this.seconds.update((s) => s + 0.4);
    this.rows.update((list) => {
      let next = list.map((row, i): BulkGenerationRow => {
        if (row.status !== 'running') return row;
        const full = ROWS[i].after ?? '';
        const words = (row.after ?? '').split(' ').filter(Boolean).length;
        if (row.id === 'p19' && !this.failedOnce.has(row.id) && words >= 2) {
          this.failedOnce.add(row.id);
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
  }

  protected generate() {
    this.failedOnce.clear();
    this.seconds.set(0);
    this.rows.set(fresh());
    this.dropped.set([]);
    this.status.set('running');
  }

  protected cancel() {
    this.rows.update((list) => list.map((r) => (r.status === 'running' || r.status === 'queued' ? { ...r, status: 'queued', after: undefined } : r)));
    this.status.set('review');
  }

  protected retry(id: string) {
    this.rows.update((list) => list.map((r) => (r.id === id ? { ...r, status: 'queued', error: undefined } : r)));
    this.status.set('running');
  }

  protected retryFailed() {
    this.rows.update((list) => list.map((r) => (r.status === 'failed' ? { ...r, status: 'queued', error: undefined } : r)));
    this.status.set('running');
  }

  protected discard() {
    this.rows.set(fresh());
    this.status.set('setup');
  }
}

const meta: Meta = {
  title: 'Patterns/Bulk Generation',
  decorators: [moduleMetadata({ imports: [DsBulkGeneration, LiveBulkGeneration] })],
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Bulk Generation** ([open in Figma](${FIGMA_URL})): AI writes one field for many rows at once, on a native \`<section dsBulkGeneration>\`, and people check it before anything is saved.

**dsBulkGeneration** takes a \`status\` (\`setup\`, \`running\`, \`paused\`, \`review\` or \`applied\`) and every row of the run in \`rows\` (\`id\`, \`name\`, \`meta\`, \`before\`, \`after\`, \`status\`: \`queued\`, \`running\`, \`done\` or \`failed\`, with an \`error\`); \`visible\` picks the rows listed. Set up picks the rows (\`rowSets\`, \`[(rowSet)]\`), the field (\`targets\`, \`[(target)]\`) and the \`[(instruction)]\`, whose {Column} marks show in violet; Insert a column (\`columns\`) puts a mark at the caret; Try again (\`(tryAgain)\`) and Generate (\`(generate)\`). While it runs: counts, cost (\`costPerRow\`), \`eta\`, a map with a tile per row, Pause (\`(pause)\`), Resume (\`(resume)\`), Cancel (\`(cancel)\`) and Retry (\`(retry)\`). Review keeps every done row until it is dropped (\`[(dropped)]\`); Apply (\`(apply)\`) gets the kept ids, Discard all (\`(discard)\`), Retry N failed (\`(retryFailed)\`). Applied counts what was saved (\`appliedMeta\`) with Undo (\`(undo)\`).

**When to use:** filling or rewriting one field for tens or hundreds of rows, where people need to see the instruction work before it runs and keep or drop what it wrote.
**When not to use:** one row at a time (use AI Column or Writing Assistant), or edits that can't be checked before they are saved.`,
      },
    },
  },
};

export default meta;

/** Generate writes three rows at a time; Pause, Resume, Cancel, Retry, Keep all, Apply and Undo work; Insert a column adds a mark. */
export const Playground: StoryObj = {
  render: () => ({ template: '<ds-live-bulk-generation />' }),
};

/** Figma's Set up: rows, the field, the instruction with {Column} marks, a preview on 3 rows and Generate 40. */
export const SetUp: StoryObj = {
  name: 'Set up',
  render: () => ({ props, template: bulk('setup') }),
};

/** Figma's Write into: the fields it can write into; Price is disabled. */
export const WriteInto: StoryObj = {
  render: () => ({ props, template: `<div style="min-height: 740px;">${bulk('write-into')}</div>` }),
};

/** Figma's Running: counts, the row map, a row that writes and one that failed. */
export const Running: StoryObj = {
  render: () => ({ props, template: bulk('running') }),
};

/** Figma's Paused: the rows that were writing finished; nothing new starts. */
export const Paused: StoryObj = {
  render: () => ({ props, template: bulk('paused') }),
};

/** Figma's Review: every done row kept but one; Apply 38. */
export const Review: StoryObj = {
  render: () => ({ props, template: bulk('review') }),
};

/** Figma's Applied: what was saved, what kept its old text, Undo. */
export const Applied: StoryObj = {
  render: () => ({ props, template: bulk('applied') }),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => {
    const scheme = (name: string) =>
      `<div data-ds-brand="theme-1" data-ds-scheme="${name}" style="background: var(--ds-background); padding: 24px; display: grid; grid-template-columns: 560px 560px; gap: 40px; align-items: start;">${bulk('running')}${bulk('review')}</div>`;
    return { props, template: `<div style="display: grid;">${scheme('light')}${scheme('dark')}</div>` };
  },
};
