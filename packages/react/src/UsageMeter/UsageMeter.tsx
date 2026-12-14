import { usageAverage, usageDays, usageShare, usageTone } from '@helloantek/ds-core';
import { useId, useState, type CSSProperties, type ReactNode } from 'react';
import { Badge } from '../Badge';
import { Button } from '../Button';
import { ToggleGroup, ToggleGroupItem } from '../ToggleGroup';
import { UsageBar, UsageBarSegment } from '../UsageBar';

// Styles live in @helloantek/ds-css (classes ds-usage-meter*); this component only renders the markup.

/** A feature's use: "Chat", 3,980 credits. */
export interface UsageFeature {
  id: string;
  label: string;
  value: number;
}

/** Another limit of the plan: "Seats", 8 of 10. */
export interface UsageLimit {
  id: string;
  label: string;
  used: number;
  /** None: unlimited (a hatched bar). */
  limit?: number | null;
  /** How it is written: "3.2" and "5 GB" read "3.2 of 5 GB" (defaults to the numbers; "∞" when unlimited). */
  usedText?: string;
  limitText?: string;
}

/** A period the switch offers. */
export interface UsagePeriod {
  value: string;
  label: string;
}

export interface UsageMeterLabels {
  periods: string;
  of: (limit: string, unit: string) => string;
  perDay: string;
  avg: string;
  perDayUnit: string;
  /** The per-day bars read out. */
  days: (average: string) => string;
}

const LABELS: UsageMeterLabels = {
  periods: 'Period',
  of: (limit, unit) => `of ${limit} ${unit}`,
  perDay: 'Per day',
  avg: 'Avg',
  perDayUnit: '/ day',
  days: (average) => `Use per day, ${average} on average`,
};

export interface UsageMeterProps {
  /** The workspace: "Acme AI". */
  name: string;
  /** The plan and when it resets: "Pro plan", "Resets in 9 days". */
  plan: string;
  resets?: string;
  periods?: UsagePeriod[];
  period?: string;
  defaultPeriod?: string;
  onPeriodChange?: (period: string) => void;
  /** Used of the limit this period, in `unit`s. */
  used: number;
  limit: number;
  unit: string;
  /** Writes an amount: `(v) => v.toLocaleString('en-US')`. */
  format?: (value: number) => string;
  /** The use by feature, largest first: the bar's segments in shades of one colour, and a row each. */
  features: UsageFeature[];
  /** The use per day of the period; `null` for days still to come. */
  days: (number | null)[];
  /** Said over the day bars before any use. */
  none?: ReactNode;
  /** The other limits: seats, storage, projects. */
  limits?: UsageLimit[];
  /** The line in the footer: "2,580 credits left". */
  note?: ReactNode;
  /** The footer's button: "Upgrade" (solid near or over the limit). */
  action?: string;
  onAction?: () => void;
  labels?: Partial<UsageMeterLabels>;
  className?: string;
}

/** The features' shades of blue, largest first. */
const SHADES = [100, 60, 35, 18];
const shade = (i: number) => `color-mix(in srgb, var(--ds-palette-blue-solid) ${SHADES[Math.min(i, SHADES.length - 1)]}%, transparent)`;
const TONE_COLOR = { ok: 'var(--ds-palette-blue-solid)', near: 'var(--ds-palette-amber-solid)', over: 'var(--ds-palette-red-solid)' };

/**
 * Figma pattern "Usage Meter": what a plan has used this period and what is left. The credits used of the limit
 * with a share, a bar split by feature in shades of one colour and a row per feature; a small bar per day with the
 * average (days still to come are stubs); then the other limits (seats, storage, projects) each with its own bar.
 * Near a limit its dot and bar turn amber, over it red with the overage and Upgrade; an unlimited limit is hatched.
 */
