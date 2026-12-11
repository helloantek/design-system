// Run maths shared by the run patterns (Trace Waterfall, Cost Waterfall): figures as the drafts write them, a time
// axis with round ticks, and the totals of a trace of nested spans.

/** Seconds as a span's time: 875 ms → "0.9s", 6.9 → "6.9s", 18 → "18s", 62 → "1m 02s". `signed` adds a +. */
export function formatSeconds(seconds: number, signed = false) {
  const s = Math.abs(seconds);
  let body: string;
  if (s < 10) body = `${(Math.round(s * 10) / 10).toFixed(1)}s`;
  else if (s < 60) body = `${Math.round(s)}s`;
  else {
    const whole = Math.round(s);
    body = `${Math.floor(whole / 60)}m ${String(whole % 60).padStart(2, '0')}s`;
  }
  return signed ? `${seconds < 0 ? '−' : '+'}${body}` : body;
}

/** Milliseconds under a second, else as `formatSeconds`: 0.875 → "875ms", 3 → "3.0s". */
export function formatDuration(seconds: number) {
  return seconds < 1 ? `${Math.round(seconds * 1000)}ms` : formatSeconds(seconds);
}

/** A count of tokens: 960 → "960", 4100 → "4.1k", 26000 → "26.0k", 104000 → "104k", 1.25M → "1.3M". */
export function formatCount(value: number) {
  const v = Math.abs(value);
  if (v >= 1_000_000) return `${(value / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
  if (v >= 100_000) return `${Math.round(value / 1000)}k`;
  if (v >= 1000) return `${(value / 1000).toFixed(1)}k`;
  return String(Math.round(value));
}

/** Dollars with cents: 0.49 → "$0.49". */
export const formatMoney = (amount: number) => `$${amount.toFixed(2)}`;

/** Steps a time axis may use, in seconds. */
const TIME_TICKS = [0.1, 0.2, 0.5, 1, 2, 5, 10, 15, 20, 30, 60, 120, 300, 600, 900, 1800, 3600];

/**
 * A time axis for `span` seconds: the smallest round tick that needs at most `count` of them, and the scale it ends
 * on (a whole number of ticks at or past the span). 62 s → ticks of 20 s on a scale of 80 s.
 */
export function timeAxis(span: number, count = 4) {
  const tick = TIME_TICKS.find((t) => span / t <= count) ?? Math.ceil(span / count / 3600) * 3600;
  return { tick, scale: Math.max(1, Math.ceil(span / tick - 1e-9)) * tick };
}

const nice = (value: number, steps: number[], up: boolean) => {
  if (value <= 0) return 1;
  const power = 10 ** Math.floor(Math.log10(value));
  const found = up ? steps.find((step) => step * power >= value - 1e-9 * power) : [...steps].reverse().find((step) => step * power <= value + 1e-9 * power);
  return Math.round((found ?? (up ? 10 : 1)) * power * 1e9) / 1e9;
};

/**
 * An axis for amounts (dollars or tokens): the scale is a round number at or past the total (0.46 → 0.5, 125k → 140k)
 * unless given, and the tick the largest round step that fits twice in it (0.2, 60k).
 */
export function amountAxis(total: number, scale?: number) {
  const end = scale ?? nice(total, [1, 1.2, 1.4, 1.5, 1.6, 2, 2.5, 3, 4, 5, 6, 8, 10], true);
  return { scale: end, tick: nice(end / 2, [1, 2, 3, 4, 5, 6, 8], false) };
}

export type CostView = 'cost' | 'tokens';

/** What the cost maths reads of a step: what it cost, its tokens in and out, and the steps it ran. */
export interface CostStepLike {
  id: string;
  cost?: number;
  tokensIn?: number;
  tokensOut?: number;
  status?: string;
  children?: CostStepLike[];
}

/** A step and everything under it: cost, tokens in and out. */
export function costSum(step: CostStepLike): { cost: number; tokensIn: number; tokensOut: number } {
  const sum = { cost: step.cost ?? 0, tokensIn: step.tokensIn ?? 0, tokensOut: step.tokensOut ?? 0 };
  for (const child of step.children ?? []) {
    const c = costSum(child);
    sum.cost += c.cost;
    sum.tokensIn += c.tokensIn;
    sum.tokensOut += c.tokensOut;
  }
  return sum;
}

/** What a step weighs in the view: dollars, or tokens in and out. */
export function costValue(step: CostStepLike, view: CostView) {
  const sum = costSum(step);
  return view === 'cost' ? sum.cost : sum.tokensIn + sum.tokensOut;
}

/** The whole run: cost, tokens in and out, and whether a step still runs or waits. */
export function costTotals(steps: CostStepLike[]) {
  const total = costSum({ id: '', children: steps });
  const busy = (step: CostStepLike): boolean => step.status === 'running' || step.status === 'waiting' || (step.children ?? []).some(busy);
  return { ...total, running: steps.some(busy) };
}

/** The top-level step that weighs most in the view (the first one on a tie). */
export function costTop(steps: CostStepLike[], view: CostView): string | undefined {
  let top: CostStepLike | undefined;
  for (const step of steps) if (!top || costValue(step, view) > costValue(top, view)) top = step;
  return top && costValue(top, view) > 0 ? top.id : undefined;
}

/**
 * The rows of a waterfall, depth first, with where each bar starts: a step starts where the one before it at its
 * level ended, a sub-step where its parent starts plus its elder siblings. Folded steps hide their sub-steps.
 */
export function costRows<T extends CostStepLike>(steps: T[], folded: readonly string[], view: CostView) {
  const rows: { step: T; depth: number; start: number; value: number }[] = [];
  const walk = (list: T[], depth: number, from: number) => {
    let at = from;
    for (const step of list) {
      const value = costValue(step, view);
      rows.push({ step, depth, start: at, value });
      if (!folded.includes(step.id) && step.children?.length) walk(step.children as T[], depth + 1, at);
      at += value;
    }
  };
  walk(steps, 0, 0);
  return rows;
}

export type TraceSpanKind = 'agent' | 'llm' | 'tool';
export type TraceSpanStatus = 'done' | 'running' | 'failed';

/** What the trace maths reads of a span: when it started (seconds into the run), how long it took, what it cost. */
export interface TraceSpanLike {
  id: string;
  kind: TraceSpanKind;
  start: number;
  /** Seconds it took; a running span runs until now. An agent without one ends with its last child. */
  duration?: number;
  status?: TraceSpanStatus;
  cost?: number;
  tokens?: number;
  children?: TraceSpanLike[];
}

/** Where a span ends, in seconds into the run: its own time, its children's, or now while it runs. */
export function traceEnd(span: TraceSpanLike, now = 0): number {
  let end = span.start + (span.duration ?? 0);
  if (span.status === 'running' && span.duration === undefined) end = Math.max(end, now);
  for (const child of span.children ?? []) end = Math.max(end, traceEnd(child, now));
  return end;
}

/** Every span under `span` (itself first), depth first. */
export function traceSpans<T extends TraceSpanLike>(span: T): T[] {
  return [span, ...((span.children ?? []) as T[]).flatMap((child) => traceSpans(child))];
}

/** What a span and everything under it cost. */
export const traceCost = (span: TraceSpanLike): number => traceSpans(span).reduce((sum, s) => sum + (s.cost ?? 0), 0);

/** The run's figures: its time (now while it runs), cost, tokens, LLM and tool calls, and the calls that failed. */
export function traceTotals(root: TraceSpanLike, now = 0) {
  const spans = traceSpans(root);
  const running = spans.some((s) => s.status === 'running');
  return {
    duration: running ? Math.max(now, traceEnd(root, now)) : traceEnd(root, now) - root.start,
    cost: spans.reduce((sum, s) => sum + (s.cost ?? 0), 0),
    tokens: spans.reduce((sum, s) => sum + (s.tokens ?? 0), 0),
    llmCalls: spans.filter((s) => s.kind === 'llm').length,
    toolCalls: spans.filter((s) => s.kind === 'tool').length,
    errors: spans.filter((s) => s.status === 'failed').length,
    running,
  };
}

/** The finished call (LLM or tool) that took longest, or undefined when there is none. */
export function traceSlowest(root: TraceSpanLike): string | undefined {
  let best: TraceSpanLike | undefined;
  for (const span of traceSpans(root)) {
    if (span.kind === 'agent' || span.status === 'running' || span.duration === undefined) continue;
    if (!best || span.duration > (best.duration ?? 0)) best = span;
  }
  return best?.id;
}

/**
 * The rows a trace shows, depth first: every span whose agents above it are open. `depth` is 0 for the root.
 */
export function traceRows<T extends TraceSpanLike>(root: T, folded: readonly string[]): { span: T; depth: number }[] {
  const rows: { span: T; depth: number }[] = [];
  const walk = (span: T, depth: number) => {
    rows.push({ span, depth });
    if (folded.includes(span.id)) return;
    for (const child of (span.children ?? []) as T[]) walk(child, depth + 1);
  };
  walk(root, 0);
  return rows;
}
