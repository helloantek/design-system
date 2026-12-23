import { ChangeDetectionStrategy, Component, ElementRef, afterNextRender, booleanAttribute, computed, input, model, output, signal, viewChild } from '@angular/core';
import { insertMention, mentionMove, mentionOptions, mentionQuery } from '@helloantek/ds-core';
import { DsAvatar } from '../avatar/avatar';
import { DsBadge } from '../badge/badge';
import { DsButton } from '../button/button';
import { uniqueId } from '../internal/ids';
import {
  riArrowDownSLineHidden,
  riArrowGoBackLineLead,
  riArrowUpSLineHidden,
  riCheckLine,
  riCheckLineHidden,
  riCheckLineLead,
  riCloseLineIcon,
  riSendPlaneLineIcon,
  riSparkling2Fill,
} from '../internal/remix';
import { DsIcon, DsLeadingIcon } from '../slots/slots';
import { DsSpinner } from '../spinner/spinner';

// Styles live in @helloantek/ds-css (classes ds-comment-thread*); this component renders ds-react's CommentThread
// markup and behaviour.

/** Someone in the thread: a person, or an assistant that can make the change asked for. */
export interface CommentPerson {
  id: string;
  name: string;
  /** A person's initials in the Avatar: "LL". */
  initials?: string;
  /** An assistant: its sparkles tile and an Assistant badge. */
  assistant?: boolean;
  /** What the @ list says about them: "Product", "Assistant – can make the edit". */
  role?: string;
}

/** One message of the thread. */
export interface CommentThreadMessage {
  id: string;
  /** Who wrote it: a person's id. */
  author: string;
  /** A command it carries, in a Badge after the name: "/edit". */
  badge?: string;
  /** "3 min ago". */
  time: string;
  text?: string;
  /** The assistant is still at it: a spinner and what it is doing ("Editing the pricing page…"). */
  working?: string;
  /** What the assistant did: one line ("Edit completed") that folds open to the changes, with Undo. */
  result?: { title: string; changes?: string[] };
}

export interface CommentThreadLabels {
  title: string;
  messages: (count: number) => string;
  resolve: string;
  reopen: string;
  close: string;
  assistant: string;
  undo: string;
  reply: string;
  placeholder: (assistant?: string) => string;
  send: string;
  mentions: string;
}

const LABELS: CommentThreadLabels = {
  title: 'Comment',
  messages: (count) => `${count} ${count === 1 ? 'message' : 'messages'}`,
  resolve: 'Resolve',
  reopen: 'Reopen',
  close: 'Close',
  assistant: 'Assistant',
  undo: 'Undo edit',
  reply: 'Reply',
  placeholder: (assistant) => (assistant ? `Reply, or ask @${assistant}…` : 'Reply…'),
  send: 'Send',
  mentions: 'People to ask',
};

/**
 * Figma pattern "Comment Thread" on a native `<section>`: one comment with its replies, pinned to a selection. A person
 * asks, an assistant answers in the same thread and says what it did; its result folds open to the changes
 * (`[(open)]`), with Undo edit (`(undo)`). Typing @ in the reply (`[(draft)]`) suggests who to ask (arrows, Enter or
 * Tab, Escape); `(send)` gets the reply. Resolve toggles `[(resolved)]`.
 *
 *     <section dsCommentThread [people]="people" [messages]="messages" [(resolved)]="resolved" (send)="send($event)"
 *       (undo)="undo($event)" (close)="close()"></section>
 */
