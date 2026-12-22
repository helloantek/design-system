import { useId, useRef, type FormEvent, type ReactNode } from 'react';
import { Badge } from '../Badge/Badge';
import { Button } from '../Button/Button';
import { Switch } from '../Switch/Switch';

// Styles live in @helloantek/ds-css (classes ds-integration-settings*); this component renders the markup. The settings
// and their values are yours: compare them with `settingsChanged` from ds-core and pass `changed` and `problem`.

export interface IntegrationSettingsLabels {
  unsaved: string;
  discard: string;
  save: string;
}

const LABELS: IntegrationSettingsLabels = { unsaved: 'Unsaved changes', discard: 'Discard', save: 'Save' };

export interface IntegrationSettingsProps {
  /** The service's logo, in `currentColor`. */
  icon: ReactNode;
  /** "Slack workspace". */
  title: ReactNode;
  /** A fact about it, in a Badge: "128 channels". */
  badge?: ReactNode;
  /** "Connected on March 4, 2026 at 09:12"; paused, what that means ("Paused – nothing is sent to Slack"). */
  status: ReactNode;
  /** The switch is off. Pass `disabled` to the Fields too: the settings stay, greyed out. */
  paused?: boolean;
  onPausedChange?: (paused: boolean) => void;
  /** Something differs from what is saved: shows the save bar. */
  changed?: boolean;
  /** A value is wrong: what to do about it ("Fix the address to save"); Save waits. */
  problem?: ReactNode;
  onSave?: () => void;
  onDiscard?: () => void;
  labels?: Partial<IntegrationSettingsLabels>;
  className?: string;
  /** `IntegrationSettingsSection`s. */
  children: ReactNode;
}

/**
 * The settings card of one connected service: its logo, name and when it was connected, with a switch that pauses it,
 * and a section per setting. A change brings up a save bar with Discard and Save, a wrong value holds Save back, and a
 * paused service keeps its settings but greys them out.
 */
export function IntegrationSettings({ icon, title, badge, status, paused = false, onPausedChange, changed = false, problem, onSave, onDiscard, labels = {}, className, children }: IntegrationSettingsProps) {
  const t = { ...LABELS, ...labels };
  const titleId = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const wrong = problem !== undefined && problem !== null && problem !== false;

  // The save bar goes away with its buttons: the focus stays on the card.
  const leaveBar = () => {
    if (barRef.current?.contains(document.activeElement)) formRef.current?.focus({ preventScroll: true });
  };
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!changed || wrong) return;
    leaveBar();
    onSave?.();
  };

  return (
    <form
      ref={formRef}
      className={['ds-integration-settings', paused && 'ds-integration-settings--paused', className].filter(Boolean).join(' ')}
      aria-labelledby={titleId}
      tabIndex={-1}
      noValidate
      onSubmit={submit}
    >
      <div className="ds-integration-settings__header">
        <span className="ds-integration-settings__tile" aria-hidden>
          {icon}
        </span>
        <div className="ds-integration-settings__name">
          <div className="ds-integration-settings__heading">
            <h3 className="ds-integration-settings__title" id={titleId}>
              {title}
            </h3>
            {badge !== undefined && (
              <Badge variant="tint" color="neutral">
                {badge}
              </Badge>
            )}
          </div>
          <p className="ds-integration-settings__status">{status}</p>
        </div>
        <Switch aria-labelledby={titleId} checked={!paused} onCheckedChange={(on) => onPausedChange?.(!on)} />
      </div>
      {children}
      {changed && (
        <div className="ds-integration-settings__save" ref={barRef}>
          <p className="ds-integration-settings__message" role="status">
            {wrong ? problem : t.unsaved}
          </p>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => {
              leaveBar();
              onDiscard?.();
            }}
          >
            {t.discard}
          </Button>
          <Button type="submit" size="sm" disabled={wrong}>
            {t.save}
          </Button>
        </div>
      )}
    </form>
  );
}

/** One setting of the card, past a line: a Field. */
export function IntegrationSettingsSection({ children }: { children: ReactNode }) {
  return <div className="ds-integration-settings__section">{children}</div>;
}

/** Figma "Token": a key in a read-only Input with its button (Regenerate) next to it. Goes in a Field. */
export function IntegrationSettingsKey({ children }: { children: ReactNode }) {
  return <div className="ds-integration-settings__key">{children}</div>;
}
