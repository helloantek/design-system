import { formatCount } from '@helloantek/ds-core';
import { RiSendPlaneLine } from '@remixicon/react';
import type { ReactNode } from 'react';
import { Toggle } from '../Toggle';

// Styles live in @helloantek/ds-css (classes ds-reaction-bar*); this component renders the markup. The counts are
// yours: `onToggle` says which reaction was pressed (`toggleReaction` from @helloantek/ds-core flips it).

/** One reaction: a Toggle with its icon and how many gave it. */
export interface Reaction {
  id: string;
  /** What the reaction is, for screen readers: "Like". */
  label: string;
  /** A 24 px icon in `currentColor` (drawn at 17 px); `pressedIcon` replaces it while pressed (a filled heart). */
  icon: ReactNode;
  pressedIcon?: ReactNode;
  count: number;
  /** You gave it. */
  pressed?: boolean;
}

export interface ReactionBarLabels {
  /** The name of a reaction with its count: "Like, 24". */
  reaction: (label: string, count: string) => string;
  share: string;
  bar: string;
}

const LABELS: ReactionBarLabels = {
  reaction: (label, count) => `${label}, ${count}`,
  share: 'Share',
  bar: 'Reactions',
};

export interface ReactionBarProps {
  reactions: Reaction[];
  /** A reaction was pressed: give it or take it back. */
  onToggle?: (id: string) => void;
  /** Shows Share at the end of the bar. */
  onShare?: () => void;
  /** Figma's Compact: borderless toggles close together, for a dense feed. */
  compact?: boolean;
  labels?: Partial<ReactionBarLabels>;
  className?: string;
}

/**
 * The row of reactions under a post or message: each one a Toggle with a count (pressed when you gave it), and Share
 * at the end. Counts are shortened (1200 → 1.2k).
 */
export function ReactionBar({ reactions, onToggle, onShare, compact = false, labels, className }: ReactionBarProps) {
  const t = { ...LABELS, ...labels };
  const variant = compact ? 'default' : 'outline';
  return (
    <div role="group" aria-label={t.bar} className={['ds-reaction-bar', compact && 'ds-reaction-bar--compact', className].filter(Boolean).join(' ')}>
      {reactions.map((r) => {
        const count = formatCount(r.count);
        return (
          <Toggle
            key={r.id}
            variant={variant}
            size="sm"
            pressed={!!r.pressed}
            aria-label={t.reaction(r.label, count)}
            leadingIcon={r.pressed && r.pressedIcon ? r.pressedIcon : r.icon}
            onPressedChange={() => onToggle?.(r.id)}
          >
            {count}
          </Toggle>
        );
      })}
      {onShare && (
        <button type="button" className={`ds-toggle ds-toggle--size-sm${compact ? '' : ' ds-toggle--outline'} ds-reaction-bar__share`} aria-label={t.share} onClick={onShare}>
          <span className="ds-toggle__icon" aria-hidden>
            <RiSendPlaneLine />
          </span>
        </button>
      )}
    </div>
  );
}
