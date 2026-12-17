import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input, model, signal } from '@angular/core';
import { billingDiscount, billingMissing, billingTotals, formatBillingAmount, type BillingRepeat, type BillingTiming } from '@helloantek/ds-core';
import { DsButton } from '../button/button';
import { DsDatePicker } from '../date-picker/date-picker';
import { DsDropdownMenu, DsDropdownMenuRadioGroup, DsDropdownMenuRadioItem, DsDropdownMenuTrigger } from '../dropdown-menu/dropdown-menu';
import { uniqueId } from '../internal/ids';
import { riAddLineLead, riArrowDownSLineTrail, riArrowRightLine, riBankCardLineLead, riRefreshLineLead, riStackLineLead } from '../internal/remix';
import { DsSelect } from '../select/select';
import { DsLeadingIcon, DsTrailingIcon } from '../slots/slots';

// Styles live in @helloantek/ds-css (classes ds-billing-schedule*); this component renders ds-react's BillingSchedule markup.

export type { BillingRepeat, BillingTiming };

/** A line of the phase: a product, a discount on one product, or the minimum the phase is billed. */
export interface BillingLine {
  id: string;
  kind: 'product' | 'discount' | 'minimum';
  name: string;
  /** The line under the name: "25 seats". A discount's is written from its numbers. */
  note?: string;
  /** A product's price per `repeat` (`null` or 0: missing); a minimum's amount. */
  price?: number | null;
  repeat?: BillingRepeat;
  timing?: BillingTiming;
  metered?: boolean;
  /** A discount: `percent` off the product `target` for its first `months`. */
  percent?: number;
  target?: string;
  months?: number;
}

/** A length the Duration select offers: "12 months" (12), "Milestone" (`null`). */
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
  billing: string;
  per: Record<'once' | 'month', string>;
  total: string;
  metered: string;
  months: (months: number) => string;
  discountNote: (percent: number, product: string, months: number) => string;
  discount: string;
  minimum: string;
  minimumNote: string;
  newProduct: string;
  missing: string;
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

const dateText = (d: Date) => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
const parseText = (text: string) => {
  const d = new Date(text);
  return Number.isNaN(d.getTime()) ? null : d;
};

let added = 0;
const newId = (kind: string) => `${kind}-${Date.now().toString(36)}-${++added}`;

/** A chip's menu: its name, its value and the choices, as the template shows them. */
interface ChoiceView {
  label: string;
  value: string;
  text: string;
  options: { value: string; text: string }[];
}

/**
 * Figma pattern "Billing Schedule" (`<section dsBillingSchedule>`): one billing phase put together in a card. When it
 * starts and how long it runs; the products with how often they repeat, their price and when they are billed; then an
 * optional discount and a minimum, with the first invoice and the phase total updating live. A missing price is
 * flagged on its row (a field to type it in) and keeps the totals empty; a metered product makes the total a floor.
 *
 *     <section dsBillingSchedule phase="Year one" [(start)]="start" [durations]="durations" [(duration)]="duration" [(lines)]="lines"></section>
 */
