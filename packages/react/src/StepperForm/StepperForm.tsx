import { RiArrowLeftSLine, RiCheckLine } from '@remixicon/react';
import { Children, isValidElement, useId, useState, type FormEvent, type ReactElement, type ReactNode } from 'react';
import { Button } from '../Button/Button';
import { Stepper, StepperItem } from '../Stepper/Stepper';

// Styles live in @helloantek/ds-css (classes ds-stepper-form*); this component renders the markup. The steps' order and
// states come from where you are: the ones before are complete, the next ones upcoming.

export interface StepperFormLabels {
  /** The Stepper's name (default "Steps"). */
  steps: string;
  back: string;
  continue: string;
}

const LABELS: StepperFormLabels = { steps: 'Steps', back: 'Back', continue: 'Continue' };

export interface StepperFormStepProps {
  /** The step's name in the Stepper ("Workspace"). */
  label: ReactNode;
  /** The heading over the step ("Name your workspace"). */
  title: ReactNode;
  /** The sentence under the heading. */
  description?: ReactNode;
  /** Another way on, before the main button: a Ghost sm Button ("Skip for now"). */
  extraAction?: ReactNode;
  /** The main button's label on this step (default "Continue"; "Create workspace" on the review). */
  continueLabel?: ReactNode;
  /** The fields. */
  children?: ReactNode;
}

/** Figma "Stepper Form" step: its heading, its fields and what its footer says. Only `StepperForm` renders it. */
export function StepperFormStep(_props: StepperFormStepProps): ReactElement | null {
  return null;
}

export interface StepperFormProps {
  /** `StepperFormStep`s, in order. */
  children: ReactNode;
  /** The step shown (0-based), controlled; with `onStepChange`. */
  step?: number;
  defaultStep?: number;
  onStepChange?: (step: number) => void;
  /**
   * Called by Continue with the step it was pressed on. Return `false` to stay (the step shows what is wrong in place);
   * on the last step it creates the thing, and the card turns into the `result`.
   */
  onContinue?: (step: number) => boolean | void;
  /** Called by Back; Back keeps what was typed (the fields are yours). */
  onBack?: (step: number) => void;
  /** Figma "Done": what the card becomes once everything is created (`StepperFormResult`). Shown when set. */
  result?: ReactNode;
  labels?: Partial<StepperFormLabels>;
  className?: string;
}

/**
 * A long setup split into steps you go through one at a time: a Stepper (Style=Bar) on top fills in as you go, each
 * step asks only for what it needs, Back keeps what was typed, the last step reviews everything before anything is
 * created, and then the card becomes the result.
 */
export function StepperForm({ children, step: stepProp, defaultStep = 0, onStepChange, onContinue, onBack, result, labels = {}, className }: StepperFormProps) {
  const t = { ...LABELS, ...labels };
  const headingId = useId();
  const steps = Children.toArray(children).filter((c): c is ReactElement<StepperFormStepProps> => isValidElement(c) && c.type === StepperFormStep);
  const [own, setOwn] = useState(defaultStep);
  const step = Math.min(Math.max(stepProp ?? own, 0), Math.max(steps.length - 1, 0));
  const go = (next: number) => {
    if (stepProp === undefined) setOwn(next);
    onStepChange?.(next);
  };
  const current = steps[step]?.props;

  if (result !== undefined && result !== null && result !== false) {
    return <section className={['ds-stepper-form', 'ds-stepper-form--done', className].filter(Boolean).join(' ')}>{result}</section>;
  }

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (onContinue?.(step) === false) return;
    if (step < steps.length - 1) go(step + 1);
  };

  return (
    <form className={['ds-stepper-form', className].filter(Boolean).join(' ')} aria-labelledby={headingId} noValidate onSubmit={submit}>
      <div className="ds-stepper-form__steps">
        <Stepper variant="bar" aria-label={t.steps}>
          {steps.map((s, i) => (
            <StepperItem key={i} state={i < step ? 'complete' : i === step ? 'current' : 'upcoming'} label={s.props.label} />
          ))}
        </Stepper>
      </div>
      <div className="ds-stepper-form__body">
        <div className="ds-stepper-form__heading">
          <h3 className="ds-stepper-form__title" id={headingId}>
            {current?.title}
          </h3>
          {current?.description !== undefined && <p className="ds-stepper-form__description">{current.description}</p>}
        </div>
        {current?.children}
      </div>
      <div className="ds-stepper-form__separator" />
      <div className="ds-stepper-form__footer">
        {step > 0 && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            leadingIcon={<RiArrowLeftSLine aria-hidden />}
            onClick={() => {
              onBack?.(step);
              go(step - 1);
            }}
          >
            {t.back}
          </Button>
        )}
        <span className="ds-stepper-form__spacer" />
        {current?.extraAction}
        <Button type="submit" size="sm">
          {current?.continueLabel ?? t.continue}
        </Button>
      </div>
    </form>
  );
}

export interface StepperFormReviewRow {
  /** "Workspace". */
  label: ReactNode;
  /** "Northwind Studio · affect.app/northwind-studio". */
  value: ReactNode;
  /** Edit: goes back to the step that asked for it. */
  onEdit?: () => void;
  /** The Edit button's accessible name (default "Edit" and the row's label, when it is text). */
  editLabel?: string;
}

export interface StepperFormReviewProps {
  rows: StepperFormReviewRow[];
  /** The visible word on the Edit buttons (default "Edit"). */
  edit?: ReactNode;
}

/** Figma "Summary": the review step's rows, each with Edit back to its step. */
export function StepperFormReview({ rows, edit = 'Edit' }: StepperFormReviewProps) {
  return (
    <dl className="ds-stepper-form__summary">
      {rows.map((row, i) => (
        <div key={i} className="ds-stepper-form__row">
          <dt className="ds-stepper-form__key">{row.label}</dt>
          <dd className="ds-stepper-form__value">{row.value}</dd>
          {row.onEdit && (
            <dd className="ds-stepper-form__edit">
              <Button type="button" variant="ghost" size="xs" aria-label={row.editLabel ?? (typeof row.label === 'string' ? `Edit ${row.label.toLowerCase()}` : undefined)} onClick={row.onEdit}>
                {edit}
              </Button>
            </dd>
          )}
        </div>
      ))}
    </dl>
  );
}

export interface StepperFormResultProps {
  /** "Northwind Studio is ready". */
  title: ReactNode;
  /** "3 invites sent · Team plan, 14 days free". */
  description?: ReactNode;
  /** A Default sm Button ("Open workspace"). */
  action?: ReactNode;
}

/** Figma "Done": a green check, what was created and where to go next. Pass it as `StepperForm`'s `result`. */
export function StepperFormResult({ title, description, action }: StepperFormResultProps) {
  return (
    <div className="ds-stepper-form__result" role="status">
      <span className="ds-stepper-form__check" aria-hidden>
        <RiCheckLine />
      </span>
      <h3 className="ds-stepper-form__title">{title}</h3>
      {description !== undefined && <p className="ds-stepper-form__description">{description}</p>}
      {action}
    </div>
  );
}
