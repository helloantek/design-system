import { ChangeDetectionStrategy, Component, Directive, ElementRef, HostAttributeToken, computed, contentChild, inject, input, model } from '@angular/core';
import { DsIcon, DsTrailingIcon } from '../slots/slots';
import { uniqueId } from '../internal/ids';
import { riArrowDownSLine, riArrowRightSLine } from '../internal/remix';

// Styles live in @helloantek/ds-css (classes ds-trace*); these render ds-react's Trace, TraceLine, TraceCollapsible,
// TraceContent and TraceCode markup: a column of steps, each a line (a link or a button when it acts), and collapsible
// steps whose trigger opens what the step returned.

/** Figma "Status". */
export type TraceStatus = 'done' | 'running' | 'error' | 'pending';

const STATUS_LABELS: Record<TraceStatus, string | undefined> = { done: undefined, running: 'In progress', error: 'Failed', pending: 'Not started' };

// The inside of a line, shared by DsTraceLine and DsTraceCollapsible's trigger (`hasIcon`, `hasTrailing`, `label`,
// `description` come from the component): before the title, after it, and the trigger's chevron.
const BEFORE_TITLE = '<span class="ds-trace-line__line">@if (hasIcon()) {<span class="ds-trace-line__icon" aria-hidden="true"><ng-content select="[dsIcon]" /></span>}<span class="ds-trace-line__title"><span class="ds-trace-line__text">';
const AFTER_TITLE = '</span>@if (description() !== undefined) {<span class="ds-trace-line__description">{{ description() }}</span>}@if (hasTrailing()) {<span class="ds-trace-line__trailing" aria-hidden="true"><ng-content select="[dsTrailingIcon]" /></span>}</span></span>@if (label()) {<span class="ds-trace-line__status">, {{ label() }}</span>}';
const CHEVRON = `<span class="ds-trace-line__chevron" aria-hidden="true">@if (open()) {${riArrowDownSLine}} @else {${riArrowRightSLine}}</span>`;

/** Inputs shared by a line and a collapsible step. */
@Directive()
abstract class TraceLineParts {
  /** Figma "Status" (default `done`): `running` sweeps a light over the title, `error` is red, `pending` is faded. */
  readonly status = input<TraceStatus>('done');
  /** Figma "Description text": a short muted detail after the title (a count, a duration, a domain). */
  readonly description = input<string>();
  /** Read out after the title for running, failed and pending steps (defaults "In progress", "Failed", "Not started"). */
  readonly statusLabel = input<string>();
  protected readonly icon = contentChild(DsIcon, { descendants: false });
  protected readonly trailing = contentChild(DsTrailingIcon, { descendants: false });
  protected readonly hasIcon = computed(() => !!this.icon());
  protected readonly hasTrailing = computed(() => !!this.trailing());
  protected readonly label = computed(() => this.statusLabel() ?? STATUS_LABELS[this.status()]);
  protected readonly lineClass = computed(() => `ds-trace-line ds-trace-line--${this.status()}`);
}

/**
 * Figma "Trace" on a native `<div>`: the steps an AI agent took, 8 px apart.
 *
 *     <div dsTrace>
 *       <div dsTraceLine>…</div>
 *       <div dsTraceCollapsible title="Ran pnpm test" [open]="true">…</div>
 *     </div>
 */
@Directive({ selector: 'div[dsTrace]', host: { class: 'ds-trace' } })
export class DsTrace {}

/**
 * Figma "Trace Line" Type=Line: one step, on a `<div>`, an `<a>` (a link; `target="_blank"` adds `rel="noreferrer"`)
 * or a `<button>` (it acts). The title is the content; a 16 px icon is marked `dsIcon`, a trailing one (an arrow on a
 * link) `dsTrailingIcon`.
 *
 *     <a dsTraceLine href="…" target="_blank" description="pnpm.io"><svg dsIcon …></svg>Settings</a>
 */
@Component({
  selector: 'div[dsTraceLine], a[dsTraceLine], button[dsTraceLine]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'lineClass()',
    '[attr.type]': 'isButton ? "button" : null',
    '[attr.rel]': 'relValue()',
    '[attr.status]': 'null',
    '[attr.description]': 'null',
    '[attr.statusLabel]': 'null',
  },
  template: `${BEFORE_TITLE}<ng-content />${AFTER_TITLE}`,
})
export class DsTraceLine extends TraceLineParts {
  /** The link's `rel` (default `noreferrer` with `target="_blank"`). */
  readonly rel = input<string>();
  private readonly target = inject(new HostAttributeToken('target'), { optional: true });
  private readonly isLink = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement.localName === 'a';
  protected readonly isButton = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement.localName === 'button';
  protected readonly relValue = computed(() => (this.isLink ? (this.rel() ?? (this.target === '_blank' ? 'noreferrer' : null)) : null));
}

/**
 * Figma "Trace Line" Type=Trigger / Trigger open with its "Trace Content", on a native `<div>`: a step that opens to
 * show what it returned (the content). `title`, `[(open)]`; the icons as on a line.
 *
 *     <div dsTraceCollapsible title="Ran node --version" [open]="true"><svg dsIcon …></svg><pre dsTraceCode>v22.11.0</pre></div>
 */
@Component({
  selector: 'div[dsTraceCollapsible]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'ds-trace-collapsible',
    '[attr.title]': 'null',
    '[attr.open]': 'null',
    '[attr.status]': 'null',
    '[attr.description]': 'null',
    '[attr.statusLabel]': 'null',
  },
  template: `<button type="button" [class]="lineClass()" [attr.aria-expanded]="open()" [attr.aria-controls]="contentId" (click)="toggle($event)">${BEFORE_TITLE}{{ title() }}${AFTER_TITLE}${CHEVRON}</button><div class="ds-trace-content" [id]="contentId" [hidden]="!open()"><div class="ds-trace-content__body"><ng-content /></div></div>`,
})
export class DsTraceCollapsible extends TraceLineParts {
  /** Figma "Title" of the trigger. */
  readonly title = input.required<string>();
  /** Figma Type=Trigger open; two-way with `[(open)]`. */
  readonly open = model(false);
  protected readonly contentId = `${uniqueId('ds-trace')}-content`;

  protected toggle(event: Event) {
    event.preventDefault();
    this.open.set(!this.open());
  }
}

/** Figma "Trace Content" on a native `<div>`: what a step returned, 24 px in with a rule under the step's icon. */
@Component({
  selector: 'div[dsTraceContent]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ds-trace-content' },
  template: `<div class="ds-trace-content__body"><ng-content /></div>`,
})
export class DsTraceContent {}

/** The demos' command output in a Trace Content, on a native `<pre>`: 12/16 Geist Mono on fill-1. */
@Directive({ selector: 'pre[dsTraceCode]', host: { class: 'ds-trace-code' } })
export class DsTraceCode {}
