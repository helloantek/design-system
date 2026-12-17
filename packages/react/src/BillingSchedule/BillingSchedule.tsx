import { billingDiscount, billingMissing, billingTotals, formatBillingAmount, type BillingRepeat, type BillingTiming } from '@helloantek/ds-core';
import { RiAddLine, RiArrowDownSLine, RiArrowRightLine, RiBankCardLine, RiRefreshLine, RiStackLine } from '@remixicon/react';
import { useId, useState, type KeyboardEvent } from 'react';
import { Button } from '../Button';
import { DatePicker } from '../DatePicker';
import { DropdownMenu, DropdownMenuRadioGroup, DropdownMenuRadioItem } from '../DropdownMenu';
import { Select } from '../Select';

// Styles live in @helloantek/ds-css (classes ds-billing-schedule*); this component only renders the markup.

export type { BillingRepeat, BillingTiming };

/** A line of the phase: a product, a discount on one product, or the minimum the phase is billed. */
export interface BillingLine {
  id: string;
  kind: 'product' | 'discount' | 'minimum';
  /** "Platform", "Discount", "Minimum". */
  name: string;
  /** The line under the name: "25 seats", "$0.002 per call". A discount's is written from its numbers. */
  note?: string;
  /** A product's price per `repeat` (`null` or 0: missing); a minimum's amount. */
  price?: number | null;
  /** Products and the minimum: once, every month or per phase. */
  repeat?: BillingRepeat;
  /** Products: billed in advance (default) or in arrears. */
  timing?: BillingTiming;
  /** Products priced by use: "Metered" instead of a price. */
  metered?: boolean;
  /** A discount: `percent` off the product `target` for its first `months`. */
  percent?: number;
  target?: string;
  months?: number;
}

/** A length the Duration select offers: "12 months" (12), "Milestone" (`null`: until a milestone, one period). */
export interface BillingDuration {
  value: string;
  label: string;
  months: number | null;
  /** How a per-phase price reads: "year" for 12 months (default "phase"). */
  per?: string;
}

export interface BillingScheduleLabels {
  title: string;
  startDate: string;
  duration: string;
  name: string;
  repeats: string;
  price: string;
  repeat: Record<BillingRepeat, string>;
  timing: Record<BillingTiming, string>;
  /** The billing chip's name. */
  billing: string;
  per: Record<'once' | 'month', string>;
  total: string;
  metered: string;
  /** "6 months" on a discount's chip. */
  months: (months: number) => string;
  /** A discount's note: "10% off Platform, first 6 months". */
  discountNote: (percent: number, product: string, months: number) => string;
  discount: string;
  minimum: string;
  minimumNote: string;
  newProduct: string;
  missing: string;
  /** The price field of a product without one. */
  priceOf: (product: string) => string;
  addProduct: string;
  addDiscount: string;
  addMinimum: string;
  firstInvoice: string;
  phaseTotal: string;
}

const LABELS: BillingScheduleLabels = {
  title: 'Create a billing schedule',
  startDate: 'Start date',
  duration: 'Duration',
  name: 'Name',
  repeats: 'Repeats',
  price: 'Price',
  repeat: { once: 'Once', month: 'Every month', phase: 'Per phase' },
  timing: { advance: 'Billed in advance', arrears: 'Billed in arrears' },
  billing: 'Billing',
  per: { once: 'once', month: 'month' },
  total: 'total',
  metered: 'Metered',
  months: (months) => `${months} ${months === 1 ? 'month' : 'months'}`,
  discountNote: (percent, product, months) => `${percent}% off ${product}, first ${months} ${months === 1 ? 'month' : 'months'}`,
  discount: 'Discount',
  minimum: 'Minimum',
  minimumNote: 'Top-up billed at the end of the phase',
  newProduct: 'New product',
  missing: 'Add a price',
  priceOf: (product) => `Price of ${product}`,
  addProduct: 'Add product',
  addDiscount: 'Add discount',
  addMinimum: 'Add minimum',
  firstInvoice: 'First invoice',
  phaseTotal: 'Phase total',
};

