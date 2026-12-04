import { ChangeDetectionStrategy, Component, Directive, InjectionToken, computed, forwardRef, contentChild, inject, input, signal, type Signal } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { DsIcon } from '../slots/slots';
import { riExpandVerticalLine } from '../internal/remix';

// Styles live in @helloantek/ds-css (classes ds-diff*); these render ds-react's Diff markup: a card with the file's
// header, then lines with their numbers, signs and code. ds-core's `diffLines` turns two versions of a text into rows.

/** Figma "Type" of a line with code (Folded and Actions are DsDiffFold and DsDiffActions). */
export type DiffLineType = 'context' | 'added' | 'removed' | 'empty' | 'hunk';
/** Figma "Numbers": an old and a new number, or one. */
export type DiffNumbers = 'both' | 'single';
/** Figma "syntax" colours. */
export type DiffTokenKind = 'keyword' | 'string' | 'constant' | 'function' | 'variable' | 'tag' | 'comment';

/** The numbers of the lines inside: the Diff's `numbers`, `single` inside a split. */
const DS_DIFF_NUMBERS = new InjectionToken<{ numbers: Signal<DiffNumbers> }>('DS_DIFF_NUMBERS');

/** The split view on a native `<div>`: two `<div dsDiffSide>`, the old file's lines and the new file's, each with one number. */
@Directive({
  selector: 'div[dsDiffSplit]',
  host: { class: 'ds-diff__content ds-diff__split' },
  providers: [{ provide: DS_DIFF_NUMBERS, useExisting: forwardRef(() => DsDiffSplit) }],
})
export class DsDiffSplit {
  readonly numbers = signal<DiffNumbers>('single').asReadonly();
}

/** One side of a DsDiffSplit, on a native `<div>`: its lines (focusable, so the keyboard can scroll long lines). */
@Component({
  selector: 'div[dsDiffSide]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ds-diff__side', tabindex: '0' },
  template: `<div class="ds-diff__lines"><ng-content /></div>`,
})
export class DsDiffSide {}

/**
 * Figma "Diff" on a native `<figure>`: a file's changes in a card. `title` (the path), an icon marked `dsIcon`,
 * `added` and `removed` counts, `numbers`; the content is `dsDiffLine`, `dsDiffFold` and `dsDiffActions` lines, or
 * one `dsDiffSplit`.
 *
 *     <figure dsDiff title="src/notes/sync.ts" [added]="5" [removed]="1" numbers="single">
 *       <svg dsIcon …></svg>
 *       <div dsDiffLine type="added" [number]="19" code="    const saved = …"></div>
 *     </figure>
 */
@Component({
  selector: 'figure[dsDiff]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgTemplateOutlet],
  providers: [{ provide: DS_DIFF_NUMBERS, useExisting: forwardRef(() => DsDiff) }],
  host: { class: 'ds-diff', '[attr.title]': 'null', '[attr.added]': 'null', '[attr.removed]': 'null', '[attr.numbers]': 'null' },
  template: `<figcaption class="ds-diff__header">@if (icon()) {<span class="ds-diff__icon" aria-hidden="true"><ng-content select="[dsIcon]" /></span>}<span class="ds-diff__title">{{ title() }}</span>@if (added() !== undefined || removed() !== undefined) {<span class="ds-diff__stats">@if (added() !== undefined) {<span class="ds-diff__added" [attr.aria-label]="added() + ' added'">+{{ added() }}</span>}@if (removed() !== undefined) {<span class="ds-diff__removed" [attr.aria-label]="removed() + ' removed'">−{{ removed() }}</span>}</span>}</figcaption><ng-template #content><ng-content /></ng-template>@if (split()) {<ng-container [ngTemplateOutlet]="content" />} @else {<div class="ds-diff__content" tabindex="0"><div class="ds-diff__lines"><ng-container [ngTemplateOutlet]="content" /></div></div>}`,
})
export class DsDiff {
  /** Figma "Title": the file's path. */
  readonly title = input.required<string>();
  /** Figma "Added" and "Removed": the counts in the header. */
  readonly added = input<number>();
  readonly removed = input<number>();
  /** Figma "Numbers" of its lines (default `both`; a split's sides are always `single`). */
  readonly numbers = input<DiffNumbers>('both');
  protected readonly icon = contentChild(DsIcon, { descendants: false });
  protected readonly split = contentChild(DsDiffSplit, { descendants: false });
}

// The gutter of a line: two numbers or one (`gutterOld`, `gutterNew`, `gutterOne`), and the rule of a change.
const GUTTER = `<span class="ds-diff-line__gutter">@if (numbersValue() === 'both') {<span class="ds-diff-line__number ds-diff-line__number--old">{{ gutterOld() }}</span><span class="ds-diff-line__number ds-diff-line__number--new">{{ gutterNew() }}</span>} @else {<span class="ds-diff-line__number">{{ gutterOne() }}</span>}@if (rule()) {<span class="ds-diff-line__rule" aria-hidden="true"></span>}</span>`;

/** Inherits the Diff's (or the split side's) `numbers` unless set. */
@Directive()
abstract class DiffLineBase {
  /** Overrides the Diff's `numbers`. */
  readonly numbers = input<DiffNumbers>();
  private readonly inherited = inject(DS_DIFF_NUMBERS, { optional: true });
  protected readonly numbersValue = computed(() => this.numbers() ?? this.inherited?.numbers() ?? 'both');
}