export function UsageMeter({
  name,
  plan,
  resets,
  periods,
  period: periodProp,
  defaultPeriod,
  onPeriodChange,
  used,
  limit,
  unit,
  format = (v) => v.toLocaleString('en-US'),
  features,
  days,
  none,
  limits = [],
  note,
  action,
  onAction,
  labels,
  className,
}: UsageMeterProps) {
  const t = { ...LABELS, ...labels };
  const id = useId();
  const [periodState, setPeriodState] = useState(defaultPeriod ?? periods?.[0]?.value ?? '');
  const period = periodProp ?? periodState;
  const tone = usageTone(used, limit);
  const share = usageShare(used, limit);
  const total = features.reduce((sum, f) => sum + Math.max(0, f.value), 0);
  const featureShare = (v: number) => (total > 0 ? Math.round((v / total) * 100) : 0);
  const bars = usageDays(days);
  const average = format(usageAverage(days));

  return (
    <section className={['ds-usage-meter', `ds-usage-meter--${tone}`, className].filter(Boolean).join(' ')} aria-labelledby={`${id}-title`}>
      <header className="ds-usage-meter__header">
        <div className="ds-usage-meter__plan">
          <h3 className="ds-usage-meter__name" id={`${id}-title`}>
            {name}
          </h3>
          <p className="ds-usage-meter__meta">
            <span>{plan}</span>
            {resets && (
              <>
                <span aria-hidden="true">·</span>
                <span>{resets}</span>
              </>
            )}
          </p>
        </div>
        {periods && periods.length > 0 && (
          <ToggleGroup
            type="single"
            aria-label={t.periods}
            value={period}
            onValueChange={(next) => {
              if (!next) return;
              if (periodProp === undefined) setPeriodState(next as string);
              onPeriodChange?.(next as string);
            }}
          >
            {periods.map((p) => (
              <ToggleGroupItem key={p.value} value={p.value}>
                {p.label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        )}
      </header>
      <div className="ds-usage-meter__body">
        <p className="ds-usage-meter__value">
          <span className="ds-usage-meter__number">{format(used)}</span>
          <span>{t.of(format(limit), unit)}</span>
          <Badge variant="tint" color={tone === 'over' ? 'red' : tone === 'near' ? 'amber' : 'neutral'}>{`${share}%`}</Badge>
        </p>
        <UsageBar aria-label={name}>
          {features.map((f, i) => (
            <UsageBarSegment key={f.id} value={f.value} color={shade(i)} label={`${f.label}, ${format(f.value)}`} />
          ))}
          {used > limit ? <span className="ds-usage-meter__overage" aria-hidden="true" /> : <UsageBarSegment value={Math.max(0, limit - used)} variant="muted" />}
        </UsageBar>
        <ul className="ds-usage-meter__features">
          {features.map((f, i) => (
            <li key={f.id} className="ds-usage-meter__feature">
              <span className="ds-usage-meter__swatch" style={{ '--usage-color': shade(i) } as CSSProperties} />
              <span className="ds-usage-meter__label">{f.label}</span>
              <span className="ds-usage-meter__amount">{format(f.value)}</span>
              <span className="ds-usage-meter__share">{featureShare(f.value)}%</span>
            </li>
          ))}
        </ul>
        <div className="ds-usage-meter__days">
          <p className="ds-usage-meter__days-head">
            <span>{t.perDay}</span>
            <span className="ds-usage-meter__avg">
              {t.avg} <strong>{average}</strong> {t.perDayUnit}
            </span>
          </p>
          <div className="ds-usage-meter__bars" role="img" aria-label={t.days(average)}>
            {bars.map((bar, i) => (
              <span
                key={i}
                className={['ds-usage-meter__day', bar.peak && 'ds-usage-meter__day--peak', bar.future && 'ds-usage-meter__day--future'].filter(Boolean).join(' ')}
                style={{ height: bar.height }}
              />
            ))}
            {used === 0 && none && <span className="ds-usage-meter__none">{none}</span>}
          </div>
        </div>
        {limits.length > 0 && (
          <ul className="ds-usage-meter__limits">
            {limits.map((l) => {
              const lt = usageTone(l.used, l.limit);
              return (
                <li key={l.id} className={`ds-usage-meter__limit ds-usage-meter__limit--${lt}`}>
                  <span className="ds-usage-meter__limit-label">
                    {l.label}
                    {lt !== 'ok' && <span className="ds-usage-meter__dot" aria-hidden="true" />}
                  </span>
                  <span className="ds-usage-meter__limit-value">
                    <strong>{l.usedText ?? String(l.used)}</strong> of {l.limit ? (l.limitText ?? String(l.limit)) : '∞'}
                  </span>
                  <UsageBar aria-label={l.label}>
                    {l.limit ? (
                      <>
                        <UsageBarSegment value={Math.min(l.used, l.limit)} color={TONE_COLOR[lt]} />
                        {l.used < l.limit && <UsageBarSegment value={l.limit - l.used} variant="muted" />}
                      </>
                    ) : (
                      <UsageBarSegment value={1} variant="striped" />
                    )}
                  </UsageBar>
                </li>
              );
            })}
          </ul>
        )}
      </div>
      {(note || action) && (
        <footer className="ds-usage-meter__footer">
          <p>{note}</p>
          {action && (
            <Button variant={tone === 'ok' ? 'outline' : 'default'} size="sm" onClick={onAction}>
              {action}
            </Button>
          )}
        </footer>
      )}
    </section>
  );
}