const REPEATS: BillingRepeat[] = ['once', 'month', 'phase'];
const TIMINGS: BillingTiming[] = ['advance', 'arrears'];
const DISCOUNT_MONTHS = [1, 3, 6, 12];

export interface BillingScheduleProps {
  /** The phase: "Year one". */
  phase: string;
  /** When it starts (controlled); `defaultStart` uncontrolled. */
  start?: Date | null;
  defaultStart?: Date | null;
  onStartChange?: (start: Date | null) => void;
  /** The lengths offered, and the one chosen (controlled or `defaultDuration`). */
  durations: BillingDuration[];
  duration?: string;
  defaultDuration?: string;
  onDurationChange?: (duration: string) => void;
  /** The lines (controlled); `defaultLines` uncontrolled. */
  lines?: BillingLine[];
  defaultLines?: BillingLine[];
  onLinesChange?: (lines: BillingLine[]) => void;
  /** Writes an amount ("$4,999.00"). */
  format?: (value: number) => string;
  /** Writes the start date ("1 Jan 2026"). */
  formatDate?: (date: Date) => string;
  labels?: Partial<BillingScheduleLabels>;
  className?: string;
}

const dateText = (d: Date) => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

let added = 0;
const newId = (kind: string) => `${kind}-${Date.now().toString(36)}-${++added}`;

/** A ghost chip that opens a short menu of choices (Repeats, timing). */
function Choice<T extends string | number>({ label, value, options, text, onPick, icon = true }: { label: string; value: T; options: T[]; text: (v: T) => string; onPick: (v: T) => void; icon?: boolean }) {
  return (
    <DropdownMenu
      trigger={
        <Button variant="ghost" size="xs" className="ds-billing-schedule__chip" leadingIcon={icon ? <RiRefreshLine /> : undefined} trailingIcon={<RiArrowDownSLine />} aria-label={`${label}: ${text(value)}`}>
          {text(value)}
        </Button>
      }
      aria-label={label}
    >
      <DropdownMenuRadioGroup value={String(value)} onValueChange={(v) => onPick(options.find((o) => String(o) === v) as T)}>
        {options.map((o) => (
          <DropdownMenuRadioItem key={String(o)} value={String(o)}>
            {text(o)}
          </DropdownMenuRadioItem>
        ))}
      </DropdownMenuRadioGroup>
    </DropdownMenu>
  );
}

/**
 * Figma pattern "Billing Schedule": one billing phase put together in a card. When it starts and how long it runs;
 * the products with how often they repeat, their price and when they are billed; then an optional discount and a
 * minimum, with the first invoice and the phase total updating live. A missing price is flagged on its row (a field to
 * type it in) and keeps the totals empty; a metered product makes the total a floor ("≥").
 */
