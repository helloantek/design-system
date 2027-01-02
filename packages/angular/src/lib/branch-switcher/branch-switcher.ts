import { ChangeDetectionStrategy, Component, DestroyRef, Directive, ElementRef, Injector, afterNextRender, booleanAttribute, computed, contentChild, effect, inject, input, linkedSignal, model, output, signal, untracked } from '@angular/core';
import { editChanged } from '@helloantek/ds-core';
import { DsButton } from '../button/button';
import { DsKbd } from '../kbd/kbd';
import { DsSpinner } from '../spinner/spinner';
import { DsTextarea } from '../textarea/textarea';
import { DsIcon, DsTrailingIcon } from '../slots/slots';
import { riArrowLeftSLineIcon, riArrowRightSLineIcon, riCheckLineIcon, riCornerDownLeftLine, riFileCopyLineIcon, riPencilLineIcon, riRefreshLineIcon, riThumbDownLineIcon, riThumbUpLineIcon } from '../internal/remix';
import { uniqueId } from '../internal/ids';

// Styles live in @helloantek/ds-css (classes ds-branch-switcher*); this component renders ds-react's BranchSwitcher
// markup and behaviour. The versions are yours: Send and Retry ask for a new one, which you add (writing) and then
// answer.

export type BranchRating = 'up' | 'down' | null;

export interface BranchVersion {
  id: string;
  /** What was asked in this version. */
  message: string;
  /** When it was sent: "2:14 PM", "now". */
  time?: string;
  /** The message was edited (not the first wording): the time reads "Edited · 2:14 PM". */
  edited?: boolean;
  /** The answer it got (also what Copy copies). */
  answer?: string;
  /** The answer is still being written: a spinner and "Writing a new answer". */
  writing?: boolean;
}

export interface BranchSwitcherLabels {
  region: string;
  previous: string;
  next: string;
  counter: (current: number, total: number) => string;
  versionName: (current: number, total: number) => string;
  edited: (time: string) => string;
  copyMessage: string;
  copyAnswer: string;
  answerActions: string;
  copied: string;
  edit: string;
  retry: string;
  good: string;
  bad: string;
  writing: string;
  field: string;
  cancel: string;
  send: string;
}

const LABELS: BranchSwitcherLabels = {
  region: 'Conversation',
  previous: 'Previous version',
  next: 'Next version',
  counter: (c, n) => `${c} / ${n}`,
  versionName: (c, n) => `Version ${c} of ${n}`,
  edited: (time) => `Edited · ${time}`,
  copyMessage: 'Copy message',
  copyAnswer: 'Copy answer',
  answerActions: 'Answer actions',
  copied: 'Copied',
  edit: 'Edit message',
  retry: 'Retry',
  good: 'Good answer',
  bad: 'Bad answer',
  writing: 'Writing a new answer',
  field: 'Your message',
  cancel: 'Cancel',
  send: 'Send',
};

/** The assistant's 16 px logo: `<svg dsBranchSwitcherIcon …>`. */
@Directive({ selector: '[dsBranchSwitcherIcon]' })
export class DsBranchSwitcherIcon {}

/**
 * Figma pattern "Branch Switcher" (with Message Edit) on a native `<section>`: every edit or retry of a message keeps
 * its own answer; ‹ 2 / 3 › steps between the versions, the message and its answer change together. Edit turns the
 * sent message into a field: Send (or Enter) emits `send` with the new text, Esc cancels, and Send stays off until the
 * text changes. Retry (`retryable`) emits `retry` with the shown version's index.
 *
 *     <section dsBranchSwitcher [versions]="versions" assistant="Claude" retryable (send)="ask($event)" (retry)="again($event)">
 *       <svg dsBranchSwitcherIcon …></svg>
 *     </section>
 */