@Component({
  selector: 'section[dsCommentThread]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsAvatar, DsBadge, DsButton, DsIcon, DsLeadingIcon, DsSpinner],
  host: {
    class: 'ds-comment-thread',
    '[class.ds-comment-thread--resolved]': 'resolved()',
    '[attr.aria-labelledby]': 'id + "-title"',
    '[attr.people]': 'null',
    '[attr.messages]': 'null',
    '[attr.resolved]': 'null',
    '[attr.closable]': 'null',
    '[attr.undoable]': 'null',
    '[attr.open]': 'null',
    '[attr.draft]': 'null',
    '[attr.autofocus]': 'null',
    '[attr.labels]': 'null',
  },
  template: `
    <div class="ds-comment-thread__header">
      <h3 class="ds-comment-thread__title" [id]="id + '-title'">{{ t().title }}</h3>
      <span class="ds-comment-thread__count">{{ t().messages(messages().length) }}</span>
      @if (resolved()) {
        <button type="button" dsButton variant="ghost" size="xs" (click)="resolved.set(false)">${riArrowGoBackLineLead}{{ t().reopen }}</button>
      } @else {
        <button type="button" dsButton variant="ghost" size="xs" (click)="resolved.set(true)">${riCheckLineLead}{{ t().resolve }}</button>
      }
      @if (closable()) {
        <button type="button" dsButton variant="ghost" size="xs" [attr.aria-label]="t().close" (click)="close.emit()">${riCloseLineIcon}</button>
      }
    </div>
    <ol class="ds-comment-thread__messages">
      @for (message of messages(); track message.id) {
        <li class="ds-comment-thread__message">
          @if (isAssistant(message.author)) {
            <span class="ds-comment-thread__tile" aria-hidden="true">${riSparkling2Fill}</span>
          } @else {
            <span dsAvatar size="sm" [initials]="initialsOf(message.author)" aria-hidden="true"></span>
          }
          <div class="ds-comment-thread__body">
            <div class="ds-comment-thread__head">
              <span class="ds-comment-thread__author">{{ nameOf(message.author) }}</span>
              @if (isAssistant(message.author)) {
                <span dsBadge variant="tint" color="neutral">{{ t().assistant }}</span>
              }
              @if (message.badge !== undefined) {
                <span dsBadge variant="tint" color="neutral">{{ message.badge }}</span>
              }
              <span class="ds-comment-thread__time">{{ message.time }}</span>
            </div>
            @if (message.text !== undefined) {
              <p class="ds-comment-thread__text">{{ message.text }}</p>
            }
            @if (message.working !== undefined) {
              <p class="ds-comment-thread__working" role="status"><span dsSpinner size="sm" decorative></span>{{ message.working }}</p>
            }
            @if (message.result; as result) {
              <div class="ds-comment-thread__details">
                <button
                  type="button"
                  class="ds-comment-thread__result"
                  [attr.aria-expanded]="isOpen(message.id)"
                  [attr.aria-controls]="isOpen(message.id) ? id + '-' + message.id + '-changes' : null"
                  (click)="toggle(message.id)"
                >
                  <span class="ds-comment-thread__done" aria-hidden="true">${riCheckLine}</span>{{ result.title }}
                  @if (isOpen(message.id)) {
                    ${riArrowUpSLineHidden}
                  } @else {
                    ${riArrowDownSLineHidden}
                  }
                </button>
                @if (isOpen(message.id)) {
                  @if (result.changes && result.changes.length > 0) {
                    <ul class="ds-comment-thread__changes" [id]="id + '-' + message.id + '-changes'">
                      @for (change of result.changes; track $index) {
                        <li>${riCheckLineHidden}<span>{{ change }}</span></li>
                      }
                    </ul>
                  }
                  @if (undoable()) {
                    <button type="button" dsButton variant="outline" size="xs" (click)="undo.emit(message.id)">${riArrowGoBackLineLead}{{ t().undo }}</button>
                  }
                }
              </div>
            }
          </div>
        </li>
      }
    </ol>
    @if (options().length > 0) {
      <ul class="ds-comment-thread__mentions" [id]="id + '-mentions'" role="listbox" [attr.aria-label]="t().mentions">
        @for (option of options(); track option.id; let i = $index) {
          <li
            [id]="optionId(i)"
            role="option"
            [attr.aria-selected]="i === activeIndex()"
            [class]="i === activeIndex() ? 'ds-comment-thread__mention ds-comment-thread__mention--active' : 'ds-comment-thread__mention'"
            (mousedown)="$event.preventDefault()"
            (mousemove)="active.set(i)"
            (click)="pick(i)"
          >
            @if (option.assistant) {
              <span class="ds-comment-thread__tile ds-comment-thread__tile--small" aria-hidden="true">${riSparkling2Fill}</span>
            } @else {
              <span dsAvatar size="xs" [initials]="option.initials" aria-hidden="true"></span>
            }
            <span class="ds-comment-thread__mention-name">{{ option.name }}</span>
            @if (option.role !== undefined) {
              <span class="ds-comment-thread__mention-role">{{ option.role }}</span>
            }
          </li>
        }
      </ul>
    }
    <form class="ds-comment-thread__reply" (submit)="submit($event)">
      <div class="ds-field ds-field--default">
        <div class="ds-input ds-input--default">
          <div class="ds-input__control">
            <div class="ds-input__main">
              <input
                #field
                [attr.aria-label]="t().reply"
                [attr.placeholder]="t().placeholder(assistantName())"
                autocomplete="off"
                role="combobox"
                aria-autocomplete="list"
                [attr.aria-expanded]="options().length > 0"
                [attr.aria-controls]="options().length > 0 ? id + '-mentions' : null"
                [attr.aria-activedescendant]="options().length > 0 ? optionId(activeIndex()) : null"
                [id]="id + '-reply'"
                class="ds-input__native"
                [value]="draft()"
                (input)="typed($any($event.target))"
                (select)="caret.set($any($event.target).selectionStart ?? draft().length)"
                (keyup)="caret.set($any($event.target).selectionStart ?? draft().length)"
                (click)="caret.set($any($event.target).selectionStart ?? draft().length)"
                (keydown)="keydown($event)"
                (blur)="dismissed.set(mention()?.start ?? null)"
                (focus)="dismissed.set(null)"
              />
            </div>
          </div>
        </div>
      </div>
      <button type="submit" dsButton size="sm" [attr.aria-label]="t().send">${riSendPlaneLineIcon}</button>
    </form>
  `,
})
export class DsCommentThread {
  /** Everyone who wrote in the thread or can be asked with @, in the order the @ list shows them. */
  readonly people = input.required<CommentPerson[]>();
  /** The messages, oldest first. */
  readonly messages = input.required<CommentThreadMessage[]>();
  /** The thread is resolved: its messages fade back and Resolve becomes Reopen. */
  readonly resolved = model(false);
  /** Shows Close (×) in the header; it emits `(close)`. */
  readonly closable = input(true, { transform: booleanAttribute });
  /** Shows Undo edit under an opened result; it emits `(undo)` with the message's id. */
  readonly undoable = input(true, { transform: booleanAttribute });
  /** The messages whose result is folded open. */
  readonly open = model<string[]>([]);
  /** The reply being written. */
  readonly draft = model('');
  /** Focus the reply when the thread opens. */
  readonly autofocus = input(false, { transform: booleanAttribute });
  readonly labels = input<Partial<CommentThreadLabels>>({});