@Component({
  selector: 'section[dsBillingSchedule]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgTemplateOutlet, DsButton, DsDatePicker, DsDropdownMenu, DsDropdownMenuRadioGroup, DsDropdownMenuRadioItem, DsDropdownMenuTrigger, DsLeadingIcon, DsSelect, DsTrailingIcon],
  host: {
    class: 'ds-billing-schedule',
    '[attr.aria-labelledby]': 'id + "-title"',
    '[attr.phase]': 'null',
    '[attr.start]': 'null',
    '[attr.durations]': 'null',
    '[attr.duration]': 'null',
    '[attr.lines]': 'null',
    '[attr.format]': 'null',
    '[attr.formatDate]': 'null',
    '[attr.labels]': 'null',
  },
  template: `
    <ng-template #choice let-c>
      <div dsDropdownMenu [aria-label]="c.label">
        @if (c.icon) {
          <button dsButton dsDropdownMenuTrigger variant="ghost" size="xs" class="ds-billing-schedule__chip" [attr.aria-label]="c.label + ': ' + c.text">${riRefreshLineLead}{{ c.text }}${riArrowDownSLineTrail}</button>
        } @else {
          <button dsButton dsDropdownMenuTrigger variant="ghost" size="xs" class="ds-billing-schedule__chip" [attr.aria-label]="c.label + ': ' + c.text">{{ c.text }}${riArrowDownSLineTrail}</button>
        }
        <div dsDropdownMenuRadioGroup [value]="c.value" (valueChange)="c.pick($event)">
          @for (o of c.options; track o.value) {
            <div dsDropdownMenuRadioItem [value]="o.value">{{ o.text }}</div>
          }
        </div>
      </div>
    </ng-template>
    <header class="ds-billing-schedule__header">
      <h3 class="ds-billing-schedule__title" [id]="id + '-title'">{{ t().title }}</h3>
      <p class="ds-billing-schedule__phase">
        <strong>{{ phase() }}</strong><span aria-hidden="true">·</span>
        @if (start()) {
          <span>{{ formatDate()(start()!) }}</span>
        }
        <span class="ds-billing-schedule__arrow" aria-hidden="true">${riArrowRightLine}</span><span>{{ current()?.label }}</span>
      </p>
    </header>
    <div class="ds-billing-schedule__fields">
      <div class="ds-billing-schedule__field">
        <label class="ds-billing-schedule__label" [attr.for]="id + '-start'">{{ t().startDate }}</label>
        <div dsDatePicker [id]="id + '-start'" input fullWidth [value]="start()" [format]="formatDate()" [parse]="parse" (valueChange)="setStart($event)"></div>
      </div>
      <div class="ds-billing-schedule__field">
        <span class="ds-billing-schedule__label" [id]="id + '-duration'">{{ t().duration }}</span>
        <ds-select [aria-labelledby]="id + '-duration'" [options]="durationOptions()" [value]="currentValue()" (valueChange)="setDuration($event)" />
      </div>
    </div>
    <div class="ds-billing-schedule__columns" aria-hidden="true">
      <span>{{ t().name }}</span><span>{{ t().repeats }}</span><span>{{ t().price }}</span>
    </div>
    <ul class="ds-billing-schedule__lines">
      @for (row of rows(); track row.line.id) {
        <li [attr.data-line]="row.line.id" [class]="row.cls">
          <div class="ds-billing-schedule__name">
            <span class="ds-billing-schedule__line-title">{{ row.line.name }}</span>
            @if (row.note) {
              <span class="ds-billing-schedule__note">{{ row.note }}</span>
            }
          </div>
          <div class="ds-billing-schedule__repeats">
            <ng-container [ngTemplateOutlet]="choice" [ngTemplateOutletContext]="{ $implicit: row.repeats }" />
          </div>
          <div class="ds-billing-schedule__price">
            <p class="ds-billing-schedule__amount">
              @if (row.line.kind === 'discount') {
                <strong>{{ row.amount }}</strong><span>{{ t().total }}</span>
              } @else if (row.line.metered) {
                <strong>{{ t().metered }}</strong>
              } @else if (row.missing) {
                <label class="ds-billing-schedule__price-field">
                  <span aria-hidden="true">$</span>
                  <input
                    inputmode="decimal"
                    placeholder="0.00"
                    [attr.aria-label]="t().priceOf(row.line.name)"
                    aria-invalid="true"
                    [attr.aria-describedby]="id + '-' + row.line.id + '-missing'"
                    [value]="drafts()[row.line.id] ?? ''"
                    (input)="draft(row.line.id, $any($event.target).value)"
                    (blur)="commitPrice(row.line)"
                    (keydown)="priceKey($event, row.line)"
                  />
                </label>
                <span>/ {{ row.per }}</span>
              } @else {
                <strong>{{ row.amount }}</strong><span>/ {{ row.per }}</span>
              }
            </p>
            @if (row.missing) {
              <span class="ds-billing-schedule__missing" [id]="id + '-' + row.line.id + '-missing'">{{ t().missing }}</span>
            }
            @if (row.timing) {
              <ng-container [ngTemplateOutlet]="choice" [ngTemplateOutletContext]="{ $implicit: row.timing }" />
            }
          </div>
        </li>
      }
    </ul>
    <div class="ds-billing-schedule__add">
      <button dsButton variant="outline" size="sm" (click)="addProduct()">${riAddLineLead}{{ t().addProduct }}</button>
      <span class="ds-billing-schedule__spacer"></span>
      @if (!hasDiscount() && target()) {
        <button dsButton variant="outline" size="sm" (click)="addDiscount()">${riBankCardLineLead}{{ t().addDiscount }}</button>
      }
      @if (!hasMinimum()) {
        <button dsButton variant="outline" size="sm" (click)="addMinimum()">${riStackLineLead}{{ t().addMinimum }}</button>
      }
    </div>
    <footer class="ds-billing-schedule__totals" aria-live="polite">
      <p>
        <span>{{ t().firstInvoice }}</span><strong [attr.class]="totals().firstInvoice === null ? 'ds-billing-schedule__empty' : null">{{ firstInvoice() }}</strong>
      </p>
      <p>
        <span>{{ t().phaseTotal }}</span><strong [attr.class]="totals().phaseTotal === null ? 'ds-billing-schedule__empty' : null">{{ phaseTotal() }}</strong>
      </p>
    </footer>
  `,
})
export class DsBillingSchedule {
  /** The phase: "Year one". */
  readonly phase = input.required<string>();
  /** When it starts (two-way bindable). */
  readonly start = model<Date | null>(null);
  /** The lengths offered, and the one chosen (two-way bindable; the first by default). */
  readonly durations = input.required<BillingDuration[]>();
  readonly duration = model<string | null>(null);
  /** The lines (two-way bindable). */
  readonly lines = model<BillingLine[]>([]);
  /** Writes an amount ("$4,999.00"). */
  readonly format = input<(value: number) => string>(formatBillingAmount);
  /** Writes the start date ("1 Jan 2026"). */
  readonly formatDate = input<(date: Date) => string>(dateText);
  readonly labels = input<Partial<BillingScheduleLabels>>({});

