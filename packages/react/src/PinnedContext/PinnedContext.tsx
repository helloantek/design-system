import { editPin, flyFrom, togglePin, unpin, type ContextPin, type PinFact } from '@helloantek/ds-core';
import { RiPencilLine, RiPushpinFill, RiPushpinLine, RiUnpinLine } from '@remixicon/react';
import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Badge } from '../Badge';
import { Button } from '../Button';
import { Input } from '../Input';
import { useControlled } from '../internal/useControlled';

// Styles live in @helloantek/ds-css (classes ds-pinned-context*); this component renders the pins over an exchange.
// Finding the facts in a message, and counting the replies that used a pin, is yours.

export type { ContextPin, PinFact };

export interface PinnedContextLabels {
  title: string;
  empty: string;
  /** "used 2×", "not used yet". */
  uses: (n: number) => string;
  edit: (text: string) => string;
  unpin: (text: string) => string;
  field: (text: string) => string;
  facts: string;
  used: string;
  /** Read out after a change. */
  pinnedStatus: (text: string) => string;
  unpinnedStatus: (text: string) => string;
}

const LABELS: PinnedContextLabels = {
  title: 'Pinned',
  empty: 'Nothing pinned yet. Pin a fact from a message and every reply keeps it in mind.',
  uses: (n) => (n === 0 ? 'not used yet' : `used ${n}×`),
  edit: (text) => `Edit ${text}`,
  unpin: (text) => `Unpin ${text}`,
  field: (text) => `Edit ${text}`,
  facts: 'Pin a fact',
  used: 'Used',
  pinnedStatus: (text) => `Pinned: ${text}`,
  unpinnedStatus: (text) => `Unpinned: ${text}`,
};

export interface PinnedContextProps {
  /** The pins, newest first; leave out for uncontrolled. */
  pins?: ContextPin[];
  defaultPins?: ContextPin[];
  onPinsChange?: (pins: ContextPin[]) => void;
  /** The message, whose `facts` are offered as chips. */
  message: ReactNode;
  facts?: PinFact[];
  /** The answer, and the assistant's name over it. */
  answer?: ReactNode;
  assistant: ReactNode;
  /** Its logo, 16 px. */
  assistantIcon?: ReactNode;
  /** The pins the answer used, as they read then: "Budget is €900". */
  used?: string[];
  /** The pin lit as just pinned. */
  defaultLit?: string | null;
  /** The pin that is a field. */
  defaultEditing?: string | null;
  /** The text in that field, when it differs from the pin. */
  defaultDraft?: string;
  labels?: Partial<PinnedContextLabels>;
  className?: string;
}

/**
 * Figma pattern "Pinned Context": key facts kept above the conversation so that every reply takes them into account. A
 * message offers its facts as chips; pressing one pins it (it flies up and is lit for a moment), pressing it again
 * unpins. A pin shows how many replies used it and can be edited in place (Enter saves, Esc cancels) or unpinned, which
 * gives the fact back to its message. The answer lists the pins it used.
 */