  readonly close = output<void>();
  readonly undo = output<string>();
  /** A reply was sent (Enter or Send); the draft empties. */
  readonly send = output<string>();

  protected readonly t = computed<CommentThreadLabels>(() => ({ ...LABELS, ...this.labels() }));
  protected readonly id = uniqueId('ds-comment-thread');
  private readonly field = viewChild.required<ElementRef<HTMLInputElement>>('field');
  // Past the end until the field reports one: an @ at the end of a draft given at first opens the list.
  protected readonly caret = signal(Number.MAX_SAFE_INTEGER);
  protected readonly active = signal(0);
  // The @ that Escape closed (its start), so the list stays shut until another @ is typed.
  protected readonly dismissed = signal<number | null>(null);

  protected readonly assistantName = computed(() => this.people().find((p) => p.assistant)?.name);
  protected readonly mention = computed(() => mentionQuery(this.draft(), this.caret()));
  protected readonly options = computed(() => {
    const mention = this.mention();
    return mention && mention.start !== this.dismissed() ? mentionOptions(this.people(), mention.query) : [];
  });
  protected readonly activeIndex = computed(() => Math.min(this.active(), this.options().length - 1));

  constructor() {
    afterNextRender(() => {
      if (this.autofocus()) this.field().nativeElement.focus();
    });
  }

  protected person(who: string) {
    return this.people().find((p) => p.id === who);
  }
  protected isAssistant(who: string) {
    return !!this.person(who)?.assistant;
  }
  protected nameOf(who: string) {
    return this.person(who)?.name ?? who;
  }
  protected initialsOf(who: string) {
    return this.person(who)?.initials;
  }
  protected isOpen(message: string) {
    return this.open().includes(message);
  }
  protected optionId(index: number) {
    return `${this.id}-mention-${index}`;
  }

  protected toggle(message: string) {
    this.open.set(this.isOpen(message) ? this.open().filter((m) => m !== message) : [...this.open(), message]);
  }

  protected typed(target: HTMLInputElement) {
    const caret = target.selectionStart ?? target.value.length;
    this.draft.set(target.value);
    this.caret.set(caret);
    this.active.set(0);
    if (this.dismissed() !== null && mentionQuery(target.value, caret)?.start !== this.dismissed()) this.dismissed.set(null);
  }

  protected pick(index: number) {
    const who = this.options()[index];
    const mention = this.mention();
    if (!who || !mention) return;
    const next = insertMention(this.draft(), mention, this.caret(), who.name);
    this.draft.set(next.text);
    this.caret.set(next.caret);
    this.active.set(0);
    // Write the field now: the keyup of the Enter that picked reads the caret before the next render.
    const field = this.field().nativeElement;
    field.value = next.text;
    field.setSelectionRange(next.caret, next.caret);
    requestAnimationFrame(() => {
      field.focus();
      field.setSelectionRange(next.caret, next.caret);
    });
  }

  protected keydown(event: KeyboardEvent) {
    const options = this.options();
    if (options.length === 0) return;
    const next = mentionMove(options.length, this.activeIndex(), event.key);
    if (next !== null) {
      event.preventDefault();
      this.active.set(next);
    } else if (event.key === 'Enter' || event.key === 'Tab') {
      event.preventDefault();
      this.pick(this.activeIndex());
    } else if (event.key === 'Escape') {
      event.preventDefault();
      this.dismissed.set(this.mention()?.start ?? null);
    }
  }

  protected submit(event: Event) {
    event.preventDefault();
    const text = this.draft().trim();
    if (!text) return;
    this.send.emit(text);
    this.draft.set('');
    this.caret.set(0);
    this.dismissed.set(null);
    // The binding may not have rendered the typed text yet, so '' would look unchanged to it: empty the field itself.
    const field = (event.target as HTMLFormElement).querySelector('input');
    if (field) field.value = '';
  }
}