export function BillingSchedule({
  phase,
  start: startProp,
  defaultStart = null,
  onStartChange,
  durations,
  duration: durationProp,
  defaultDuration,
  onDurationChange,
  lines: linesProp,
  defaultLines = [],
  onLinesChange,
  format = formatBillingAmount,
  formatDate = dateText,
  labels,
  className,
}: BillingScheduleProps) {
  const t = { ...LABELS, ...labels };
  const id = useId();
  const [startState, setStartState] = useState(defaultStart);
  const start = startProp === undefined ? startState : startProp;
  const [durationState, setDurationState] = useState(defaultDuration ?? durations[0]?.value ?? '');
  const durationValue = durationProp ?? durationState;
  const duration = durations.find((d) => d.value === durationValue) ?? durations[0];
  const months = duration?.months ?? null;
  const [linesState, setLinesState] = useState(defaultLines);
  const lines = linesProp ?? linesState;
  const [drafts, setDrafts] = useState<Record<string, string>>({});

  const setLines = (next: BillingLine[]) => {
    if (linesProp === undefined) setLinesState(next);
    onLinesChange?.(next);
  };
  const update = (lineId: string, patch: Partial<BillingLine>) => setLines(lines.map((l) => (l.id === lineId ? { ...l, ...patch } : l)));
  const totals = billingTotals(lines, months);
  const products = lines.filter((l) => l.kind === 'product');
  const hasDiscount = lines.some((l) => l.kind === 'discount');
  const hasMinimum = lines.some((l) => l.kind === 'minimum');
  const target = products.find((p) => p.repeat === 'month' && !p.metered) ?? products.find((p) => !p.metered);
  const per = (l: BillingLine) => (l.repeat === 'once' ? t.per.once : l.repeat === 'month' ? t.per.month : (duration?.per ?? 'phase'));

  const commitPrice = (line: BillingLine) => {
    const text = drafts[line.id];
    if (text === undefined) return;
    const value = Number.parseFloat(text.replace(/[^0-9.]/g, ''));
    setDrafts(({ [line.id]: _, ...rest }) => rest);
    if (Number.isFinite(value) && value > 0) update(line.id, { price: value });
  };
  const priceKey = (event: KeyboardEvent<HTMLInputElement>, line: BillingLine) => {
    if (event.key === 'Enter') commitPrice(line);
    if (event.key === 'Escape') setDrafts(({ [line.id]: _, ...rest }) => rest);
  };

  const addProduct = () => setLines([...lines.filter((l) => l.kind === 'product'), { id: newId('product'), kind: 'product', name: t.newProduct, price: null, repeat: 'month', timing: 'advance' }, ...lines.filter((l) => l.kind !== 'product')]);
  const addDiscount = () => {
    if (!target) return;
    const discount: BillingLine = { id: newId('discount'), kind: 'discount', name: t.discount, percent: 10, target: target.id, months: Math.min(6, months ?? 1) };
    const at = lines.findIndex((l) => l.kind === 'minimum');
    setLines(at < 0 ? [...lines, discount] : [...lines.slice(0, at), discount, ...lines.slice(at)]);
  };
  const addMinimum = () => setLines([...lines, { id: newId('minimum'), kind: 'minimum', name: t.minimum, note: t.minimumNote, price: Math.max(1000, Math.ceil((totals.phaseTotal ?? 0) / 1000) * 1000), repeat: 'phase' }]);

  return (
    <section className={['ds-billing-schedule', className].filter(Boolean).join(' ')} aria-labelledby={`${id}-title`}>
      <header className="ds-billing-schedule__header">
        <h3 className="ds-billing-schedule__title" id={`${id}-title`}>
          {t.title}
        </h3>
        <p className="ds-billing-schedule__phase">
          <strong>{phase}</strong>
          <span aria-hidden="true">·</span>
          {start && <span>{formatDate(start)}</span>}
          <span className="ds-billing-schedule__arrow" aria-hidden="true">
            <RiArrowRightLine />
          </span>
          <span>{duration?.label}</span>
        </p>
      </header>
      <div className="ds-billing-schedule__fields">
        <div className="ds-billing-schedule__field">
          <label className="ds-billing-schedule__label" htmlFor={`${id}-start`}>
            {t.startDate}
          </label>
          <DatePicker
            id={`${id}-start`}
            input
            fullWidth
            value={start}
            format={formatDate}
            parse={(text) => {
              const d = new Date(text);
              return Number.isNaN(d.getTime()) ? null : d;
            }}
            onValueChange={(next) => {
              if (startProp === undefined) setStartState(next);
              onStartChange?.(next);
            }}
          />
        </div>
        <div className="ds-billing-schedule__field">
          <span className="ds-billing-schedule__label" id={`${id}-duration`}>
            {t.duration}
          </span>
          <Select
            aria-labelledby={`${id}-duration`}
            options={durations.map((d) => ({ value: d.value, label: d.label }))}
            value={durationValue}
            onValueChange={(next) => {
              if (durationProp === undefined) setDurationState(next);
              onDurationChange?.(next);
            }}
          />
        </div>
      </div>
      <div className="ds-billing-schedule__columns" aria-hidden="true">
        <span>{t.name}</span>
        <span>{t.repeats}</span>
        <span>{t.price}</span>
      </div>
      <ul className="ds-billing-schedule__lines">
        {lines.map((line) => {
          const missing = billingMissing(line);
          const of = lines.find((l) => l.id === line.target);
          const note = line.kind === 'discount' ? t.discountNote(line.percent ?? 0, of?.name ?? '', line.months ?? months ?? 1) : line.note;
          return (
            <li key={line.id} data-line={line.id} className={['ds-billing-schedule__line', `ds-billing-schedule__line--${line.kind}`, missing && 'ds-billing-schedule__line--missing'].filter(Boolean).join(' ')}>
              <div className="ds-billing-schedule__name">
                <span className="ds-billing-schedule__line-title">{line.name}</span>
                {note && <span className="ds-billing-schedule__note">{note}</span>}
              </div>
              <div className="ds-billing-schedule__repeats">
                {line.kind === 'discount' ? (
                  <Choice label={t.repeats} value={line.months ?? months ?? 1} options={DISCOUNT_MONTHS.filter((m) => months === null || m <= months)} text={t.months} onPick={(m) => update(line.id, { months: m })} />
                ) : (
                  <Choice label={t.repeats} value={line.repeat ?? 'once'} options={line.kind === 'minimum' ? (['phase', 'month'] as BillingRepeat[]) : REPEATS} text={(r) => t.repeat[r]} onPick={(r) => update(line.id, { repeat: r })} />
                )}
              </div>
              <div className="ds-billing-schedule__price">
                <p className="ds-billing-schedule__amount">
                  {line.kind === 'discount' ? (
                    <>
                      <strong>{format(-billingDiscount(line, lines, months))}</strong>
                      <span>{t.total}</span>
                    </>
                  ) : line.metered ? (
                    <strong>{t.metered}</strong>
                  ) : missing ? (
                    <>
                      <label className="ds-billing-schedule__price-field">
                        <span aria-hidden="true">$</span>
                        <input
                          inputMode="decimal"
                          placeholder="0.00"
                          aria-label={t.priceOf(line.name)}
                          aria-invalid="true"
                          aria-describedby={`${id}-${line.id}-missing`}
                          value={drafts[line.id] ?? ''}
                          onChange={(event) => setDrafts({ ...drafts, [line.id]: event.target.value })}
                          onBlur={() => commitPrice(line)}
                          onKeyDown={(event) => priceKey(event, line)}
                        />
                      </label>
                      <span>/ {per(line)}</span>
                    </>
                  ) : (
                    <>
                      <strong>{format(line.price ?? 0)}</strong>
                      <span>/ {per(line)}</span>
                    </>
                  )}
                </p>
                {missing && (
                  <span className="ds-billing-schedule__missing" id={`${id}-${line.id}-missing`}>
                    {t.missing}
                  </span>
                )}
                {line.kind === 'product' && !missing && (
                  <Choice label={t.billing} value={line.timing ?? 'advance'} options={TIMINGS} text={(v) => t.timing[v]} onPick={(v) => update(line.id, { timing: v })} icon={false} />
                )}
              </div>
            </li>
          );
        })}
      </ul>
      <div className="ds-billing-schedule__add">
        <Button variant="outline" size="sm" leadingIcon={<RiAddLine />} onClick={addProduct}>
          {t.addProduct}
        </Button>
        <span className="ds-billing-schedule__spacer" />
        {!hasDiscount && target && (
          <Button variant="outline" size="sm" leadingIcon={<RiBankCardLine />} onClick={addDiscount}>
            {t.addDiscount}
          </Button>
        )}
        {!hasMinimum && (
          <Button variant="outline" size="sm" leadingIcon={<RiStackLine />} onClick={addMinimum}>
            {t.addMinimum}
          </Button>
        )}
      </div>
      <footer className="ds-billing-schedule__totals" aria-live="polite">
        <p>
          <span>{t.firstInvoice}</span>
          <strong className={totals.firstInvoice === null ? 'ds-billing-schedule__empty' : undefined}>{totals.firstInvoice === null ? '—' : format(totals.firstInvoice)}</strong>
        </p>
        <p>
          <span>{t.phaseTotal}</span>
          <strong className={totals.phaseTotal === null ? 'ds-billing-schedule__empty' : undefined}>
            {totals.phaseTotal === null ? '—' : `${totals.atLeast ? '≥ ' : ''}${format(totals.phaseTotal)}`}
          </strong>
        </p>
      </footer>
    </section>
  );
}