export function PinnedContext({ pins: pinsProp, defaultPins = [], onPinsChange, message, facts = [], answer, assistant, assistantIcon, used = [], defaultLit = null, defaultEditing = null, defaultDraft, labels, className }: PinnedContextProps) {
  const t = { ...LABELS, ...labels };
  const id = useId();
  const [pins, setPins] = useControlled(pinsProp, defaultPins, onPinsChange);
  const [lit, setLit] = useState(defaultLit);
  const [editing, setEditing] = useState(defaultEditing);
  const [draft, setDraft] = useState(defaultDraft);
  const [status, setStatus] = useState('');
  const root = useRef<HTMLElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const refocus = useRef<string | null>(null);
  const flight = useRef<{ to: string; from: DOMRect } | null>(null);
  useEffect(() => () => clearTimeout(timer.current), []);

  const pinAt = (pin: string) => `[data-pin="${CSS.escape(pin)}"]`;
  const factAt = (fact: string) => `[data-fact="${CSS.escape(fact)}"]`;
  const at = (selector: string) => root.current?.querySelector<HTMLElement>(selector);

  // Once the change is drawn: the fact travels from where it was, and focus goes with it.
  useLayoutEffect(() => {
    if (flight.current) flyFrom(at(flight.current.to), flight.current.from);
    flight.current = null;
    if (refocus.current !== null) at(refocus.current)?.focus();
    refocus.current = null;
  });

  const fly = (from: string, to: string) => {
    const box = at(from)?.getBoundingClientRect();
    flight.current = box ? { from: box, to } : null;
  };

  const drop = (pin: ContextPin) => {
    fly(`${pinAt(pin.id)} .ds-pinned-context__pin`, factAt(pin.id));
    setStatus(t.unpinnedStatus(pin.text));
    setPins(unpin(pins, pin.id));
  };

  const toggle = (fact: PinFact) => {
    const pin = pins.find((p) => p.id === fact.id);
    if (pin) return drop(pin);
    fly(factAt(fact.id), `${pinAt(fact.id)} .ds-pinned-context__pin`);
    setStatus(t.pinnedStatus(fact.text ?? fact.label));
    setLit(fact.id);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setLit(null), 2000);
    setPins(togglePin(pins, fact));
  };

  const finish = (pin: ContextPin, text: string | null, focus: boolean) => {
    setEditing(null);
    setDraft(undefined);
    if (focus) refocus.current = `${pinAt(pin.id)} .ds-pinned-context__edit`;
    const next = text === null ? pins : editPin(pins, pin.id, text);
    if (next !== pins) setPins(next);
  };

  const fieldKeys = (event: KeyboardEvent<HTMLInputElement>, pin: ContextPin) => {
    if (event.key === 'Enter' && !event.nativeEvent.isComposing) {
      event.preventDefault();
      finish(pin, event.currentTarget.value, true);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      finish(pin, null, true);
    }
  };

  return (
    <section ref={root} aria-labelledby={`${id}-title`} className={['ds-pinned-context', className].filter(Boolean).join(' ')}>
      <div className="ds-pinned-context__pinned">
        <div className="ds-pinned-context__heading">
          <span className="ds-pinned-context__icon" aria-hidden="true">
            <RiPushpinLine />
          </span>
          <h2 id={`${id}-title`} className="ds-pinned-context__title">
            {t.title}
          </h2>
          {pins.length > 0 && <span className="ds-pinned-context__count">{pins.length}</span>}
        </div>
        {pins.length === 0 ? (
          <p className="ds-pinned-context__empty">{t.empty}</p>
        ) : (
          <ul className="ds-pinned-context__pins" aria-labelledby={`${id}-title`}>
            {pins.map((pin, i) => (
              <li key={pin.id} data-pin={pin.id} className="ds-pinned-context__item">
                {editing === pin.id ? (
                  <Input
                    aria-label={t.field(pin.text)}
                    defaultValue={draft ?? pin.text}
                    onKeyDown={(event) => fieldKeys(event, pin)}
                    onBlur={(event) => editing === pin.id && finish(pin, event.currentTarget.value, false)}
                  />
                ) : (
                  <div className={['ds-pinned-context__pin', lit === pin.id && 'ds-pinned-context__pin--new'].filter(Boolean).join(' ')}>
                    <span className="ds-pinned-context__icon" aria-hidden="true">
                      <RiPushpinFill />
                    </span>
                    <span className="ds-pinned-context__text">{pin.text}</span>
                    <span className="ds-pinned-context__uses">{t.uses(pin.uses)}</span>
                    <Button
                      variant="ghost"
                      size="xs"
                      icon={<RiPencilLine />}
                      aria-label={t.edit(pin.text)}
                      className="ds-pinned-context__edit"
                      onClick={() => {
                        setEditing(pin.id);
                        refocus.current = `${pinAt(pin.id)} input`;
                      }}
                    />
                    <Button
                      variant="ghost"
                      size="xs"
                      icon={<RiUnpinLine />}
                      aria-label={t.unpin(pin.text)}
                      className="ds-pinned-context__unpin"
                      onClick={() => {
                        const next = pins[i + 1] ?? pins[i - 1];
                        refocus.current = facts.some((f) => f.id === pin.id) ? factAt(pin.id) : next ? `${pinAt(next.id)} .ds-pinned-context__unpin` : '.ds-pinned-context__fact';
                        drop(pin);
                      }}
                    />
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="ds-pinned-context__messages">
        <div className="ds-pinned-context__message">
          <p className="ds-pinned-context__bubble">{message}</p>
          {facts.length > 0 && (
            <div className="ds-pinned-context__facts" role="group" aria-label={t.facts}>
              {facts.map((fact) => {
                const on = pins.some((p) => p.id === fact.id);
                return (
                  <Button key={fact.id} variant={on ? 'secondary' : 'outline'} size="xs" leadingIcon={on ? <RiPushpinFill /> : <RiPushpinLine />} aria-pressed={on} data-fact={fact.id} className="ds-pinned-context__fact" onClick={() => toggle(fact)}>
                    {fact.label}
                  </Button>
                );
              })}
            </div>
          )}
        </div>
        {answer !== undefined && (
          <div className="ds-pinned-context__answer">
            <div className="ds-pinned-context__assistant">
              {assistantIcon !== undefined && (
                <span className="ds-pinned-context__icon" aria-hidden="true">
                  {assistantIcon}
                </span>
              )}
              {assistant}
            </div>
            <div className="ds-pinned-context__reply">{answer}</div>
            {used.length > 0 && (
              <div className="ds-pinned-context__used">
                {t.used}
                {used.map((text) => (
                  <Badge key={text} variant="tint" icon={<RiPushpinFill />}>
                    {text}
                  </Badge>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
      <span className="ds-pinned-context__status" role="status">
        {status}
      </span>
    </section>
  );
}
