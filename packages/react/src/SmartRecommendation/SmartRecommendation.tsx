import { markTerm, type SignalLevel } from '@helloantek/ds-core';
import { RiArrowGoBackLine, RiArrowUpDownLine, RiCheckLine, RiSparkling2Fill } from '@remixicon/react';
import { useEffect, useId, useRef, useState, type HTMLAttributes, type Ref } from 'react';
import { Badge } from '../Badge';
import { Button } from '../Button';
import { DropdownMenu, DropdownMenuRadioGroup, DropdownMenuRadioItem } from '../DropdownMenu';
import { withRef } from '../internal/withRef';

// Styles live in @helloantek/ds-css (classes ds-smart-recommendation* and ds-signal*); this component only renders the markup.

export type { SignalLevel };

/** One option the card can recommend, or switch to. */
export interface SmartRecommendationOption {
  value: string;
  /** Its name: "Team plan". Also on Accept and in the menu. */
  label: string;
  /** Why: "Acme used 9 to 11 seats every month this year – moving to Team plan saves about €96 a year." The first mention of `label` stands out. */
  reason: string;
  /** How sure the suggestion is. */
  signal: SignalLevel;
}

export interface SmartRecommendationLabels {
  title: string;
  alternatives: string;
  recommended: string;
  undo: string;
  accept: (label: string) => string;
  accepted: (label: string) => string;
  signal: Record<SignalLevel, string>;
}

const defaultLabels: SmartRecommendationLabels = {
  title: 'Smart recommendation',
  alternatives: 'Alternatives',
  recommended: 'Recommended',
  undo: 'Undo',
  accept: (label) => `Accept ${label}`,
  accepted: (label) => `${label} accepted`,
  signal: { strong: 'Strong signal', fair: 'Fair signal', weak: 'Weak signal' },
};

export interface SmartRecommendationProps extends Omit<HTMLAttributes<HTMLElement>, 'title' | 'defaultValue' | 'onChange'> {
  ref?: Ref<HTMLElement>;
  /** Defaults to "Smart recommendation". */
  title?: string;
  options: SmartRecommendationOption[];
  /** The option recommended; by default the first. It carries the Recommended badge in the menu. */
  recommended?: string;
  /** The option shown, picked from Alternatives (controlled); by default the recommended one. */
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Whether the option shown was accepted (controlled). */
  accepted?: boolean;
  defaultAccepted?: boolean;
  /** Accept (with the option's value) and Undo. */
  onAccept?: (value: string) => void;
  onUndo?: (value: string) => void;
  /** Unfolded (controlled); the heading folds and unfolds the card. */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** The Alternatives menu, open (controlled). */
  menuOpen?: boolean;
  defaultMenuOpen?: boolean;
  onMenuOpenChange?: (open: boolean) => void;
  /** Texts, for other languages. */
  labels?: Partial<SmartRecommendationLabels>;
}

/** Three bars, lit by the signal; `toned` colours them as the menu does. */
export function SignalBars({ level, toned = false }: { level: SignalLevel; toned?: boolean }) {
  return (
    <span className={`ds-signal ds-signal--${level}${toned ? ' ds-signal--toned' : ''}`} aria-hidden="true">
      <span className="ds-signal__bar" />
      <span className="ds-signal__bar" />
      <span className="ds-signal__bar" />
    </span>
  );
}

/**
 * Figma pattern "Smart Recommendation": a suggestion card with a confidence signal, alternatives to switch to and
 * Accept with Undo. The reason names the option it recommends; the signal is written out in words next to its bars;
 * Alternatives opens a menu of radio items, each with its own signal; Accept turns into a confirmation with Undo; the
 * heading folds the card.
 */
