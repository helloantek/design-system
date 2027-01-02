import { variantsReady, type VariantState } from '@helloantek/ds-core';
import { RiArrowGoBackLine, RiCheckLine } from '@remixicon/react';
import { useEffect, useId, useRef, type ReactNode } from 'react';
import { Button } from '../Button';
import { Spinner } from '../Spinner';
import { useControlled } from '../internal/useControlled';

// Styles live in @helloantek/ds-css (classes ds-response-variants*); this component renders two answers to one
// message and the pick between them. Writing the answers is yours: pass each one's state as it changes.

export type { VariantState };

export interface ResponseVariant {
  id: string;
  /** What it is doing: thinking (no text yet), writing (text arrives) or done. */
  state: VariantState;
  /** The answer so far. */
  text?: ReactNode;
}

export interface ResponseVariantsLabels {
  question: string;
  hint: string;
  /** "Response 1". */
  response: (n: number) => string;
  thinking: string;
  writing: string;
  prefer: string;
  /** "You kept Response 2. Response 1 is folded away." */
  kept: (kept: string, folded: string) => string;
  undo: string;
}

const LABELS: ResponseVariantsLabels = {
  question: 'Which response is better?',
  hint: 'Pick one to keep it in the chat.',
  response: (n) => `Response ${n}`,
  thinking: 'Thinking…',
  writing: 'Writing…',
  prefer: 'I prefer this',
  kept: (kept, folded) => `You kept ${kept}. ${folded} is folded away.`,
  undo: 'Undo',
};

export interface ResponseVariantsProps {
  /** The message both answers reply to. */
  message: ReactNode;
  /** The answers, usually two. */
  variants: ResponseVariant[];
  /** The kept answer; leave out for uncontrolled. `null` is undecided. */
  picked?: string | null;
  defaultPicked?: string | null;
  onPickedChange?: (id: string | null) => void;
  /** The assistant's name above the kept answer: "Claude". */
  assistant: ReactNode;
  /** Its logo, 16 px. */
  assistantIcon?: ReactNode;
  labels?: Partial<ResponseVariantsLabels>;
  className?: string;
}

/**
 * Figma pattern "Response Variants": two answers to the same message side by side under "Which response is better?".
 * The pick waits until both are written; "I prefer this" keeps one in the chat and folds the other away, Undo brings
 * both back. In a narrow container the answers stack.
 */
export function ResponseVariants({ message, variants, picked: pickedProp, defaultPicked = null, onPickedChange, assistant, assistantIcon, labels, className }: ResponseVariantsProps) {
  const t = { ...LABELS, ...labels };
  const id = useId();
  const [picked, setPicked] = useControlled(pickedProp, defaultPicked, onPickedChange);
  const ready = variantsReady(variants.map((v) => v.state));
  const root = useRef<HTMLElement>(null);
  const refocus = useRef<string | null>(null);

  useEffect(() => {
    const target = refocus.current;
    if (target === null || !root.current) return;
    refocus.current = null;
    root.current.querySelector<HTMLElement>(target)?.focus();
  });

  const kept = picked === null ? -1 : variants.findIndex((v) => v.id === picked);
  const icon = assistantIcon !== undefined && (
    <span className="ds-response-variants__icon" aria-hidden="true">
      {assistantIcon}
    </span>
  );

  return (
    <section ref={root} aria-labelledby={`${id}-q`} className={['ds-response-variants', className].filter(Boolean).join(' ')}>
      <div className="ds-response-variants__message">
        <p className="ds-response-variants__bubble">{message}</p>
      </div>
      {kept !== -1 ? (
        <>
          <div className="ds-response-variants__answer">
            <div id={`${id}-q`} className="ds-response-variants__assistant">
              {icon}
              {assistant}
            </div>
            <div className="ds-response-variants__text">{variants[kept].text}</div>
          </div>
          <div className="ds-response-variants__folded" role="status">
            <RiCheckLine aria-hidden className="ds-response-variants__check" />
            <span className="ds-response-variants__folded-text">
              {t.kept(
                t.response(kept + 1),
                variants
                  .map((_, i) => t.response(i + 1))
                  .filter((_, i) => i !== kept)
                  .join(', '),
              )}
            </span>
            <Button
              variant="ghost"
              size="xs"
              leadingIcon={<RiArrowGoBackLine />}
              className="ds-response-variants__undo"
              onClick={() => {
                refocus.current = `[data-variant="${CSS.escape(variants[kept].id)}"] .ds-response-variants__prefer`;
                setPicked(null);
              }}
            >
              {t.undo}
            </Button>
          </div>
        </>
      ) : (
        <>
          <div className="ds-response-variants__question">
            {icon}
            <div className="ds-response-variants__question-text">
              <h3 id={`${id}-q`} className="ds-response-variants__title">
                {t.question}
              </h3>
              <p className="ds-response-variants__hint">{t.hint}</p>
            </div>
          </div>
          <div className="ds-response-variants__variants">
            {variants.map((v, i) => (
              <section key={v.id} data-variant={v.id} aria-labelledby={`${id}-v${i}`} aria-busy={v.state !== 'done' || undefined} className="ds-response-variants__variant">
                <h4 id={`${id}-v${i}`} className="ds-response-variants__label">
                  {t.response(i + 1)}
                </h4>
                {v.state !== 'done' && (
                  <div className="ds-response-variants__state">
                    <Spinner decorative />
                    {v.state === 'thinking' ? t.thinking : t.writing}
                  </div>
                )}
                {v.state !== 'thinking' && v.text !== undefined && <div className="ds-response-variants__text">{v.text}</div>}
                <span className="ds-response-variants__push" aria-hidden="true" />
                <Button
                  variant="outline"
                  size="xs"
                  className="ds-response-variants__prefer"
                  disabled={!ready}
                  onClick={() => {
                    refocus.current = '.ds-response-variants__undo';
                    setPicked(v.id);
                  }}
                >
                  {t.prefer}
                </Button>
              </section>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
