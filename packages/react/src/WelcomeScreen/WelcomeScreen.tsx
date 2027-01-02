import { dayPart, typeNext, type DayPart } from '@helloantek/ds-core';
import { useEffect, useId, useRef, type ReactNode } from 'react';
import { AIChatComposer } from '../AIChatComposer';
import { useControlled } from '../internal/useControlled';

// Styles live in @helloantek/ds-css (classes ds-welcome-screen*); this component renders the empty chat and types a
// picked starter's prompt into the composer. Sending it, and the chat that follows, are yours.

export interface WelcomeStarter {
  id: string;
  /** 16 px, in the muted colour. */
  icon?: ReactNode;
  title: string;
  description?: ReactNode;
  /** What picking it types into the composer. */
  prompt: string;
}

export interface WelcomeScreenLabels {
  /** "Good evening, Tomek". */
  greeting: (part: DayPart, name?: string) => string;
  subtitle: string;
  starters: string;
}

const LABELS: WelcomeScreenLabels = {
  greeting: (part, name) => `Good ${part}${name ? `, ${name}` : ''}`,
  subtitle: 'What should we get done?',
  starters: 'Starters',
};

export interface WelcomeScreenProps {
  /** Who is greeted. */
  name?: string;
  /** The assistant's logo, 24 px. */
  icon?: ReactNode;
  /** The moment the greeting is for (default: now). */
  now?: Date;
  starters: WelcomeStarter[];
  /** The prompt; leave out for uncontrolled. */
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** The starter whose prompt is typing itself in; leave out for uncontrolled. */
  picked?: string | null;
  defaultPicked?: string | null;
  onPickedChange?: (id: string | null) => void;
  /** Milliseconds per letter (default 16); `Infinity` holds the prompt where it is. With reduced motion it lands whole. */
  typeMs?: number;
  /** Nothing can be sent now, and why: "You’ve used today’s messages. They come back at 6:00 PM." Turns everything off. */
  paused?: ReactNode;
  onSubmit?: (value: string) => void;
  onDictate?: () => void;
  placeholder?: string;
  /** The composer's leading button (`+`) and model picker. */
  leading?: ReactNode;
  model?: ReactNode;
  labels?: Partial<WelcomeScreenLabels>;
  className?: string;
}

/**
 * Figma pattern "Welcome Screen": the empty chat before the first message. A greeting by time of day and name, the
 * composer, and starter cards. Picking a card marks it and types its prompt into the composer letter by letter; typing
 * yourself stops it, Enter completes it. `paused` says why nothing can be sent and turns the composer and cards off.
 */
export function WelcomeScreen({ name, icon, now, starters, value: valueProp, defaultValue = '', onValueChange, picked: pickedProp, defaultPicked = null, onPickedChange, typeMs = 16, paused, onSubmit, onDictate, placeholder, leading, model, labels, className }: WelcomeScreenProps) {
  const t = { ...LABELS, ...labels };
  const id = useId();
  const [value, setValue] = useControlled(valueProp, defaultValue, onValueChange);
  const [picked, setPicked] = useControlled(pickedProp, defaultPicked, onPickedChange);
  const input = useRef<HTMLTextAreaElement>(null);
  const off = paused !== undefined && paused !== null && paused !== false;
  const typing = off ? undefined : starters.find((s) => s.id === picked);

  // One letter at a time; the card is let go once its prompt is whole.
  useEffect(() => {
    if (!typing || !Number.isFinite(typeMs)) return;
    if (!typing.prompt.startsWith(value) || value === typing.prompt) {
      setPicked(null);
      return;
    }
    const timer = setTimeout(() => setValue(typeNext(typing.prompt, value)), typeMs);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- setValue and setPicked only pass values on
  }, [typing, typeMs, value]);

  const pick = (starter: WelcomeStarter) => {
    const whole = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setValue(whole ? starter.prompt : '');
    setPicked(whole ? null : starter.id);
    input.current?.focus();
  };

  return (
    <section aria-labelledby={`${id}-title`} className={['ds-welcome-screen', className].filter(Boolean).join(' ')}>
      <div className="ds-welcome-screen__greeting">
        {icon !== undefined && (
          <span className="ds-welcome-screen__icon" aria-hidden="true">
            {icon}
          </span>
        )}
        <h2 id={`${id}-title`} className="ds-welcome-screen__title">
          {t.greeting(dayPart(now ?? new Date()), name)}
        </h2>
        {off ? (
          <p className="ds-welcome-screen__subtitle ds-welcome-screen__subtitle--paused" role="status">
            {paused}
          </p>
        ) : (
          <p className="ds-welcome-screen__subtitle">{t.subtitle}</p>
        )}
      </div>
      <AIChatComposer
        layout="column"
        inputRef={input}
        value={value}
        onValueChange={(next) => {
          setPicked(null);
          setValue(next);
        }}
        onSubmit={(text) => {
          if (typing) {
            setPicked(null);
            setValue(typing.prompt);
          } else onSubmit?.(text);
        }}
        onDictate={onDictate}
        placeholder={placeholder}
        disabled={off}
        leading={leading}
        model={model}
      />
      <ul className="ds-welcome-screen__starters" aria-label={t.starters}>
        {starters.map((starter) => (
          <li key={starter.id}>
            <button type="button" className={['ds-welcome-screen__starter', starter === typing && 'ds-welcome-screen__starter--typing'].filter(Boolean).join(' ')} disabled={off} onClick={() => pick(starter)}>
              <span className="ds-welcome-screen__starter-top">
                {starter.icon !== undefined && (
                  <span className="ds-welcome-screen__starter-icon" aria-hidden="true">
                    {starter.icon}
                  </span>
                )}
                <span className="ds-welcome-screen__starter-title">{starter.title}</span>
              </span>
              {starter.description !== undefined && <span className="ds-welcome-screen__starter-text">{starter.description}</span>}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
