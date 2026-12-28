import { ChangeDetectionStrategy, Component, ElementRef, afterRenderEffect, booleanAttribute, computed, effect, inject, input, model, output, signal, untracked } from '@angular/core';
import { formatRunCost, promptLines, promptMissing, tokensPerSecond, type PromptPiece, type PromptRunStatus } from '@helloantek/ds-core';
import { DsButton } from '../button/button';
import { DsInput } from '../input/input';
import { uniqueId } from '../internal/ids';
import { riBracesLineHidden, riCommandLine, riCornerDownLeftLine, riFileCopyLineLead } from '../internal/remix';
import { DsKbd, DsKbdGroup } from '../kbd/kbd';
import { fillPrompt, promptGaps, type PromptValues } from '../prompt-library/prompt-library';
import { DsSelect, type SelectOption } from '../select/select';
import { DsLeadingIcon, DsTrailingIcon } from '../slots/slots';
import { DsSpinner } from '../spinner/spinner';

// Styles live in @helloantek/ds-css (classes ds-prompt-playground*); this component renders ds-react's PromptPlayground
// markup, keeps the values and says when the prompt can run. The run is yours: pass its answer in as it streams.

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

/**
 * Figma pattern "Prompt Playground" on a native `<section>`: one try of a prompt before it is saved. Every {variable} of
 * the template is a chip that shows its value and a field to fill it in; while one is empty Run waits and the footer
 * names it. A run (⌘ ↵ too) thinks, then streams its answer with a caret, with Stop; done, it shows its tokens, time and
 * cost, with Copy and Run again. Pressing a chip then opens the fields again at that variable.
 *
 *     <section dsPromptPlayground [template]="template" [(values)]="values" [run]="run()" (start)="send($event.prompt)"></section>
 */
