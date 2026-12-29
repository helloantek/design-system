import { RiBracesLine, RiCommandLine, RiCornerDownLeftLine, RiFileCopyLine } from '@remixicon/react';
import { formatRunCost, promptLines, promptMissing, tokensPerSecond, type PromptRunStatus } from '@helloantek/ds-core';
import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { Button } from '../Button';
import { Input } from '../Input';
import { Kbd, KbdGroup } from '../Kbd';
import { fillPrompt, promptGaps, type PromptValues } from '../PromptLibrary';
import { Select, type SelectOption } from '../Select';
import { Spinner } from '../Spinner';
import { useControlled } from '../internal/useControlled';

// Styles live in @helloantek/ds-css (classes ds-prompt-playground*); this component renders the markup, keeps the values
// and says when the prompt can run. The run is yours: pass its answer in as it streams.

export type { PromptRunStatus };

/** One run of the prompt. */
export interface PromptRun {
  /** `thinking` until the first token, then `streaming`, then `done`. */
  status: PromptRunStatus;
  /** The answer so far. */
  output?: string;
  /** Since it started. */
  seconds: number;
  tokensIn?: number;
  tokensOut?: number;
  /** In `currency`. */
  cost?: number;
  /** In the footer once it is done: "Run 3 · same values as run 2". */
  note?: string;
}

export interface PromptPlaygroundLabels {
  title: string;
  model: string;
  template: string;
  variables: (count: number) => string;
  /** The footer while a variable is empty; it names the first one. */
  missing: (name: string, more: number) => string;
  /** Under an empty field. */
  fill: string;
  /** A chip's name for screen readers. */
  edit: (name: string, value: string) => string;
  thinking: string;
  streaming: string;
  output: string;
  tokensIn: (tokens: number) => string;
  tokensOut: (tokens: number) => string;
  seconds: (seconds: number) => string;
  speed: (tokens: number) => string;
  save: string;
  saveAs: (version: string) => string;
  copy: string;
  copied: string;
  run: string;
  again: string;
  stop: string;
  /** Read out once a run is done. */
  announceDone: (stats: string) => string;
}

const LABELS: PromptPlaygroundLabels = {
  title: 'Playground',
  model: 'Model',
  template: 'Template',
  variables: (count) => `${count} ${count === 1 ? 'variable' : 'variables'}`,
  missing: (name, more) => `Fill in {${name}}${more > 0 ? ` and ${more} more` : ''} to run`,
  fill: 'Fill this in to run',
  edit: (name, value) => `${name}: ${value || 'empty'}`,
  thinking: 'Thinking',
  streaming: 'Streaming',
  output: 'Output',
  tokensIn: (tokens) => `${tokens} in`,
  tokensOut: (tokens) => `${tokens} out`,
  seconds: (seconds) => `${seconds.toFixed(1)} s`,
  speed: (tokens) => `${tokens} tok/s`,
  save: 'Save as version',
  saveAs: (version) => `Save as ${version}`,
  copy: 'Copy',
  copied: 'Copied',
  run: 'Run',
  again: 'Run again',
  stop: 'Stop',
  announceDone: (stats) => `Done, ${stats}`,
};

export interface PromptPlaygroundProps {
  /** What is being tried: "support-answers · v13". */
  prompt?: string;
  /** The prompt with its {variables} in braces; each line on its own. */
  template: string;
  /** The variables' values by name. An empty string is a field left empty: it asks to be filled in. */
  values?: PromptValues;
  defaultValues?: PromptValues;
  onValuesChange?: (values: PromptValues) => void;
  /** What an empty field shows, by name. */
  placeholders?: PromptValues;
  /** The models to try it on; without them there is no Select. */
  models?: SelectOption[];
  model?: string;
  /** The first one by default. */
  defaultModel?: string;
  onModelChange?: (model: string) => void;
  /** The current or last run; without one the fields show. */
  run?: PromptRun | null;
  /** Run, or ⌘ ↵: the prompt with its values put in. */
  onRun?: (prompt: string, values: PromptValues) => void;
  onStop?: () => void;
  /** After the answer went to the clipboard. */
  onCopy?: (output: string) => void;
  /** Shows Save as version. */
  onSave?: (values: PromptValues) => void;
  /** The version a finished run is saved as: "v14". */
  nextVersion?: string;
  /** An ISO code (default USD). */
  currency?: string;
  labels?: Partial<PromptPlaygroundLabels>;
  className?: string;
}

