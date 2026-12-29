// Billing Schedule (Sort UI 2.0 Patterns, 6463:7672): one billing phase. What its lines add up to: the first invoice
// and the phase total, a discount's amount, and whether a price is still missing.

/** How often a product is billed: once, every month of the phase, or once per phase. */
export type BillingRepeat = 'once' | 'month' | 'phase';

/** Billed at the start of each period (advance) or at its end (arrears). */
export type BillingTiming = 'advance' | 'arrears';

export interface BillingLineLike {
  id: string;
  /** A product, a discount on one product, or a minimum the phase is billed at least. */
  kind: 'product' | 'discount' | 'minimum';
  /** A product's price per `repeat` (`null`: not set yet); a minimum's amount. */
  price?: number | null;
  repeat?: BillingRepeat;
  timing?: BillingTiming;
  /** Priced by use (API calls): its amount is known only at the end. */
  metered?: boolean;
  /** A discount: `percent` off the product `target`, for its first `months` (all the phase by default). */
  percent?: number;
  target?: string;
  months?: number;
}

/** A product with neither a price nor metering: it keeps the totals empty. */
export function billingMissing(line: BillingLineLike) {
  return line.kind === 'product' && !line.metered && !(typeof line.price === 'number' && line.price > 0);
}

/**
 * A discount's amount on one invoice of its target (positive), in cents as billed. `0` for a metered target: its price
 * is known only at the end, so a discount on it is left out of both totals.
 */
function discountPerPeriod(line: BillingLineLike, target: BillingLineLike | undefined) {
  if (line.kind !== 'discount' || !target || target.metered || typeof target.price !== 'number') return 0;
  return round((target.price * (line.percent ?? 0)) / 100);
}

/** A discount's amount over the phase (positive): its amount per invoice for the months it runs. */
export function billingDiscount(line: BillingLineLike, lines: readonly BillingLineLike[], months: number | null) {
  const target = lines.find((l) => l.id === line.target);
  const periods = target?.repeat === 'month' ? Math.min(line.months ?? months ?? 1, months ?? 1) : 1;
  return round(discountPerPeriod(line, target) * periods);
}

export interface BillingTotals {
  /** What the first invoice holds: everything billed in advance for the first period, less its discounts. `null` while a price is missing. */
  firstInvoice: number | null;
  /** The phase's total, at least the minimum (a monthly minimum counts once per month). `null` while a price is missing. */
  phaseTotal: number | null;
  /** The total can still grow (a metered line): read it as "at least". */
  atLeast: boolean;
}

/**
 * The first invoice and the phase total of a phase `months` long (`null`: a milestone, one period). Monthly lines
 * count once per month; one-off and per-phase lines once. Metered lines are left out and make the total a floor.
 */
export function billingTotals(lines: readonly BillingLineLike[], months: number | null): BillingTotals {
  const products = lines.filter((l) => l.kind === 'product');
  const atLeast = products.some((l) => l.metered);
  if (products.some(billingMissing)) return { firstInvoice: null, phaseTotal: null, atLeast };
  let first = 0;
  let total = 0;
  for (const l of products) {
    if (l.metered || typeof l.price !== 'number') continue;
    total += l.repeat === 'month' ? l.price * (months ?? 1) : l.price;
    if (l.timing !== 'arrears') first += l.price;
  }
  for (const l of lines) {
    if (l.kind !== 'discount') continue;
    total -= billingDiscount(l, lines, months);
    const target = products.find((p) => p.id === l.target);
    // The first invoice takes the same rounded amount as each invoice counted in the total.
    if (target && target.timing !== 'arrears') first -= discountPerPeriod(l, target);
  }
  const minimum = Math.max(0, ...lines.filter((l) => l.kind === 'minimum').map((l) => (l.price ?? 0) * (l.repeat === 'month' ? (months ?? 1) : 1)));
  return { firstInvoice: round(first), phaseTotal: round(Math.max(total, minimum)), atLeast };
}

/** An amount in dollars with cents: "$4,999.00", "−$750.00" (a true minus sign). */
export function formatBillingAmount(value: number, { currency = 'USD', locale = 'en-US' } = {}) {
  const text = new Intl.NumberFormat(locale, { style: 'currency', currency }).format(Math.abs(value));
  return value < 0 ? `−${text}` : text;
}

const round = (v: number) => Math.round(v * 100) / 100;