@Component({
  selector: 'section[dsPromptPlayground]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsButton, DsInput, DsKbd, DsKbdGroup, DsLeadingIcon, DsSelect, DsSpinner, DsTrailingIcon],
  host: {
    class: 'ds-prompt-playground',
    '[attr.aria-labelledby]': 'id + "-title"',
    '[attr.prompt]': 'null',
    '[attr.template]': 'null',
    '[attr.values]': 'null',
    '[attr.placeholders]': 'null',
    '[attr.models]': 'null',
    '[attr.model]': 'null',
    '[attr.run]': 'null',
    '[attr.saveButton]': 'null',
    '[attr.nextVersion]': 'null',
    '[attr.currency]': 'null',
    '[attr.labels]': 'null',
    '(keydown)': 'onKeyDown($event)',
  },
  template: `
    <div class="ds-prompt-playground__header">
      ${riBracesLineHidden}
      <h3 class="ds-prompt-playground__title" [id]="id + '-title'">{{ t().title }}</h3>
      @if (prompt() !== undefined) {
        <span class="ds-prompt-playground__prompt">{{ prompt() }}</span>
      }
      @if (models().length > 0) {
        <ds-select size="sm" [aria-label]="t().model" [options]="models()" [value]="model() ?? models()[0].value" (valueChange)="pickModel($event)" [disabled]="running()" />
      }
    </div>
    <div class="ds-prompt-playground__body">
      <div class="ds-prompt-playground__template">
        <p class="ds-prompt-playground__label">{{ t().template }}</p>
        @for (line of lines(); track $index) {
          <p class="ds-prompt-playground__line">@for (piece of line; track $index) {@if (isWords(piece)) {<span>{{ piece }}</span>} @else {<button type="button" [attr.aria-label]="t().edit(piece.name, valueOf(piece.name))" [disabled]="running()" class="ds-prompt-playground__variable" [class.ds-prompt-playground__variable--empty]="!valueOf(piece.name)" (click)="edit(piece.name)">{{ valueOf(piece.name) || '{' + piece.name + '}' }}</button>}}</p>
        }
      </div>
      @if (fields() && names().length > 0) {
        <div class="ds-prompt-playground__fields">
          @for (name of names(); track name) {
            <div class="ds-prompt-playground__field">
              <label class="ds-prompt-playground__name" [attr.for]="fieldId(name)">{{ name }}</label>
              <ds-input [id]="fieldId(name)" [placeholder]="placeholders()[name]" [value]="values()[name] ?? ''" [error]="values()[name] !== undefined && missing().includes(name) ? t().fill : undefined" (valueChange)="fill(name, $event)" (touch)="visit(name)" />
            </div>
          }
        </div>
      }
      @if (run(); as r) {
        <div [attr.aria-busy]="running() || null" class="ds-prompt-playground__output">
          <p class="ds-prompt-playground__row">
            @if (running()) {
              <span dsSpinner size="sm" decorative></span>
            }
            <strong>{{ r.status === 'done' ? t().output : r.status === 'streaming' ? t().streaming : t().thinking }}</strong>
            <span>{{ stats() }}</span>
          </p>
          @if (r.status !== 'thinking') {
            <p class="ds-prompt-playground__text">{{ r.output }}@if (r.status === 'streaming') {<span aria-hidden="true" class="ds-prompt-playground__caret"></span>}</p>
          }
        </div>
      }
    </div>
    <div class="ds-prompt-playground__footer">
      <span class="ds-prompt-playground__note" [class.ds-prompt-playground__note--missing]="asks()" [id]="id + '-note'">{{ note() }}</span>
      @if (running()) {
        <button dsButton variant="ghost" size="sm" (click)="halt()">{{ t().stop }}</button>
      } @else {
        @if (status() === 'done') {
          <button dsButton variant="ghost" size="sm" (click)="copyOutput()">${riFileCopyLineLead}{{ copied() ? t().copied : t().copy }}</button>
        }
        @if (saveButton()) {
          <button dsButton variant="ghost" size="sm" (click)="save.emit(values())">{{ saveName() }}</button>
        }
        <button dsButton size="sm" [disabled]="missing().length > 0" [attr.aria-describedby]="missing().length > 0 ? id + '-note' : null" aria-keyshortcuts="Meta+Enter Control+Enter" (click)="begin()">
          {{ status() === 'done' ? t().again : t().run }}<kbd dsKbdGroup dsTrailingIcon><kbd dsKbd size="sm" variant="inverted" label="Command">${riCommandLine}</kbd><kbd dsKbd size="sm" variant="inverted" label="Enter">${riCornerDownLeftLine}</kbd></kbd>
        </button>
      }
    </div>
    <span role="status" class="ds-prompt-playground__hidden">{{ announcement() }}</span>
  `,
})
export class DsPromptPlayground {
  /** What is being tried: "support-answers · v13". */
  readonly prompt = input<string | undefined>(undefined);
  /** The prompt with its {variables} in braces; each line on its own. */
  readonly template = input.required<string>();
  /** The variables' values by name, two-way with `[(values)]`. An empty string is a field left empty: it asks to be filled in. */
  readonly values = model<PromptValues>({});
  /** What an empty field shows, by name. */
  readonly placeholders = input<PromptValues>({});
  /** The models to try it on; without them there is no Select. */
  readonly models = input<SelectOption[]>([]);
  /** The picked model, two-way with `[(model)]`. The first one by default. */
  readonly model = model<string | undefined>(undefined);
  /** The current or last run; without one the fields show. */
  readonly run = input<PromptRun | null | undefined>(undefined);
  /** Shows Save as version (`(save)`). */
  readonly saveButton = input(false, { transform: booleanAttribute });
  /** The version a finished run is saved as: "v14". */
  readonly nextVersion = input<string | undefined>(undefined);
  /** An ISO code. */
  readonly currency = input('USD');
  readonly labels = input<Partial<PromptPlaygroundLabels>>({});

  /** Run, or ⌘ ↵: the prompt with its values put in. */
  readonly start = output<{ prompt: string; values: PromptValues }>();
  readonly stop = output<void>();
  /** After the answer went to the clipboard. */
  readonly copy = output<string>();
  readonly save = output<PromptValues>();