  protected readonly id = uniqueId('ds-billing-schedule');
  protected readonly parse = parseText;
  protected readonly drafts = signal<Record<string, string>>({});
  protected readonly t = computed<BillingScheduleLabels>(() => ({ ...LABELS, ...this.labels() }));
  protected readonly currentValue = computed(() => this.duration() ?? this.durations()[0]?.value ?? '');
  protected readonly current = computed(() => this.durations().find((d) => d.value === this.currentValue()) ?? this.durations()[0]);
  protected readonly months = computed(() => this.current()?.months ?? null);
  protected readonly durationOptions = computed(() => this.durations().map((d) => ({ value: d.value, label: d.label })));
  protected readonly totals = computed(() => billingTotals(this.lines(), this.months()));
  protected readonly firstInvoice = computed(() => (this.totals().firstInvoice === null ? '—' : this.format()(this.totals().firstInvoice!)));
  protected readonly phaseTotal = computed(() => {
    const totals = this.totals();
    return totals.phaseTotal === null ? '—' : `${totals.atLeast ? '≥ ' : ''}${this.format()(totals.phaseTotal)}`;
  });
  protected readonly hasDiscount = computed(() => this.lines().some((l) => l.kind === 'discount'));
  protected readonly hasMinimum = computed(() => this.lines().some((l) => l.kind === 'minimum'));
  protected readonly target = computed(() => {
    const products = this.lines().filter((l) => l.kind === 'product');
    return products.find((p) => p.repeat === 'month' && !p.metered) ?? products.find((p) => !p.metered);
  });
  protected readonly rows = computed(() => {
    const t = this.t();
    const lines = this.lines();
    const months = this.months();
    const format = this.format();
    const per = (l: BillingLine) => (l.repeat === 'once' ? t.per.once : l.repeat === 'month' ? t.per.month : (this.current()?.per ?? 'phase'));
    return lines.map((line) => {
      const missing = billingMissing(line);
      const of = lines.find((l) => l.id === line.target);
      const note = line.kind === 'discount' ? t.discountNote(line.percent ?? 0, of?.name ?? '', line.months ?? months ?? 1) : line.note;
      const repeats: ChoiceView & { icon: boolean; pick: (v: string | null) => void } =
        line.kind === 'discount'
          ? this.choice(t.repeats, String(line.months ?? months ?? 1), DISCOUNT_MONTHS.filter((m) => months === null || m <= months).map((m) => ({ value: String(m), text: t.months(m) })), true, (v) => this.update(line.id, { months: Number(v) }))
          : this.choice(t.repeats, line.repeat ?? 'once', (line.kind === 'minimum' ? (['phase', 'month'] as BillingRepeat[]) : REPEATS).map((r) => ({ value: r, text: t.repeat[r] })), true, (v) => this.update(line.id, { repeat: v as BillingRepeat }));
      const timing = line.kind === 'product' && !missing ? this.choice(t.billing, line.timing ?? 'advance', TIMINGS.map((v) => ({ value: v, text: t.timing[v] })), false, (v) => this.update(line.id, { timing: v as BillingTiming })) : null;
      return {
        line,
        note,
        missing,
        per: per(line),
        amount: line.kind === 'discount' ? format(-billingDiscount(line, lines, months)) : format(line.price ?? 0),
        cls: ['ds-billing-schedule__line', `ds-billing-schedule__line--${line.kind}`, missing && 'ds-billing-schedule__line--missing'].filter(Boolean).join(' '),
        repeats,
        timing,
      };
    });
  });