@Component({
  selector: 'section[dsBranchSwitcher]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsButton, DsKbd, DsSpinner, DsTextarea, DsIcon, DsTrailingIcon],
  host: {
    class: 'ds-branch-switcher',
    '[attr.aria-label]': 't().region',
    '[attr.versions]': 'null',
    '[attr.current]': 'null',
    '[attr.assistant]': 'null',
    '[attr.retryable]': 'null',
    '[attr.editing]': 'null',
    '[attr.draft]': 'null',
    '[attr.labels]': 'null',
  },
  template: `
    @if (shown(); as shown) {
      @if (editing()) {
        <div class="ds-branch-switcher__message ds-branch-switcher__message--editing">
          <ds-textarea [aria-label]="t().field" fieldClass="ds-branch-switcher__field" [value]="text()" (valueChange)="text.set($event)" (keydown)="fieldKey($event)" />
          <div class="ds-branch-switcher__edit-actions">
            <button dsButton variant="ghost" size="sm" aria-keyshortcuts="Escape" (click)="stopEdit()">{{ t().cancel }}<kbd dsKbd dsTrailingIcon size="sm">Esc</kbd></button>
            <button dsButton size="sm" aria-keyshortcuts="Enter" [disabled]="!canSend()" (click)="sendDraft()">{{ t().send }}<kbd dsKbd dsTrailingIcon size="sm" variant="inverted" label="Enter">${riCornerDownLeftLine}</kbd></button>
          </div>
        </div>
      } @else {
        <div class="ds-branch-switcher__message">
          <p class="ds-branch-switcher__bubble">{{ shown.message }}</p>
          <div class="ds-branch-switcher__meta">
            @if (shown.time !== undefined) {
              <span class="ds-branch-switcher__time">{{ shown.edited ? t().edited(shown.time) : shown.time }}</span>
            }
            @if (versions().length > 1) {
              <span class="ds-branch-switcher__versions" role="group" [attr.aria-label]="t().versionName(index() + 1, versions().length)">
                <button dsButton variant="ghost" size="xs" class="ds-branch-switcher__previous" [attr.aria-label]="t().previous" [disabled]="index() === 0" (click)="step(-1)">${riArrowLeftSLineIcon}</button>
                <span class="ds-branch-switcher__counter" aria-live="polite" [id]="id + '-counter'">{{ t().counter(index() + 1, versions().length) }}</span>
                <button dsButton variant="ghost" size="xs" class="ds-branch-switcher__next" [attr.aria-label]="t().next" [disabled]="index() === last()" (click)="step(1)">${riArrowRightSLineIcon}</button>
              </span>
            }
            <button dsButton variant="ghost" size="xs" [class.ds-branch-switcher__copied]="copied() === 'message'" [attr.aria-label]="copied() === 'message' ? t().copied : t().copyMessage" (click)="copy('message')">
              @if (copied() === 'message') {
                ${riCheckLineIcon}
              } @else {
                ${riFileCopyLineIcon}
              }
            </button>
            <button dsButton variant="ghost" size="xs" class="ds-branch-switcher__edit" [attr.aria-label]="t().edit" (click)="startEdit()">${riPencilLineIcon}</button>
          </div>
        </div>
      }
      <div class="ds-branch-switcher__answer" [attr.aria-busy]="shown.writing || null" [attr.inert]="editing() ? '' : null">
        <div class="ds-branch-switcher__assistant">
          @if (icon()) {
            <span class="ds-branch-switcher__icon" aria-hidden="true"><ng-content select="[dsBranchSwitcherIcon]" /></span>
          }
          {{ assistant() }}
        </div>
        @if (shown.writing) {
          <div class="ds-branch-switcher__writing"><span dsSpinner decorative></span>{{ t().writing }}</div>
        } @else {
          <div class="ds-branch-switcher__text">{{ shown.answer }}</div>
          <div class="ds-branch-switcher__actions" role="group" [attr.aria-label]="t().answerActions">
            <button dsButton variant="ghost" size="xs" [class.ds-branch-switcher__copied]="copied() === 'answer'" [attr.aria-label]="copied() === 'answer' ? t().copied : t().copyAnswer" (click)="copy('answer')">
              @if (copied() === 'answer') {
                ${riCheckLineIcon}
              } @else {
                ${riFileCopyLineIcon}
              }
            </button>
            @if (retryable()) {
              <button dsButton variant="ghost" size="xs" [attr.aria-label]="t().retry" (click)="retry.emit(index())">${riRefreshLineIcon}</button>
            }
            <button dsButton variant="ghost" size="xs" [attr.aria-label]="t().good" [attr.aria-pressed]="rating() === 'up'" (click)="rate('up')">${riThumbUpLineIcon}</button>
            <button dsButton variant="ghost" size="xs" [attr.aria-label]="t().bad" [attr.aria-pressed]="rating() === 'down'" (click)="rate('down')">${riThumbDownLineIcon}</button>
          </div>
        }
      </div>
      <span class="ds-branch-switcher__status" role="status">{{ copied() ? t().copied : '' }}</span>
    }
  `,
})
export class DsBranchSwitcher {
  /** Every version of the exchange, oldest first. */
  readonly versions = input.required<BranchVersion[]>();
  /** The version shown (0-based), the latest by default; a new version is shown when it arrives. Two-way: `[(current)]`. */
  readonly current = model<number | undefined>(undefined);
  /** The assistant's name above the answer: "Claude". */
  readonly assistant = input.required<string>();
  /** Offers Retry, which emits `retry`. */
  readonly retryable = input(false, { transform: booleanAttribute });
  /** The message is a field (Message Edit). */
  readonly editing = model(false);
  /** The field's text when it opens (the shown message by default). */
  readonly draft = input<string>();
  readonly labels = input<Partial<BranchSwitcherLabels>>({});

