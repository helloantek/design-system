import { breakdownLargest, breakdownShares } from '@helloantek/ds-core';
import { useId, useState, type CSSProperties, type ReactNode } from 'react';
import { Badge } from '../Badge';
import { ToggleGroup, ToggleGroupItem } from '../ToggleGroup';
import { UsageBar, UsageBarSegment } from '../UsageBar';

// Styles live in @helloantek/ds-css (classes ds-compact-breakdown*); this component only renders the markup.

/** One part of the total: "Organic search", $18,400. */
export interface CompactPart {
  id: string;
  label: string;
  value: number;
  /** Any CSS colour (the drafts use the palette's solid colours, and `var(--ds-border)` for the last one). */
  color?: string;
}

/** A period the switch offers: "7d". */
export interface CompactPeriod {
  value: string;
  label: string;
}

export interface CompactBreakdownLabels {
  periods: string;
  largest: string;
  /** A segment of the bar read out: "Organic search, $18,400, 32%". */
  part: (label: string, value: string, share: number) => string;
}

const LABELS: CompactBreakdownLabels = {
  periods: 'Period',
  largest: 'Largest:',
  part: (label, value, share) => `${label}, ${value}, ${share}%`,
};

export interface CompactBreakdownProps {
  /** What is split: "Revenue by channel". */
  title: string;
  /** The total, formatted: "$57,600". */
  value: ReactNode;
  /** What the total is: "Total revenue". */
  caption: ReactNode;
  /** Its change against the previous period, formatted with its sign: "+8.1%", "−3.4%". */
  change?: string;
  /** The change is a fall: the badge turns red. */
  falling?: boolean;
  /** The parts, largest first; their shares are worked out from their values. */
  parts: CompactPart[];
  /** Writes a part's value: `(v) => '$' + v.toLocaleString('en-US')`. */
  format?: (value: number) => string;
  /** The period switch in the header, and the period shown. */
  periods?: CompactPeriod[];
  period?: string;
  defaultPeriod?: string;
  onPeriodChange?: (period: string) => void;
  /** Said instead of the rows when every part is 0. */
  empty?: ReactNode;
  /** The footer; by default it names the largest part. */
  footer?: ReactNode;
  /** The part pointed at (its id): it lights up in the bar and the list, the rest dim. */
  active?: string | null;
  defaultActive?: string | null;
  onActiveChange?: (part: string | null) => void;
  labels?: Partial<CompactBreakdownLabels>;
  className?: string;
}

/**
 * Figma pattern "Compact Breakdown": one total split into its parts in a small card. The total and its change, a bar
 * cut into segments, and a row per part with its value and share; the footer names the largest part. A period switch
 * sits in the header. Pointing at a part lights it in the bar and dims the rest; a fall turns the change red; with
 * nothing to show it says so.
 */
export function CompactBreakdown({
  title,
  value,
  caption,
  change,
  falling = false,
  parts,
  format = String,
  periods,
  period: periodProp,
  defaultPeriod,
  onPeriodChange,
  empty,
  footer,
  active: activeProp,
  defaultActive = null,
  onActiveChange,
  labels,
  className,
}: CompactBreakdownProps) {
  const t = { ...LABELS, ...labels };
  const id = useId();
  const [periodState, setPeriodState] = useState(defaultPeriod ?? periods?.[0]?.value ?? '');
  const period = periodProp ?? periodState;
  const [activeState, setActiveState] = useState<string | null>(defaultActive);
  const active = activeProp !== undefined ? activeProp : activeState;
  const setActive = (next: string | null) => {
    if (next === active) return;
    if (activeProp === undefined) setActiveState(next);
    onActiveChange?.(next);
  };
  const values = parts.map((part) => part.value);
  const shares = breakdownShares(values);
  const largest = breakdownLargest(values);
  const nothing = largest < 0;
  const pointing = active !== null && parts.some((part) => part.id === active);

  return (
    <section className={['ds-compact-breakdown', className].filter(Boolean).join(' ')} aria-labelledby={`${id}-title`}>
      <header className="ds-compact-breakdown__header">
        <h3 className="ds-compact-breakdown__title" id={`${id}-title`}>
          {title}
        </h3>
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
      <div className="ds-compact-breakdown__body">
        <div className="ds-compact-breakdown__total">
          <p className="ds-compact-breakdown__value">
            <span className="ds-compact-breakdown__number">{value}</span>
            {change && (
              <Badge variant="tint" color={falling ? 'red' : 'green'}>
                {change}
              </Badge>
            )}
          </p>
          <p className="ds-compact-breakdown__caption">{caption}</p>
        </div>
        <UsageBar aria-label={title}>
          {nothing ? (
            <UsageBarSegment value={1} color="var(--ds-muted)" />
          ) : (
            parts.map((part, i) => (
              <UsageBarSegment
                key={part.id}
                value={part.value}
                color={part.color}
                label={t.part(part.label, format(part.value), shares[i])}
                className={pointing && part.id !== active ? 'ds-compact-breakdown__segment--dim' : undefined}
              />
            ))
          )}
        </UsageBar>
        {nothing ? (
          empty && <p className="ds-compact-breakdown__empty">{empty}</p>
        ) : (
          <ul className="ds-compact-breakdown__rows" onPointerLeave={() => setActive(null)}>
            {parts.map((part, i) => (
              <li
                key={part.id}
                className={['ds-compact-breakdown__row', part.id === active && 'ds-compact-breakdown__row--active', pointing && part.id !== active && 'ds-compact-breakdown__row--dim'].filter(Boolean).join(' ')}
                data-part={part.id}
                onPointerEnter={() => setActive(part.id)}
              >
                <span className="ds-compact-breakdown__swatch" style={{ '--compact-color': part.color } as CSSProperties} />
                <span className="ds-compact-breakdown__name">{part.label}</span>
                <span className="ds-compact-breakdown__amount">{format(part.value)}</span>
                <span className="ds-compact-breakdown__share">{shares[i]}%</span>
              </li>
            ))}
          </ul>
        )}
      </div>
      {(footer || !nothing) && (
        <p className="ds-compact-breakdown__footer">
          {footer ?? (
            <>
              <span>{t.largest}</span>
              <strong>{parts[largest].label}</strong>
            </>
          )}
        </p>
      )}
    </section>
  );
}