  protected readonly id = uniqueId('ds-prompt-playground');
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  protected readonly t = computed<PromptPlaygroundLabels>(() => ({ ...LABELS, ...this.labels() }));
  protected readonly lines = computed(() => promptLines(this.template()));
  protected readonly names = computed(() => promptGaps(this.template()));
  protected readonly missing = computed(() => promptMissing(this.names(), this.values()));
  protected readonly status = computed(() => this.run()?.status ?? 'idle');
  protected readonly running = computed(() => this.status() === 'thinking' || this.status() === 'streaming');
  private readonly editing = signal(false);
  protected readonly copied = signal(false);
  protected readonly fields = computed(() => !this.running() && (this.status() === 'idle' || this.editing()));
  protected readonly stats = computed(() => {
    const run = this.run();
    if (!run) return '';
    const t = this.t();
    const done = run.status === 'done';
    const speed = tokensPerSecond(run.tokensOut, run.seconds);
    return [
      done && run.tokensIn !== undefined && t.tokensIn(run.tokensIn),
      done && run.tokensOut !== undefined && t.tokensOut(run.tokensOut),
      t.seconds(run.seconds),
      run.status !== 'thinking' && speed !== undefined && t.speed(speed),
      done && run.cost !== undefined && formatRunCost(run.cost, this.currency()),
    ]
      .filter(Boolean)
      .join(' · ');
  });
  protected readonly asks = computed(() => this.missing().some((name) => this.values()[name] !== undefined));
  protected readonly note = computed(() => {
    const t = this.t();
    const missing = this.missing();
    if (missing.length > 0) return t.missing(missing[0], missing.length - 1);
    return this.status() === 'done' && this.run()?.note !== undefined ? this.run()!.note : t.variables(this.names().length);
  });
  protected readonly saveName = computed(() => {
    const next = this.nextVersion();
    return this.status() === 'done' && next !== undefined ? this.t().saveAs(next) : this.t().save;
  });
  protected readonly announcement = computed(() => {
    const t = this.t();
    const status = this.status();
    return status === 'thinking' ? t.thinking : status === 'streaming' ? t.streaming : status === 'done' ? t.announceDone(this.stats()) : '';
  });
  private readonly focusField = signal<string | null>(null);
  private acted = false;

  constructor() {
    effect(() => {
      if (!this.running()) return;
      this.editing.set(false);
      this.copied.set(false);
    });
    effect((onCleanup) => {
      if (!this.copied()) return;
      const timer = setTimeout(() => this.copied.set(false), 2000);
      onCleanup(() => clearTimeout(timer));
    });
    // Run and the fields go away while it runs, Stop once it is done: focus moves to the button that took their place.
    afterRenderEffect(() => {
      const running = this.running();
      if (!this.acted) return;
      if (!running) this.acted = false;
      if (document.activeElement === document.body) untracked(() => this.host.querySelector<HTMLElement>('.ds-prompt-playground__footer .ds-button:last-child')?.focus());
    });
    afterRenderEffect(() => {
      const name = this.focusField();
      if (name === null) return;
      untracked(() => {
        this.focusField.set(null);
        document.getElementById(this.fieldId(name))?.focus();
      });
    });
  }

  protected isWords(piece: PromptPiece): piece is string {
    return typeof piece === 'string';
  }

  protected valueOf(name: string) {
    return (this.values()[name] ?? '').trim();
  }

  protected fieldId(name: string) {
    return `${this.id}-field-${this.names().indexOf(name)}`;
  }

  protected fill(name: string, value: string) {
    this.values.set({ ...this.values(), [name]: value });
  }

  protected visit(name: string) {
    if (this.values()[name] === undefined) this.fill(name, '');
  }

  protected pickModel(value: string | string[] | null) {
    if (typeof value === 'string' && value) this.model.set(value);
  }

  protected edit(name: string) {
    this.focusField.set(name);
    this.editing.set(true);
  }

  protected begin() {
    if (this.running()) return;
    const missing = this.missing();
    if (missing.length > 0) {
      // Marks what is empty and goes to the first one.
      this.values.set({ ...this.values(), ...Object.fromEntries(missing.map((name) => [name, ''])) });
      this.edit(missing[0]);
      return;
    }
    this.acted = true;
    this.start.emit({ prompt: fillPrompt(this.template(), this.values()), values: this.values() });
  }

  protected halt() {
    this.acted = true;
    this.stop.emit();
  }

  protected copyOutput() {
    const text = this.run()?.output ?? '';
    navigator.clipboard?.writeText(text).catch(() => {});
    this.copied.set(true);
    this.copy.emit(text);
  }

  protected onKeyDown(event: KeyboardEvent) {
    if (event.key !== 'Enter' || !(event.metaKey || event.ctrlKey) || event.altKey || event.shiftKey) return;
    event.preventDefault();
    this.begin();
  }
}