export const SmartRecommendation = withRef(function SmartRecommendation({
  ref,
  title,
  options,
  recommended,
  value: valueProp,
  defaultValue,
  onValueChange,
  accepted: acceptedProp,
  defaultAccepted = false,
  onAccept,
  onUndo,
  open: openProp,
  defaultOpen = true,
  onOpenChange,
  menuOpen: menuOpenProp,
  defaultMenuOpen = false,
  onMenuOpenChange,
  labels: labelsProp = {},
  className,
  ...rest
}: SmartRecommendationProps) {
  const t = { ...defaultLabels, ...labelsProp, signal: { ...defaultLabels.signal, ...labelsProp.signal } };
  const id = useId();
  const best = recommended ?? options[0]?.value;
  const [uncontrolledValue, setUncontrolledValue] = useState(defaultValue ?? best);
  const value = valueProp ?? uncontrolledValue;
  const [uncontrolledAccepted, setUncontrolledAccepted] = useState(defaultAccepted);
  const accepted = acceptedProp ?? uncontrolledAccepted;
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const open = openProp ?? uncontrolledOpen;
  const [uncontrolledMenuOpen, setUncontrolledMenuOpen] = useState(defaultMenuOpen);
  const menuOpen = menuOpenProp ?? uncontrolledMenuOpen;
  const alternativesRef = useRef<HTMLButtonElement>(null);
  const acceptRef = useRef<HTMLButtonElement>(null);
  const undoRef = useRef<HTMLButtonElement>(null);
  // Accept and Undo take each other's place: focus follows to the one that appears.
  const focusNext = useRef<'accept' | 'undo' | null>(null);

  useEffect(() => {
    if (focusNext.current === 'undo') undoRef.current?.focus();
    else if (focusNext.current === 'accept') acceptRef.current?.focus();
    focusNext.current = null;
  }, [accepted]);

  const option = options.find((o) => o.value === value) ?? options[0];
  if (!option) return null;
  const [before, term, after] = markTerm(option.reason, option.label);

  const setMenuOpen = (next: boolean) => {
    if (menuOpenProp === undefined) setUncontrolledMenuOpen(next);
    onMenuOpenChange?.(next);
  };
  const pick = (next: string) => {
    if (valueProp === undefined) setUncontrolledValue(next);
    onValueChange?.(next);
    setMenuOpen(false);
    alternativesRef.current?.focus();
  };
  const setAccepted = (next: boolean) => {
    focusNext.current = next ? 'undo' : 'accept';
    if (acceptedProp === undefined) setUncontrolledAccepted(next);
    if (next) onAccept?.(option.value);
    else onUndo?.(option.value);
  };
  const toggle = () => {
    const next = !open;
    if (openProp === undefined) setUncontrolledOpen(next);
    onOpenChange?.(next);
  };

  return (
    <section
      {...rest}
      ref={ref}
      className={['ds-smart-recommendation', !open && 'ds-smart-recommendation--folded', className].filter(Boolean).join(' ')}
      aria-labelledby={`${id}-title`}
    >
      <h3 className="ds-smart-recommendation__heading" id={`${id}-title`}>
        <button type="button" className="ds-smart-recommendation__toggle" aria-expanded={open} aria-controls={`${id}-body`} onClick={toggle}>
          <RiSparkling2Fill aria-hidden />
          {title ?? t.title}
        </button>
      </h3>
      <div className="ds-smart-recommendation__body" id={`${id}-body`} hidden={!open}>
        <p className="ds-smart-recommendation__reason">
          {before}
          {term && <strong>{term}</strong>}
          {after}
        </p>
        <div className="ds-smart-recommendation__separator" />
        <div className="ds-smart-recommendation__footer">
          <span className="ds-smart-recommendation__signal">
            <SignalBars level={option.signal} />
            {t.signal[option.signal]}
          </span>
          {accepted ? (
            <>
              <span className="ds-smart-recommendation__accepted" role="status">
                <RiCheckLine aria-hidden />
                {t.accepted(option.label)}
              </span>
              <Button ref={undoRef} variant="outline" size="sm" leadingIcon={<RiArrowGoBackLine />} onClick={() => setAccepted(false)}>
                {t.undo}
              </Button>
            </>
          ) : (
            <>
              <DropdownMenu
                trigger={
                  <Button ref={alternativesRef} variant="outline" size="sm" leadingIcon={<RiArrowUpDownLine />}>
                    {t.alternatives}
                  </Button>
                }
                align="end"
                className="ds-smart-recommendation__menu"
                open={menuOpen}
                onOpenChange={setMenuOpen}
              >
                <DropdownMenuRadioGroup value={value} onValueChange={pick}>
                  {options.map((o) => (
                    <DropdownMenuRadioItem key={o.value} value={o.value} data-option={o.value}>
                      <span className="ds-smart-recommendation__option">{o.label}</span>
                      {o.value === best && (
                        <Badge variant="tint" color="blue">
                          {t.recommended}
                        </Badge>
                      )}
                      <SignalBars level={o.signal} toned />
                      <span className="ds-smart-recommendation__hidden">{t.signal[o.signal]}</span>
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </DropdownMenu>
              <Button ref={acceptRef} size="sm" onClick={() => setAccepted(true)}>
                {t.accept(option.label)}
              </Button>
            </>
          )}
        </div>
      </div>
    </section>
  );
});
