import { automationLinkState, automationStepStates } from '@helloantek/ds-core';
import { RiCheckLine, RiHistoryLine, RiPencilLine } from '@remixicon/react';
import { useId, type ReactNode } from 'react';
import { Badge } from '../Badge';
import { Button } from '../Button';
import { Spinner } from '../Spinner';
import { Switch } from '../Switch';
import { useControlled } from '../internal/useControlled';

// Styles live in @helloantek/ds-css (classes ds-automation-card*); this component renders one automation and its run.
// Running it, pausing it and reconnecting an app are yours: pass the status and the step that runs or broke.

/** On and waiting for its trigger, running now, paused by someone, or stopped by a broken step. */
export type AutomationStatus = 'on' | 'running' | 'paused' | 'error';

export interface AutomationStep {
  id: string;
  /** The trigger (When) or an action (Then). */
  kind: 'when' | 'then';
  /** The app's logo, 16 px. */
  icon?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  /** Why the step broke: shown in its place when the step is the `failed` one. */
  error?: ReactNode;
}

export interface AutomationCardLabels {
  status: Record<AutomationStatus, string>;
  when: string;
  then: string;
  done: string;
  running: string;
  viewRuns: string;
  edit: string;
}

const LABELS: AutomationCardLabels = {
  status: { on: 'On', running: 'Running', paused: 'Paused', error: 'Error' },
  when: 'When',
  then: 'Then',
  done: 'Done',
  running: 'Running',
  viewRuns: 'View runs',
  edit: 'Edit',
};

const BADGE = {
  on: { variant: 'tint', color: 'green' },
  running: { variant: 'tint', color: 'blue' },
  paused: { variant: 'soft', color: 'neutral' },
  error: { variant: 'tint', color: 'red' },
} as const;

export interface AutomationCardProps {
  name: ReactNode;
  /** Where it runs and who made it: "Acme Books · made by Riley Park". */
  subtitle?: ReactNode;
  status: AutomationStatus;
  /** Next to the badge: "14 runs today · last at 09:42". */
  statusText?: ReactNode;
  steps: AutomationStep[];
  /** While running: the step that runs now (the ones before it are done). */
  running?: number;
  /** On error: the step that broke. */
  failed?: number;
  /** The switch: on unless paused. */
  on?: boolean;
  defaultOn?: boolean;
  onOnChange?: (on: boolean) => void;
  onViewRuns?: () => void;
  onEdit?: () => void;
  /** On error, the footer's main button: "Reconnect Slack", with the app's logo. */
  reconnectLabel?: ReactNode;
  reconnectIcon?: ReactNode;
  onReconnect?: () => void;
  labels?: Partial<AutomationCardLabels>;
  className?: string;
}

/**
 * Figma pattern "Automation Card": one When / Then automation. Its name and who made it, a switch to pause it, how
 * often it ran, and its steps with the app of each, linked on a rail. While it runs, the current step pulses and the
 * link to it turns blue; a broken step turns red and says why, and Reconnect is the way back.
 */
export function AutomationCard({ name, subtitle, status, statusText, steps, running, failed, on: onProp, defaultOn, onOnChange, onViewRuns, onEdit, reconnectLabel, reconnectIcon, onReconnect, labels, className }: AutomationCardProps) {
  const t = { ...LABELS, ...labels, status: { ...LABELS.status, ...labels?.status } };
  const id = useId();
  const [on, setOn] = useControlled(onProp, defaultOn ?? status !== 'paused', onOnChange);
  const states = automationStepStates(steps.length, { running: status === 'running' ? running : undefined, failed: status === 'error' ? failed : undefined });
  const badge = BADGE[status];

  return (
    <section aria-labelledby={`${id}-name`} aria-busy={status === 'running' || undefined} className={['ds-automation-card', className].filter(Boolean).join(' ')}>
      <div className="ds-automation-card__header">
        <div className="ds-automation-card__heading">
          <h3 id={`${id}-name`} className="ds-automation-card__name">
            {name}
          </h3>
          {subtitle !== undefined && <span className="ds-automation-card__subtitle">{subtitle}</span>}
        </div>
        <Switch aria-labelledby={`${id}-name`} checked={on} onCheckedChange={setOn} />
      </div>
      <div className="ds-automation-card__body">
        <p className="ds-automation-card__status">
          <Badge variant={badge.variant} color={badge.color}>
            {t.status[status]}
          </Badge>
          {statusText !== undefined && <span className="ds-automation-card__status-text">{statusText}</span>}
        </p>
        <ol className="ds-automation-card__steps">
          {steps.map((step, i) => {
            const state = states[i];
            const last = i === steps.length - 1;
            return (
              <li key={step.id} className={`ds-automation-card__step ds-automation-card__step--${state}`} aria-current={state === 'running' ? 'step' : undefined}>
                <span className="ds-automation-card__rail" aria-hidden>
                  <span className="ds-automation-card__tile">
                    {step.icon}
                    {state === 'running' && (
                      <>
                        <span className="ds-automation-card__pulse" />
                        <span className="ds-automation-card__pulse ds-automation-card__pulse--outer" />
                      </>
                    )}
                  </span>
                  {!last && <span className={`ds-automation-card__link ds-automation-card__link--${automationLinkState(states, i)}`} />}
                </span>
                <span className="ds-automation-card__text">
                  <span className="ds-automation-card__top">
                    <span className="ds-automation-card__kind">{step.kind === 'when' ? t.when : t.then}</span>
                    {state === 'done' && (
                      <span className="ds-automation-card__done" role="img" aria-label={t.done}>
                        <RiCheckLine aria-hidden />
                      </span>
                    )}
                    {state === 'running' && <Spinner size="sm" label={t.running} />}
                  </span>
                  <span className="ds-automation-card__title">{step.title}</span>
                  {state === 'failed' && step.error !== undefined ? <span className="ds-automation-card__error">{step.error}</span> : step.description !== undefined && <span className="ds-automation-card__description">{step.description}</span>}
                </span>
              </li>
            );
          })}
        </ol>
      </div>
      <div className="ds-automation-card__footer">
        <Button variant="ghost" size="sm" leadingIcon={<RiHistoryLine />} onClick={onViewRuns}>
          {t.viewRuns}
        </Button>
        {status === 'error' ? (
          <Button size="sm" leadingIcon={reconnectIcon} onClick={onReconnect}>
            {reconnectLabel}
          </Button>
        ) : (
          status !== 'paused' && (
            <Button variant="outline" size="sm" leadingIcon={<RiPencilLine />} onClick={onEdit}>
              {t.edit}
            </Button>
          )
        )}
      </div>
    </section>
  );
}