const SIGNS: Partial<Record<DiffLineType, string>> = { context: ' ', added: '+', removed: '-' };
const STATUS: Partial<Record<DiffLineType, string>> = { added: 'Added: ', removed: 'Removed: ' };

/**
 * Figma "Diff Line" on a native `<div>`: one line of a diff. `type`, `oldNumber`/`newNumber` (Numbers=Both) or
 * `number` (Single). The code is `code` (its leading spaces get indent guides) or the content (DsDiffToken and
 * DsDiffWord inside; set `indent` for its guides).
 */
@Component({
  selector: 'div[dsDiffLine]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': '"ds-diff-line ds-diff-line--" + type()',
    '[attr.type]': 'null',
    '[attr.oldNumber]': 'null',
    '[attr.newNumber]': 'null',
    '[attr.number]': 'null',
    '[attr.numbers]': 'null',
    '[attr.indent]': 'null',
    '[attr.code]': 'null',
  },
  template: `${GUTTER}<span class="ds-diff-line__body">@if (sign() !== undefined) {<span class="ds-diff-line__sign" aria-hidden="true">{{ sign() }}</span>}<code class="ds-diff-line__code" [style.--diff-indent]="spaces() || null">@if (status()) {<span class="ds-diff-line__status">{{ status() }}</span>}@if (type() !== 'empty') {<ng-container>{{ code() }}</ng-container><ng-content />}</code></span>`,
})
export class DsDiffLine extends DiffLineBase {
  /** Figma "Type" (default `context`). */
  readonly type = input<DiffLineType>('context');
  /** Figma "Old" and "New": the line's numbers (Numbers=Both). A hunk's old number defaults to "⋯". */
  readonly oldNumber = input<string | number>();
  readonly newNumber = input<string | number>();
  /** Figma "Number" (Numbers=Single). */
  readonly number = input<string | number>();
  /** Leading spaces that get indent guides; by default counted from `code`. 0 draws none. */
  readonly indent = input<number>();
  /** Figma "content" as plain text (whitespace kept); or project highlighted code instead. */
  readonly code = input<string>('');

  protected readonly gutterOld = computed(() => (this.type() === 'hunk' ? (this.oldNumber() ?? '⋯') : this.oldNumber()) ?? '');
  protected readonly gutterNew = computed(() => this.newNumber() ?? '');
  protected readonly gutterOne = computed(() => (this.type() === 'hunk' ? (this.number() ?? '⋯') : this.number()) ?? this.newNumber() ?? this.gutterOld());
  protected readonly rule = computed(() => this.type() === 'added' || this.type() === 'removed');
  protected readonly sign = computed(() => SIGNS[this.type()]);
  protected readonly status = computed(() => STATUS[this.type()]);
  protected readonly spaces = computed(() => this.indent() ?? this.code().length - this.code().trimStart().length);
}

/**
 * Figma "Diff Line" Type=Folded on a native `<button>`: unchanged lines, folded; a button that shows them. `label`;
 * the unfold icon is Remix's expand-vertical, or an icon marked `dsIcon`.
 */
@Component({
  selector: 'button[dsDiffFold]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgTemplateOutlet],
  host: { type: 'button', class: 'ds-diff-line ds-diff-line--folded', '[attr.label]': 'null', '[attr.numbers]': 'null' },
  template: `<ng-template #icon><span class="ds-diff-line__icon" aria-hidden="true">@if (customIcon()) {<ng-content select="[dsIcon]" />} @else {${riExpandVerticalLine}}</span></ng-template><span class="ds-diff-line__gutter">@if (numbersValue() === 'both') {<span class="ds-diff-line__number ds-diff-line__number--old"><ng-container [ngTemplateOutlet]="icon" /></span><span class="ds-diff-line__number ds-diff-line__number--new"></span>} @else {<span class="ds-diff-line__number"><ng-container [ngTemplateOutlet]="icon" /></span>}</span><span class="ds-diff-line__body"><span class="ds-diff-line__label">{{ label() }}</span></span>`,
})
export class DsDiffFold extends DiffLineBase {
  /** Figma "Label" (e.g. "Show 5 unchanged lines"). */
  readonly label = input.required<string>();
  protected readonly customIcon = contentChild(DsIcon, { descendants: false });
}

/** Figma "Diff Line" Type=Actions on a native `<div>`: buttons under a change (xs, e.g. Accept and Reject). */
@Component({
  selector: 'div[dsDiffActions]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ds-diff-line ds-diff-line--actions', '[attr.numbers]': 'null' },
  template: `<span class="ds-diff-line__gutter">@if (numbersValue() === 'both') {<span class="ds-diff-line__number ds-diff-line__number--old"></span><span class="ds-diff-line__number ds-diff-line__number--new"></span>} @else {<span class="ds-diff-line__number"></span>}</span><span class="ds-diff-line__body"><span class="ds-diff-line__actions"><ng-content /></span></span>`,
})
export class DsDiffActions extends DiffLineBase {}

/** A changed word inside a line, on a native `<mark>` (tinted again, in the line's colour). */
@Directive({ selector: 'mark[dsDiffWord]', host: { class: 'ds-diff-word' } })
export class DsDiffWord {}

/** A highlighted piece of code on a native `<span>`: `dsDiffToken="keyword"`. */
@Directive({ selector: 'span[dsDiffToken]', host: { '[class]': '"ds-diff-token ds-diff-token--" + kind()' } })
export class DsDiffToken {
  readonly kind = input.required<DiffTokenKind>({ alias: 'dsDiffToken' });
}