/**
 * Figma pattern "Prompt Playground": one try of a prompt before it is saved. Every {variable} of the template is a chip
 * that shows its value and a field to fill it in; while one is empty Run waits and the footer names it. A run (⌘ ↵ too)
 * thinks, then streams its answer with a caret, with Stop; done, it shows its tokens, time and cost, with Copy and Run
 * again. Pressing a chip then opens the fields again at that variable.
 */
export function PromptPlayground({ prompt, template, values: valuesProp, defaultValues = {}, onValuesChange, placeholders = {}, models, model: modelProp, defaultModel, onModelChange, run, onRun, onStop, onCopy, onSave, nextVersion, currency = 'USD', labels, className }: PromptPlaygroundProps) {
  const t = { ...LABELS, ...labels };
  const id = useId();
  const [values, setValues] = useControlled(valuesProp, defaultValues, onValuesChange);
  const [model, setModel] = useControlled(modelProp, defaultModel ?? models?.[0]?.value ?? '', onModelChange);
  const [editing, setEditing] = useState(false);
  const [copied, setCopied] = useState(false);
  const rootRef = useRef<HTMLElement>(null);
  const focusField = useRef<string | null>(null);
  const acted = useRef(false);
  const names = promptGaps(template);
  const missing = promptMissing(names, values);
  const fieldId = (name: string) => `${id}-field-${names.indexOf(name)}`;
  const status = run?.status ?? 'idle';
  const running = status === 'thinking' || status === 'streaming';
  const fields = !running && (status === 'idle' || editing);
  const speed = run ? tokensPerSecond(run.tokensOut, run.seconds) : undefined;
  const stats = !run
    ? ''
    : [
        status === 'done' && run.tokensIn !== undefined && t.tokensIn(run.tokensIn),
        status === 'done' && run.tokensOut !== undefined && t.tokensOut(run.tokensOut),
        t.seconds(run.seconds),
        status !== 'thinking' && speed !== undefined && t.speed(speed),
        status === 'done' && run.cost !== undefined && formatRunCost(run.cost, currency),
      ]
        .filter(Boolean)
        .join(' · ');

  // Run and the fields go away while it runs, Stop once it is done: focus moves to the button that took their place.
  useEffect(() => {
    if (running) {
      setEditing(false);
      setCopied(false);
    }
    if (!acted.current) return;
    if (!running) acted.current = false;
    if (document.activeElement === document.body) rootRef.current?.querySelector<HTMLElement>('.ds-prompt-playground__footer .ds-button:last-child')?.focus();
  }, [running]);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  useEffect(() => {
    if (focusField.current === null) return;
    document.getElementById(fieldId(focusField.current))?.focus();
    focusField.current = null;
  });

  const edit = (name: string) => {
    focusField.current = name;
    setEditing(true);
  };
  const start = () => {
    if (running) return;
    if (missing.length > 0) {
      // Marks what is empty and goes to the first one.
      setValues({ ...values, ...Object.fromEntries(missing.map((name) => [name, ''])) });
      edit(missing[0]);
      return;
    }
    acted.current = true;
    onRun?.(fillPrompt(template, values), values);
  };
  const stop = () => {
    acted.current = true;
    onStop?.();
  };
  const copy = () => {
    const text = run?.output ?? '';
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopied(true);
    onCopy?.(text);
  };
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== 'Enter' || !(event.metaKey || event.ctrlKey) || event.altKey || event.shiftKey) return;
    event.preventDefault();
    start();
  };

  return (
    <section ref={rootRef} aria-labelledby={`${id}-title`} className={['ds-prompt-playground', className].filter(Boolean).join(' ')} onKeyDown={onKeyDown}>
      <div className="ds-prompt-playground__header">
        <RiBracesLine aria-hidden />
        <h3 id={`${id}-title`} className="ds-prompt-playground__title">
          {t.title}
        </h3>
        {prompt !== undefined && <span className="ds-prompt-playground__prompt">{prompt}</span>}
        {models && models.length > 0 && <Select size="sm" aria-label={t.model} options={models} value={model} onValueChange={(v) => v && setModel(v)} disabled={running} />}
      </div>
      <div className="ds-prompt-playground__body">
        <div className="ds-prompt-playground__template">
          <p className="ds-prompt-playground__label">{t.template}</p>
          {promptLines(template).map((line, i) => (
            <p key={i} className="ds-prompt-playground__line">
              {line.map((piece, j) => {
                if (typeof piece === 'string') return <span key={j}>{piece}</span>;
                const value = (values[piece.name] ?? '').trim();
                return (
                  <button key={j} type="button" aria-label={t.edit(piece.name, value)} disabled={running} className={value ? 'ds-prompt-playground__variable' : 'ds-prompt-playground__variable ds-prompt-playground__variable--empty'} onClick={() => edit(piece.name)}>
                    {value || `{${piece.name}}`}
                  </button>
                );
              })}
            </p>
          ))}
        </div>
        {fields && names.length > 0 && (
          <div className="ds-prompt-playground__fields">
            {names.map((name) => (
              <div key={name} className="ds-prompt-playground__field">
                <label htmlFor={fieldId(name)} className="ds-prompt-playground__name">
                  {name}
                </label>
                <Input
                  id={fieldId(name)}
                  placeholder={placeholders[name]}
                  value={values[name] ?? ''}
                  error={values[name] !== undefined && missing.includes(name) ? t.fill : undefined}
                  onChange={(event) => setValues({ ...values, [name]: event.target.value })}
                  onBlur={() => values[name] === undefined && setValues({ ...values, [name]: '' })}
                />
              </div>
            ))}
          </div>
        )}
        {run && (
          <div aria-busy={running || undefined} className="ds-prompt-playground__output">
            <p className="ds-prompt-playground__row">
              {running && <Spinner size="sm" decorative />}
              <strong>{status === 'done' ? t.output : status === 'streaming' ? t.streaming : t.thinking}</strong>
              <span>{stats}</span>
            </p>
            {status !== 'thinking' && (
              <p className="ds-prompt-playground__text">
                {run.output}
                {status === 'streaming' && <span aria-hidden className="ds-prompt-playground__caret" />}
              </p>
            )}
          </div>
        )}
      </div>
      <div className="ds-prompt-playground__footer">
        <span id={`${id}-note`} className={missing.some((name) => values[name] !== undefined) ? 'ds-prompt-playground__note ds-prompt-playground__note--missing' : 'ds-prompt-playground__note'}>
          {missing.length > 0 ? t.missing(missing[0], missing.length - 1) : status === 'done' && run?.note !== undefined ? run.note : t.variables(names.length)}
        </span>
        {running ? (
          <Button variant="ghost" size="sm" onClick={stop}>
            {t.stop}
          </Button>
        ) : (
          <>
            {status === 'done' && (
              <Button variant="ghost" size="sm" leadingIcon={<RiFileCopyLine />} onClick={copy}>
                {copied ? t.copied : t.copy}
              </Button>
            )}
            {onSave && (
              <Button variant="ghost" size="sm" onClick={() => onSave(values)}>
                {status === 'done' && nextVersion !== undefined ? t.saveAs(nextVersion) : t.save}
              </Button>
            )}
            <Button
              size="sm"
              disabled={missing.length > 0}
              aria-describedby={missing.length > 0 ? `${id}-note` : undefined}
              aria-keyshortcuts="Meta+Enter Control+Enter"
              trailingIcon={
                <KbdGroup>
                  <Kbd size="sm" variant="inverted" icon={<RiCommandLine />} label="Command" />
                  <Kbd size="sm" variant="inverted" icon={<RiCornerDownLeftLine />} label="Enter" />
                </KbdGroup>
              }
              onClick={start}
            >
              {status === 'done' ? t.again : t.run}
            </Button>
          </>
        )}
      </div>
      <span role="status" className="ds-prompt-playground__hidden">
        {status === 'thinking' ? t.thinking : status === 'streaming' ? t.streaming : status === 'done' ? t.announceDone(stats) : ''}
      </span>
    </section>
  );
}