  /** Send an edited message: add a version with it (writing) and answer it. */
  readonly send = output<string>();
  /** Retry the shown version's answer: add a version with the same message. */
  readonly retry = output<number>();
  /** Thumbs up or down on a version's answer. */
  readonly rate$ = output<{ id: string; rating: BranchRating }>({ alias: 'rate' });

  protected readonly id = uniqueId('ds-branch-switcher');
  protected readonly t = computed(() => ({ ...LABELS, ...this.labels() }));
  protected readonly icon = contentChild(DsBranchSwitcherIcon);
  protected readonly last = computed(() => this.versions().length - 1);
  protected readonly index = computed(() => Math.min(Math.max(this.current() ?? this.last(), 0), this.last()));
  protected readonly shown = computed(() => this.versions()[this.index()]);
  protected readonly text = linkedSignal(() => this.draft() ?? untracked(() => this.shown()?.message) ?? '');
  protected readonly canSend = computed(() => editChanged(this.shown()?.message ?? '', this.text()));
  private readonly ratings = signal<Record<string, BranchRating>>({});
  protected readonly rating = computed(() => this.ratings()[this.shown()?.id ?? ''] ?? null);
  protected readonly copied = signal<'message' | 'answer' | null>(null);
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private readonly injector = inject(Injector);
  private timer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
    // A new version (Send, Retry) is shown as it arrives.
    let count: number | undefined;
    effect(() => {
      const n = this.versions().length;
      if (count !== undefined && n > count) untracked(() => this.current.set(n - 1));
      count = n;
    });
  }

  private refocus(selector: string) {
    afterNextRender(() => this.host.querySelector<HTMLElement>(selector)?.focus(), { injector: this.injector });
  }

  protected step(by: 1 | -1) {
    const index = this.index();
    if (by === -1 && index === 1) this.refocus('.ds-branch-switcher__next');
    if (by === 1 && index === this.last() - 1) this.refocus('.ds-branch-switcher__previous');
    this.current.set(index + by);
  }

  protected copy(what: 'message' | 'answer') {
    const shown = this.shown();
    const text = what === 'message' ? shown.message : shown.answer;
    if (text !== undefined) navigator.clipboard?.writeText(text).catch(() => {});
    this.copied.set(what);
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.copied.set(null), 2000);
  }

  protected rate(rating: BranchRating) {
    const id = this.shown().id;
    const next = this.ratings()[id] === rating ? null : rating;
    this.ratings.update((r) => ({ ...r, [id]: next }));
    this.rate$.emit({ id, rating: next });
  }

  protected startEdit() {
    this.text.set(this.shown().message);
    this.editing.set(true);
    this.refocus('.ds-branch-switcher__field textarea');
  }

  protected stopEdit() {
    this.editing.set(false);
    this.refocus('.ds-branch-switcher__edit');
  }

  protected sendDraft() {
    if (!this.canSend()) return;
    this.editing.set(false);
    this.send.emit(this.text().trim());
    this.refocus('.ds-branch-switcher__edit');
  }

  protected fieldKey(event: KeyboardEvent) {
    if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
      event.preventDefault();
      this.sendDraft();
    } else if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      this.stopEdit();
    }
  }
}