  private choice(label: string, value: string, options: { value: string; text: string }[], icon: boolean, pick: (v: string) => void) {
    return { label, value, text: options.find((o) => o.value === value)?.text ?? value, options, icon, pick: (v: string | null) => v && pick(v) };
  }

  private update(lineId: string, patch: Partial<BillingLine>) {
    this.lines.set(this.lines().map((l) => (l.id === lineId ? { ...l, ...patch } : l)));
  }

  protected setStart(next: unknown) {
    this.start.set(next instanceof Date ? next : null);
  }

  protected setDuration(next: string | string[] | null) {
    if (typeof next === 'string') this.duration.set(next);
  }

  protected draft(lineId: string, value: string) {
    this.drafts.set({ ...this.drafts(), [lineId]: value });
  }

  private dropDraft(lineId: string) {
    const { [lineId]: _, ...rest } = this.drafts();
    this.drafts.set(rest);
  }

  protected commitPrice(line: BillingLine) {
    const text = this.drafts()[line.id];
    if (text === undefined) return;
    const value = Number.parseFloat(text.replace(/[^0-9.]/g, ''));
    this.dropDraft(line.id);
    if (Number.isFinite(value) && value > 0) this.update(line.id, { price: value });
  }

  protected priceKey(event: KeyboardEvent, line: BillingLine) {
    if (event.key === 'Enter') this.commitPrice(line);
    if (event.key === 'Escape') this.dropDraft(line.id);
  }

  protected addProduct() {
    const lines = this.lines();
    const t = this.t();
    this.lines.set([...lines.filter((l) => l.kind === 'product'), { id: newId('product'), kind: 'product', name: t.newProduct, price: null, repeat: 'month', timing: 'advance' }, ...lines.filter((l) => l.kind !== 'product')]);
  }

  protected addDiscount() {
    const target = this.target();
    if (!target) return;
    const lines = this.lines();
    const discount: BillingLine = { id: newId('discount'), kind: 'discount', name: this.t().discount, percent: 10, target: target.id, months: Math.min(6, this.months() ?? 1) };
    const at = lines.findIndex((l) => l.kind === 'minimum');
    this.lines.set(at < 0 ? [...lines, discount] : [...lines.slice(0, at), discount, ...lines.slice(at)]);
  }

  protected addMinimum() {
    const t = this.t();
    this.lines.set([...this.lines(), { id: newId('minimum'), kind: 'minimum', name: t.minimum, note: t.minimumNote, price: Math.max(1000, Math.ceil((this.totals().phaseTotal ?? 0) / 1000) * 1000), repeat: 'phase' }]);
  }
}
